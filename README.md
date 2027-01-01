# Vampire Realm — Minecraft Bedrock Vampire Dimension Add-on

Vampire Realm is a Minecraft Bedrock Edition add-on (behavior pack plus a resource pack) that adds a complete vampire-themed dimension to your worlds. It includes a buildable Blood Portal that teleports you to a custom dark dimension called the Blood Moon realm, hostile vampire mobs and flying blood bats that spawn there, custom building blocks like bloodstone and cursed dirt, themed items such as the Blood Vial, Vampire Fang, Blood Diamond and the powerful Blood Blade sword, and a unique multi-phase boss fight against the Vampire Lord, who summons bat swarms and drains the blood of nearby players to heal himself.

## Install

1. Open the packed `.mcaddon` file on any device running Minecraft Bedrock Edition. Minecraft imports both packs automatically.
2. Create or edit a world and enable the **Vampire Realm** behavior pack (and the **Vampire Realm Resources** resource pack).
3. Enable **Beta APIs** experiments for the script features (portal travel and boss fight) to work.
4. Start the world. A chat message confirms the add-on is active.

## Use

1. Get Portal Frame blocks: `/give @s vampirerealm:portal_frame` (also available in the creative inventory).
2. Build a frame of at least 8 Portal Frame blocks around a spot and use (right-click / interact with) one of the frame blocks. If the frame is incomplete, you get a warning message.
3. You are teleported to the Vampire Realm (Blood Moon dimension): dark red sky, low light, crimson fog. Vampires and blood bats spawn naturally there.
4. Use a Portal Frame block again inside the Vampire Realm to return to the overworld.
5. Fight vampires to collect Vampire Fangs; bats can drop Blood Vials (drinkable for regeneration).
6. Summon the boss for the vampire boss fight with `/summon vampirerealm:vampire_lord`.
   - Above 70% health he is a strong melee fighter (250 HP, 12 damage, high knockback resistance).
   - At 70% health he spawns a swarm of blood bats around himself.
   - Below 50% health he drains 2 HP from nearby players every 2 seconds to heal himself, and below 35% he keeps calling new bat swarms.
7. Defeat the Vampire Lord for 200 XP, 3-6 Blood Diamonds and a Blood Blade (9 damage, 850 durability, repairable with Blood Diamonds).
8. Build with Bloodstone, Cursed Dirt and the explosion-resistant Altar Core block.

## Notes

- Custom item textures must be supplied as PNG files under `VampireRealm_RP/textures/items/` (names are defined in `item_texture.json`); without them items render as blank/magenta.
- Custom mobs use default geometry unless you add model files; the resource pack contains the item texture atlas only.
- The dimension uses the overworld generator with dark sky, fog and light settings, due to Bedrock engine limitations.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/525f9116-9fc8-42fa-8497-32fefcd59b40?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=525f9116-9fc8-42fa-8497-32fefcd59b40
