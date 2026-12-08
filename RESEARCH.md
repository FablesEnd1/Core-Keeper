# Research notes (Standard difficulty)

Facts gathered from player-run sites for upcoming content. Not yet in `src/config.ts` unless noted.
Speeds are in the source table's own units; keep the ratios when converting.

## Enemies

| Enemy | Biome | Health | Damage | Regen | Speed (idle / active) | Notes |
|---|---|---|---|---|---|---|
| Orange Slime (in game) | Underground | 105 | 18-20 leap | 50% / 5 s | 10 / 100 leap | only fights back once hit |
| Red Slime (in game) | Underground | 150 | 27-31 leap | 50% / 5 s | 10 / 15 chase, 100 leap | |
| Shrooman (in game) | Underground | 105 | 24-28 charge | 50% / 5 s | 5 / 40 charge | |
| Shrooman Brute | Underground | 540 | 53-63 charge | 50% / 5 s | 5 / 60 charge | charge breaks walls (mining 166); mostly idle until provoked |
| Larva (in game) | Clay Caves | 176 | 35-41 | 50% / 5 s | 10 / 30 | ignores slime slow and acid |
| Big Larva | Clay Caves | 412 | 67-81 melee | 50% / 5 s | 10 / 30 | breaks walls (mining 151); ignores slime and acid |
| Caveling Skirmisher | Clay Caves | 270 | 58-70 | 50% / 5 s | 50 / 50 | patrols in groups, throws spears |
| Caveling Spearman | Clay Caves | 270 | not found | | | |
| Cocoon | Clay Caves | 270 | not found | | | |
| Clay Burrower | Clay Caves | 405 | not found | | | |
| Caveling | Forgotten Ruins | 510 | 92-112 | 50% / 5 s | 50 / 50 | territorial, breaks walls (mining 198) |
| Caveling Shaman | Forgotten Ruins | 408 | not found | | | |
| Caveling Brute | Forgotten Ruins | 1095 | not found | | | |

## Bosses

| Boss | Health | Damage | Regen | Behavior |
|---|---|---|---|---|
| Glurch (in game) | 2459 | 40-48 leap | 10% / 5 s | leap speed 150, enraged 225 |
| Ghorm the Devourer | 8061 | 78-94 contact | 2% / 5 s | rides a ring ~220 tiles from the Core through Clay Caves and Ruins; can't be hit directly; enrages at 80%, calms at 95%; summoned with an idol on its rune circle |
| The Hive Mother | 24671 | 108-132 projectile | 100% / 5 s | Larva Hive sub-biome ~330 tiles out at the Clay Caves edge; fury below 60%, ends at 80%; summoned with an idol |
| Malugaz the Corrupted | 14513 | 83-101 melee and ranged, 54-66 flames | 100% / 5 s | throne room in the Forgotten Ruins; two forms; +9 burn on hit; speed 60 |

## Still not found

Wood per root, Underground radius, player walk speed, drops for most enemies, spawn rates,
natural health regen, fist damage, swing time, raw-food values when eaten without cooking.

## Sources

- corekeeper.info creature pages: orange slime, red slime, shrooman, shrooman brute, larva, big larva,
  caveling skirmisher, caveling, Glurch, Ghorm, Hive Mother, Malugaz; environment pages for the
  Undergrounds, Clay Caves and Forgotten Ruins
- corekeeper.atma.gg Bosses page (boss locations and distances)
- core-keeper.fandom.com Biomes page (biome layout)

## Added later (round 2)

### Skills (per level, max level 100)
| Skill | Each level gives | XP from |
|---|---|---|
| Mining | +1 mining damage | 1 per hit on a wall |
| Running | +0.1% move speed | about 1 per tile walked |
| Melee | +0.5% melee damage | 1 per swing that hits |
| Vitality | +1 max health | the defeated creature's max health (up to 1000) |
| Crafting | +0.5% armor | crafting items |
| Range | +0.5% range damage | 1 per hit |
| Gardening | +0.4% extra-harvest chance | 1 per plant harvested |
| Fishing | +1 fishing power | 1 per catch |
| Cooking | +0.2% extra cooked food chance | 1 per item taken from a cooking pot |
| Magic / Summoning | +0.5% damage | 1 per hit |
| Explosives | +1% explosives damage | 1 per hit |
XP needed per level: not found.

