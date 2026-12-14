import { GEN_ITEMS, GEN_WALLS, GEN_GROUNDS } from "./itemsData";
import { CREATURES, type CreatureDef } from "./creaturesData";
import { GEN_PROPS } from "./propsData";
import { MENU_TEXTURES } from "./menuLayout";

export const TILE = 16;
export const CHUNK = 32;
export const CHUNK_PX = CHUNK * TILE;
export const REACH = 4.5 * TILE;
// walking speed in pixels per second: 5.6 tiles a second. [data: Player.prefab PlayerController
// movementSpeed 336, PlayerGhostEntity.prefab mass 1 / linear damping 100; decompiled: Walk.UpdateState,
// PlayerMovementSystem (impulse = force / 60 each tick), Unity.Physics Integrator (position += v*dt, then
// v *= clamp(1 - 100*dt) = 0)] so each tick moves 336/60 = 5.6 tiles/s * dt
export const BASE_SPEED = 5.6 * 16;
export const ACTION_DELAY = 0.12;
export const AUTOSAVE_SECONDS = 5;
export const ORE_THRESHOLD = 0.88; // higher = rarer ore
export const AMBIENT = 0.02; // minimum light in the dark (0 = pitch black)
export const WORLDS_KEY = "worlds";
// Pugstorm allowed the Core Keeper name and logo for a non-commercial release. Their art and audio
// still may not be distributed, so every sprite, sound and the logo come from the player's own files.
export const GAME_TITLE = "Core Keeper"; // shown on the title screen when no logo file is found
export const GAME_SUBTITLE = "Web Edition";
export const LOGO_KEY = "__logo.png"; // where the logo found in the player's files is stored
export const ASSETS_KEY = "assets";

// Tints applied to the floor sprites (0xffffff = untouched). Tune these to taste.
// The floor is drawn with its own colors: the real game's footage of torch-lit dirt floor matches
// the untinted tile (the old 0xb89478 tint was invented and made it too dark and red)
export const FLOOR_TINT = 0xffffff;
export const PLAZA_TINT = 0xc4d4f5; // tint on the stone floor around the Core
export const GLOW = 0.3; // strength of the warm light color (0 = none)

// Your character. hairStyle is a number from 1 to 23; colors are 0xRRGGBB, or null to keep the original art.
export const CHARACTER = {
  hairStyle: 1,
  hair: 0xe9e9f2 as number | null,
  shirt: 0xb83a30 as number | null,
  pants: null as number | null,
  skin: null as number | null,
};
export const HAIR_STYLES = 23;

// The game's fonts by face [data: Global Objects (Main Manager) TextManager]: thinTiny = Font5
// (slot counts), thinSmall = Font8L, boldSmall = Font8B, boldMedium = Font10B, boldLarge = Font12B
export const FONTS: Record<string, [string, string]> = {
  tiny: ["Font5.asset", "rrs5.png"],
  small: ["Font8L.asset", "rrsthin8.png"],
  boldSmall: ["Font8B.asset", "rrs8.png"],
  boldMedium: ["Font10B.asset", "rrs10.png"],
  boldLarge: ["Font12B.asset", "rrs12b.png"],
  // thinMedium = Font10L, boldHuge = Font18B [data: TextManager thinMedium / boldHuge font refs]
  thinMedium: ["Font10L.asset", "rrs10thin.png"],
  boldHuge: ["Font18B.asset", "rrs18.png"],
};
function FONT_FILES_LIST(): string[] {
  return Object.values(FONTS).flat();
}
// The boss statues placed around the Core by StartScene [data: *BossStatue prefabs and their
// SpriteAsset data]. Each statue is three sprites: the base (pivot centered), the ground piece
// (variant "ground", pivot 0.533,0) and the top (variant "top", pivot 0.5,0), placed at
// (x, height, north) offsets in tiles from the object's position. top's x is per statue.
export const STATUES = [
  { entity: "SlimeBossStatueEntity.asset", base: "slimeBossStatue.png", top: "slimeBossStatue_top.png", ground: "slimeBossStatue_ground.png", topOffset: [0.5625, 0.1875, 0.4375],
    // [data: SlimeBossStatueEntity acceptsCrystalID 2501 (SlimeBossCrystal = the Glurch Eye); SlimeBossStatue.prefab
    // LarvaBossStatue emissiveColor (1.755, 1.919, 4) on its base / top / ground emissive sprites]
    crystal: "glurcheye", station: "glurchstatue" as const, emissiveColor: [1.7547169, 1.919093, 4],
    emissive: ["slimeBossStatue_emissive.png", "slimeBossStatue_top_emissive.png", "slimeBossStatue_ground_emissive.png"] },
  { entity: "LarvaBossStatueEntity.asset", base: "larvaBossStatue.png", top: "larvaBossStatue_top.png", ground: "larvaBossStatue_ground.png", topOffset: [0.5, 0.1875, 0.375] },
  { entity: "LarvaHiveBossStatueEntity.asset", base: "hiveBossStatue.png", top: "hiveBossStatue_top.png", ground: "hiveBossStatue_ground.png", topOffset: [0.5, 0.1875, 0.3125] },
];
// [decompiled: LarvaBossStatue] the emission fades in over 3 s once the crystal is in; BossStatueSystem waits 0.5 s
export const STATUE_GLOW_SECONDS = 3;
// The slime sword's hit slows [data: SlimeSword givesConditionsWhenEquipped ApplyMovementSpeedReduction -411;
// decompiled: EntityUtility (condition effect 64) gives the target MovementSpeedDecrease of that value (per
// mille) for 4 s, halved on bosses]
export const SLOW_ON_HIT: Record<string, number> = { slimesword: -411 };
export const SLOW_ON_HIT_SECONDS = 4;
export const STATUE_BASE_OFFSET = [0.5, 0.125, 0.875], STATUE_GROUND_OFFSET = [0.5, 0.125, -0.625];
// The Core's waypoint (the round platform south of the Core). [data: WayPoint.prefab SpriteObject at
// (1, 0.05, 0.9375); SpriteAssetSkin waypoint_core: waypoint_core.png, pivot (0.5, 0.42857143)]
export const CORE_WAYPOINT = { entity: "WayPointEntity (Core).asset", sprite: "waypoint_core.png", offset: [1, 0.05, 0.9375], pivot: [0.5, 0.42857143] };
// Files the game reads from the player's own exported Texture2D folder
export const REQUIRED_FILES = [
  "tileset_Dirt_ground.png",
  "tileset_Dirt_wall.png",
  "tileset_Clay_ground.png",
  "tileset_Clay_wall.png",
  "coreBase.png",
  "Torch.png",
  "TorchFire_idle.png",
  "Miner_skin.png",
  "Miner_pants.png",
  "Miner_shirt.png",
  "Miner_eyes.png",
  ...Array.from({ length: HAIR_STYLES }, (_, i) => `Miner_hair${i + 1}.png`),
  "larva_move.png",
  "larva_move_side.png",
  "larva_move_up.png",
  "slimeBlob_orange_move.png",
  "chestCopper.png",
  "boss_slime.png",
  "mushroom_.png",
  "mushroom_2.png",
  "mushroom_3.png",
  "tileset_Stone_ground.png",
  "tileset_Stone_wall.png",
  "tileset_Dirt_groundSlime.png",
  "plant_root_ripe.png",
  "workbenchWood_down.png",
  "furnace.png",
  "anvilCopper.png",
  "workbenchTin_down.png",
  "shrooman_move.png",
  "slimeBlob_red_move.png",
  // the room around the Core: its layout and objects come from the game's own data files
  "StartScene.asset",
  "MushroomEntity.asset",
  "tileset_Alien_ground.png",
  "tileset_Alien_wall.png",
  "tileset_Dirt_bigRoot.png",
  // each biome's master tile template; the wall faces are cut from it
  "dirt_tileset.png",
  "clay_tileset.png",
  "stone_tileset.png",
  "core_active.png",
  "core_idle.png",
  "core_idle_emissive.png",
  "coreBase_emissive.png",
  "corePlaza.png",
  "coreRoot_.png",
  "coreRoot_2.png",
  "coreRoot_3.png",
  "coreRoot_4.png",
  // the boss statues around the Core: their data files (for their address in StartScene) and art
  ...STATUES.flatMap((s) => [s.entity, s.base, s.top, s.ground]),
  CORE_WAYPOINT.entity,
  CORE_WAYPOINT.sprite,
  // the game's world generator: its parameters and tile mapping rules, and the water tiles
  "CoreKeeper World Default Parameters.asset",
  "TileTypeMapping.asset",
  "tileset_Dirt_water.png",
  // the game's adaptive tile lookup tables (which sheet cell each tile uses for its neighbors)
  "tileset_main.asset",
  // game data read at runtime: loot tables and the object id list they refer to
  "LootTableBank.asset",
  "ObjectID.json",
  // the game's pixel fonts (glyph data + glyph sheet) [data: TextManager font faces]
  ...FONT_FILES_LIST(),
  // character palettes: source colors and the ordered palette lists
  ...["BodySkin", "EyeSkin", "HairSkin", "HairShade", "ShirtSkin", "PantsSkin"].flatMap((k) => [`${k}SourceColor.asset`, `${k}ReplacementColors.asset`]),
];

// Sounds and music from the AudioClip folder. Optional: pick the folder that contains both
// Texture2D and AudioClip to get them; the game works silently without.
export const SOUND_FILES: Record<string, string> = {
  digStart: "digstart.wav",
  dirtHit: "dirtImpact.wav",
  ore: "ore.wav",
  // [data: sfxtableelements chrysalisDamage (volume 0.7, pitch 1.3) / chrysalisDestroy (0.9, 0.9)]
  chrysalisDamage: "chrysalisDamage2.ogg",
  chrysalisDestroy: "chrysalisDestroy2.ogg",
  stepDirt: "Footstep_Dirt.wav",
  stepClay: "Footstep_Clay.wav",
  larvaHurt: "larvahurt.wav",
  larvaDeath: "larvadeath.wav",
  slimeHurt: "damage.wav",
  slimeDeath: "Larva_Small_splat_1.wav",
  playerHurt: "damagePlayer.wav",
  eat: "eating.wav",
  pickup: "item_collector_pick_up_1_01.wav",
  select: "inventory_select.wav",
  craft: "inventory_anvil.wav",
  chest: "inventory_coin.wav",
  bossDeath: "bossDeath1.wav",
  lowHealth: "lowhealth.wav",
  // bombs, grenades, bows and potions [data: Audio/AutoLoad/SFX]
  explode: "bomb.ogg",
  fuse: "bombFuse.ogg",
  bow: "bow.ogg",
  drink: "drinking.ogg",
  // the trash can [decompiled: TrashCanInventoryUI.TrashItemInSlot]
  metalSmall: "metalImpactSmall.ogg",
  woodBreak: "woodenDestructable.ogg",
  // a tool or armor piece breaking [decompiled: PlayerController.PlayEquipmentBreakSound]
  anvil: "anvil.ogg",
  toolBreak: "toolbreak.ogg",
  music: "Dirt_Biome_1 (Mysteries Uncovered).wav",
};
// Title screen art (optional: falls back to plain colors)
// The game's own title screen art: the "Core Keeper" title text, its glow, and the background
export const TITLE_TEXT = "title_text_test.png";
export const TITLE_GLOW = "title_text_glow.png";
export const TITLE_BG = "title_background.png";
export const MENU_FILES = ["background_CK.png", "32x32_menu_border.png", TITLE_TEXT, TITLE_GLOW, TITLE_BG,
  // the menu screens' sprite sheets and the two extra fonts they use [data: menu prefabs, see menuLayout.ts]
  ...MENU_TEXTURES, "Font10L.asset", "rrs10thin.png", "Font18B.asset", "rrs18.png"];
// Read to import a character from the player's Core Keeper save: the save names its hair style and
// body by data address, and these files list the addresses in the game's order
// [data: HairSkinCollectionDataBlock/HairSkins, BodySkinDataBlock/MaleBody, FemaleBody]
export const CHARACTER_DATA_FILES = ["HairSkins.asset", "MaleBody.asset", "FemaleBody.asset"];
// The game's environment spawn rules and the art of what they place [data: Resources/
// EnvironmentSpawnObjectsTable.asset; sprite names from each object's SpriteAsset]
export const ENV_FILES = [
  "EnvironmentSpawnObjectsTable.asset",
  "woodenDestructible_small.png", "woodenDestructible_small_2.png", "woodenDestructible_small_3.png",
  "woodenDestructible_small_4.png", "woodenDestructible_small_5.png", "woodenDestructible_small_6.png",
  "woodenDestructible_long.png", "woodenDestructible_large.png", "woodenDestructible_tall.png",
  "plant_ripe.png", "plant_glowTulip_ripe.png", "plant_bombPepper_ripe.png",
  "oreBoulder.png", "oreBoulder_shadow_copper.png", "oreBoulder_backDebris.png", "oreBoulder_frontDebris.png",
  "giantMushroom.png",
  // the plants' gradient maps [data: Plant SpriteAsset default gm_heartberry; reskins gm_plant_*]
  "gm_heartberry.asset", "gm_plant_glowTulip.asset", "gm_plant_bombPepper.asset",
  // dug-up and watered ground, each biome's own sheet (tileset_main layers 16 / 17 are full-adaptive)
  ...["Dirt", "Clay", "Stone"].flatMap((b) => [`tileset_${b}_dugUpGround.png`, `tileset_${b}_wateredGround.png`]),
  // chrysalis cover (tile 134, tileset 0 = Dirt) [data: tileset_main layer 21, full-adaptive]
  "tileset_Dirt_chrysalis.png",
  // wires: tileset_extras layer 33 (tile 62) [data]; its sheet's colour texture isn't in the export, only the
  // glow (emissive) one, which is drawn instead [approximation]
  "tileset_extras.asset", "hartcore_special_tileset.png", "caustics_1.png",
  // growing crops: the plant's stage1-3 sprites
  ...["plant", "plant_glowTulip", "plant_bombPepper"].flatMap((p) => [1, 2, 3].map((s) => `${p}_stage${s}.png`)),
  // the copper workbench and the new tools' held sheets and icon sheets
  "workbenchCopper_down.png", "hoe_wood.png", "hoe_copper.png", "shovel_copper.png", "sword_wood.png",
  "lootspritesAnimalUpdate.png",
  // crate loot icons and held sheets, cooked food, the cooking pot and alchemy table, bombs,
  // projectiles and the explosion decal
  "lootsprites_crystal.png", "wall_loot_0.png", "pet_egg.png", "food_lootsprites.png", "sledge_copper.png",
  "slingshot.png", "musket.png", "cookingPot.png", "alchemistTable_down.png", "bomb.png", "dynamitePack.png",
  "explodeDecal 1_0.png", "puffs_dust.png", "slingshotProjectile.png", "musketProjectile.png", "bolt_projectile.png",
  "grenadeProjectile.png",
  // the placement cursor and the mouse pointer's default colour [data: PlaceObjectSlot.prefab;
  // CursorSkins -> cursor_inv_BlueCursor -> GradientMapDataBlock/CursorBlue]
  "cursor_placement.png", "cursor_placement_padding.png", "CursorBlue.asset",
  // the button-glyph font every text falls back to (PugFont: FontFace.button), e.g. the mouse
  // glyph ◗ under the right-click hint
  "buttonfont_new.asset", "buttonfont_new.png",
  // the salvage and repair station and its window's sheets
  "repairStation_down.png", "chestGreen.png", "bossChestGlurch.png", "anvilTin_down.png", "salvage_icons.png", "crafting_ui_toolbox.png", "enhancement_UI.png", "character_customization_ui.png",
  // building: the base-building layer table, the BaseBuildingWood tileset (its master sheet is
  // decoration.png: wall faces, fence pieces) and its floor / bridge / wall / fence shadow sheets
  // [data: TilesetDataBlock/BaseBuildingWood adaptiveTilesetTextures keys 28, 29, 3, 48, 32]
  "tileset_base_building.asset", "decoration.png", "tileset_BaseBuildingWood_floor.png", "tileset_BaseBuildingWood_bridge.png",
  "tileset_BaseBuildingWood_wall.png", "tileset_BaseBuildingWood_fenceShadow.png",
  // the new tools' held sheets, the door, spike traps and bed
  "ShovelWood.png", "shovel_tin.png", "hoe_tin.png", "tin_dagger.png", "tin_axe.png",
  "woodDoor_horizontal_closed.png", "woodDoor_horizontal_open.png", "woodDoor_vertical_closed.png", "woodDoor_vertical_open_top.png",
  "wood_spike_Trap_base.png", "spikeTrapWood_idle.png", "spikeTrapWood_attack.png",
  "spikeTrapBase.png", "spikeTrapSpike_idle.png", "spikeTrapSpike_attack.png", "bed.png",
  // the slime sword (made at the Glurch statue) and the statues' emissive layers
  "sword_slime.png",
  "slimeBossStatue_emissive.png", "slimeBossStatue_top_emissive.png", "slimeBossStatue_ground_emissive.png",
];
// Files picked up by name pattern (their count varies): the character palettes
// [data: Data/ReplacementColorDataBlock/*Colors/*.asset], the hair shade sheets and the female body
export const OPTIONAL_PATTERNS: RegExp[] = [
  /^(BodySkin|EyeSkin|HairSkin|HairShade|ShirtSkin|PantsSkin)ReplacementColor\w*\.asset$/,
  /^miner_hairshade\d+\.png$/i,
  /^MinerFemale_(skin|shirt|eyes)\.png$/,
];
// The palette data the character needs [data: SourceColorDataBlock and
// ReplacementColorCollectionDataBlock]: each kind's source colors and its ordered list of palettes
export const PALETTE_KINDS = ["BodySkin", "EyeSkin", "HairSkin", "HairShade", "ShirtSkin", "PantsSkin"] as const;

// ---------- Item icons [data] ----------
// Each item's icon, found by following the game's data: the item's data file -> its prefab ->
// the prefab's "icon" sprite -> that sprite's sheet and rectangle. [sheet, x, y, width, height],
// measured in pixels from the sheet's top-left. The sheets are read from the player's own files.
// Packed loot atlases have a content hash at the end of their file names that can change between
// game versions, so those are matched by the start of the name (ICON_SHEET_PREFIXES).
export const ICON_SHEET_PREFIXES = [
  "sactx-0-256x128-Uncompressed-LootSprites-Materials",
  "sactx-0-512x512-Uncompressed-LootSprites-Armor",
  "sactx-0-128x128-Uncompressed-LootSprites-Plants",
  "sactx-0-256x128-Uncompressed-LootSprites-Buildings",
  "sactx-0-256x128-Uncompressed-ui", // the packed UI atlas (inventory panel, button icons)
];
// atlases read when present (the game runs without them; their items just have no icon)
export const OPTIONAL_ICON_PREFIXES = ["sactx-0-512x256-Uncompressed-LootSprites-Equipment", "sactx-0-256x256-Uncompressed-Lootsprites-1.0",
  "sactx-0-128x128-DXT5_BC3-IngameButtonHints",
  // block icons (Dirt Block etc.), building icons (Wood Wall, Wood Bridge) and the environment atlas
  // (digging spots) [data: each prefab's icon / SpriteObject sprite]
  "sactx-0-256x128-Uncompressed-LootSprites-Blocks", "sactx-0-256x256-Uncompressed-LootSprites-Base Building",
  "sactx-0-512x512-Uncompressed-environment"];
const IBH = "sactx-0-128x128-DXT5_BC3-IngameButtonHints";
export const ICON_SHEETS = ["lootsprites_0.png", "pickaxeWood.png", "pickaxe.png", "pickaxe_tin.png", "sword_copper.png", "sword_tin.png",
  // UI sheets (see UI_SPRITES)
  "health_bar_expandable.png", "hunger_meter_expandable.png", "health_bar_divider.png", "crafting_ui_hand.png",
  "trashcan_ui.png", "quicktrash_item.png", "equipment_slot_silhouettes.png", "32x32_map_border.png", "FlareElements_0.png",
  "crafting_ui_tabs.png", "window_tab_icons.png", "gearset_icons.png", "tab_ui.png",
  // world objects
  "gravestone_.png"];
