# cavekit roadmap

A clean-room, singleplayer browser engine inspired by Core Keeper. It contains none of the game's
code or art: each player picks the folder they exported from their own copy, and the browser reads
the sprites and sounds from there. Game facts (stats, recipes, behaviors) come from player-run wikis
and are tagged in `src/config.ts` as `[wiki]` (sourced) or `[guess]` (not found anywhere yet).

## Files

| File | What it holds |
|---|---|
| `src/config.ts` | All tunable numbers: tiles, items, recipes, enemies, survival, boss |
| `src/worldgen.ts` | Seeded noise, biomes, cave shape, ground slime, what each tile starts as |
| `src/db.ts` | IndexedDB helpers (saves, stored game files, world list) |
| `src/assets.ts` | Folder picker for the player's exported files |
| `src/menu.ts` | Title screen, world list, new-world form with seeds |
| `src/sound.ts` | Sound effects and music from the AudioClip folder |
| `src/character.ts` | Builds the player sprite from the layered character sheets |
| `src/tiles.ts` | Works out the autotile layout of each tileset by analyzing the art |
| `src/main.ts` | Chunks, rendering, lighting, player, enemies, boss, crafting, HUD, game loop |

## Done

- Seeded worlds, multiple save slots, title screen, pause menu with save and quit
- Underground (dirt, copper), Clay Caves (clay, tin) and Forgotten Ruins (stone, iron) on opposite sides
- Mining by damage vs wall health and reduction; walls heal after 5 s; mining skill
- Roots for wood; hand, workbench, tin workbench, anvil and furnace recipes; timed smelting
- Copper and tin tools and swords, copper armor with the 25% minimum-damage armor rule
- Tools and weapons are used from the selected hotbar slot; the inventory assigns hotbar slots
- Food drains per distance walked, starting food 70, starving and well-fed effects, food healing over time
- Orange slime, red slime, shrooman, larva with sourced health and damage; 50% regen when left alone
- Glurch: 2459 health, 40-48 leap, 65 tiles out, aggro within 5 tiles, enrage, wall smashing, eye drop
- Ground slime that slows you, chests, mushrooms, torches with flicker, warm lighting, minimap, map

## Still guesses (find a source, then change the value in `config.ts`)

Wood per root; Underground radius; movement speed scale; drops of red slime, larva, shrooman;
enemy spawn mix and rate; chest contents; natural health regen; fist and punch-mining damage;
swing time.

## Next, in order

1. Real inventory: slots and stacks as the source of truth (hotbar = first 10 slots), drag and drop
2. Farming: hoe, seeds (heart berry, glow tulip, bomb pepper), watering, growth stages
3. Cooking pot: combine two ingredients, apply both buffs
4. Cavelings and caveling villages in the Clay Caves; Big Larva; chrysalis spawning
5. The Core: placing the Glurch Eye, the boss statues
6. Ghorm (rides a ring about 220 tiles out), the Hive Mother, Malugaz
7. Bearded and cloaked merchants, ancient coins
8. Real item icons from the exported Sprite folder (needs a file list of that folder)

## Testing

`npm run dev`, then pick the exported folder. Every value in `config.ts` can be tuned live.
