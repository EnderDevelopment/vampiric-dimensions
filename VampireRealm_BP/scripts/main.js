import { world, system } from "@minecraft/server";

const PORTAL_DIMENSION_ID = "vampirerealm:blood_moon";
const FRAME_BLOCK = "vampirerealm:portal_frame";
const MIN_FRAMES = 8;
const bossState = new Map(); // key: lord entity id -> {minionsSpawned:boolean, nextBatsTick:number}

// ---------- helpers ----------
function getDimension(id) {
  return world.getDimension(id);
}

function isFrameBlock(block) {
  return block && block.typeId === FRAME_BLOCK;
}

// Count portal_frame blocks in a 3x3x3 neighborhood (a rough frame check)
function countFramesAround(block) {
  const { x, y, z } = block.location;
  const dim = block.dimension;
  let count = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        try {
          const b = dim.getBlock({ x: x + dx, y: y + dy, z: z + dz });
          if (b && b.typeId === FRAME_BLOCK) count++;
        } catch (e) { /* unloaded chunk */ }
      }
    }
  }
  return count;
}

function findNearbyReturnFrame(dim, pos) {
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -1; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        try {
          const b = dim.getBlock({ x: pos.x + dx, y: pos.y + dy, z: pos.z + dz });
          if (b && b.typeId === FRAME_BLOCK) return b;
        } catch (e) { /* ignore */ }
      }
    }
  }
  return null;
}

function safeLandingSpot(dim, x, z) {
  // find the top non-air solid block at x,z near y=80
  for (let y = 120; y > 40; y--) {
    try {
      const b = dim.getBlock({ x, y, z });
      if (b && !b.isAir && b.isSolid) {
        return { x: x + 0.5, y: y + 1, z: z + 0.5 };
      }
    } catch (e) { /* ignore */ }
  }
  return { x: x + 0.5, y: 90, z: z + 0.5 };
}

// ---------- portal travel ----------
// Right-clicking (using) a portal_frame block triggers travel when a frame
// of at least MIN_FRAMES frame blocks surrounds it.
world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  const { player, block } = ev;
  if (!block || block.typeId !== FRAME_BLOCK) return;
  ev.cancel = true; // stop the default interaction
  const count = countFramesAround(block);
  if (count < MIN_FRAMES) {
    system.run(() => {
      player.sendMessage("§cThe portal is incomplete. Build a frame of at least " + MIN_FRAMES + " Portal Frame blocks.");
    });
    return;
  }
  system.run(() => {
    const inVampire = player.dimension.id === PORTAL_DIMENSION_ID;
    const targetId = inVampire ? "minecraft:overworld" : PORTAL_DIMENSION_ID;
    const target = getDimension(targetId);
    let dest;
    if (inVampire) {
      // return to where the player built the frame (near spawn of overworld)
      const spot = safeLandingSpot(target, Math.floor(player.location.x / 8) * 8, Math.floor(player.location.z / 8) * 8);
      dest = spot;
    } else {
      // arrive near the frame in the vampire dimension (same coords, safer landing)
      const spot = safeLandingSpot(target, Math.floor(player.location.x), Math.floor(player.location.z));
      dest = spot;
    }
    player.teleport(dest, { dimension: target });
    player.sendMessage(inVampire
      ? "§fYou feel the night air again. Welcome back to the overworld."
      : "§4You step through the Blood Portal into the Vampire Realm. Stay in the light.");
  });
});

// ---------- boss fight ----------
function spawnMinions(lord, target) {
  const dim = lord.dimension;
  for (let i = 0; i < 4; i++) {
    const angle = (Math.PI * 2 * i) / 4;
    const pos = {
      x: lord.location.x + Math.cos(angle) * 3,
      y: lord.location.y + 1,
      z: lord.location.z + Math.sin(angle) * 3
    };
    try {
      dim.spawnEntity("vampirerealm:blood_bat", pos);
    } catch (e) { /* ignore */ }
  }
  if (target) target.sendMessage("§4The Vampire Lord calls his swarm!");
}

world.afterEvents.entitySpawn.subscribe((ev) => {
  const e = ev.entity;
  if (e && e.typeId === "vampirerealm:vampire_lord") {
    bossState.set(e.id, { minionsSpawned: false, nextBatsTick: 0 });
  }
});

world.afterEvents.entityHealthChanged.subscribe((ev) => {
  const e = ev.entity;
  if (!e || e.typeId !== "vampirerealm:vampire_lord") return;
  let state = bossState.get(e.id);
  if (!state) {
    state = { minionsSpawned: false, nextBatsTick: 0 };
    bossState.set(e.id, state);
  }
  const maxHealth = e.getComponent("minecraft:health")?.effectiveMax ?? 250;
  const pct = ev.newValue / maxHealth;
  // Phase 1: at 70% health, spawn a bat swarm
  if (pct <= 0.7 && !state.minionsSpawned) {
    state.minionsSpawned = true;
    spawnMinions(e, null);
  }
});

// Boss aura: every 40 ticks the Lord damages nearby players slightly and
// drains life into himself.
system.runInterval(() => {
  const vampireDim = getDimension(PORTAL_DIMENSION_ID);
  for (const player of world.getPlayers()) {
    if (player.dimension.id !== PORTAL_DIMENSION_ID) continue;
    const loc = player.location;
    const lords = vampireDim.getEntities({
      type: "vampirerealm:vampire_lord",
      location: loc,
      maxDistance: 8
    });
    for (const lord of lords) {
      const state = bossState.get(lord.id) ?? { minionsSpawned: false, nextBatsTick: 0 };
      const healthComp = lord.getComponent("minecraft:health");
      const maxHealth = healthComp?.effectiveMax ?? 250;
      const pct = (healthComp?.currentValue ?? maxHealth) / maxHealth;
      // Aura drain below 50% health
      if (pct <= 0.5) {
        const now = system.currentTick;
        if (now - state.nextBatsTick > 40) {
          state.nextBatsTick = now;
          const targetHealth = player.getComponent("minecraft:health");
          if (targetHealth) {
            targetHealth.applyDamage(2);
            const heal = healthComp;
            if (heal) heal.setCurrentValue(Math.min(heal.effectiveMax, heal.currentValue + 2));
          }
          player.onScreenDisplay.setActionBar("§4The Vampire Lord drains your blood!");
          // Keep the swarm coming below 35%
          if (pct <= 0.35 && Math.random() < 0.5) spawnMinions(lord, player);
        }
      }
    }
  }
  // cleanup dead boss state
  const living = new Set(vampireDim.getEntities().map(e => e.id));
  for (const id of [...bossState.keys()]) {
    if (!living.has(id)) bossState.delete(id);
  }
}, 40);

// Give guidance when the add-on is used
system.run(() => {
  world.sendMessage("§8[§4Vampire Realm§8] §fBuild a frame of 8+ Portal Frame blocks and use it to open the Blood Portal.");
});