// ---------- UI pieces [data] ----------
// From the game's sprite data: [sheet, x, y, width, height, left, top, right, bottom], where the
// last four are the sprite's stretch borders (edges that keep their size when the piece is
// resized). Positions are from the sheet's top-left.
export const UI_SPRITES: Record<string, [string, number, number, number, number, number, number, number, number]> = {
  // equipment slot silhouettes [data: equipment_slot_silhouettes sprites]
  silHelm: ["equipment_slot_silhouettes.png", 0, 0, 16, 16, 0, 0, 0, 0],
  silChest: ["equipment_slot_silhouettes.png", 16, 0, 16, 16, 0, 0, 0, 0],
  silPants: ["equipment_slot_silhouettes.png", 0, 16, 16, 16, 0, 0, 0, 0],
  silNecklace: ["equipment_slot_silhouettes.png", 16, 16, 16, 16, 0, 0, 0, 0], // _3
  silRing: ["equipment_slot_silhouettes.png", 32, 16, 16, 16, 0, 0, 0, 0], // _4
  silOffhand: ["equipment_slot_silhouettes.png", 32, 0, 16, 16, 0, 0, 0, 0], // _5
  silBag: ["equipment_slot_silhouettes.png", 48, 0, 16, 16, 0, 0, 0, 0], // _6
  silPet: ["equipment_slot_silhouettes.png", 48, 16, 16, 16, 0, 0, 0, 0], // _7
  silLantern: ["equipment_slot_silhouettes.png", 64, 0, 16, 16, 0, 0, 0, 0], // _8
  // character window tabs [data: crafting_ui_tabs_T0/T1 (pivot 0.5, 0.2217), window_tab_icons_0-2,
  // gearset_icons_0-2, tab_ui_0 (stats button), tab_ui_2 (its icon)]
  tabT0: ["crafting_ui_tabs.png", 0, 0, 18, 18, 0, 0, 0, 0],
  tabIconCharacter: ["window_tab_icons.png", 0, 0, 12, 12, 0, 0, 0, 0],
  tabIconSkills: ["window_tab_icons.png", 12, 0, 12, 12, 0, 0, 0, 0],
  gearIcon0: ["gearset_icons.png", 0, 0, 10, 10, 0, 0, 0, 0],
  gearIcon1: ["gearset_icons.png", 10, 0, 10, 10, 0, 0, 0, 0],
  gearIcon2: ["gearset_icons.png", 20, 0, 10, 10, 0, 0, 0, 0],
  statsTab: ["tab_ui.png", 0, 0, 24, 12, 2, 2, 2, 2],
  statsIcon: ["tab_ui.png", 24, 8, 8, 8, 0, 0, 0, 0],
  // trash can [data: TrashCanUI > Background trashcan_ui_8, trashCanIcon trashcan_ui_3, lid trashcan_ui_6]
  trashBg: ["trashcan_ui.png", 24, 33, 10, 10, 4, 4, 4, 4],
  trashIcon: ["trashcan_ui.png", 24, 17, 16, 16, 0, 0, 0, 0],
  trashLid: ["trashcan_ui.png", 40, 17, 16, 16, 0, 0, 0, 0],
  // the can while something is in the trash slot [data: trashCanIconFull = trashcan_ui_7]
  trashFull: ["trashcan_ui.png", 2, 36, 16, 16, 0, 0, 0, 0],
  // the salvage and repair window [data: SalvageAndRepairUI sprites]
  salvPanel: ["crafting_ui_hand.png", 56, 0, 32, 32, 8, 8, 8, 8], // crafting_ui_hand_11
  salvButton: ["character_customization_ui.png", 32, 16, 16, 16, 7, 3, 7, 3], // character_customization_ui_6
  salvIcon: ["salvage_icons.png", 0, 12, 24, 12, 0, 0, 0, 0], // salvage_icons_1
  toggleUp: ["crafting_ui_hand.png", 32, 16, 16, 16, 2, 2, 2, 2], // crafting_ui_hand_2
  toggleDown: ["crafting_ui_hand.png", 32, 0, 16, 16, 2, 2, 2, 2], // crafting_ui_hand_1
  repairIcon: ["crafting_ui_toolbox.png", 32, 32, 16, 16, 0, 0, 0, 0], // crafting_ui_toolbox_7
  reinforceUp: ["enhancement_UI.png", 16, 16, 16, 16, 0, 0, 0, 0], // enhancement_UI_1
  reinforceDown: ["enhancement_UI.png", 16, 0, 16, 16, 0, 0, 0, 0], // enhancement_UI_0
  reinforceIcon: ["enhancement_UI.png", 32, 16, 16, 16, 0, 0, 0, 0], // enhancement_UI_3
  // the Stone crafting theme's slot (used by the station's slots) [data: UIManager craftingUIThemes[1]:
  // inventorySlotBackground crafting_ui_hand_12, dark background (0.051, 0.122, 0.196, 0.73)]
  stoneSlot: ["crafting_ui_hand.png", 56, 32, 8, 8, 1, 1, 1, 1],
  // the toggles' icons while switched on [data: RepairToggle.repairOnSprite]
  repairIconOn: ["crafting_ui_toolbox.png", 48, 32, 16, 16, 0, 0, 0, 0], // crafting_ui_toolbox_8
  reinforceIconOn: ["enhancement_UI.png", 32, 0, 16, 16, 0, 0, 0, 0], // enhancement_UI_2
  grave: ["gravestone_.png", 0, 0, 10, 13, 0, 0, 0, 0],
  hpFrame: ["health_bar_expandable.png", 8, 0, 8, 16, 3, 6, 3, 6], // health_bar_expandable_1
  hpFill: ["health_bar_expandable.png", 0, 0, 8, 8, 1, 5, 1, 2], // health_bar_expandable_0
  foodFill: ["hunger_meter_expandable.png", 0, 0, 8, 4, 2, 0, 2, 0], // hunger_meter_expandable_0
  divider: ["health_bar_divider.png", 0, 0, 1, 6, 0, 0, 0, 0], // health_bar_divider
  panel: ["crafting_ui_hand.png", 0, 0, 32, 32, 9, 9, 9, 9], // crafting_ui_hand_0
  slot: ["crafting_ui_hand.png", 0, 32, 8, 8, 1, 1, 1, 1], // crafting_ui_hand_3
  slotSelected: ["crafting_ui_hand.png", 8, 32, 8, 8, 1, 1, 1, 1], // crafting_ui_hand_4
  hungerFrame: ["hunger_meter_expandable.png", 0, 8, 6, 6, 2, 0, 2, 0], // hunger_meter_expandable_2
  invSlotFrame: ["crafting_ui_hand.png", 88, 32, 8, 8, 1, 1, 1, 1], // crafting_ui_hand_18 (tinted orange in the slot prefab)
  hoverBorder: ["crafting_ui_hand.png", 48, 0, 8, 8, 3, 3, 3, 3], // crafting_ui_hand_9
  selectMarker: ["crafting_ui_hand.png", 88, 0, 8, 8, 3, 3, 3, 3], // crafting_ui_hand_15
  invPanel: ["sactx-0-256x128-Uncompressed-ui", 99, 91, 16, 16, 8, 6, 7, 9], // hot_bar_border
  buttonBg: ["trashcan_ui.png", 35, 33, 10, 10, 4, 4, 4, 4], // trashcan_ui_9
  iconSort: ["sactx-0-256x128-Uncompressed-ui", 120, 112, 16, 16, 0, 0, 0, 0], // sort_inv
  iconStack: ["sactx-0-256x128-Uncompressed-ui", 84, 6, 16, 16, 0, 0, 0, 0], // quick_stackNearby
  iconLock: ["sactx-0-256x128-Uncompressed-ui", 138, 112, 16, 16, 0, 0, 0, 0], // lock_item_1
  iconTrash: ["quicktrash_item.png", 0, 0, 16, 16, 0, 0, 0, 0], // quicktrash_item_0
  // the torch's orange glow (Torch prefab > Glow: FlareElements2_0_0, a 256x256 cell of
  // FlareElements_0.png, tinted (1, 0.58, 0, 0.78), scale 0.3, 0.625 tiles up, TorchGlow material)
  torchGlow: ["FlareElements_0.png", 0, 0, 256, 256, 0, 0, 0, 0],
  // the item tooltip's frame (SlotHoverTooltip > Background: 32x32_map_border, borders 4)
  tooltipBorder: ["32x32_map_border.png", 0, 0, 32, 32, 4, 4, 4, 4],
  // key hints in the bottom-right corner [data: IngameButtonHintsUI; on_screen_icons_0-6]
  hintBag: [IBH, 52, 78, 24, 24, 0, 0, 0, 0],
  hintMap: [IBH, 78, 104, 24, 24, 0, 0, 0, 0],
  hintInteract: [IBH, 104, 104, 24, 24, 0, 0, 0, 0],
  hintClose: [IBH, 78, 78, 24, 24, 0, 0, 0, 0],
  hintPlace: [IBH, 0, 52, 24, 24, 0, 0, 0, 0],
  hintPickUp: [IBH, 104, 78, 24, 24, 0, 0, 0, 0],
  hintEat: [IBH, 26, 52, 24, 24, 0, 0, 0, 0],
  // the hotbar's row arrows and row indicator [data: ItemSlotsBar > hotBarSwapButtonsContainer:
  // hotbar_navigation_arrows_0-3, hotbarIndicator, crafting_ui_hand_20]
  hotbarUp: ["sactx-0-256x128-Uncompressed-ui", 157, 95, 8, 7, 0, 0, 0, 0],
  hotbarUpPressed: ["sactx-0-256x128-Uncompressed-ui", 167, 89, 8, 7, 0, 0, 0, 0],
  hotbarDown: ["sactx-0-256x128-Uncompressed-ui", 171, 98, 8, 7, 0, 0, 0, 0],
  hotbarDownPressed: ["sactx-0-256x128-Uncompressed-ui", 157, 86, 8, 7, 0, 0, 0, 0],
  hotbarIndicator: ["sactx-0-256x128-Uncompressed-ui", 84, 75, 1, 2, 0, 0, 0, 0],
  arrowMarker: ["crafting_ui_hand.png", 128, 0, 8, 8, 3, 3, 3, 3],
  // the mouse pointer (cursor_inv, recoloured by the cursor skin at load)
  pointer: ["sactx-0-256x128-Uncompressed-ui", 147, 94, 8, 8, 0, 0, 0, 0],
  // the placement cursor: blue when the item can go there, red when not, with its 9-sliced
  // padding frame 1.375 tiles wide [data: PlaceObjectSlot goodSprite / badSprite / padding]
  placeGood: ["cursor_placement.png", 16, 16, 16, 16, 0, 0, 0, 0],
  placeBad: ["cursor_placement.png", 32, 16, 16, 16, 0, 0, 0, 0],
  placePadGood: ["cursor_placement_padding.png", 16, 16, 16, 16, 3, 3, 3, 3],
  placePadBad: ["cursor_placement_padding.png", 32, 16, 16, 16, 3, 3, 3, 3],
};
// ---------- UI layout [data] ----------
// Positions and sizes from the game's UI (Global Objects (Main Manager) > UI Camera > IngameUI and
// the slot prefabs), in UI units: the screen is 30 units wide, (0, 0) is its center and +y is up.
export const UI_LAYOUT = {
  health: { x: -10.938, y: 6.812, frameW: 6.375, frameH: 0.469, fillW: 6.25, fillH: 0.375 },
  hunger: { x: -10.938, y: 6.188, frameDy: 0.106, frameW: 6.375, frameH: 0.3, fillDy: 0.1, fillW: 6.25, fillH: 0.2 },
  hotbarY: -7.241, // ItemSlotsBar
  slotSize: 1.25, // InventorySlotPlayer / RecipeSlot
  slotStep: 1.375, // slot size plus the gap between slots
  slotFill: { color: 0x33210d, alpha: 0.95 }, // the slot's tinted white background (0.2, 0.13, 0.05, 0.95)
  slotFrameTint: 0xffab59, // the slot frame's tint (1, 0.67, 0.35)
  countDx: 0.5, countDy: -0.438, // stack count position in a slot
  numberDx: 0.438, numberDy: 0.25, // hotkey number position in a slot
  // the bag starts with 2 rows of 10 under the hotbar (seen in the real game; bags add rows), so
  // its panel is 2 slot steps + the border tall [panel size worked out from the slot layout]
  // [decompiled: InventoryUI.UpdatePlayerInventoryBackground] body height = (rows - 1) x 1.375 + 0.25
  inventory: { y: -1, topRowH: 1.625, bodyDy: -2.4375, w: 14, bodyH: 3.0, firstRowDy: -1.75, rows: 2, buttonsX: -7.625, buttonsDy: -2.375, buttonStep: 1.0625 },
  craftTitle: { y: 3.63, w: 2.994, h: 0.75 },
  // crafting window centre x and bottom edge (units), from the real game's footage
  craftX: -4.7, craftBottom: 0.25,
  // the character window that opens with the inventory [data: IngameUI > CharacterWindow, positions
  // added up through its parents; shown by UIManager whenever the player's own inventory opens]
  character: {
    bg: { x: 4.21875, y: 3.1875, w: 5.5625, h: 6 }, // crafting_ui_hand_0
    // top tabs: background pivot point (sprite pivot 0.5, 0.2217) and icon centre; the souls tab only
    // shows once souls are unlocked (CharacterWindowUI)
    tabs: [{ x: 2.1875, y: 6.1875, iconX: 2.1875, iconY: 6.5, icon: "tabIconCharacter" }, { x: 3.375, y: 6.1875, iconX: 3.4375, iconY: 6.5, icon: "tabIconSkills" }],
    tabInactive: 0xb0b0b0, // CharacterWindowTab.inactiveColor (0.689, 0.689, 0.689), drawn behind the window
    // equipment preset tabs down the left side, rotated 90 degrees (PresetTabs)
    presets: [{ x: 1.4375, y: 4.4375 }, { x: 1.4375, y: 3.25 }, { x: 1.4375, y: 2.0625 }], presetIconDx: -0.375,
    // equipment slots (CharacterEquipment > root), each with its silhouette
    slots: [
      { x: 2.375, y: 5.25, sil: "silHelm" }, { x: 2.375, y: 3.875, sil: "silChest" }, { x: 2.375, y: 2.5, sil: "silPants" },
      { x: 4.0, y: 5.25, sil: "silNecklace" }, { x: 5.625, y: 5.25, sil: "silRing" }, { x: 5.625, y: 3.875, sil: "silRing" },
      { x: 4.0, y: 1.125, sil: "silOffhand" }, { x: 2.375, y: 1.125, sil: "silLantern" }, { x: 5.625, y: 2.5, sil: "silBag" },
      { x: 5.625, y: 1.125, sil: "silPet" },
    ],
    // the player shown in the window (PlayerRoot) over a dark box (crafting_ui_hand_3 over white_pixel
    // tinted (0.231, 0.153, 0.059))
    playerX: 4.0, playerY: 2.5, previewBg: { x: 4.0, y: 3.1875, w: 1.75, h: 2.625 }, previewFill: 0x3b270f,
    stats: { x: 6.59375, y: 4.5625, w: 0.4375, h: 2.625, iconX: 6.625 }, // StatsButton
  },
  // trash can left of the bag [data: TrashCanUI]
  trash: { bg: { x: -7.9375, y: -1.5, w: 1.625, h: 2.625 }, slotY: -1.0, iconY: -2.1875 },
  // key hints [data: IngameButtonHintsUI]: two rows anchored to the right edge (x is from the
  // centre of a 30-unit-wide screen), each visible button 1.5 units left of the one before; the
  // key name is centred 0.405 left and 0.54 below the icon
  hints: { topX: 13.9375, topY: -5.4375, bottomX: 13.9375, bottomY: -7.0625, step: -1.5, textDx: -0.405, textDy: -0.54, size: 1.5 },
  // hotbar row arrows and indicator [data: ItemSlotsBar > hotBarSwapButtonsContainer]
  hotbarSwap: { x: -7.4375, upY: -6.991, downY: -7.553, upMarkY: -6.960, downMarkY: -7.522, markW: 0.625, markH: 0.5625, indX: -6.938, indY: -7.241 },
};
export const ITEM_ICONS: Record<string, [string, number, number, number, number]> = {
  // [data: WallDirt/Clay/StoneBlockEntity icons] (the lootsprites_0 cells used before are the ground blocks')
  dirt: ["sactx-0-256x128-Uncompressed-LootSprites-Blocks", 54, 4, 16, 16],
  clay: ["sactx-0-256x128-Uncompressed-LootSprites-Blocks", 72, 58, 16, 16],
  stone: ["sactx-0-256x128-Uncompressed-LootSprites-Blocks", 54, 76, 16, 16],
  copper: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 108, 22, 16, 16],
  tin: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 144, 94, 16, 16],
  iron: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 108, 58, 16, 16],
  copperbar: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 18, 112, 16, 16],
  tinbar: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 18, 4, 16, 16],
  wood: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 90, 76, 16, 16],
  torch: ["lootsprites_0.png", 32, 96, 16, 16],
  // [data: SlimeBossCrystalEntity "Glurch Eye" icon lootsprites_112_0]
  glurcheye: ["lootsprites_0.png", 208, 96, 16, 16],
  mushroom: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 72, 58, 16, 16],
  meat: ["lootsprites_0.png", 224, 96, 16, 16],
  slime: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 0, 112, 16, 16],
  scrap: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 144, 58, 16, 16],
  workbench: ["lootsprites_0.png", 0, 64, 16, 16],
  furnace: ["sactx-0-256x128-Uncompressed-LootSprites-Buildings", 72, 76, 16, 16],
  anvil: ["lootsprites_0.png", 224, 32, 16, 16],
  tinbench: ["lootsprites_0.png", 32, 160, 16, 16],
  tinsword: ["sword_tin.png", 0, 0, 40, 40],
  woodpick: ["pickaxeWood.png", 0, 0, 40, 40],
  pickaxe: ["pickaxe.png", 0, 0, 40, 40],
  tinpickaxe: ["pickaxe_tin.png", 0, 0, 40, 40],
  sword: ["sword_copper.png", 0, 0, 40, 40],
  helm: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 72, 316, 16, 16],
  chestplate: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 54, 298, 16, 16],
  pants: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 180, 370, 16, 16],
  rootseed: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 18, 112, 16, 16],
  // [data: each item's entity prefab icon -> its Sprite asset rect]
  heartberry: ["lootsprites_0.png", 128, 32, 16, 16],
  heartberryseed: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 90, 58, 16, 16],
  glowtulip: ["lootsprites_0.png", 144, 64, 16, 16],
  glowtulipseed: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 54, 40, 16, 16],
  bombpepper: ["lootsprites_0.png", 144, 96, 16, 16],
  bombpepperseed: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 18, 40, 16, 16],
  fiber: ["lootsprites_0.png", 96, 64, 16, 16],
  mechpart: ["lootsprites_0.png", 304, 96, 16, 16],
  gemstone: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 36, 40, 16, 16],
  gold: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 126, 58, 16, 16],
  giantmushroom: ["sactx-0-128x128-Uncompressed-LootSprites-Plants", 108, 76, 16, 16],
  ironbar: ["sactx-0-256x128-Uncompressed-LootSprites-Materials", 144, 22, 16, 16],
  woodsword: ["sword_wood.png", 0, 0, 40, 40],
  woodhoe: ["hoe_wood.png", 0, 0, 40, 40],
  copperhoe: ["hoe_copper.png", 0, 0, 40, 40],
  watercan: ["sactx-0-512x256-Uncompressed-LootSprites-Equipment", 162, 42, 16, 16],
  woodhelm: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 18, 316, 16, 16],
  woodchest: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 180, 352, 16, 16],
  woodpants: ["sactx-0-512x512-Uncompressed-LootSprites-Armor", 108, 280, 16, 16],
  copperbench: ["lootspritesAnimalUpdate.png", 0, 64, 16, 16],
};