### Recipes
- Cooking Pot: 2 wood + 6 copper bars at the basic workbench. Cooks two *different* ingredients into one dish that carries both ingredients' effects.
- Bronze armor (Tin Anvil): helm 4 copper bar + 4 tin bar + 3 fiber (+12 hp, 6 armor); chest 6 + 6 + 4 fiber (+18 hp, 9 armor); pants 5 + 5 + 5 fiber (+14 hp, 8 armor).
- Iron armor (Iron Anvil): helm 10 iron bar + 1 gold bar + 5 fiber (+15 hp, 10 armor); chest 15 + 3 + 6 (+25 hp, 12 armor); pants 13 + 2 + 6 (+20 hp, 12 armor).
- Tin Anvil: 8 tin bars at the Tin Workbench.

### Ghorm the Devourer
- Circles the outside of the Underground clockwise; one lap takes a little under 4 minutes. Leaves slowing slime in its tunnel and destroys anything placed there.
- Summoned with a Ghorm Summoning Idol (Backpack Merchant, 500 ancient coins) placed on its rune, reached by a side tunnel off the track.
- Damaged by ranged weapons, by melee if you keep up with it, by bombs dropped ahead of it, or by spike traps (which it destroys).
- Around 50% health it stops, charges, turns around and charges again.
- Always drops: Ghorm Chest, Ghorm's Horn (activates its Core statue; unlocks carapace helm and breastplate and the recall idol), Mysterious Idol (brings the Backpack Merchant), Ghorm's Stomach Bag (+12 inventory slots).

### Health regeneration
No source describes natural player health regen as a normal mechanic (only a bug report). Healing appears to come from food and other items, so the game's REGEN value should probably be 0.

### Wood
Wood comes from gathering roots in the Underground, Clay Caves, Forgotten Ruins and Azeos' Wilderness, from fishing, from chests, and as a Caveling Brute drop. Amount per root: still not found.

Sources: core-keeper.fandom.com Skills page; wiki.biligame.com corekeeper armor page; progameguides cooking guide;
techraptor Ghorm boss guide; steamcommunity Core Keeper discussion on health regen; appmedia wood page.

### Roots (from the project owner, now in config.ts)
- Standard root: 32.46% chance for 1 wood.
- Thorn root: always 1 wood (not in the world yet).
- Breaking a root: 3.89% chance for a root seed.

### Skill XP to reach level 100 (from the project owner; melee and mining now in config.ts)
| Skill | Total XP | Last level (99 to 100) |
|---|---|---|
| Fishing | 1,494 | not given |
| Explosives | ~2,006 | not given |
| Cooking | 5,000 | 184 |
| Gardening | 5,990 | 199 |
| Range / Melee | 18,007 | 551 |
| Crafting | 29,995 | 1,101 |
| Summoning | 59,662 | 2,674 |
| Mining | ~60,000 | not given |
| Running | 498,767 | 23,670 |
| Vitality | ~5,000,000 | not given |
Each level costs more than the one before (the last level is about 3 to 5 times the average).
The game fits cost-per-level as level^p per skill: p = last-level / average - 1 (about 2 for melee).

### Mining XP table (from the project owner)
The full level 1-100 table is in config.ts as MINING_XP_TABLE, read as the total XP needed to reach each level (488,287 for level 100). Each level costs about 6-7% more than the last.

### Stacks and chests (from the project owner, for the slot inventory)
- Most resources, materials and consumables stack to 9,999.
- Some bulky resources (wood, stone, ores) may have lower limits; no exact numbers given, so check in game before relying on this.
- Chests: 18 slots (single), 36 slots (double), no extra stack limit.

### corekeeperdb.com (site found by the project owner)
Enemy pages: https://www.corekeeperdb.com/creatures/<name-with-hyphens> (drops are listed there). Food pages: /food/<name>.
Health on its enemy list: Orange Slime 105, Red Slime 150, Shrooman 105, Shrooman Brute 540, Larva 452 (corekeeper.info says 176, possibly an older version), Big Larva 412, Caveling Skirmisher 243 and Spearman 243 (corekeeper.info says 270), Cocoon 270, Clay Burrower 405, Caveling 510, Caveling Shaman 408, Caveling Brute 1095.
To do next session: check each enemy page there for drops, and the food pages for raw food values; settle the Larva and Skirmisher health conflicts.