// ---------- Player animation [data: AnimationClip/Miner*.anim and the Player prefab] ----------
// Body frames are cells of the 26x26 character sheets (column, row from the top). Times are in
// clip seconds. Offsets are game pixels with +y up (as in Unity), relative to the body's center,
// which sits 11 px (SROffset 0.6875 units) above the player's position. "carry" is where the held
// item hangs (CarryableSprite), "rot" its rotation in degrees (counter-clockwise), "item" the
// cell of the item's 40x40 swing sheet (column, row from the top). Each track holds a key until
// the next one. Facing left mirrors the side clips (XScaler).
export type AnimKey<T> = [number, T];
export type PlayerClip = {
  length: number; loop: boolean;
  body: AnimKey<[number, number]>[];
  bob?: AnimKey<number>[];
  carry: AnimKey<[number, number]>[];
  rot?: AnimKey<number>[];
  item?: AnimKey<[number, number]>[];
};
export const BODY_OFFSET_Y = 11; // SROffset y 0.6875 units
const runBob: AnimKey<number>[] = [[0, 0], [0.25, 1], [0.5, 2], [0.75, 0], [1, 1], [1.25, 2]];
const row = (r: number): AnimKey<[number, number]>[] => [0, 1, 2, 3, 4, 5].map((c) => [c * 0.25, [c, r]]);
export const PLAYER_ANIM: Record<string, Record<"D" | "R" | "U", PlayerClip>> = {
  idle: {
    D: { length: 1, loop: true, body: [[0, [0, 0]]], carry: [[0, [-5, -1]]] },
    R: { length: 1, loop: true, body: [[0, [1, 0]]], carry: [[0, [-3, -1]]] },
    U: { length: 1, loop: true, body: [[0, [2, 0]]], carry: [[0, [5, 0]]] },
  },
  // MinerRun*: 6 frames 0.25 s apart; the animator plays it 2.5x faster while walking
  // (CalculateAnimationSpeedSystem: speed = 1 + 1.5 * input length), so 10 frames a second
  run: {
    D: { length: 1.5, loop: true, body: row(1), bob: runBob, carry: [[0, [-5, 0]], [0.25, [-4, 1]], [0.75, [-5, 0]], [1, [-5, 1]]] },
    R: { length: 1.5, loop: true, body: row(2), bob: runBob, carry: [[0, [-3, 0]], [0.25, [-2, 1]], [0.75, [-3, 0]], [1, [-4, 1]]] },
    U: { length: 1.5, loop: true, body: row(3), bob: runBob, carry: [[0, [5, 0]], [0.25, [5, 1]], [0.75, [5, 0]], [1, [5, 1]]] },
  },
  // MinerSwing*: one swing, 1/6 s
  swing: {
    D: { length: 1 / 6, loop: false, body: [[0, [0, 0]], [0.033, [0, 4]], [0.117, [1, 4]]],
      carry: [[0, [-7, 0]], [0.017, [-7, -1]], [0.033, [-7, -8]], [0.083, [-8, -8]], [0.1, [-5, -8]], [0.117, [-3, -5]]],
      rot: [[0, 0], [0.033, 90]], item: [[0, [0, 0]], [0.033, [0, 2]], [0.083, [1, 0]], [0.1, [2, 0]], [0.117, [0, 1]], [0.133, [1, 1]]] },
    R: { length: 1 / 6, loop: false, body: [[0, [3, 4]], [0.033, [2, 4]], [0.117, [3, 4]]],
      carry: [[0, [4, 2]], [0.017, [6, 2]], [0.033, [7, 4]], [0.05, [8, 4]], [0.1, [9, -3]], [0.117, [6, -6]], [0.133, [5, -6]]],
      rot: [[0, 0]], item: [[0, [0, 2]], [0.033, [1, 2]], [0.083, [1, 0]], [0.1, [2, 0]], [0.117, [0, 1]], [0.133, [1, 1]]] },
    U: { length: 1 / 6, loop: false, body: [[0, [2, 0]], [0.033, [4, 4]], [0.117, [5, 4]]],
      carry: [[0, [6, -2]], [0.017, [7, -2]], [0.033, [7, -1]], [0.083, [7, 3]], [0.1, [3, 0]]],
      rot: [[0, 0], [0.033, 90]], item: [[0, [0, 0]], [0.033, [1, 2]], [0.083, [1, 0]], [0.1, [2, 0]], [0.117, [0, 1]], [0.133, [1, 1]]] },
  },
  // MinerSwingAnticipation*: raising the tool before the next swing (looped at 14 frames a second)
  windup: {
    D: { length: 0.2857, loop: false, body: [[0, [0, 0]], [0.071, [6, 4]]], carry: [[0, [-5, 0]], [0.071, [-5, 4]], [0.143, [-5, 5]]],
      item: [[0, [0, 0]], [0.071, [1, 2]], [0.143, [0, 2]]] },
    R: { length: 0.2857, loop: false, body: [[0, [1, 0]], [0.071, [7, 4]]], carry: [[0, [-4, 0]], [0.071, [-7, 4]], [0.143, [-7, 5]]],
      item: [[0, [0, 0]], [0.071, [1, 2]], [0.143, [0, 2]]] },
    U: { length: 0.2857, loop: false, body: [[0, [2, 0]], [0.071, [8, 4]]], carry: [[0, [6, -2]], [0.071, [7, 0]], [0.143, [6, -1]]],
      item: [[0, [0, 0]], [0.071, [1, 2]]] },
  },
};
export const keyAt = <T>(keys: AnimKey<T>[] | undefined, t: number, fallback: T): T => {
  if (!keys || !keys.length) return fallback;
  let v = keys[0][1];
  for (const [kt, kv] of keys) if (t + 1e-6 >= kt) v = kv; else break;
  return v;
};
// Where a held block or material is drawn (PlaceItemSprite, relative to CarryableSprite) [data]
export const PLACE_ITEM_OFFSET: [number, number] = [-2, -1];

export const MUSIC_VOLUME = 0.25;
export const SFX_VOLUME = 0.6;

// ---------- Tile and item definitions ----------
// Values marked [wiki] come from player-run Core Keeper wikis and guides; values marked [guess]
// were not in any source I could find and are my own estimates. Tune the guesses freely.
export const AIR = 0, DIRT = 1, COPPER = 2, CLAY = 3, TIN = 4, TORCH = 5, CORE = 6, MUSHROOM = 7, CHEST = 8;
export const ROOT = 9, WORKBENCH = 10, FURNACE = 11, ANVIL = 12, STONE = 13, IRON = 14, TINBENCH = 15;
// water and chasms from the game's generator (one tile kind for now: you can't walk into either)
export const WATER = 16;
// Objects the game's environment spawn rules place on the floor (see envspawn.ts). Each is a
// tile here so it saves, blocks and breaks like the other placed things. Objects bigger than one
// tile take their anchor tile (the game's object position, its south-west tile) plus ENV_FILL
// tiles over the rest of their footprint.
// [data: WoodenDestructibleEntity / LargeWoodenDestructibleEntity1-3: objectID 5611, variation 0-3,
// prefabTileSize 1x1 / 2x1 / 2x2 / 1x2, health 2, loot table 42 (small) or 43 (large)]
export const CRATE = 17, CRATE_LONG = 18, CRATE_LARGE = 19, CRATE_TALL = 20;
// [data: HeartBerryPlantEntity 8002, GlowingTulipPlantEntity 8005, BombPepperPlantEntity 8008: health 3]
export const HEARTBERRY_PLANT = 21, TULIP_PLANT = 22, PEPPER_PLANT = 23;
// [data: CopperOreBoulderEntity 2200, 2x2; GiantMushroomEntity 5501, 2x2 footprint, health 10]
export const COPPER_BOULDER = 24, GIANT_MUSHROOM = 25;
export const ENV_FILL = 26;
// [data: CopperWorkBenchEntity] the copper workbench, made at the basic workbench
export const COPPERBENCH = 27;
// [data: CookingPotEntity 4013, AlchemyTableEntity 4008, both 1x1]
export const COOKINGPOT = 28, ALCHEMY = 29;
// [data: SalvageAndRepairStationEntity 4025, 1x1, made at the basic workbench from 5 wood + 5 copper bars]
export const SALVAGE = 30;
// [data: ChestEntity "InventoryChest" 100, 1x1, 6x3 = 18 slots, 5 wood at the basic workbench;
// TinAnvil 4020, 1x1, 8 tin bars at the tin workbench]
export const STORAGE = 31, TINANVIL = 32;
export const STORAGE_SLOTS = 18, STORAGE_COLS = 6;
// Building and the ground layer:
// HOLE: ground dug out with a shovel (no ground left: you can't walk there, like a pit)
// [decompiled: PlayerAttackSystem.DamageFromShovel damages the ground tile (tileType 46)]
// WOODWALL [data: WallWoodBlockEntity tileType 35 tileset 5 (BaseBuildingWood), 150 health, reduction 1]
// WOODDOOR [data: WoodDoorEntity 1x1, health 2]; FENCE [data: WoodFenceEntity tileType 66, health 10]
// WOODSPIKES / SPIKES [data: WoodSpikeTrapEntity damage 24, SpikeTrapEntity damage 56, health 2]
// BED [data: BedEntity 1x2, health 2]; DIGSPOT [data: DiggingSpotEntity objectID 5530, loot table 50]
export const HOLE = 33, WOODWALL = 34, WOODDOOR = 35, FENCE = 36, WOODSPIKES = 37, SPIKES = 38, BED = 39, DIGSPOT = 40;
// [data: SlimeBossChestEntity "GlurchChest" objectID 171, prefabTileSize 2x1, inventory 12 x 3, world
// sprite bossChestGlurch.png (32x16); decompiled: DropLootSystem.DropBossChestJob puts the boss's
// loot in it where the boss died]
export const GLURCH_CHEST = 41;
// slots and columns of each chest kind
export const CHEST_KINDS: Record<number, { slots: number; cols: number }> = {
  [STORAGE]: { slots: STORAGE_SLOTS, cols: STORAGE_COLS },
  [GLURCH_CHEST]: { slots: 36, cols: 12 },
};
// Floors lie on the ground under everything else (a separate layer, saved with the world)
// [data: WoodFloorEntity tileType 64 tileset 5; WoodBridgeEntity tileType 65 tileset 5; both health 2,
// at most 1 damage a hit]
export const FLOOR_WOOD = 1, BRIDGE_WOOD = 2;
export const FLOOR_ITEM: Record<number, string> = { [FLOOR_WOOD]: "woodfloor", [BRIDGE_WOOD]: "woodbridge" };
// Ground blocks [data: GroundDirt/Clay/StoneBlockEntity tileType 46, 60 / 120 / 180 health], by zone
export const GROUND_HP = [60, 120, 180];
export const GROUND_ITEM = ["grounddirt", "groundclay", "groundstone"];
// Shovels [data: Wood/Copper/TinShovelEntity: DiggingIncrease 20 / 30 / 41, WeaponDamage 15 / 22 / 36].
// A dig deals only the Digging value [decompiled: EntityUtility.CalculateDamage, isDigging].
export const SHOVELS: Record<string, number> = { woodshovel: 20, coppershovel: 30, tinshovel: 41 };
export const SPIKE_DAMAGE: Record<number, number> = { [WOODSPIKES]: 24, [SPIKES]: 56 };
export const SPIKE_COOLDOWN = 1.25; // [data: spike trap prefabs, cooldownAfterHit 1.25 for wood and iron]
export const DIGSPOT_LOOT = 50;
export const CRATES = new Set([CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL]);
export const PLANTS = new Set([HEARTBERRY_PLANT, TULIP_PLANT, PEPPER_PLANT]);
// footprint of each multi-tile object in tiles (x east, y south from the anchor's row going north)
export const ENV_SIZE: Record<number, [number, number]> = {
  [CRATE_LONG]: [2, 1], [CRATE_LARGE]: [2, 2], [CRATE_TALL]: [1, 2], [COPPER_BOULDER]: [2, 2], [GIANT_MUSHROOM]: [2, 2],
  [BED]: [1, 2], [GLURCH_CHEST]: [2, 1],
};
// ---------- Props from the game's rooms (see scenes.ts) ----------
// Each is a tile here, drawn with the object's own sprites. Values from each object's entity prefab
// and graphical prefab [data]: objectID, maxHealth, lootTableID, prefabTileSize; the SpriteObject's
// local position (x east, y up, z north, tiles); its SpriteAsset's sprites (the main one, then the
// variants) and pivots; RandomSpriteObjectManipulation's randomSpriteVariation / randomlyFlipX (the
// look comes from the object's position, see scenes.ts propLook); blocking = the collider is on
// layer DefaultCollider / DefaultLowCollider / DefaultLowTrigger (PhysicsLayerID; stalagmites, grass,
// bushes, bones and floor tiles are on non-blocking layers). Sprites that lie on the floor (rotated
// 90 degrees in the prefab) are "flat". No health = can't be broken.
export type PropDef = {
  name: string; files: string[]; pivots: [number, number][]; x: number; y: number; z: number;
  flat?: boolean; randomVariant?: boolean; randomFlip?: boolean; blocking: boolean; hp?: number; loot?: number;
  size?: [number, number];
  // each sprite has an emissive layer (name_emissive.png), added over the light map with the
  // SpriteObject's emissiveColor
  emissive?: boolean;
  // the main sprite is a strip of animation frames (the first is shown) / a rectangle of an atlas
  frames?: number; rect?: [number, number, number, number];
  // more sprite parts drawn with the main one
  parts?: { files: string[]; pivots: [number, number][]; x: number; y: number; z: number; flat?: boolean; emissive?: boolean; frames?: number; rect?: [number, number, number, number] }[];
};
export const emissiveOf = (f: string) => f.replace(/\.png$/, "_emissive.png");
const seq = (base: string, n: number) => [`${base}.png`, ...Array.from({ length: n - 1 }, (_, i) => `${base}_${i + 2}.png`)];
export const ANCIENT_POT = 42, STALAGMITE = 43, CAVELING_FLOOR = 44, CAVELING_FLOOR_DARK = 45, CAVELING_POT = 46, BUSH = 47;
export const TALL_GRASS = 48, STONE_PILLAR = 49, SLIME_SMALL = 50, SLIME_MEDIUM = 51, SLIME_LARGE = 52, CLAY_POT = 53;
export const HIVE_GROWTH = 54, NATURE_BONES = 55;
// caveling short walls: one tile per piece (B, T, L, R, BL, BR, TL, TR) [data: CavelingShortWall*Entity
// objectID 5708, health 10, layer DefaultLowTrigger; sprites cavelingSmallWall<piece>, flat]
export const SHORT_WALL_PIECES = ["B", "T", "L", "R", "BL", "BR", "TL", "TR"] as const;
export const SHORT_WALL0 = 56; // 56..63
export const PROPS: Record<number, PropDef> = {
  // AncientDestructibleEntity 5520: health 10, loot table 40; its sprites glow [data: AncientDestructible.prefab emissiveColor (1, 1, 1)]
  [ANCIENT_POT]: { name: "Ancient pot", files: seq("ancientDestructible", 14), x: 0, y: 0.3125, z: -0.25, randomVariant: true, randomFlip: true, blocking: true, hp: 10, loot: 40, emissive: true,
    pivots: [[0.5, 0.25], [0.5, 0.33333334], [0.5, 0.30769232], [0.5, 0.22222222], [0.5, 0.25], [0.46153846, 0.23529412], [0.5, 0.30769232], [0.5, 0.2857143], [0.5, 0.30769232], [0.5, 0.30769232], [0.5, 0.30769232], [0.5, 0.2857143], [0.5, 0.33333334], [0.5, 0.25]] },
  // StalagmiteEntity / StalagmiteStoneEntity / StalagmiteTreeEntity 5610: no health, non-blocking.
  // Its sprite sits 3.3125 tiles below the ground [data: Stalagmite.prefab; decompiled: Stalagmite.cs
  // only sets a glow], at the bottom of the pit it's placed in, so rooms leave it out (see worldgen
  // cellStamp); this entry only keeps its art and numbers
  [STALAGMITE]: { name: "Stalagmite", files: seq("stalagmite_dirt", 3), x: 0, y: 0, z: 0, randomVariant: true, randomFlip: true, blocking: false,
    pivots: [[0.5, 0.048780486], [0.53846157, 0.06666667], [0.5, 0.11111111]] },
  // CavelingFloorTileEntity 5700 / CavelingFloorTileDarkEntity 5710: health 2, flat at y 0.01
  [CAVELING_FLOOR]: { name: "Caveling floor tile", files: seq("cavelingFloorTile", 4), x: 0, y: 0.01, z: 0, flat: true, randomVariant: true, blocking: false, hp: 2, pivots: [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  [CAVELING_FLOOR_DARK]: { name: "Caveling floor tile", files: seq("cavelingFloorTileDark", 4), x: 0, y: 0.01, z: 0, flat: true, randomVariant: true, blocking: false, hp: 2, pivots: [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  // CavelingPotEntity 5702: health 20, loot table 450
  [CAVELING_POT]: { name: "Caveling pot", files: seq("cavelingPot", 4), x: 0, y: 0.5625, z: -0.3125, randomVariant: true, randomFlip: true, blocking: true, hp: 20, loot: 450,
    pivots: [[0.5, 0.5], [0.36363637, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  // BushEntity 5619: health 1; TallGrassEntity 5620: health 2
  [BUSH]: { name: "Bush", files: seq("bush", 3), x: 0, y: 0, z: -0.1875, randomVariant: true, randomFlip: true, blocking: false, hp: 1, pivots: [[0.5, 0.1875], [0.5, 0.125], [0.5, 0.0625]] },
  [TALL_GRASS]: { name: "Tall grass", files: seq("tallGrass", 4), x: 0, y: 0, z: -0.1875, randomVariant: true, randomFlip: true, blocking: false, hp: 2, pivots: [[0.5, 0.03125], [0.5, 0.03125], [0.5, 0.03125], [0.5, 0.03125]] },
  // BrokenStonePillarEntity 5701: health 2; variation 0 shows the tall pillar
  [STONE_PILLAR]: { name: "Broken stone pillar", files: ["brokenStonePillar.png"], x: 0, y: 0.0625, z: -0.25, blocking: true, hp: 2, pivots: [[0.5, 0]] },
  // SlimeDestructSmall / Medium / LargeEntity 5602-5604: health 20 / 40 / 70, loot 10 / 31 / 31; large is 2x2
  [SLIME_SMALL]: { name: "Slime lump", files: ["slimeDestructible.png"], x: 0, y: 0.375, z: -0.25, blocking: true, hp: 20, loot: 10, pivots: [[0.5, 0.3846154]] },
  [SLIME_MEDIUM]: { name: "Slime lump", files: ["slimeDestructible_medium.png"], x: 0, y: 0.5625, z: -0.3125, blocking: true, hp: 40, loot: 31, pivots: [[0.5, 0.33333334]] },
  [SLIME_LARGE]: { name: "Slime lump", files: ["slimeDestructible_large.png"], x: 0.5, y: 0.5, z: -0.3125, blocking: true, hp: 70, loot: 31, size: [2, 2], pivots: [[0.5, 0.25925925]] },
  // ClayPotEntity 5722: health 20, loot table 44; HiveDestructible1Entity 5609: health 2, loot 23
  [CLAY_POT]: { name: "Clay pot", files: seq("clayPot", 4), x: 0, y: 0.5625, z: -0.3125, randomVariant: true, blocking: true, hp: 20, loot: 44,
    pivots: [[0.5, 0.42857143], [0.5, 0.46666667], [0.5, 0.5], [0.54545456, 0.3846154]] },
  [HIVE_GROWTH]: { name: "Hive growth", files: seq("hiveGrowth", 2), x: 0, y: 0.5, z: -0.3125, randomVariant: true, randomFlip: true, blocking: true, hp: 2, loot: 23, pivots: [[0.5, 0.4375], [0.5, 0.4375]] },
  // NatureBonesEntity 5615: health 2, flat (the small bones)
  [NATURE_BONES]: { name: "Bones", files: seq("natureBones", 5), x: 0, y: 0.015, z: 0, flat: true, randomVariant: true, randomFlip: true, blocking: false, hp: 2,
    pivots: [[0.41666666, 0.42857143], [0.54545456, 0.5], [0.44444445, 0.14285715], [0.46666667, 0.5714286], [0.46666667, 0.36363637]] },
  ...Object.fromEntries(SHORT_WALL_PIECES.map((p, i) => [SHORT_WALL0 + i, {
    name: "Caveling wall", files: [`cavelingSmallWall${p}.png`], x: 0, y: 0.021, z: 0, flat: true, blocking: true, hp: 10, pivots: [[0.5, 0.5]] as [number, number][],
  } satisfies PropDef])),
};
// The props read from the export by tools/extract-props.cjs (see propsData.ts): tiles 65 and up, in
// the generated list's order. Their object id and variation (for dungeons and environment spawns)
// and their entity name (for rooms) say which tile each becomes.
export const GEN_PROP0 = 65;
export const GEN_TILE_BY_OBJECT: Record<string, number> = {};
export const GEN_TILE_BY_ENTITY: Record<string, number> = {};
// the electrical props' electricity data, by tile (see electricity.ts)
export const ELEC_BY_TILE: Record<number, { entity: string; source: number; blocks: boolean; circuit: number; mode: number; dir: [number, number]; radius?: number }> = {};
const prettyName = (entity: string) => entity.replace(/Entity\d*$/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase())
  .replace(/ ([A-Z])/g, (_, c: string) => " " + c.toLowerCase());
GEN_PROPS.forEach((g, i) => {
  const tile = GEN_PROP0 + i;
  const [main, ...rest] = g.parts;
  PROPS[tile] = {
    name: prettyName(g.entity), files: main.files, pivots: main.pivots, x: main.x, y: main.y, z: main.z, flat: main.flat,
    randomVariant: g.randomVariant, randomFlip: g.randomFlip, blocking: g.blocking, hp: g.hp, loot: g.loot,
    size: g.size[0] > 1 || g.size[1] > 1 ? g.size : undefined, emissive: main.emissive, frames: main.frames, rect: main.rect,
    parts: rest.length ? rest : undefined,
  };
  GEN_TILE_BY_OBJECT[`${g.id}:${g.variation}`] ??= tile;
  GEN_TILE_BY_ENTITY[g.entity] = tile;
  if (g.elec) ELEC_BY_TILE[tile] = { entity: g.entity, ...g.elec };
});
// [data: PressurePlateEntity's shape is a trigger for stepping on it] walked over, not blocking
if (GEN_TILE_BY_ENTITY.PressurePlateEntity !== undefined) PROPS[GEN_TILE_BY_ENTITY.PressurePlateEntity].blocking = false;
for (const [id, p] of Object.entries(PROPS)) if (p.size) ENV_SIZE[Number(id)] = p.size;
export const PROP_FILES = [...new Set(Object.values(PROPS).flatMap((p) => [p, ...(p.parts ?? [])]).flatMap((p) => (p.emissive ? [...p.files, ...p.files.map(emissiveOf)] : p.files)))];
// Which tile a room's object becomes, by its entity data file (read at runtime for its data
// address). Objects not listed aren't in this edition yet and are left out of the room.
export const SCENE_OBJECT_TILES: Record<string, number> = {
  AncientDestructibleEntity: ANCIENT_POT, StalagmiteEntity: STALAGMITE, StalagmiteStoneEntity: STALAGMITE, StalagmiteTreeEntity: STALAGMITE,
  CavelingFloorTileEntity: CAVELING_FLOOR, CavelingFloorTileDarkEntity: CAVELING_FLOOR_DARK, CavelingPotEntity: CAVELING_POT,
  BushEntity: BUSH, TallGrassEntity: TALL_GRASS, BrokenStonePillarEntity: STONE_PILLAR,
  SlimeDestructSmallEntity: SLIME_SMALL, SlimeDestructMediumEntity: SLIME_MEDIUM, SlimeDestructLargeEntity: SLIME_LARGE,
  ClayPotEntity: CLAY_POT, HiveDestructible1Entity: HIVE_GROWTH, NatureBonesEntity: NATURE_BONES,
  ...Object.fromEntries(SHORT_WALL_PIECES.map((p, i) => [`CavelingShortWall${p}Entity`, SHORT_WALL0 + i])),
  // objects this edition already has
  WoodenDestructibleEntity: CRATE, LargeWoodenDestructibleEntity1: CRATE_LONG, LargeWoodenDestructibleEntity2: CRATE_LARGE,
  LargeWoodenDestructibleEntity3: CRATE_TALL, MushroomEntity: MUSHROOM, GiantMushroomEntity: GIANT_MUSHROOM,
  CompleteHeartBerryPlantEntity: HEARTBERRY_PLANT, CompleteGlowingTulipPlantEntity: TULIP_PLANT, DiggingSpotEntity: DIGSPOT,
  RootPlantEntity: ROOT, FurnaceEntity: FURNACE, WoodWorkBenchEntity: WORKBENCH, CookingPotEntity: COOKINGPOT, BedEntity: BED,
  // the rooms' chests are loot chests; [approximation: each kind (wood, copper, iron, ancient, hive)
  // is drawn and filled as this edition's world chest]
  ChestEntity: CHEST, CopperChestEntity: CHEST, IronChestEntity: CHEST, AncientChestEntity: CHEST, LockedCopperChestEntity: CHEST, HiveChestEntity: CHEST,
  ScarletChestEntity: CHEST,
  // [approximation: the decorative torch is drawn as the ordinary torch; it gives light the same way]
  DecorativeTorch1Entity: TORCH,
  TorchEntity: TORCH,
};
// [data: each entity's prefabTileSize / prefabCornerOffset] for mirroring rooms (1x1 when not listed)
export const SCENE_OBJECT_SIZE: Record<string, { size: [number, number]; corner: [number, number] }> = {
  SlimeDestructLargeEntity: { size: [2, 2], corner: [0, 0] }, LargeWoodenDestructibleEntity1: { size: [2, 1], corner: [0, 0] },
  LargeWoodenDestructibleEntity2: { size: [2, 2], corner: [0, 0] }, LargeWoodenDestructibleEntity3: { size: [1, 2], corner: [0, 0] },
  GiantMushroomEntity: { size: [2, 2], corner: [0, 0] }, BedEntity: { size: [1, 2], corner: [0, 0] },
};
// the generated props in rooms, by their entity data file
for (const [e, t] of Object.entries(GEN_TILE_BY_ENTITY)) {
  SCENE_OBJECT_TILES[e] ??= t;
  const s = PROPS[t].size;
  if (s) SCENE_OBJECT_SIZE[e] ??= { size: s, corner: [0, 0] };
}
// The rooms that can appear in the Underground, Clay Caves and Forgotten Ruins [data: every
// CustomSceneDataBlock with maxOccurrences above 0 whose biomesToSpawnIn has Slime, Larva or Stone]
export const SCENE_FILES = [
  "ClayAbandonedAutoMine", "ClayCamp", "ClayHiddenChest", "ClayHut", "ClayLake", "ClayMaw", "ClaySkullCamp", "ColossCicadaScene",
  "LargeShellScene", "LarvaTerritory", "LarvaTerritory1", "LarvaTerritory2", "AncientSquare", "CartScene", "DirtFishingLake",
  "DirtGraveyard", "DirtMushroomFarm", "DirtNatureHole", "DirtRuins1", "DirtRuins2", "DirtRuins3", "DirtRuins4", "DirtRuins5",
  "DirtRuins6", "DirtRuins7", "LakeWithFlowers", "MushroomsArea", "ParsecPalsScene", "RootLootRoom", "SandRuins",
  "SlimeTerritory1", "SmallIslands", "TurfHiddenChest", "TurfRuins", "AmberBoulderScene", "AncientMazeDestructible",
  "CarrockLake", "CavelingCampfire", "DestructiblesRiverScene", "GiantBridge", "LabyrinthScene", "StoneMaze",
  "ContributorSceneDakonHat", "ContributorSceneDaresielSword", "MelodyMuralSceneClay", "MelodyMuralSceneClay2",
  "MelodyMuralSceneDirt", "MelodyMuralSceneDirt2", "MelodyMuralSceneStone", "MelodyMuralSceneStone2", "PuzzleADirtT1Intro",
  "PuzzleBDirtT1Prox", "PuzzleCClay1T2Range", "PuzzleDClay2T2Traps", "PuzzleEStone1T2Rails", "PuzzleFStone2T2Grenade",
  "RacingTrack1", "RacingTrack2", "RacingTrack3", "SMClayAbandonedHut", "SMDirtCamp", "SMDirtCherryTree", "SMGoldOreScene",
  "SMHiveAbandonedHut", "SMOvergrownGrove", "SMPathwayHut", "SMStoneOasis", "SMStrollyCamp", "SMTurfOasis", "SMTurfPatch",
].map((n) => `${n}.asset`);
// Dungeons by biome [data: MainAuthoringData DungeonSpawnTable; each dungeon prefab's radius and
// largest room size; decompiled: DungeonSpawnTableConverter sorts each table by chance, and
// placementRadius = ceil(radius + largest room + 2) when the shape is defined by its rooms]
export const DUNGEON_TABLES: Record<number, { name: string; reach: number; chance: number }[]> = {
  1: [{ name: "SlimeArea", reach: 25, chance: 0.45 }, { name: "MeadowArea", reach: 34, chance: 0.55 }],
  2: [{ name: "BridgeArea", reach: 17, chance: 0.08 }, { name: "WoodRoom", reach: 21, chance: 0.099999994 }, { name: "RailwayRoom", reach: 21, chance: 0.099999994 },
    { name: "ClayCavelingArea", reach: 37, chance: 0.15 }, { name: "SmallLarvaHiveDungeon", reach: 42, chance: 0.22 }],
  3: [{ name: "StoneBridgeArea", reach: 17, chance: 0.07647058 }, { name: "MossArea", reach: 36, chance: 0.114705876 },
    { name: "WoodRoom", reach: 21, chance: 0.11470588 }, { name: "RailwayRoom", reach: 21, chance: 0.11470588 }, { name: "CavelingRuins", reach: 45, chance: 0.22941175 }],
};
// The dungeons themselves (see worldgen/dungeons.ts): each dungeon's prefab, the spawn templates its
// rooms and paths use (by the guid in each template's .meta file, which the browser isn't given), and
// the hand-built rooms some dungeons place [data: GameObject/<dungeon>.prefab, MonoBehaviour/*.asset(.meta),
// Data/CustomSceneDataBlock/Biome_Clay]
export const DUNGEON_NAMES = [...new Set(Object.values(DUNGEON_TABLES).flat().map((d) => d.name))];
export const DUNGEON_TEMPLATES: Record<string, string> = {
  "6d17cee47e619fe4ababfeb48fab75fe": "SlimeAreaTemplate", "2133bbc0ede87454f8a0ab4aa64031d7": "SlimeAreaWithWater",
  "8ef30f5815eb49648aee6e7ddc326995": "SlimePathTemplate", c90ed8b331f5f504ab980035c7ade710: "MeadowAreaMiddleCowTemplate",
  fb8db333658b1d349b3435f7476380b8: "MeadowAreaMiddleGoatTemplate", "96f13ce44c244b6479d85bd7a56405d6": "MeadowAreaTemplate",
  "407b1d4166467984ea7a33c1f302e05f": "MeadowPathTemplate", a0d390dbc910f7c479dbb389508ed639: "BridgePit",
  b3815f22534f6524bb9f690a0b94e62e: "BridgeChestPlatue", db9304b2b1fbbd34c9f3fe48f8344ae6: "BridgePlatue",
  e2c29763ba593574e99b996467a4ce58: "BridgePath", "4250fb4e996b19747a74b5360712288b": "WoodRoom",
  "90d6af829c1c7684f9f31f8be71cee98": "WoodPath", "30706f603942f9e41a9c34691626adb0": "RailwayRoom",
  "8c6b53aa847ceba48847d0ac09696f4b": "ClayCavelingRoomTemplate", "832aa250c57aa384da60e08f27d94177": "ClayPathTemplate",
  cd95b23c38af52142ab6ff52d010c241: "Entrance_0", fa618b7d99e0a644a8b44e9a1af7ec9a: "TreasureRoom_0",
  "8e39c1397c6daff4d8af757390cbe1be": "CocoonRoom_0", "96091b50a2a2fa748b6b22dc90263926": "WaterRoom_0",
  "0b2db02f7ba0bb04cbfcfd402a1ba397": "LarvaRoom_0", df47938daed7b5040baf1e81b5175cd4: "LarvaRoomWithCenterWalls_0",
  "5dff048777d88c542bcf98457c60154a": "CocoonRoomWithSlime_0", "38d2863f250c8a849993678d2c95bf94": "AcidLarvaRoom_0",
  "496cd596d861d164f9e8260b0a538277": "SpikeTrapRoom_0", aa64760f8181f4c49915f4f59eb53614: "Path_0",
  "770a18744bba62b49a18a541ab758cc5": "StoneBridgeChestPlatue", "972ffef882fddaa4ab778cd7d7295c19": "StoneBridgePlatue",
  b77592fb3bf98294199a3bb40bcaa488: "StoneBridgePath", e57a188997233fd49bc9f847be080036: "MossRoomTemplate",
  e72f61fbd4a26e24d96e4a8fc2295719: "MossSurroundingRoomTemplate", d5e567d1192c29a4098256dca777388e: "MossPathTemplate",
  "5261dea2cad4690458ca8c1c690d831f": "CavelingRuins", f44795f3f5a890a48b44d57b523a179f: "CavelingRuinEndRooms",
  d64cc95f179199a4db08c694830b3e6e: "CavelingRuinConnectingRooms", d59ae76194ef803499bba962363e5ab6: "CavelingRuinPaths",
};
export const DUNGEON_SCENE_FILES = [
  ...[1, 2, 3, 4].map((i) => `ClaySettlement${i}`), ...Array.from({ length: 11 }, (_, i) => `Railways${i + 1}`),
].map((n) => `${n}.asset`);
export const DUNGEON_FILES = [...DUNGEON_NAMES.map((n) => `${n}.prefab`), ...Object.values(DUNGEON_TEMPLATES).map((n) => `${n}.asset`), ...DUNGEON_SCENE_FILES];
// The tile layer a dungeon object id lays [data: each object's entity prefab tileType / tileset, by variation]
export const DUNGEON_LAYERS: Record<number, (v: number) => [number, number] | undefined> = {
  300: () => [35, 0], 301: () => [35, 1], 303: () => [35, 11], 320: () => [35, 5], 321: () => [35, 6], 357: () => [35, 35], 373: () => [35, 75],
  400: () => [46, 0], 401: () => [46, 1], 402: () => [46, 6], 406: () => [46, 11], 415: () => [46, 35], 416: () => [46, 54], 446: () => [46, 75],
  232: (v) => [126, v === 1 ? 6 : 0], 233: () => [33, 0], 231: () => [37, 0],
  4700: () => [64, 5], 4703: () => [65, 5], 4704: () => [64, 7], 4707: () => [65, 7],
  4750: (v) => { const s = [5, 15, 16, 17, 18, 19, 20, 21, 22, 37, 39, 38, 40, 61, 62][v]; return s === undefined ? undefined : [67, s]; },
  5505: () => [134, 1], 5510: () => [134, 11], 5511: () => [134, 0], 5647: () => [134, 75], 5512: () => [132, 0], 5513: () => [132, 6],
  5540: (v) => { const s = ({ 0: 0, 1: 1, 3: 11, 15: 75 } as Record<number, number>)[v]; return s === undefined ? undefined : [68, s]; },
  5542: (v) => [70, v === 8 ? 75 : 0],
};
// The tile a dungeon object id becomes here [data: objectID of each entity]; ids not listed (cows,
// goats, raptors, cocoons, meadow and moss plants, caveling furniture, spike traps...) aren't in this
// edition yet and are left out
export const DUNGEON_OBJECTS: Record<number, (v: number) => number | undefined> = {
  100: () => CHEST, 101: () => CHEST, 214: () => CHEST, 110: () => TORCH, 112: () => TORCH,
  4003: () => WORKBENCH, 4013: () => COOKINGPOT, 4770: () => WOODDOOR, 5520: () => ANCIENT_POT,
  5602: () => SLIME_SMALL, 5603: () => SLIME_MEDIUM, 5604: () => SLIME_LARGE,
  5611: (v) => [CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL][v] ?? CRATE,
  5700: () => CAVELING_FLOOR, 5701: () => STONE_PILLAR, 5702: () => CAVELING_POT, 5722: () => CLAY_POT,
  5609: (v) => (v === 0 ? HIVE_GROWTH : undefined), 5708: (v) => (v >= 0 && v < 8 ? SHORT_WALL0 + v : undefined),
};
// [data: prefabTileSize] of the dungeon objects bigger than one tile (for where they fit)
export const DUNGEON_OBJECT_SIZE: Record<number, (v: number) => [number, number]> = {
  5604: () => [2, 2], 5611: (v) => ([[1, 1], [2, 1], [2, 2], [1, 2]][v] as [number, number]) ?? [1, 1],
  5605: () => [2, 2], 5608: () => [2, 2], 5649: () => [2, 1], 5703: () => [2, 2], 5705: () => [2, 1], 5706: () => [2, 1],
  5709: () => [2, 2], 5712: () => [2, 2], 5718: () => [2, 2],
};
// The enemies dungeons place [data: SlimeEntity 3000, RedSlimeEntity 3008, LarvaEntity 3001;
// approximation: variation 1 (the hive larva) is the plain larva]
export const DUNGEON_ENEMIES: Record<number, string> = { 3000: "slime", 3008: "redslime", 3001: "larva" };
// items lying in dungeons and rooms [data: CavelingSkull 5010, SmallCavelingSkull 5028 have no
// graphical prefab: they are items, drawn as pickups]
export const DUNGEON_ITEMS: Record<number, string> = { 5010: "cavelingskull", 5028: "smallcavelingskull" };
// what rooms place by entity data file: a creature (filled in below from CREATURES) or "item:<id>"
export const SCENE_SPAWNS: Record<string, string> = {
  CavelingSkull: "item:cavelingskull", SmallCavelingSkull: "item:smallcavelingskull",
  // [approximation: the hive's big larva is drawn and fights as the big larva; the rooms' slime blobs as slimes]
  HiveBigLarvaEntity: "BigLarva", SlimeBlobEntity: "slime", AggressiveSlimeBlobEntity: "slime",
  // [data: ElectricalWireEntity tileType 62 tileset 4] wires lie on the floor as their own layer
  ElectricalWireEntity: "wire",
};
// [data: StartScene radius 16; SlimeBossScene radius 17; BossLarva roamDistance 200, roamDeviation 10]
export const START_SCENE_RADIUS = 16, GLURCH_SCENE_RADIUS = 17, BOSS_LARVA_RING = [200, 10];
// the rooms' stone-brick walls [data: WallDecorativeStoneBlockEntity objectID 302, tileType 35 tileset 7
// (BaseBuildingStone), 300 health, reduction 55]
export const STONEWALL = 64;
export const WALLS = new Set([DIRT, COPPER, CLAY, TIN, CORE, STONE, IRON, WOODWALL, STONEWALL]);
export const STATIONS = new Set([WORKBENCH, FURNACE, ANVIL, TINBENCH, COPPERBENCH, COOKINGPOT, ALCHEMY, SALVAGE, TINANVIL]);
export const isSolid = (id: number) => WALLS.has(id); // walls (drawn with the wall tileset)
// Which biome's wall art a wall uses, by what the wall is made of (not where it is), so a dirt
// block placed in the stone area still looks like dirt: 0 = dirt, 1 = clay, 2 = stone
// 3 = the BaseBuildingWood tileset (wood walls), 4 = BaseBuildingStone (stone-brick walls)
export const wallSetOf = (id: number) => id >= NAT_WALL0 && id < NAT_WALL0 + NAT_ARTS.length ? NAT_ART0 + id - NAT_WALL0 : (id === CLAY || id === TIN ? 1 : id === STONE || id === IRON ? 2 : id === WOODWALL ? 3 : id === STONEWALL ? 4 : 0);
// things you can't walk through (roots block you, as in the game; crates, boulders and the giant
// mushroom have colliders; plants don't)
export const isBlocking = (id: number) => WALLS.has(id) || STATIONS.has(id) || id === ROOT || id === WATER ||
  CRATES.has(id) || id === COPPER_BOULDER || id === GIANT_MUSHROOM || id === ENV_FILL || id === STORAGE || id === GLURCH_CHEST ||
  id === HOLE || id === FENCE || id === BED || !!PROPS[id]?.blocking;
export const FLECK: Record<number, number> = { [COPPER]: 0xd98a4a, [TIN]: 0xbfd0da, [IRON]: 0xd8c3a8 };

// Mining [data]: walls regain all their health 5 s after the last hit
// (healthIncreasePercentPerFiveSeconds 100, healDelayAfterLeavingCombat 5).
// CORRECTION [data]: the wall tiles are WallDirtBlockEntity / WallClayBlockEntity /
// WallStoneBlockEntity (tileType 35 = wall): 135 / 179 / 300 health with damage reduction 1 / 22 /
// 55. (The 60 / 120 / 180 used before belong to the Ground*BlockEntity floor tiles, tileType 46.)
// Each hit loses the reduction, so bare hands (20) can't scratch clay or stone and copper picks
// barely dent stone. Ore is an overlay tile (tileType 129, no health of its own) on a wall, so ore
// walls use the wall they sit in: copper in dirt, tin in clay, iron in stone.
export const WALL_HP: Record<number, number> = { [DIRT]: 135, [CLAY]: 179, [STONE]: 300, [COPPER]: 135, [TIN]: 179, [IRON]: 300, [WOODWALL]: 150, [STONEWALL]: 300 };
export const WALL_REDUCTION: Record<number, number> = { [DIRT]: 1, [CLAY]: 22, [STONE]: 55, [COPPER]: 1, [TIN]: 22, [IRON]: 55, [WOODWALL]: 1, [STONEWALL]: 55 };
// "This will take a while" / "forever" emotes when a wall needs this many hits or more [decompiled]
export const SLOW_HIT_COUNT = 12, FOREVER_HIT_COUNT = 30;
export const WALL_REGEN_DELAY = 5;
// Placed objects (torch, workbenches, furnace, anvil) [data: startHealth 2, maxDamagePerHit 1]
export const PLACED_HP = 2;

// Pickaxes [data: each pickaxe prefab]: "mining" is the Mining condition it gives while held,
// "melee" its WeaponDamage when you hit a creature with it.
export const PICKAXES = [
  { id: "tinpickaxe", mining: 83, melee: 44 }, // TinMiningPickEntity
  { id: "pickaxe", mining: 42, melee: 28 }, // CopperMiningPickEntity
  { id: "woodpick", mining: 15, melee: 18 }, // WoodMiningPickEntity
];
// Hitting a wall, root, ore or placed object [decompiled: EntityUtility.CalculateDamage]: the
// swing's damage is replaced by a flat 20 (playerBaseMiningDamage), then the Mining conditions are
// added (held pickaxe + mining skill level). Walls have no damage reduction, so bare hands mine
// too, just slowly (dirt 60 health = 3 hits).
export const TILE_BASE_DAMAGE = 20;
// A wall hit only gives mining XP when it deals at least 12 damage [decompiled: OnDamagingTile]
export const MINING_XP_MIN_DAMAGE = 12;
// Skill XP curve [decompiled: SkillExtensions]: the XP to reach level n is
// base * (1 - mul^n) / (1 - mul); the level you are at is the inverse of that.
export const SKILL_CURVE: Record<string, { base: number; mul: number }> = {
  mining: { base: 50, mul: 1.039572 },
  melee: { base: 30, mul: 1.02983 },
  running: { base: 200, mul: 1.0494 },
  vitality: { base: 2000, mul: 1.04943 },
  crafting: { base: 30, mul: 1.03706 },
};
export const skillLevelFromXp = (skill: string, xp: number) => {
  const c = SKILL_CURVE[skill];
  if (!c || xp <= 0) return 0;
  const lvl = Math.floor(Math.log(1 - (xp * (1 - c.mul)) / c.base) / Math.log(c.mul));
  return Math.max(0, Math.min(100, Number.isFinite(lvl) ? lvl : 100));
};
export const skillXpForLevel = (skill: string, lvl: number) => {
  const c = SKILL_CURVE[skill];
  return c ? Math.round((c.base * (1 - Math.pow(c.mul, lvl))) / (1 - c.mul)) : 0;
};
// Roots [player-sourced]: 3.89% chance for a root seed. Their wood comes from loot table 150
// (WoodRoot) when LootTableBank.asset is in the player's files.
// (Thorn roots always give 1 wood; they aren't in the world yet.)
export const ROOT_SEED_CHANCE = 0.0389;
// Big roots [data: WoodEntity, the bigRoot tile]: 10 health, so one hit at 20+ damage
export const ROOT_HP = 10;
// Every swing and punch: 0.4 s [decompiled: MeleeWeaponSlot.CalculateCooldown default and
// EquipmentSlot.AttackWithItem; kMeleeBaseCooldown]
export const SWING_TIME = 0.4;
// When the hit lands: the swing starts the cooldown at once, and the hit follows after
// min(cooldown, 1/15 s), half that for quickHit weapons [decompiled: QueueHitSystem.Attack hitDelay;
// the player's Anticipation state exists but nothing enters it in this build].
export const HIT_DELAY = 1 / 15;
// Melee hit area [decompiled: EquipmentSlot.GetHitCollider / GetCenterOfHitCollider / GetSizeOfHitCollider;
// data: each prefab's MeleeWeapon baseHitColliderSize, extraHitColliderReachSize, arcAngle, attackFXType,
// quickHit]. A box in the facing direction, `base + extra` long and `base * (1 + wide)` across (arc180/270
// widen it), centred (base + extra) / 2 ahead; swords (Arc 360) use a circle of radius base / 2 there.
// kind: "weapon" is ObjectType MeleeWeapon (it only hits roots, plants, crates and graves, never walls or
// placed objects: EvaluateCanOnlyHitCertainObjects); "sledge" hits every object in its area at once
// (DealDamageToObject's explosive/Sledge path); "tool" hits the one object nearest the aim point.
// No melee component (fists, blocks, food...) = a 1 x 1 box.
export type MeleeHitbox = { base: number; extra: number; wide: number; round: boolean; quick: boolean; kind: "weapon" | "sledge" | "tool" };
const TOOL_BOX: MeleeHitbox = { base: 1.5, extra: 0, wide: 0, round: false, quick: false, kind: "tool" };
const SWORD_BOX: MeleeHitbox = { base: 1.5, extra: 0, wide: 0, round: true, quick: false, kind: "weapon" };
const DAGGER_BOX: MeleeHitbox = { base: 1, extra: 0.25, wide: 0, round: false, quick: true, kind: "weapon" };
export const FIST_BOX: MeleeHitbox = { base: 1, extra: 0, wide: 0, round: false, quick: false, kind: "tool" };
export const MELEE_HITBOX: Record<string, MeleeHitbox> = {
  woodpick: TOOL_BOX, pickaxe: TOOL_BOX, tinpickaxe: TOOL_BOX,
  woodhoe: TOOL_BOX, copperhoe: TOOL_BOX, tinhoe: TOOL_BOX,
  woodshovel: TOOL_BOX, coppershovel: TOOL_BOX, tinshovel: TOOL_BOX,
  woodsword: SWORD_BOX, sword: SWORD_BOX, tinsword: SWORD_BOX, slimesword: SWORD_BOX,
  rustydagger: DAGGER_BOX, tindagger: DAGGER_BOX,
  coppersledge: { base: 1.4, extra: 0, wide: 1, round: false, quick: false, kind: "sledge" },
  tinaxe: { base: 1.5, extra: 0, wide: 1, round: false, quick: false, kind: "weapon" },
};
// The aim point: the mouse's ground position, at most 0.95 tiles from you, if it is within 110 degrees
// of where you face; else 0.6 tiles straight ahead [decompiled: PlayerController.CalculateTargetHitPosition].
export const AIM_MAX = 0.95, AIM_DEFAULT = 0.6, AIM_ANGLE = 110;
// Glurch's body [data: SlimeBossEntity physics shape: sphere, radius 2.4]
export const BOSS_BODY_R = 2.4;

// Melee [data: weapon prefabs' WeaponDamage]. Every hit on a creature then rolls within +-10%
// (EntityUtility.GetDamageMinMax).
export const SWORD_DAMAGE = 50; // CopperSwordEntity
export const TIN_SWORD_DAMAGE = 98; // TinSwordEntity
// every weapon's WeaponDamage [data: WoodSwordEntity 33, WoodHoeEntity 19, CopperHoeEntity 28]
export const WEAPON_DAMAGE: Record<string, number> = { woodsword: 33, sword: SWORD_DAMAGE, tinsword: TIN_SWORD_DAMAGE, woodhoe: 19, copperhoe: 28,
  // [data: SlimeSword WeaponDamage 99 (level 6, damageMultiplier 0.85 already applied), cooldown 0.4]
  slimesword: 99,
  // [data: TinHoeEntity 46; shovels' WeaponDamage 15 / 22 / 36]
  tinhoe: 46, woodshovel: 15, coppershovel: 22, tinshovel: 36 };
// Farming [decompiled: HoeSlot, WaterCanSlot, PlantsGrowingSystem, PugFlora.WateredGroundSystem]
export const HOES = new Set(["woodhoe", "copperhoe", "tinhoe"]);
export const HOE_COOLDOWN = 0.4; // HoeSlot.DIG_COOLDOWN
export const WATER_CAN_COOLDOWN = 0.35; // WaterCanSlot.PlaceItem
// [data: WaterCanEntity maxFullness 100; FullWaterCanEntity is what the workbench makes]: each
// watering uses 5, refilled from water
export const WATER_CAN_MAX = 100, WATER_PER_USE = 5;
// watered ground dries 600 s after it was last watered (WateredGroundTimerCD)
export const WATERED_SECONDS = 600;
// Crops grow only on watered ground (GrowTimerUpdateJob runs only WithAll HasWateredGroundTagCD).
// [data: HeartBerrySeedEntity highestStage 1, timeBetweenStages 120: the seed grows once, then
// turns into its plant (turnsIntoPlantID); HeartBerryPlantEntity highestStage 2, 240 s a stage]
export const SEED_STAGE_SECONDS = 120, PLANT_STAGE_SECONDS = 240, PLANT_HIGHEST_STAGE = 2;
export const SEED_PLANT: Record<string, number> = { heartberryseed: HEARTBERRY_PLANT, glowtulipseed: TULIP_PLANT, bombpepperseed: PEPPER_PLANT };
export const SWORD_INTERVAL = 0.4; // CopperSwordEntity cooldown 0.4 [data]
export const FIST_DAMAGE = 10; // [decompiled: Constants.playerBaseDamage]
export const rollSpread = (dmg: number) => {
  const d = Math.max(1, Math.floor(0.1 * Math.abs(dmg)));
  const lo = Math.max(1, dmg - d), hi = dmg + d;
  return lo + Math.floor(Math.random() * (hi - lo + 1));
};
// Mushroom charge [data: MushroomEnemyEntity]: anticipation 1 s, charge 3 s at 8x move speed,
// 1 s stop after colliding, cooldown 1 s
export const SHROOM_CHARGE = { windup: 1, duration: 3, speedMul: 8, collide: 1, cooldown: 1 };

export const ITEM_LABEL: Record<string, string> = {
  // [I2Languages Items/WallDirtBlock "Dirt Block" etc.: what a mined wall drops and places]
  dirt: "Dirt Block", clay: "Clay Block", stone: "Stone Block", copper: "Copper ore", tin: "Tin ore", iron: "Iron ore",
  copperbar: "Copper bar", tinbar: "Tin bar", wood: "Wood", torch: "Torch",
  mushroom: "Mushroom", meat: "Larva meat", slime: "Slime", scrap: "Scrap parts",
  workbench: "Basic workbench", furnace: "Furnace", anvil: "Copper anvil", tinbench: "Tin workbench", tinsword: "Tin sword",
  woodpick: "Wood pickaxe", pickaxe: "Copper pickaxe", tinpickaxe: "Tin pickaxe", sword: "Copper sword",
  helm: "Copper helm", chestplate: "Copper chest", pants: "Copper pants", glurcheye: "Glurch Eye",
  rootseed: "Root seed",
  heartberry: "Heart berry", heartberryseed: "Heart berry seed", glowtulip: "Glow tulip", glowtulipseed: "Glow tulip seed",
  bombpepper: "Bomb pepper", bombpepperseed: "Bomb pepper seed", fiber: "Plant fiber", mechpart: "Mechanical part",
  gemstone: "Ancient gemstone", gold: "Gold ore", giantmushroom: "Giant mushroom",
  ironbar: "Iron bar", woodsword: "Wood sword", woodhoe: "Wood hoe", copperhoe: "Copper hoe", watercan: "Water can",
  woodhelm: "Wood helm", woodchest: "Wood chest", woodpants: "Wood pants", copperbench: "Copper workbench",
};
// Each item's name in the game's ObjectID list (StreamingAssets/Conf/ID/ObjectID.json), used to
// turn loot table entries into items. Loot the web edition doesn't have yet is skipped.
export const ITEM_OBJECT: Record<string, string> = {
  dirt: "WallDirtBlock", clay: "WallClayBlock", stone: "WallStoneBlock", copper: "CopperOre", tin: "TinOre",
  iron: "IronOre", copperbar: "CopperBar", tinbar: "TinBar", wood: "Wood", torch: "Torch", mushroom: "Mushroom",
  meat: "LarvaMeat", slime: "Slime", scrap: "ScrapPart", workbench: "WoodenWorkBench", furnace: "Furnace",
  anvil: "CopperAnvil", tinbench: "TinWorkbench", tinsword: "TinSword", woodpick: "WoodMiningPick",
  pickaxe: "CopperMiningPick", tinpickaxe: "TinMiningPick", sword: "CopperSword", helm: "CopperHelm",
  chestplate: "CopperBreastArmor", pants: "CopperPantsArmor", glurcheye: "SlimeBossCrystal", rootseed: "RootSeed",
  heartberry: "HeartBerry", heartberryseed: "HeartBerrySeed", glowtulip: "GlowingTulipFlower", glowtulipseed: "GlowingTulipSeed",
  bombpepper: "BombPepper", bombpepperseed: "BombPepperSeed", fiber: "Fiber", mechpart: "MechanicalPart",
  gemstone: "AncientGemstone", gold: "GoldOre", giantmushroom: "GiantMushroom2",
  ironbar: "IronBar", woodsword: "WoodSword", woodhoe: "WoodHoe", copperhoe: "CopperHoe", watercan: "WaterCan",
  woodhelm: "WoodHelm", woodchest: "WoodBreastArmor", woodpants: "WoodPantsArmor", copperbench: "CopperWorkbench",
};
export const ITEM_FROM_OBJECT: Record<string, string> = Object.fromEntries(Object.entries(ITEM_OBJECT).map(([k, v]) => [v, k]));
// Loot table ids [data: LootTableID.json and the prefabs that use them]
export const LOOT = { root: 150, dirtWall: 100, stoneWall: 101, clayWall: 102, copperChest: 280, worldChest: 300, hiveDungeon: 200 };
export const ITEM_TO_TILE: Record<string, number> = {
  dirt: DIRT, clay: CLAY, stone: STONE, torch: TORCH, workbench: WORKBENCH, furnace: FURNACE, anvil: ANVIL, tinbench: TINBENCH,
  copperbench: COPPERBENCH, cookingpot: COOKINGPOT, alchemytable: ALCHEMY, salvagestation: SALVAGE, storagechest: STORAGE, tinanvil: TINANVIL,
  woodwall: WOODWALL, wooddoor: WOODDOOR, woodfence: FENCE, woodspiketrap: WOODSPIKES, spiketrap: SPIKES, bed: BED,
  glurchchest: GLURCH_CHEST,
};
export const TILE_TO_ITEM: Record<number, string> = {
  [DIRT]: "dirt", [COPPER]: "copper", [CLAY]: "clay", [TIN]: "tin", [STONE]: "stone", [IRON]: "iron",
  [TORCH]: "torch", [MUSHROOM]: "mushroom", [WORKBENCH]: "workbench", [FURNACE]: "furnace", [ANVIL]: "anvil", [TINBENCH]: "tinbench",
  [COPPERBENCH]: "copperbench", [COOKINGPOT]: "cookingpot", [ALCHEMY]: "alchemytable", [SALVAGE]: "salvagestation",
  [STORAGE]: "storagechest", [TINANVIL]: "tinanvil",
  [WOODWALL]: "woodwall", [WOODDOOR]: "wooddoor", [FENCE]: "woodfence", [WOODSPIKES]: "woodspiketrap", [SPIKES]: "spiketrap", [BED]: "bed",
  [GLURCH_CHEST]: "glurchchest",
};
// Items that go in the hotbar automatically, in the order you first get them
// tools and weapons go first, like the real game where you hold the item you want to use
export const HOTBAR_ITEMS = new Set(["woodpick", "pickaxe", "tinpickaxe", "woodsword", "sword", "tinsword", "slimesword", "woodhoe", "copperhoe", "watercan",
  "torch", "dirt", "clay", "stone", "workbench", "copperbench", "furnace", "anvil", "tinbench", "mushroom", "meat",
  "heartberryseed", "glowtulipseed", "bombpepperseed", "heartberry"]);
// ---------- Conditions [decompiled: ConditionID, HealFromConditionsSystem, EatableSlotConsume...] ----------
// What eating, drinking and gear do, as the game's conditions:
//   food    HungerAddition: food points, at once
//   healPct HealthAdditionPercentage: heals value % of max health, at once
//   hurt    HealthReduction: loses value health, at once (bomb pepper)
//   regen   HealOverTime: heals value / 10 health every second for dur seconds
//   maxhp   IncreasedMaxHealth          glow  BlueGlow (light around you)
//   speed   MovementSpeedIncrease (per mille)   crit  CritChance (%)
//   melee / range  Physical melee / range damage increase (per mille)
//   mana    IncreasedManaRegen (there is no mana yet, so it does nothing)
export type CondKind = "food" | "healPct" | "hurt" | "regen" | "maxhp" | "glow" | "speed" | "crit" | "melee" | "range" | "mana";
export type Cond = { id: CondKind; value: number; dur: number };
const c = (id: CondKind, value: number, dur = 0): Cond => ({ id, value, dur });
// Food [data: each food's conditionData (raw) and conditionDataWhenCooked (in a cooked dish), and
// turnsIntoFood (which dish it makes when it is the primary ingredient)]
export const FOOD: Record<string, { raw: Cond[]; cooked?: Cond[]; dish?: string }> = {
  mushroom: { raw: [c("food", 9), c("regen", 21, 20)], cooked: [c("food", 19), c("regen", 42, 20)], dish: "soup" },
  meat: { raw: [c("food", 11), c("regen", 28, 20)], cooked: [c("food", 22), c("regen", 28, 20), c("crit", 6, 600)], dish: "steak" },
  heartberry: { raw: [c("food", 9), c("regen", 28, 20)], cooked: [c("food", 19), c("maxhp", 25, 600), c("regen", 28, 20)], dish: "pudding" },
  glowtulip: { raw: [c("food", 1), c("glow", 4, 60)], cooked: [c("glow", 5, 600), c("food", 2), c("mana", 14, 600)], dish: "salad" },
  bombpepper: { raw: [c("food", 5), c("hurt", 11)], cooked: [c("food", 10), c("speed", 210, 60)], dish: "wrap" },
  giantmushroom: { raw: [c("food", 15)], cooked: [c("food", 31), c("maxhp", 24, 600)], dish: "salad" },
  // CavelingBreadEntity: a finished food, not an ingredient
  cavelingbread: { raw: [c("food", 36)] },
};
// The dishes [data: CookedSoup 9500, CookedPudding 9501, CookedSalad 9502, CookedWrap 9503,
// CookedSteak 9504: each dish's own conditionDataWhenCooked (its base food) and icon in
// food_lootsprites.png]. The game recolours the icon with the ingredients' colours; that colour
// mapping wasn't found, so the plain icon is used.
export const DISHES: Record<string, { name: string; object: string; base: Cond[]; icon: [number, number] }> = {
  soup: { name: "Soup", object: "CookedSoup", base: [c("food", 20)], icon: [0, 0] },
  pudding: { name: "Pudding", object: "CookedPudding", base: [c("food", 10)], icon: [16, 0] },
  salad: { name: "Salad", object: "CookedSalad", base: [c("food", 5)], icon: [0, 32] },
  wrap: { name: "Wrap", object: "CookedWrap", base: [c("food", 15)], icon: [16, 32] },
  steak: { name: "Steak", object: "CookedSteak", base: [c("food", 20)], icon: [0, 64] },
};
// A cooked dish is the item "cooked:<dish>:<primary>:<secondary>"
export const dishOf = (id: string) => {
  if (!id.startsWith("cooked:")) return null;
  const [, dish, a, b] = id.split(":");
  return DISHES[dish] ? { dish, a, b } : null;
};
// What eating something does. A dish's conditions [decompiled: ConditionUIExtensions
// .GetConditionsOnConsume]: the dish itself and both ingredients, each with its cooked conditions,
// keeping the highest value of each condition.
export const consumeConds = (id: string): Cond[] | null => {
  const d = dishOf(id);
  if (!d) return FOOD[id]?.raw ?? POTIONS[id]?.conds ?? null;
  const best = new Map<CondKind, Cond>();
  for (const list of [DISHES[d.dish].base, FOOD[d.a]?.cooked ?? [], FOOD[d.b]?.cooked ?? []])
    for (const k of list) {
      const have = best.get(k.id);
      if (!have || k.value > have.value) best.set(k.id, { ...k, dur: Math.max(k.dur, have?.dur ?? 0) });
    }
  return [...best.values()];
};
// Potions [data: each potion's conditionData; HealingPotion cooldown 5 s]. Magic and minion
// damage aren't in the game yet, so those potions are drunk but do nothing.
export const POTIONS: Record<string, { conds: Cond[] }> = {
  healpotion: { conds: [c("healPct", 30)] },
  manapotion: { conds: [] },
  enragepotion: { conds: [c("melee", 300, 60)] },
  keenpotion: { conds: [c("range", 300, 60)] },
  magicpotion: { conds: [] },
  minionpotion: { conds: [] },
};
export const POTION_COOLDOWN = 5;
// Unity.Mathematics.Random.CreateFromIndex(i).NextFloat(), used to pick a dish's primary ingredient
const wangHash = (n: number) => {
  n = ((n ^ 61) ^ (n >>> 16)) >>> 0;
  n = Math.imul(n, 9) >>> 0;
  n = (n ^ (n >>> 4)) >>> 0;
  n = Math.imul(n, 0x27d4eb2d) >>> 0;
  return (n ^ (n >>> 15)) >>> 0;
};
const randFromIndex = (i: number) => {
  let s = wangHash((i + 62) >>> 0);
  const next = () => { const t = s; s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0; return t; };
  next(); // the constructor steps once
  const bits = (0x3f800000 | (next() >>> 9)) >>> 0;
  const f = new Float32Array(new Uint32Array([bits]).buffer)[0];
  return f - 1;
};
// [decompiled: CookedFoodCD.FirstIngredientIsPrimary] a and b are the two ingredients' object ids
export const firstIsPrimary = (a: number, b: number) => randFromIndex(a * 2 + b + 87931) > randFromIndex(b * 2 + a + 87931);
export const ITEM_COLOR: Record<string, number> = {
  dirt: 0x91592a, clay: 0x80675f, stone: 0x8a8f99, copper: 0xd98a4a, tin: 0xbfd0da, iron: 0xd8c3a8,
  copperbar: 0xe0884a, tinbar: 0xd0dde6, wood: 0xa0703a, torch: 0xffc15a,
  mushroom: 0xc8452f, meat: 0xe8b0a0, slime: 0xe07a1c, scrap: 0x9aa0a8, glurcheye: 0x7fb0ff, rootseed: 0x8a6a3a,
  workbench: 0xb07a40, furnace: 0x8fa0b0, anvil: 0xd07a50, tinbench: 0xb8c4cc,
  heartberry: 0xd8344a, glowtulip: 0x7fd8ff, bombpepper: 0xe0502a, fiber: 0x9fb060, mechpart: 0xa0a0a0,
  heartberryseed: 0x8a6a3a, glowtulipseed: 0x8a6a3a, bombpepperseed: 0x8a6a3a, gemstone: 0x60c0d0, gold: 0xe8c050,
  ironbar: 0xd8c3a8, woodsword: 0xa0703a, woodhoe: 0xa0703a, copperhoe: 0xe0884a, watercan: 0x8fa0b0,
  woodhelm: 0xa0703a, woodchest: 0xa0703a, woodpants: 0xa0703a, copperbench: 0xe0884a,
};
// Equipment [data: each item's givesConditionsWhenEquipped]. slot is the character window's slot:
// 0 helm, 1 chest, 2 pants, 3 necklace, 4 ring (either ring slot), 6 offhand, 7 lantern, 8 bag, 9 pet.
// hp IncreasedMaxHealth, armor ArmorIncrease, crit CritChance %, dodge DodgeChance %, melee /
// range / magic damage and rangeSpd attack speed per mille, critDmg CriticalDamage %, speed
// movement per mille, mining MiningIncrease.
export type Gear = {
  slot: number; armor: number; hp: number; crit?: number; dodge?: number; melee?: number; range?: number;
  magic?: number; rangeSpd?: number; critDmg?: number; speed?: number; mining?: number;
  glow?: number; // OrangeGlow: the player's light range in tiles [decompiled: ConditionsEffectsHandler]
};
export const ARMOR: Record<string, Gear> = {
  woodhelm: { armor: 3, hp: 5, slot: 0 },
  woodchest: { armor: 4, hp: 6, slot: 1 },
  woodpants: { armor: 4, hp: 5, slot: 2 },
  helm: { armor: 4, hp: 8, slot: 0 },
  chestplate: { armor: 7, hp: 10, slot: 1 },
  pants: { armor: 6, hp: 9, slot: 2 },
  // [data: Bronze* givesConditionsWhenEquipped; the helm's MiningPercentageIncrease 5 isn't applied yet]
  bronzehelm: { armor: 6, hp: 12, slot: 0 },
  bronzechest: { armor: 9, hp: 18, melee: 74, slot: 1 },
  bronzepants: { armor: 8, hp: 14, range: 60, slot: 2 },
  woodshield: { armor: 6, hp: 0, slot: 6 },
  // crate loot (loot tables 42 / 43)
  peasanthelm: { armor: 2, hp: 0, dodge: 2, slot: 0 },
  peasantchest: { armor: 2, hp: 0, dodge: 2, slot: 1 },
  rangerhelm: { armor: 5, hp: 8, range: 37, slot: 0 },
  rangerchest: { armor: 7, hp: 10, rangeSpd: 36, slot: 1 },
  rangerpants: { armor: 6, hp: 9, critDmg: 7, slot: 2 },
  // (the witch doctor set's minion and mana bonuses have nothing to act on yet)
  witchhelm: { armor: 2, hp: 7, slot: 0 },
  witchchest: { armor: 4, hp: 11, slot: 1 },
  witchpants: { armor: 3, hp: 9, slot: 2 },
  warriorhelm: { armor: 5, hp: 8, melee: 37, slot: 0 },
  warriorchest: { armor: 7, hp: 10, melee: 46, slot: 1 },
  warriorpants: { armor: 6, hp: 9, melee: 43, slot: 2 },
  crossnecklace: { armor: 0, hp: 0, crit: 4, slot: 3 },
  azurenecklace: { armor: 0, hp: 0, magic: 41, rangeSpd: 17, slot: 3 },
  orbnecklace: { armor: 0, hp: 0, slot: 3 },
  swiftfeather: { armor: 0, hp: 0, dodge: 2, slot: 6 },
  cavebag: { armor: 0, hp: 5, speed: 20, slot: 8 },
  // [data: SmallLanternEntity OrangeGlow 3 (lantern slot); JuteBag IncreasedMaxHealth 6 (bag slot);
  // RainBreastArmor / RainPantsArmor health 10 / 9, armor 4 (their slime-slow reduction isn't in)]
  smalllantern: { armor: 0, hp: 0, glow: 3, slot: 7 },
  jutebag: { armor: 0, hp: 6, slot: 8 },
  rainchest: { armor: 4, hp: 10, slot: 1 },
  rainpants: { armor: 4, hp: 9, slot: 2 },
  // pouches and pets go in the bag / pet slots; what they do (extra storage, a pet) isn't in yet
  oreblockpouch: { armor: 0, hp: 0, slot: 8 },
  seedcroppouch: { armor: 0, hp: 0, slot: 8 },
  petbirdegg: { armor: 0, hp: 0, slot: 9 },
};
// Weapons beyond swords and pickaxes [data: WeaponDamage, cooldown, conditions; projectile speed
// (tiles a second) from each projectile prefab; projectiles live 10 s and stop at the first hit]
export type Ranged = { speed: number; sheet: string; frame: [number, number, number, number]; sound?: string };
export const WEAPONS: Record<string, { damage: number; cooldown: number; crit?: number; mining?: number; ranged?: Ranged; magic?: boolean }> = {
  rustydagger: { damage: 54, cooldown: 0.3, crit: 5 },
  coppersledge: { damage: 17, cooldown: 0.7, mining: 23 },
  slingshot: { damage: 58, cooldown: 0.5, ranged: { speed: 15, sheet: "slingshotProjectile.png", frame: [0, 0, 8, 8] } },
  woodcrossbow: { damage: 47, cooldown: 1.0, ranged: { speed: 15, sheet: "bolt_projectile.png", frame: [0, 20, 10, 10], sound: "bow" } },
  musket: { damage: 230, cooldown: 2.0, ranged: { speed: 25, sheet: "musketProjectile.png", frame: [0, 0, 8, 8] } },
  // BasicStaff: magic, crit 4; its projectile is a particle effect, shown as a small light here
  basicstaff: { damage: 68, cooldown: 1.0, crit: 4, magic: true, ranged: { speed: 10, sheet: "", frame: [0, 0, 0, 0] } },
  // [data: TinDaggerEntity 82 / 0.3 s, TinAxeEntity 140 / 0.6 s, WoodBowEntity 33 / 0.7 s]
  tindagger: { damage: 82, cooldown: 0.3 },
  tinaxe: { damage: 140, cooldown: 0.6 },
  // [data: WoodBowEntity projectileID 9232 = WoodArrowProjectileEntity, speed 15; its sheet
  // wood_arrow_projectile.png has the bolt sheet's 40x50 layout. projectileSpeedMultiplier 3 only applies
  // to a charged shot, lerped by windup (decompiled: RangeWeaponSlot), which isn't in]
  woodbow: { damage: 33, cooldown: 0.7, ranged: { speed: 15, sheet: "wood_arrow_projectile.png", frame: [0, 20, 10, 10], sound: "bow" } },
};
// Durability [data: each item's DurabilityAuthoring.maxDurability]. The game keeps durability in the
// item's amount; a broken item (0) stays in the slot but works like an empty hand / gives no stats
// [decompiled: ChangeDurabilitySystem, PlayerController melee: heldItemIsBroken]
export const DURABILITY: Record<string, number> = {
  woodpick: 200, pickaxe: 400, tinpickaxe: 550,
  woodsword: 88, sword: 250, tinsword: 300, rustydagger: 233, coppersledge: 200, slimesword: 350,
  slingshot: 300, woodcrossbow: 255, musket: 150, basicstaff: 255,
  woodhoe: 50, copperhoe: 250, coppershovel: 240, woodshovel: 100, tinshovel: 320, tinhoe: 150,
  tindagger: 400, tinaxe: 200, woodbow: 257, rainchest: 100, rainpants: 95,
  woodhelm: 45, woodchest: 75, woodpants: 70, helm: 90, chestplate: 100, pants: 95,
  peasanthelm: 40, peasantchest: 50, rangerhelm: 90, rangerchest: 100, rangerpants: 95,
  witchhelm: 90, witchchest: 100, witchpants: 95, warriorhelm: 90, warriorchest: 100, warriorpants: 95,
  bronzehelm: 90, bronzechest: 100, bronzepants: 95, woodshield: 100,
};
// Item level and repair multiplier [data: each item's LevelAuthoring.level and
// DurabilityAuthoring.repairMultiplier]. Repairing costs ceil(level * 2 * repair * (1 - durability /
// max)) scrap parts; salvaging gives max(1, round(level * 4 * repair)) scrap plus part of the recipe
// [decompiled: InventoryUtility.GetScrapPartsValue, GetCraftingMaterialInfosForRecipe, TrySalvageObject]
export const GEAR_LEVEL: Record<string, [number, number]> = {
  woodpick: [1, 0.1], pickaxe: [2, 0.3], tinpickaxe: [4, 0.3],
  woodsword: [1, 0.5], sword: [2, 0.5], tinsword: [5, 0.5], rustydagger: [3, 0.5], coppersledge: [2, 0.1], slimesword: [6, 0.5],
  slingshot: [5, 0.5], woodcrossbow: [2, 0.5], musket: [5, 0.5], basicstaff: [2, 0.5],
  woodhoe: [1, 0.3], copperhoe: [2, 0.3], coppershovel: [2, 0.3], woodshovel: [1, 0.3], tinshovel: [4, 0.3], tinhoe: [4, 0.3],
  tindagger: [5, 0.5], tinaxe: [5, 0.5], woodbow: [2, 0.5], rainchest: [3, 1], rainpants: [3, 0.9],
  woodhelm: [2, 0.2], woodchest: [2, 0.2], woodpants: [2, 0.2], helm: [3, 0.8], chestplate: [3, 1], pants: [3, 0.9],
  peasanthelm: [1, 0.2], peasantchest: [1, 0.2], rangerhelm: [3, 0.8], rangerchest: [3, 1], rangerpants: [3, 0.9],
  witchhelm: [3, 0.8], witchchest: [3, 1], witchpants: [3, 0.9], warriorhelm: [3, 0.8], warriorchest: [3, 1], warriorpants: [3, 0.9],
  bronzehelm: [5, 0.8], bronzechest: [5, 1], bronzepants: [5, 0.9], woodshield: [2, 1],
};
// the recipe each salvageable item gives part of back [data: requiredObjectsToCraft] (for items
// whose recipe isn't in RECIPES because the web edition gets them from crates)
export const SALVAGE_RECIPES: Record<string, Record<string, number>> = {
  rustydagger: { copperbar: 6 }, coppersledge: { copperbar: 3, wood: 4 }, slingshot: { tinbar: 3, wood: 10 },
  woodcrossbow: { wood: 15, fiber: 5 }, musket: { tinbar: 10, wood: 10 }, basicstaff: { wood: 10, gemstone: 1 },
  peasanthelm: { fiber: 4 }, peasantchest: { fiber: 7 }, rangerhelm: { copperbar: 3, fiber: 5 },
  rangerchest: { copperbar: 5, fiber: 7 }, rangerpants: { copperbar: 4, fiber: 6 }, witchhelm: { fiber: 10 },
  witchchest: { fiber: 15 }, witchpants: { fiber: 13 }, warriorhelm: { wood: 12, copperbar: 6 },
  warriorchest: { wood: 12, copperbar: 6 }, warriorpants: { wood: 12, copperbar: 6 },
};
// The station's window [data: Global Objects (Main Manager) SalvageAndRepairUI, in UI units]:
// 3 x 2 salvage slots 1.375 apart around root (-5.4375, 3.015); the "Salvaging" panel and title,
// the Salvage button under it; the "Repair" panel with the repair and reinforce toggles
export const SALVAGE_UI = {
  rootX: -5.4375, rootY: 3.015, spread: 1.375,
  panel: { x: -5.5, y: 2.39, w: 4.75, h: 4.375 }, title: { x: -5.5, y: 4.765, w: 2.75, h: 0.75 },
  button: { x: -5.5, y: 1.015, w: 2, h: 1 },
  repairPanel: { x: -1.063, y: 1.14, w: 3, h: 1.875 }, repairTitle: { x: -1.063, y: 2.265, w: 2.75, h: 0.75 },
  repairToggle: { x: -1.625, y: 1.14 }, reinforceToggle: { x: -0.438, y: 1.14 },
};
// the durability bar under a slot [data: InventorySlotUI BarContainer: a 16 x 1 px black line 0.469
// below the slot's centre, the fill coloured from low to full and rounded up to whole pixels]
export const DUR_BAR = { dy: -0.46875, full: [0.28627452, 0.8509804, 0.39215687], low: [0.8980392, 0.23921569, 0.23921569], water: [0.49411765, 0.7490196, 1],
  // a reinforced item's extra durability (up to 2x) in a second bar one pixel higher, pink
  reinforceDy: -0.40625, reinforceFull: [1, 0.49019608, 0.9490196], reinforceLow: [0.46226418, 0.0283464, 0.41945612] };
export const PROJECTILE_LIFE = 10;
// Crits [decompiled: EntityUtility]: a whole-percent roll; a crit does 1.5x (+ CriticalDamage %)
export const CRIT_MULT = 1.5;
// Explosives [data: each bomb's WeaponDamage and miningDamage, its explosion's radius
// (ExplosionEntity 2, SmallExplosionEntity 1.5, LargeExplosionEntity 3); placed bombs burn 4 s;
// decompiled: ExplosionDamageSystem hits everything in the radius, the thrower too, and every tile
// with the mining damage; dug floor becomes dug-up ground]
export const BOMBS: Record<string, { damage: number; tileDamage: number; radius: number; thrown?: boolean; stun?: boolean; sheet: string; frames: number; fw: number; fh: number }> = {
  smallbomb: { damage: 289, tileDamage: 644, radius: 1.5, sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  bomb: { damage: 437, tileDamage: 1155, radius: 2, sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  // (the seeker bomb crawls after enemies in the game; here it is placed like the others)
  seekerbomb: { damage: 288, tileDamage: 1155, radius: 2, sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  dynamite: { damage: 437, tileDamage: 1155, radius: 3, sheet: "dynamitePack.png", frames: 4, fw: 16, fh: 20 },
  grenade: { damage: 231, tileDamage: 515, radius: 2, thrown: true, sheet: "grenadeProjectile.png", frames: 5, fw: 8, fh: 8 },
  stungrenade: { damage: 144, tileDamage: 6, radius: 2, thrown: true, stun: true, sheet: "grenadeProjectile.png", frames: 5, fw: 8, fh: 8 },
};
export const BOMB_FUSE = 4;
// [data: Grenade projectile speed 5 x3.5, flight 1.25 s] it lands where you aim, at most this far
export const GRENADE_FLIGHT = 1.25, GRENADE_RANGE = 8;
export const STUN_SECONDS = 2; // [decompiled: EntityUtility, ConditionID.Stunned duration = 2f]

// Survival [decompiled: Constants, HungerCD, HungerAndRunningSystem]
export const BASE_MAX_HP = 100; // playerBaseHealth
export const MAX_HUNGER = 100; // HungerCD.MAX_HUNGER
export const START_FOOD = 70; // HungerCD.START_HUNGER_AFTER_DEATH (also a new character's start)
export const TILES_PER_FOOD = 20; // DISTANCE_TO_MOVE_BETWEEN_HUNGER_TICKS
export const WELL_FED_AT = 75; // at or above: +5% damage (50 per mille) and +5% max health
export const STARVING_BELOW = 25; // below: -1% damage and -1% max health per missing point
// Movement: +5% at 95 food or more, -1.2% per point under 25 [Constants kWellFedMovement*/kStarvingMovement*]
export const WELL_FED_MOVE_AT = 95;
export const WELL_FED_MOVE = 0.05;
export const STARVING_MOVE_PER_POINT = 0.012;
// The player has no natural health regeneration (only food, items and conditions heal).
// [The player's HealthAuthoring isn't in the export; no regen system for players was found in the
// decompiled code, and players report none.]
export const REGEN = 0;
// Respawn [decompiled: PlayerAuthoringConverter DeathStateCD respawnTimer 6 s]
export const RESPAWN_SECONDS = 6;
// Pick-up range [decompiled: PickUpItemSystem pickupDistance 1.4 tiles]
export const PICKUP_TILES = 1.4;
// Damage taken through armor [decompiled: EntityUtility.CalculateDamage]: armor blocks 75% of
// itself, but never more than 75% of the hit: dmg - 0.75 * min(dmg, armor), rounded down.
export const armorReduce = (dmg: number, armor: number) => Math.floor(dmg - 0.75 * Math.min(dmg, Math.max(0, armor)));

// Enemies [data: each enemy prefab]. Movement [decompiled: ChaseStateSystem / idle states]: the
// velocity gains speed * multiplier each second against linear damping 10, so the top speed is
// speed * multiplier / 10 tiles per second. idle and chase below are in tiles per second.
// damage is the prefab's hit before the +-10% roll. Orange slimes only fight back once hit; all
// heal 50% every 5 s after 5 s out of combat.
// The four hand-made kinds, plus the creatures read by tools/extract-creatures.cjs (named after their
// entity: "Caveling", "BigLarva", "Cow"...)
export type EnemyKind = string;
// how a read creature behaves: walk (wander, chase, melee / ranged), charge (mushroom brute: wind-up,
// rush, stunned on a wall), still (cocoon: never moves), trap (hive spike trap: hurts whoever stands on
// it), explode (acid larva: blows up next to you)
export type CreatureMode = "walk" | "charge" | "still" | "trap" | "explode";
export type EnemySpec = {
  hp: number; damage: number; chase: number; idle: number; aggro: number; aggressive: boolean; hops: boolean;
  jump?: number; hurt: string; death: string; loot: number; radius: number;
  gen?: CreatureDef; mode?: CreatureMode;
  // seconds between melee hits; reach (tiles) to start a hit
  cd?: [number, number]; reach?: number;
  // spawned on death (cocoon: 3-9 larvae)
  spawnOnDeath?: { kind: EnemyKind; min: number; max: number };
  explode?: { at: number; radius: number; damage: number };
  // the random walk's distances (tiles)
  walk?: [number, number];
  charge?: { windup: number; duration: number; collide: number; cooldown: number };
};
export const ENEMY: Record<EnemyKind, EnemySpec> = {
  // SlimeBlobEntity: speed 10, jumpDamage 19, jumpMoveSpeed 100, attack within 3 tiles; loot 10
  slime: { hp: 105, damage: 19, chase: 1, idle: 1, aggro: 3, aggressive: false, hops: true, jump: 10, hurt: "slimeHurt", death: "slimeDeath", loot: 10, radius: 0.35 },
  // AggressiveSlimeBlobEntity: speed 10, chase x1.5 within 5 tiles, jumpDamage 29; loot 516
  redslime: { hp: 150, damage: 29, chase: 1.5, idle: 1, aggro: 5, aggressive: true, hops: true, jump: 10, hurt: "slimeHurt", death: "slimeDeath", loot: 516, radius: 0.35 },
  // MushroomEnemyEntity: speed 5, charge x8 when within 6 tiles, damage 26; loot 16
  shrooman: { hp: 105, damage: 26, chase: 0.5, idle: 0.5, aggro: 6, aggressive: true, hops: false, hurt: "slimeHurt", death: "slimeDeath", loot: 16, radius: 0.375 },
  // LarvaEntity: speed 10, chase x3 within 8 tiles, melee 38 after a 0.4 s wind-up; loot 20
  larva: { hp: 176, damage: 38, chase: 3, idle: 1, aggro: 8, aggressive: true, hops: false, hurt: "larvaHurt", death: "larvaDeath", loot: 20, radius: 0.375 },
};
// The creatures read from the export (see creaturesData.ts) [data: health, speed (MovementSpeed /
// 10 tiles a second, as the four above), walk distances, chase distance and multiplier, melee damage
// and cooldowns, loot table, collider radius]. Their sounds are the game's own clips for each.
const CREATURE_SOUNDS: Record<string, [string, string]> = {
  Caveling: ["CavelingHurt.ogg", "CavelingDeath.ogg"], CavelingSkirmisher: ["CavelingHurt.ogg", "CavelingDeath.ogg"],
  CavelingSpearman: ["CavelingHurt.ogg", "CavelingDeath.ogg"], CavelingShaman: ["CavelingHurt.ogg", "CavelingDeath.ogg"],
  CavelingBrute: ["cavelingBruteHurt.ogg", "cavelingBruteDeath.ogg"], Cocoon: ["cocoonDamage.ogg", "cocoon_death_1_01.ogg"],
  BigLarva: ["larvahurt.wav", "larvadeath.wav"], AcidLarva: ["larvahurt.wav", "Larva_Acid_death.ogg"],
  MushroomBrute: ["damage.wav", "Larva_Small_splat_1.wav"], Wingling: ["larvahurt.wav", "wingling_death_1_01.ogg"],
  ClayWormSegment: ["clayWormTakeDmg.ogg", "clayWormDeath.ogg"], Raptor: ["damage.wav", "raptor_death_1_01.ogg"],
  RaptorBaby: ["damage.wav", "raptor_baby_death_1_01.ogg"], Cow: ["a_cow_mount_hit_1_01.ogg", "a_cow_mount_death_1_01.ogg"],
  CowBaby: ["cowBabyHurt1.ogg", "cowBabyDeath1.ogg"], Goat: ["goatHurt1.ogg", "goatDeath1.ogg"], GoatBaby: ["goatBabyHurt1.ogg", "goatBabyDeath1.ogg"],
  RolyPoly: ["rolyPolyHurt1.ogg", "rolyPolyDeath2.ogg"], RolyPolyBaby: ["rolyPolyBabyHurt1.ogg", "rolyPolyBabyDeath1.ogg"],
  HiveSpikeTrap: ["metalImpactSmall.ogg", "metalImpactSmall.ogg"],
};
// [data: CocoonEntity objectToSpawn 3001 (larva), 3-9; AcidLarvaEntity distanceToExplode 1,
// explodeRadius 2, explodeDamage 64; ClayWormSegmentEntity damage 45 x 0.7; HiveSpikeTrapEntity damage
// 36 x 0.3, hitRadius 0.49]
const CREATURE_EXTRA: Record<string, Partial<EnemySpec>> = {
  Cocoon: { mode: "still", spawnOnDeath: { kind: "larva", min: 3, max: 9 } },
  AcidLarva: { mode: "explode", explode: { at: 1, radius: 2, damage: 64 } },
  // [data: MushroomBruteEntity damage 58, anticipationDuration 0.5, chargeDuration 3, collideDuration 0.8,
  // cooldown 1; the charge starts within 6 tiles like the small mushroom: guess]
  MushroomBrute: { mode: "charge", aggressive: true, aggro: 6, damage: 58, charge: { windup: 0.5, duration: 3, collide: 0.8, cooldown: 1 } },
  ClayWormSegment: { damage: Math.round(45 * 0.7), aggressive: true, aggro: 10 },
  HiveSpikeTrap: { mode: "trap", damage: Math.round(36 * 0.3), aggressive: true },
};
export const CREATURE_BY_ID: Record<number, EnemyKind> = {};
export const CREATURE_ENTITY_FILES: string[] = [];
for (const c of CREATURES) {
  const kind = c.entity.replace(/Entity$/, "");
  if (!c.anims.length) continue;
  const [hurt, death] = CREATURE_SOUNDS[kind] ?? ["damage.wav", "Larva_Small_splat_1.wav"];
  SOUND_FILES[hurt] ??= hurt;
  SOUND_FILES[death] ??= death;
  const sp = c.speed / 10;
  ENEMY[kind] = {
    hp: c.hp, damage: c.melee ?? c.ranged?.damage ?? 0, chase: sp * c.chaseMul, idle: sp * Math.max(0.1, Math.abs(c.walkMul)),
    aggro: c.chaseAt ?? 0, aggressive: c.hostile, hops: false, hurt, death, loot: c.loot ?? 0, radius: c.radius, gen: c, mode: "walk",
    cd: c.meleeCd[0] != null ? [c.meleeCd[0], c.meleeCd[1] ?? c.meleeCd[0]] : undefined, reach: c.meleeReach,
    walk: c.walk[0] != null ? [c.walk[0], c.walk[1] ?? c.walk[0]] : undefined,
    ...CREATURE_EXTRA[kind],
  };
  CREATURE_BY_ID[c.id] = kind;
  DUNGEON_ENEMIES[c.id] ??= kind;
  SCENE_SPAWNS[c.entity] ??= kind;
}
// every strip the creatures (and their projectiles) draw
export const CREATURE_FILES = [...new Set(CREATURES.flatMap((c) => [...c.anims, ...(c.parts ?? []).flatMap((p) => p.anims), ...(c.ranged?.sprite ? [c.ranged.sprite] : [])])
  .flatMap((a) => [a.down, a.side, a.up]).filter((s) => !!s).map((s) => s!.file))];
// and the gradient maps coloring them
export const CREATURE_GM_FILES = [...new Set(CREATURES.flatMap((c) => [c.gm, c.ranged?.gm, ...(c.parts ?? []).map((p) => p.gm)]).filter((g): g is string => !!g))];
// Idle wandering [data: enemy prefabs]: walk 1-3 tiles for at most 3 s, then rest 0.5-1 s
export const WANDER = { minWalk: 1, maxWalk: 3, maxWalkTime: 3, minIdle: 0.5, maxIdle: 1 };
export const ENEMY_REGEN = 0.5; // healthIncreasePercentPerFiveSeconds 50 [data]
export const ENEMY_HEAL_DELAY = 5; // healDelayAfterLeavingCombat [data]
export const rollDamage = (dmg: number) => rollSpread(dmg);
// [fallback only: used when the game's world generator can't run (no WebGPU); with it, enemies come from
// territories and the game's respawn rules instead]
export const MAX_ENEMIES = 6;
// No enemies spawn within 20 tiles of the Core [decompiled: sqrDistanceFromCoreToAllowSpawningEnemies 400]
export const NO_SPAWN_NEAR_CORE = 20;
// Glurch [data: SlimeBossEntity]: 2459 health, leap damage 44 (+-10%), jump speed 150 and 225
// when enraged, heals 15% every 5 s (delay 0.1 s); loot table 11.
export const BOSS_HP = 2459;
export const BOSS_DISTANCE = 65; // [wiki]
export const BOSS_ARENA_R = 9;
// [decompiled: SlimeBossJumpStateRequest] it notices you within 6 tiles while unhurt, 20 tiles once
// hurt; it never follows you further than 25 tiles from its spawn point, and rests 10 s at home
// when it has nobody to jump at
export const BOSS_AGGRO_TILES = 6;
export const BOSS_AGGRO_HURT_TILES = 20;
export const BOSS_LEASH_TILES = 25;
export const BOSS_HOME_REST = 10;
// [data: SlimeBossEntity] enrages below 30% health and calms down above 50%
export const BOSS_ENRAGE = 0.3;
export const BOSS_CALM = 0.5;
// jump timing [data: SlimeBossJumpState]: wind-up, longest time in the air, landing (enraged in brackets)
export const BOSS_JUMP = { windup: 0.65, windupEnraged: 0.43, air: 0.4, airEnraged: 0.2, land: 0.35, speed: 15, speedEnraged: 22.5 };
// (speed: jumpMoveSpeed 150 / 225 is added to the velocity as speed * dt each tick [decompiled:
// SlimeBossSystem AddLinear2D]; at 20 ticks a second [data: PlatformConfiguration SimulationTickRate 20]
// with linear damping 10 [data: m_LinearDamping], Unity.Physics moves the body and then scales its
// velocity by 1 - 10 * 0.05 = 0.5, so it settles at speed / 10 tiles a second: 15 and 22.5. The other
// enemies' walking speeds use the same rule.)
export const BOSS_LEAP_DAMAGE = 44;
export const BOSS_REGEN = 0.15;
export const BOSS_LOOT = 11;
export const MUSHROOM_CHANCE = 0.012;
export const CHEST_CHANCE = 0.0015;
// Ground slime [decompiled: Constants.kSlimeSlowAmount 500 per mille = 50% slower]
export const GROUND_SLIME_SLOW = 0.5;

export type Station = "hand" | "workbench" | "copperbench" | "anvil" | "furnace" | "tinbench" | "cookingpot" | "alchemy" | "salvage" | "tinanvil" | "glurchstatue";
export type Recipe = {
  id: string;
  name: string;
  desc: string;
  cost: Record<string, number>;
  station: Station;
  gives?: number;
  unique?: boolean;
  time?: number; // furnace smelting seconds
};
// Recipes [data: each station prefab's canCraftObjects list, in its order, and each crafted
// object's requiredObjectsToCraft]. Hand recipes work anywhere; the rest need you near that
// station. Objects of the lists that aren't in the web edition yet (cooking pot, salvage station,
// doors, fences, lanterns, bags, glass, ...) are left out.
export const RECIPES: Recipe[] = [
  // [data: Player prefab CraftTorch / CraftMiningPick / CraftWorkbench]
  { id: "torch", name: "Torch x3", desc: "Lights up the dark", cost: { wood: 1 }, gives: 3, station: "hand" },
  { id: "woodpick", name: "Wood pickaxe", desc: "Mining damage 15", cost: { wood: 4 }, unique: true, station: "hand" },
  { id: "workbench", name: "Basic workbench", desc: "Crafts wooden gear and the copper workbench", cost: { wood: 8 }, station: "hand" },
  // [data: PlayerGhostEntity canCraftObjects: Torch, WoodMiningPick, WoodShovel, WoodenWorkBench, InventoryChest, WoodBridge]
  { id: "woodshovel", name: "Wood Shovel", desc: "Left click: dig up the ground", cost: { wood: 4 }, unique: true, station: "hand" },
  { id: "storagechest", name: "Chest", desc: "Stores 18 stacks of items", cost: { wood: 5 }, station: "hand" },
  { id: "woodbridge", name: "Wood Bridge", desc: "Right click: build a walkway over water and holes", cost: { wood: 1 }, station: "hand" },
  // WoodWorkBenchEntity
  { id: "woodsword", name: "Wood sword", desc: "33 damage", cost: { wood: 5 }, unique: true, station: "workbench" },
  { id: "woodhoe", name: "Wood hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4 }, unique: true, station: "workbench" },
  { id: "watercan", name: "Water can", desc: "Right click: water dug-up ground", cost: { copperbar: 4 }, unique: true, station: "workbench" },
  { id: "woodhelm", name: "Wood helm", desc: "+3 armor, +5 max health", cost: { wood: 4 }, unique: true, station: "workbench" },
  { id: "woodchest", name: "Wood chest", desc: "+4 armor, +6 max health", cost: { wood: 6 }, unique: true, station: "workbench" },
  { id: "woodpants", name: "Wood pants", desc: "+4 armor, +5 max health", cost: { wood: 5 }, unique: true, station: "workbench" },
  { id: "furnace", name: "Furnace", desc: "Smelts ore into bars", cost: { dirt: 20 }, station: "workbench" },
  { id: "copperbench", name: "Copper workbench", desc: "Crafts copper tools", cost: { wood: 8, copperbar: 6 }, station: "workbench" },
  // [data: WoodWorkBenchEntity: WoodSpikeTrap wood 3, WallWoodBlock wood 1 + dirt block 1, WoodFloor wood 1,
  // WoodDoor wood 4 + copper bar 2, WoodFence wood 2]
  { id: "woodspiketrap", name: "Wooden Spike Trap", desc: "Hurts enemies that step on it (24)", cost: { wood: 3 }, station: "workbench" },
  { id: "woodwall", name: "Wood Wall", desc: "A wall you can build", cost: { wood: 1, dirt: 1 }, station: "workbench" },
  { id: "woodfloor", name: "Wood Floor", desc: "Right click: lay a floor", cost: { wood: 1 }, station: "workbench" },
  { id: "wooddoor", name: "Wood Door", desc: "Opens for you, keeps enemies out", cost: { wood: 4, copperbar: 2 }, station: "workbench" },
  { id: "woodfence", name: "Wood Fence", desc: "Blocks the way", cost: { wood: 2 }, station: "workbench" },
  // CopperWorkBenchEntity
  { id: "pickaxe", name: "Copper pickaxe", desc: "Mining damage 42", cost: { wood: 4, copperbar: 2 }, unique: true, station: "copperbench" },
  { id: "coppershovel", name: "Copper Shovel", desc: "Left click: dig up the ground", cost: { wood: 4, copperbar: 2 }, unique: true, station: "copperbench" },
  { id: "copperhoe", name: "Copper hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4, copperbar: 2 }, unique: true, station: "copperbench" },
  // [data: SmallLantern copper bar 3 + slime 3, JuteBag wood 5 + copper bar 2, Bed wood 10 + fiber 5]
  { id: "smalllantern", name: "Small Lantern", desc: "Lantern slot: light around you", cost: { copperbar: 3, slime: 3 }, unique: true, station: "copperbench" },
  { id: "jutebag", name: "Small Backpack", desc: "Bag slot: +6 max health", cost: { wood: 5, copperbar: 2 }, unique: true, station: "copperbench" },
  { id: "bed", name: "Bed", desc: "Right click: you come back here when you die", cost: { wood: 10, fiber: 5 }, station: "copperbench" },
  { id: "anvil", name: "Copper anvil", desc: "Crafts copper armor and weapons", cost: { copperbar: 8 }, station: "copperbench" },
  { id: "tinbench", name: "Tin workbench", desc: "Crafts tin tools", cost: { wood: 10, copperbar: 6, tinbar: 10 }, station: "copperbench" },
  // CopperAnvilEntity
  { id: "helm", name: "Copper helm", desc: "+4 armor, +8 max health", cost: { copperbar: 6 }, unique: true, station: "anvil" },
  { id: "chestplate", name: "Copper chest", desc: "+7 armor, +10 max health", cost: { copperbar: 8 }, unique: true, station: "anvil" },
  { id: "pants", name: "Copper pants", desc: "+6 armor, +9 max health", cost: { copperbar: 7 }, unique: true, station: "anvil" },
  { id: "sword", name: "Copper sword", desc: "50 damage, 2.5 hits/sec", cost: { copperbar: 5 }, unique: true, station: "anvil" },
  // [data: CopperAnvil also: RainBreastArmor slime 12 + copper 5, RainPantsArmor slime 10 + copper 4, WoodBow wood 15]
  { id: "rainchest", name: "Rain Coat", desc: "+4 armor, +10 max health", cost: { slime: 12, copperbar: 5 }, unique: true, station: "anvil" },
  { id: "rainpants", name: "Rubber Boots", desc: "+4 armor, +9 max health", cost: { slime: 10, copperbar: 4 }, unique: true, station: "anvil" },
  { id: "woodbow", name: "Wood Bow", desc: "33 range damage", cost: { wood: 15 }, unique: true, station: "anvil" },
  // TinWorkBenchEntity
  { id: "tinpickaxe", name: "Tin pickaxe", desc: "Mining damage 83, breaks stone", cost: { wood: 4, tinbar: 3 }, unique: true, station: "tinbench" },
  // [data: TinSwordEntity costs 7 tin bars; the game makes it at the tin anvil, which isn't in yet,
  // so it stays at the tin workbench here]
  // [data: TinWorkBenchEntity: TinShovel wood 4 + tin 3, TinHoe wood 4 + tin 3, SpikeTrap tin bar 1]
  { id: "tinshovel", name: "Tin Shovel", desc: "Left click: dig up the ground", cost: { wood: 4, tinbar: 3 }, unique: true, station: "tinbench" },
  { id: "tinhoe", name: "Tin Hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4, tinbar: 3 }, unique: true, station: "tinbench" },
  { id: "spiketrap", name: "Spike Trap", desc: "Hurts enemies that step on it (56)", cost: { tinbar: 1 }, station: "tinbench" },
  { id: "tinanvil", name: "Tin Anvil", desc: "Crafts bronze armor and the tin sword", cost: { tinbar: 8 }, station: "tinbench" },
  // TinAnvil canCraftObjects [data: BronzeHelm / BronzeBreastArmor / BronzePantsArmor / TinSword]
  { id: "bronzehelm", name: "Bronze Helm", desc: "+6 armor, +12 max health", cost: { tinbar: 4, copperbar: 4, fiber: 3 }, unique: true, station: "tinanvil" },
  { id: "bronzechest", name: "Bronze Breastplate", desc: "+9 armor, +18 max health, +7.4% melee damage", cost: { tinbar: 6, copperbar: 6, fiber: 4 }, unique: true, station: "tinanvil" },
  { id: "bronzepants", name: "Bronze Pants", desc: "+8 armor, +14 max health, +6% range damage", cost: { tinbar: 5, copperbar: 5, fiber: 5 }, unique: true, station: "tinanvil" },
  { id: "tinsword", name: "Tin sword", desc: "98 damage", cost: { tinbar: 7 }, unique: true, station: "tinanvil" },
  // [data: SlimeBossStatueEntity canCraftObjects LarvaBossScanner, ShamanBossScanner, SlimeSword; only with the
  // Glurch Eye in the statue (BossStatueRecipeSlotUI); SlimeSword copper bar 10 + slime 15. The scanners point to
  // bosses that aren't in yet, so they're left out]
  { id: "slimesword", name: "Slime Sword", desc: "99 damage, slows what it hits", cost: { copperbar: 10, slime: 15 }, unique: true, station: "glurchstatue" },
  // [data: TinAnvil also: TinAxe tin 9, TinDagger tin 7, Slingshot tin 3 + wood 10]
  { id: "tinaxe", name: "Tin Axe", desc: "140 damage, slow", cost: { tinbar: 9 }, unique: true, station: "tinanvil" },
  { id: "tindagger", name: "Tin Dagger", desc: "82 damage, fast", cost: { tinbar: 7 }, unique: true, station: "tinanvil" },
  { id: "slingshot", name: "Slingshot", desc: "58 range damage", cost: { tinbar: 3, wood: 10 }, unique: true, station: "tinanvil" },
  // CopperAnvil also makes the wooden shield [data: WoodShield 10 wood + 5 copper bars]
  { id: "woodshield", name: "Wooden Shield", desc: "+6 armor (off-hand)", cost: { wood: 10, copperbar: 5 }, unique: true, station: "anvil" },
  // FurnaceEntity: 1 ore a bar, craftingTime 7 / 12 / 17 s
  { id: "copperbar", name: "Copper bar", desc: "Smelts in 7 sec", cost: { copper: 1 }, station: "furnace", time: 7 },
  { id: "tinbar", name: "Tin bar", desc: "Smelts in 12 sec", cost: { tin: 1 }, station: "furnace", time: 12 },
  { id: "ironbar", name: "Iron bar", desc: "Smelts in 17 sec", cost: { iron: 1 }, station: "furnace", time: 17 },
  // [data: CookingPotEntity wood 2 + copper bar 4, made at the basic workbench; AlchemyTableEntity
  // wood 8 + slime 8 + tin bar 5, made at the tin workbench]
  { id: "cookingpot", name: "Cooking pot", desc: "Cooks two ingredients into a meal", cost: { wood: 2, copperbar: 4 }, station: "workbench" },
  // [data: SalvageAndRepairStationEntity; name: I2Languages Items/SalvageAndRepairStation]
  { id: "salvagestation", name: "Salvage and Repair Station", desc: "Salvages gear into scrap and repairs worn tools", cost: { wood: 5, copperbar: 5 }, station: "workbench" },
  { id: "alchemytable", name: "Alchemy table", desc: "Brews potions and makes bombs", cost: { wood: 8, slime: 8, tinbar: 5 }, station: "tinbench" },
  // AlchemyTableEntity canCraftObjects
  { id: "healpotion", name: "Healing potion", desc: "Heals 30% of max health", cost: { slime: 3, heartberry: 3 }, station: "alchemy" },
  { id: "manapotion", name: "Mana potion", desc: "Restores mana", cost: { slime: 3, glowtulip: 3 }, station: "alchemy" },
  { id: "enragepotion", name: "Enrage potion", desc: "+30% melee damage for 60 sec", cost: { slime: 3, bombpepper: 2 }, station: "alchemy" },
  { id: "keenpotion", name: "Keen potion", desc: "+30% range damage for 60 sec", cost: { slime: 3, mushroom: 3 }, station: "alchemy" },
  { id: "magicpotion", name: "Magic potion", desc: "More magic damage", cost: { slime: 3, glowtulip: 3 }, station: "alchemy" },
  { id: "minionpotion", name: "Minion potion", desc: "More minion damage", cost: { slime: 3, meat: 1 }, station: "alchemy" },
  { id: "smallbomb", name: "Small bomb", desc: "Right click: place. 289 damage", cost: { bombpepper: 1, slime: 1 }, station: "alchemy" },
  { id: "bomb", name: "Bomb", desc: "Right click: place. 437 damage", cost: { bombpepper: 3, slime: 2 }, station: "alchemy" },
  { id: "seekerbomb", name: "Seeker bomb", desc: "Right click: place. 288 damage", cost: { bombpepper: 2, slime: 2 }, station: "alchemy" },
  { id: "dynamite", name: "Dynamite pack", desc: "Right click: place. Big explosion", cost: { bombpepper: 2, slime: 2, tinbar: 1 }, station: "alchemy" },
  { id: "grenade", name: "Grenade", desc: "Left click: throw. 231 damage", cost: { bombpepper: 1, copperbar: 1 }, station: "alchemy" },
  { id: "stungrenade", name: "Stun grenade", desc: "Left click: throw. Stuns", cost: { bombpepper: 1, tinbar: 1 }, station: "alchemy" },
];
// The cooking pot takes any two ingredients (the same one twice too) [data: CookingPotEntity
// craftingTime 10]; its list is filled in once the game's object ids are read (see cookRecipes)
export const COOK_INGREDIENTS = ["heartberry", "mushroom", "glowtulip", "bombpepper", "giantmushroom", "meat"];
export const COOK_TIME = 10;

// ---------- Crate loot and the things made from it [data: icons from each item's prefab] ----------
const EQ = "sactx-0-512x256-Uncompressed-LootSprites-Equipment", AR = "sactx-0-512x512-Uncompressed-LootSprites-Armor";
const L1 = "sactx-0-256x256-Uncompressed-Lootsprites-1.0";
// id: [label, ObjectID name, icon [sheet, x, y, w, h], colour]
const MORE_ITEMS: Record<string, [string, string, [string, number, number, number, number], number]> = {
  oldamulet: ["Old amulet", "OldAmulet", ["wall_loot_0.png", 32, 16, 16, 16], 0xd8b060],
  earplate: ["Ear plate", "EarPlate", ["wall_loot_0.png", 0, 32, 16, 16], 0xd8b060],
  copperkey: ["Copper key", "CopperKey", ["lootsprites_0.png", 784, 224, 16, 16], 0xe0884a],
  petbirdegg: ["Bird egg", "PetBirdEgg", ["pet_egg.png", 32, 0, 16, 16], 0xe8e0d0],
  petcandy: ["Pet candy", "PetCandy", ["lootspritesAnimalUpdate.png", 160, 0, 16, 16], 0xe070a0],
  tomeofrange: ["Tome of range", "TomeOfRange", [EQ, 234, 222, 16, 16], 0x6080c0],
  oreblockpouch: ["Ore and block pouch", "OreAndBlockPouch", [EQ, 162, 96, 16, 16], 0xa0703a],
  seedcroppouch: ["Seed and crops pouch", "SeedAndCropsPouch", [EQ, 144, 78, 16, 16], 0xa0703a],
  cavelingbread: ["Caveling bread", "CavelingBread", ["food_lootsprites.png", 16, 64, 16, 16], 0xd0a060],
  peasanthelm: ["Peasant helm", "PeasantHelm", [AR, 90, 334, 16, 16], 0xa08050],
  peasantchest: ["Peasant shirt", "PeasantBreastArmor", [AR, 0, 280, 16, 16], 0xa08050],
  rangerhelm: ["Ranger hood", "RangerHelm", ["lootsprites_crystal.png", 64, 96, 16, 16], 0x608040],
  rangerchest: ["Ranger shirt", "RangerBreastArmor", ["lootsprites_crystal.png", 80, 96, 16, 16], 0x608040],
  rangerpants: ["Ranger pants", "RangerPantsArmor", ["lootsprites_crystal.png", 96, 96, 16, 16], 0x608040],
  witchhelm: ["Witch doctor mask", "WitchDoctorHelm", [L1, 18, 150, 16, 16], 0x80a040],
  witchchest: ["Witch doctor shirt", "WitchDoctorBreastArmor", [L1, 198, 240, 16, 16], 0x80a040],
  witchpants: ["Witch doctor pants", "WitchDoctorPantsArmor", [L1, 216, 168, 16, 16], 0x80a040],
  warriorhelm: ["Warrior helmet", "WarriorHelmet", [AR, 18, 478, 16, 16], 0xa0a0b0],
  warriorchest: ["Warrior chestplate", "WarriorChestplate", [AR, 198, 424, 16, 16], 0xa0a0b0],
  warriorpants: ["Warrior greaves", "WarriorGreaves", [AR, 162, 388, 16, 16], 0xa0a0b0],
  crossnecklace: ["Copper cross necklace", "CopperCrossNecklace", [AR, 108, 316, 16, 16], 0xe0884a],
  azurenecklace: ["Azure necklace", "AzureNecklace", [EQ, 234, 42, 16, 16], 0x40a0e0],
  orbnecklace: ["Orb necklace", "OrbNecklace", [EQ, 270, 240, 16, 16], 0xa060c0],
  swiftfeather: ["Swift feather", "SwiftFeather", ["lootsprites_0.png", 448, 224, 16, 16], 0xe0e0e0],
  // [data: CavelingSkull / SmallCavelingSkull icons, wall_loot sprites 3 and 19]
  cavelingskull: ["Caveling skull", "CavelingSkull", ["wall_loot_0.png", 48, 0, 16, 16], 0xe8e0c8],
  smallcavelingskull: ["Small caveling skull", "SmallCavelingSkull", ["wall_loot_0.png", 64, 48, 16, 16], 0xe8e0c8],
  cavebag: ["Cave bag", "CaveBag", ["lootsprites_0.png", 336, 128, 16, 16], 0xa0703a],
  rustydagger: ["Rusty dagger", "RustyDagger", ["lootsprites_crystal.png", 208, 16, 16, 16], 0xa07050],
  coppersledge: ["Copper sledgehammer", "CopperSledge", ["sledge_copper.png", 0, 0, 40, 40], 0xe0884a],
  slingshot: ["Slingshot", "Slingshot", ["slingshot.png", 120, 120, 40, 40], 0xa0703a],
  woodcrossbow: ["Wood crossbow", "WoodCrossbow", ["lootsprites_crystal.png", 320, 32, 16, 16], 0xa0703a],
  musket: ["Flintlock musket", "FlintlockMusket", ["musket.png", 0, 0, 40, 40], 0x8a6a3a],
  basicstaff: ["Basic staff", "BasicStaff", [EQ, 162, 132, 16, 16], 0x8a6a3a],
  smallbomb: ["Small bomb", "SmallBomb", ["lootsprites_0.png", 336, 224, 16, 16], 0x404040],
  bomb: ["Bomb", "Bomb", ["lootsprites_0.png", 176, 32, 16, 16], 0x404040],
  seekerbomb: ["Seeker bomb", "SeekerBomb", [EQ, 198, 168, 16, 16], 0x404040],
  dynamite: ["Dynamite pack", "DynamitePack", ["lootsprites_0.png", 1008, 160, 16, 16], 0xc04030],
  grenade: ["Grenade", "Grenade", [EQ, 36, 42, 16, 16], 0x506040],
  stungrenade: ["Stun grenade", "StunGrenade", [EQ, 126, 222, 16, 16], 0x8090a0],
  healpotion: ["Healing potion", "HealingPotion", [EQ, 324, 222, 16, 16], 0xe04050],
  manapotion: ["Mana potion", "ManaPotion", [EQ, 126, 168, 16, 16], 0x4060e0],
  enragepotion: ["Enrage potion", "EnragePotion", [EQ, 18, 150, 16, 16], 0xe06020],
  keenpotion: ["Keen potion", "KeenPotion", [EQ, 270, 168, 16, 16], 0x40c060],
  magicpotion: ["Magic potion", "MagicPotion", [EQ, 126, 114, 16, 16], 0xa040e0],
  minionpotion: ["Minion potion", "MinionPotion", [EQ, 18, 204, 16, 16], 0x60a0a0],
  cookingpot: ["Cooking pot", "CookingPot", ["lootsprites_0.png", 176, 0, 16, 16], 0x8fa0b0],
  alchemytable: ["Alchemy table", "AlchemyTable", ["lootsprites_0.png", 64, 160, 16, 16], 0xa0703a],
  salvagestation: ["Salvage and Repair Station", "SalvageAndRepairStation", ["lootsprites_0.png", 480, 160, 16, 16], 0x8a8a8a],
  // [data: icons from each prefab's icon sprite; names I2Languages Items/*]
  storagechest: ["Chest", "InventoryChest", ["lootsprites_0.png", 48, 0, 16, 16], 0x40a040],
  // [data: SlimeBossChestEntity icon lootsprites_463 (rect 368, 16 from the bottom of lootsprites_0)]
  glurchchest: ["Glurch Chest", "GlurchChest", ["lootsprites_0.png", 368, 224, 16, 16], 0x60c040],
  // [data: SlimeOilEntity 3931 "Slime Oil Idol", icon lootsprites_441; Glurch's custom loot with the eye]
  // [data: SlimeSword 8905 "Slime Sword", rarity 2, icon sword_slime.png; made at the Glurch statue]
  slimesword: ["Slime Sword", "SlimeSword", ["sword_slime.png", 0, 0, 40, 40], 0x60c040],
  slimeoil: ["Slime Oil Idol", "SlimeOil", ["lootsprites_0.png", 192, 224, 16, 16], 0xe07a1c],
  tinanvil: ["Tin Anvil", "TinAnvil", ["lootsprites_0.png", 16, 160, 16, 16], 0xb8c4cc],
  bronzehelm: ["Bronze Helm", "BronzeHelm", [AR, 18, 172, 16, 16], 0xc08a40],
  bronzechest: ["Bronze Breastplate", "BronzeBreastArmor", [AR, 18, 154, 16, 16], 0xc08a40],
  bronzepants: ["Bronze Pants", "BronzePantsArmor", [AR, 486, 262, 16, 16], 0xc08a40],
  woodshield: ["Wooden Shield", "WoodShield", [AR, 378, 460, 16, 16], 0xa0703a],
  // building and the ground layer [data: icons from each prefab; names I2Languages Items/*]
  grounddirt: ["Dirt Ground", "GroundDirtBlock", ["lootsprites_0.png", 0, 0, 16, 16], 0x8a5a3a],
  groundclay: ["Clay Ground", "GroundClayBlock", ["lootsprites_0.png", 288, 192, 16, 16], 0xa06a4a],
  groundstone: ["Stone Ground", "GroundStoneBlock", ["lootsprites_0.png", 64, 0, 16, 16], 0x808890],
  woodshovel: ["Wood Shovel", "WoodShovel", ["ShovelWood.png", 0, 0, 40, 40], 0xa0703a],
  coppershovel: ["Copper Shovel", "CopperShovel", ["shovel_copper.png", 0, 0, 40, 40], 0xe0884a],
  tinshovel: ["Tin Shovel", "TinShovel", ["shovel_tin.png", 0, 0, 40, 40], 0xb8c4cc],
  tinhoe: ["Tin Hoe", "TinHoe", ["hoe_tin.png", 0, 0, 40, 40], 0xb8c4cc],
  tindagger: ["Tin Dagger", "TinDagger", ["tin_dagger.png", 0, 0, 40, 40], 0xb8c4cc],
  tinaxe: ["Tin Axe", "TinAxe", ["tin_axe.png", 0, 0, 40, 40], 0xb8c4cc],
  woodbow: ["Wood Bow", "WoodBow", ["lootsprites_0.png", 560, 192, 16, 16], 0xa0703a],
  woodwall: ["Wood Wall", "WallWoodBlock", ["sactx-0-256x256-Uncompressed-LootSprites-Base Building", 144, 186, 16, 16], 0xa0703a],
  woodfloor: ["Wood Floor", "WoodFloor", ["lootsprites_0.png", 192, 64, 16, 16], 0xa0703a],
  woodbridge: ["Wood Bridge", "WoodBridge", ["sactx-0-256x256-Uncompressed-LootSprites-Base Building", 54, 222, 16, 16], 0xa0703a],
  wooddoor: ["Wood Door", "WoodDoor", ["lootsprites_0.png", 272, 32, 16, 16], 0xa0703a],
  woodfence: ["Wood Fence", "WoodFence", ["lootsprites_0.png", 208, 64, 16, 16], 0xa0703a],
  woodspiketrap: ["Wooden Spike Trap", "WoodSpikeTrap", ["lootsprites_crystal.png", 128, 192, 16, 16], 0xa0703a],
  spiketrap: ["Spike Trap", "SpikeTrap", ["lootsprites_0.png", 384, 192, 16, 16], 0xb8c4cc],
  bed: ["Bed", "Bed", ["lootsprites_0.png", 256, 96, 16, 16], 0xc04040],
  smalllantern: ["Small Lantern", "SmallLantern", ["lootsprites_0.png", 224, 224, 16, 16], 0xe0a040],
  jutebag: ["Small Backpack", "JuteBag", ["lootspritesAnimalUpdate.png", 128, 64, 16, 16], 0xa0703a],
  rainchest: ["Rain Coat", "RainBreastArmor", ["lootsprites_crystal.png", 48, 32, 16, 16], 0xe0c040],
  rainpants: ["Rubber Boots", "RainPantsArmor", ["lootsprites_crystal.png", 64, 32, 16, 16], 0xe0c040],
};
for (const [id, [label, obj, icon, col]] of Object.entries(MORE_ITEMS)) {
  ITEM_LABEL[id] = label;
  ITEM_OBJECT[id] = obj;
  ITEM_FROM_OBJECT[obj] = id;
  ITEM_ICONS[id] = icon;
  ITEM_COLOR[id] = col;
}
// Every other item in the game [data: tools/extract-items.cjs: ObjectID name, English name, icon], keyed by
// its ObjectID name in lower case; their icon sheets load with the other optional files
export const GEN_ITEM_FILES: string[] = [];
export const GEN_ITEM_INFO: Record<string, { id: number; type: number; rarity: number; stack: boolean; sell: number }> = {};
for (const [obj, oid, lbl, sheet, x, y, w, h, type, rarity, stack, sell] of GEN_ITEMS) {
  if (ITEM_FROM_OBJECT[obj]) continue;
  let id = obj.toLowerCase();
  if (ITEM_LABEL[id]) id = `g_${id}`;
  ITEM_LABEL[id] = lbl;
  ITEM_OBJECT[id] = obj;
  ITEM_FROM_OBJECT[obj] = id;
  ITEM_ICONS[id] = [sheet, x, y, w, h];
  ITEM_COLOR[id] = 0x9a9a9a;
  GEN_ITEM_INFO[id] = { id: oid, type, rarity, stack: !!stack, sell };
  if (sheet.startsWith("sactx-")) { if (!ICON_SHEET_PREFIXES.includes(sheet) && !OPTIONAL_ICON_PREFIXES.includes(sheet)) OPTIONAL_ICON_PREFIXES.push(sheet); }
  else if (!ICON_SHEETS.includes(sheet) && !GEN_ITEM_FILES.includes(sheet)) GEN_ITEM_FILES.push(sheet);
}
// The other biomes' natural tilesets, each with its own wall and ground sheets [data: Tileset enum;
// tileset_<name>_wall/ground.png; tools/extract-items.cjs: each tileset's Wall*/Ground*Block health,
// damage reduction and item]. Art set n (see zoneOf) is NAT_ART0 + its place here; its wall tile is
// NAT_WALL0 + its place.
export const NAT_ARTS: [number, string][] = [[8, "Nature"], [9, "Mold"], [10, "Sea"], [12, "Sand"], [26, "Desert"], [27, "DesertTemple"],
  [29, "DesertTemple2"], [31, "Snow"], [35, "Meadow"], [54, "DarkStone"], [55, "Crystal"], [60, "Passage"], [66, "Oasis"], [2, "Obsidian"],
  [3, "Lava"], [75, "Moss"], [24, "City"], [69, "Excavation"], [70, "ExcavationDungeon"], [71, "ExcavationRock"], [74, "ExcavationVoid"]];
export const NAT_ART0 = 5, NAT_WALL0 = 4000;
// the later ores: their item, and where their ore art sits in a master template (x column, rows 128-160)
// [data: the ore items; our reading of the sheets: each biome's own ore in its sheet's first ore column;
// gold from the stone sheet's second column [guess]; ore tileset 55 is read as Pandorium [guess: Solarite
// shares it]]
export const LATER_ORE: Record<number, { obj: string; master: string; col: number }> = {
  2: { obj: "GoldOre", master: "stone_tileset.png", col: 192 }, 8: { obj: "ScarletOre", master: "nature_tileset.png", col: 176 },
  10: { obj: "OctarineOre", master: "sea_tileset.png", col: 176 }, 26: { obj: "GalaxiteOre", master: "desert_tileset.png", col: 176 },
  55: { obj: "PandoriumOre", master: "crystal_tileset.png", col: 176 }, 71: { obj: "ReluciteOre", master: "industrial_rock_tileset.png", col: 176 },
}; // (wall tiles kept clear of the props, which count up from GEN_PROP0)
// each of those tilesets' master template (wall faces, cliffs, floor clutter, cracks) [our mapping by name:
// the export doesn't record which master sheet a tileset uses; [guess] for Meadow, Obsidian and Excavation*]
export const NAT_MASTER: Record<string, string> = {
  Nature: "nature_tileset.png", Mold: "mold_dungeon_tileset.png", Sea: "sea_tileset.png", Sand: "sand_tileset.png",
  Desert: "desert_tileset.png", DesertTemple: "desertcity_tileset.png", DesertTemple2: "desertcity_tileset.png", Snow: "snow_tileset.png",
  Meadow: "turf_tileset.png", DarkStone: "darkstone_tileset.png", Crystal: "crystal_tileset.png", Passage: "passage_tileset.png",
  Oasis: "oasis_tileset.png", Obsidian: "lava_tileset.png", Lava: "lava_tileset.png", Moss: "moss_tileset.png", City: "city_tileset.png",
  Excavation: "industrial_border_tileset.png", ExcavationDungeon: "industrial_puzzle_tileset.png", ExcavationRock: "industrial_rock_tileset.png",
  ExcavationVoid: "excavation_void_tileset.png",
};
// tilesets whose chrysalis / ground slime sheets the later territories use
export const COVER_TILESETS: [number, string][] = [[1, "Stone"], [11, "Clay"], [13, "Turf"], [6, "LarvaHive"], ...NAT_ARTS];
export const ART_OF_TILESET: Record<number, number> = {};
NAT_ARTS.forEach(([ts], i) => {
  const art = NAT_ART0 + i, wall = NAT_WALL0 + i;
  ART_OF_TILESET[ts] = art;
  WALLS.add(wall);
  const w = GEN_WALLS[ts], g = GEN_GROUNDS[ts];
  if (w) {
    WALL_HP[wall] = w[0];
    WALL_REDUCTION[wall] = w[1];
    const item = ITEM_FROM_OBJECT[w[2]];
    if (item) { TILE_TO_ITEM[wall] = item; ITEM_TO_TILE[item] = wall; HOTBAR_ITEMS.add(item); }
  }
  GROUND_HP[art] = g ? g[0] : GROUND_HP[2];
  GROUND_ITEM[art] = (g && ITEM_FROM_OBJECT[g[2]]) || GROUND_ITEM[2];
});
// a biome's own tileset, for walls whose tileset has no art here [our mapping: Forest -> Nature, Desert,
// Sea, Crystal, Passage, Excavation]
export const BIOME_ART: Record<number, number> = { 4: ART_OF_TILESET[8], 5: ART_OF_TILESET[26], 6: ART_OF_TILESET[10], 7: ART_OF_TILESET[55], 8: ART_OF_TILESET[60], 9: ART_OF_TILESET[69] };
for (const [k, d] of Object.entries(DISHES)) ITEM_ICONS[`dish_${k}`] = ["food_lootsprites.png", d.icon[0], d.icon[1], 16, 16];
for (const id of ["rustydagger", "coppersledge", "slingshot", "woodcrossbow", "musket", "basicstaff", "grenade", "stungrenade",
  "smallbomb", "bomb", "seekerbomb", "dynamite", "healpotion", "cavelingbread", "glowtulip", "bombpepper", "giantmushroom",
  "cookingpot", "alchemytable", "salvagestation", "storagechest", "glurchchest", "tinanvil",
  "grounddirt", "groundclay", "groundstone", "woodshovel", "coppershovel", "tinshovel", "tinhoe", "tindagger", "tinaxe", "woodbow",
  "woodwall", "woodfloor", "woodbridge", "wooddoor", "woodfence", "woodspiketrap", "spiketrap", "bed"]) HOTBAR_ITEMS.add(id);
// A dish's name [decompiled: PlayerController.GetObjectName formats "foodFormat" with
// FoodAdjectives/<secondary ingredient>, FoodNouns/<primary ingredient> and Items/<dish> (GiantMushroom2
// is named as GiantMushroom); data: I2Languages.asset English: foodFormat "{0} {1} {2}", and the terms below]
const FOOD_ADJECTIVE: Record<string, string> = { mushroom: "Mushy", meat: "Gooey", heartberry: "Hearty", glowtulip: "Glowing", bombpepper: "Spicy", giantmushroom: "Giant" };
const FOOD_NOUN: Record<string, string> = { mushroom: "Mushroom", meat: "Meat", heartberry: "Berry", glowtulip: "Tulip", bombpepper: "Pepper", giantmushroom: "Mushroom" };
export const labelOf = (id: string) => {
  const d = dishOf(id);
  if (!d) return ITEM_LABEL[id] ?? id;
  return `${FOOD_ADJECTIVE[d.b] ?? ITEM_LABEL[d.b] ?? d.b} ${FOOD_NOUN[d.a] ?? ITEM_LABEL[d.a] ?? d.a} ${DISHES[d.dish].name}`;
};
// the key of an item's icon (dishes share their dish's icon)
export const iconKeyOf = (id: string) => { const d = dishOf(id); return d ? `dish_${d.dish}` : id; };

// (after the lists it gathers)
// building tilesets the rooms lay floors, bridges and rugs in [data: PugTilemap.Tileset enum values;
// counted over the rooms' tile lists: 5, 7, 17, 18, 20, 21, 22, 40]
export const BUILD_SET_NAMES: Record<number, string> = {
  5: "BaseBuildingWood", 7: "BaseBuildingStone", 17: "BaseBuildingRed", 18: "BaseBuildingPurple",
  20: "BaseBuildingBrown", 21: "BaseBuildingWhite", 22: "BaseBuildingBlack", 40: "BaseBuildingGrey",
};
export const OPTIONAL_FILES = [...Object.values(SOUND_FILES), ...MENU_FILES, ...CHARACTER_DATA_FILES, ...ENV_FILES,
  // the rooms (see scenes.ts): their data files, the data files of the objects in them (for their
  // data addresses) and the new props' sprites
  ...SCENE_FILES, ...Object.keys(SCENE_OBJECT_TILES).map((n) => `${n}.asset`), ...PROP_FILES, ...CREATURE_FILES, ...CREATURE_GM_FILES, "star_blinking_0.png",
  ...["Head", "Body", "Tail"].flatMap((p) => Array.from({ length: p === "Body" ? 6 : 11 }, (_, i) => `starGrub${p}${i ? "_" + i * 18 : ""}.png`)),
  ...Object.keys(SCENE_SPAWNS).map((n) => `${n}.asset`),
  // the dungeons (see worldgen/dungeons.ts): prefabs, spawn templates and their hand-built rooms
  ...DUNGEON_FILES,
  // the stone-brick wall's sheet and master sheet [data: Art/Tilesets/BaseBuildingStone]
  "tileset_BaseBuildingStone_wall.png", "paintable_brown_tileset.png", "tileset_BaseBuildingStone_fenceShadow.png", "tileset_BaseBuildingBrown_fenceShadow.png", "decoration2.png",
  "wood_arrow_projectile.png",
  // the rooms' floors, bridges and rugs in the other building tilesets (same layer layout as wood)
  ...Object.values(BUILD_SET_NAMES).flatMap((n) => ["floor", "bridge", "rug"].map((k) => `tileset_${n}_${k}.png`))];
