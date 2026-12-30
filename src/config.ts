import { SHOT_GLOW } from "./shotGlow";
import { SOULS, SOUL_FILES } from "./souls";
import { CONDITIONS } from "./conditionData";
import { FOE_FILES, PIC_FILES } from "./foes";
import { AZEOS_FILES, BOSS_GM, GHORM_FILES, HAUNTED_FILES, HIVE_FILES, KING_FILES, MALUGAZ_FILES, OMOROTH_FILES, RAAKAR_FILES, SLIME_FILES } from "./bosses";
import { COMMANDER_FILES } from "./commanderData";
import { ENDING_FILES } from "./endingFiles";
import { NIMRUZA_FILES } from "./nimruza";
import { SAHABAR_FILES } from "./sahabar";
import { HYDRA_FILES } from "./hydra";
import { WORM_FILES } from "./worm";
import { WORM_PICS } from "./wormData";
import { RIG_FILES } from "./rigData";
import { type Swing, swingOf, type Beam, FLIGHT, type Flight, LATER_BEAMS, PIERCES, type StackKind } from "./laterWeapons";
import { LATER_DUNGEON_SCENES, LATER_LAYERS, LATER_ROOMS, LATER_SITES, LATER_TABLES, LATER_TEMPLATES, type LaterSite } from "./laterData";
import { MERCHANT_FILES } from "./merchants";
import { MUSIC_FILES } from "./music";
import { AMBIENCE_FILES } from "./ambience";
import { PLATFORM_MAKES, TERMINALS } from "./terminal";
import { condsAt, damageAt, manaAt } from "./upgrade";
import { GEN_ITEMS, GEN_WALLS, GEN_GROUNDS } from "./itemsData";
import { CREATIVE_CATS } from "./creativeData";
import { CREATURES, type CreatureDef } from "./creaturesData";
import { CURSE, MINIONS } from "./minions";
import { OFFHAND_FILES } from "./offhand";
import { GEN_PROPS, PROP_GLOW, type GenProp, type PropAnim } from "./propsData";
import { GEN_CROPS, GEN_EXTRACT, type GenCrop } from "./cropsData";
import { STEP_SFX } from "./steps";
import { VOICE_SFX } from "./speech";
import { GEN_NAMED_SFX, GEN_OBJECT_SFX, GEN_SFX, GEN_TILE_SFX, type Sfx } from "./soundsData";
import { WORN_LOOKS } from "./looksData";
import { PAINTED_ART } from "./paintData";
import { TURNED } from "./turnsData";
import { HOLD_TAGS, HOLDERS, type Holder } from "./holdersData";
import { GEN_CONDS, GEN_COSTS, GEN_GEAR, GEN_INCLUDES, GEN_SHOTS, GEN_STATIONS } from "./gearData";
import { GEN_SETS } from "./setsData";
import { GEN_SMALL_ICONS } from "./smallIconsData";
import { SHADOW_FILES } from "./shadowsData";
import { MENU_TEXTURES } from "./menuLayout";
import { SEASON_FILES } from "./season";
import { FIRST_FILES } from "./firstFoes";
import { OPENS, SEASON_SKINS, SEASON_WARES } from "./seasonData";
import { PARTICLE_TEXTURES } from "./particleTextures";
import { DISH_ROWS, EAT_ROWS, FOOD_ROWS, TAG_ITEMS, type FoodCond } from "./foodData";
import { DUMMY, isCattle, LEASH, MOUNT_OF } from "./livestock";
import { HATCH_SECONDS, PET_TREATS, PETS } from "./pets";
import { PET_POOLS, PET_TALENTS } from "./petsData";
import { SKILL_TALENTS } from "./talentsData";
import { NET, NET_FILES } from "./nets";
import { KART_FILES, VEHICLE_FILES, VEHICLES } from "./vehicles";
import { ARM_FILES, FILTER_LIGHTS, BELT_FILES, DRILL_FILES, INSTRUMENT_SOUNDS, INSTRUMENTS, SPLITTER_SHEETS } from "./automation";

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
    crystal: "glurcheye", station: "glurchstatue", emissiveColor: [1.7547169, 1.919093, 4],
    emissive: ["slimeBossStatue_emissive.png", "slimeBossStatue_top_emissive.png", "slimeBossStatue_ground_emissive.png"] },
  { entity: "LarvaBossStatueEntity.asset", base: "larvaBossStatue.png", top: "larvaBossStatue_top.png", ground: "larvaBossStatue_ground.png", topOffset: [0.5, 0.1875, 0.375],
    // [data: LarvaBossStatueEntity acceptsCrystalID 2500 (LarvaBossCrystal); LarvaHiveBossStatueEntity 2502 (HiveBossCrystal,
    // which Malugaz carries)]
    crystal: "larvabosscrystal", station: "ghormstatue", emissiveColor: [1.7547169, 1.919093, 4],
    emissive: ["larvaBossStatue_emissive.png", "larvaBossStatue_top_emissive.png", "larvaBossStatue_ground_emissive.png"] },
  { entity: "LarvaHiveBossStatueEntity.asset", base: "hiveBossStatue.png", top: "hiveBossStatue_top.png", ground: "hiveBossStatue_ground.png", topOffset: [0.5, 0.1875, 0.3125],
    crystal: "hivebosscrystal", station: "hivestatue", emissiveColor: [1.7547169, 1.919093, 4],
    emissive: ["hiveBossStatue_emissive.png", "hiveBossStatue_top_emissive.png", "hiveBossStatue_ground_emissive.png"] },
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
// the opening (see opening.ts)
export const SLIDE_FILES = ["IntroSlide1(SP).png", "IntroSlide2(MP).png", "IntroSlide3(MP).png", "IntroSlide4(MP).png", "IntroSlide5(MP).png"];
export const WAKE_FILES = ["CoreSpawnFire.png", "CoreSpawnLightning.png", "CoreSpawnSwirl.png", "core_eye.png", "LightPillar_0.png"];
export const SOUND_FILES: Record<string, string> = {
  // the opening [decompiled: IntroHandler, TheCore, PlayerController; guess: menuSelect2, the script's sound is "menu_select" and only this file is left]
  menuSelect2: "menu_select2.ogg", menuSkip: "menu_skip.ogg", flashIntro: "flashIntro.ogg", coreBell: "Bell.ogg", darkgleam: "darkgleam.ogg",
  electricShock1: "ElectricShock1.ogg", electricShock2: "ElectricShock2.ogg", magicBuildup: "MagicBuildup.ogg", twitch: "twitch.ogg", spoonget: "spoonget.ogg",
  ...INSTRUMENT_SOUNDS,
  // a melody mural's progress and opening [decompiled: MelodyListenerMural AE_Progress / AE_RumbleAndOpenEffects]
  twinkle: "twinkle.ogg", twinkle2: "twinkle2.ogg", windupMagicGlass: "windupMagicGlass.ogg", earthquakeSpawn: "EarthquakeSpawn.ogg",
  fwBubble: "bubble.ogg",
  // the turrets [decompiled: GalaxiteTurret.AE_AttackEffects, FlamethrowerTurret.UpdateBeam / DisableBeam] and the item collector
  gunCock: "guncock.ogg", rockScrape: "rockscrape.ogg", slingshotImpact: "slingshotImpact.ogg", slingshotFire: "slingshotFire.ogg", energyBlast: "energy_blast.ogg", energyImpact: "energyImpact.ogg", collectorPick: "item_collector_pick_up_1_01.ogg", collectorDrop: "item_collector_teleport_1_01.ogg", filterClear: "ui_clear_filter_1_01.ogg",
  digStart: "digstart.ogg",
  dirtHit: "dirtImpact.ogg",
  roofing: "roofingTool.ogg",
  ore: "ore.ogg",
  // walls hit / broken [data: some more files/sfx.json, the Wall*BlockEntity TileEffectAuthoring sfxTableDamageId /
  // sfxTableDestroyId: defaultTileDamage / Destroy (dirt), clayDamage / Destroy, stoneDamage / Destroy; weakHit; oreHit]
  wall: "wall.ogg",
  clayDmg: "Wall_Clay_dmg_1.ogg",
  clayBreak: "Wall_Clay_destroy.ogg",
  stoneDmg: "Wall_Stone_dmg_1.ogg",
  stoneBreak: "Wall_Stone_destroy.ogg",
  glassBreak: "glassDestroy.ogg",
  clunk: "clunk.ogg", // a hit that does no damage [decompiled: FailedHit -> SfxID.clunk]
  // [data: sfxtableelements chrysalisDamage (volume 0.7, pitch 1.3) / chrysalisDestroy (0.9, 0.9)]
  chrysalisDamage: "chrysalisDamage2.ogg",
  chrysalisDestroy: "chrysalisDestroy2.ogg",
  stepDirt: "Footstep_Dirt.ogg",
  grassImpact: "grassImpact.ogg", plop: "Plop.ogg",
  shoop: "shoop.ogg",
  slimeBossImpact: "SlimeBossImpact.ogg",
  stepClay: "Footstep_Clay.ogg",
  larvaHurt: "larvahurt.ogg",
  larvaDeath: "larvadeath.ogg",
  slimeHurt: "damage.ogg",
  slimeDeath: "Larva_Small_splat_1.ogg",
  playerHurt: "damagePlayer.ogg",
  eat: "eating.ogg",
  pickup: "item_collector_pick_up_1_01.ogg",
  select: "FIXME_menu_select.ogg", // [decompiled: MenuManager, RadicalMenu]
  denied: "menu_denied.ogg", // [decompiled: InventorySlotUI.AE_ErrorSound 0.7, pitch 1.15]
  craft: "inventory_anvil.ogg",
  chest: "inventory_coin.ogg",
  bossDeath: "bossDeath1.ogg",
  lowHealth: "lowhealth.ogg",
  // bombs, grenades, bows and potions [data: Audio/AutoLoad/SFX]
  explode: "bomb.ogg",
  fuse: "bombFuse.ogg",
  bow: "bow.ogg",
  drink: "drinking.ogg",
  // the wind-up cues [decompiled: WindupEffectCueSystem: clapper per tier, charge_bar_ui_1 every 0.5 s when full]
  clapper: "clapper.ogg",
  // the water can refilled [data: some more files/sfx.json refillWater: puddle2 0.6 at 1.1, splash 0.8 at 1.0, +-0.1]
  puddle2: "puddle2.ogg",
  splash: "splash.ogg",
  chargeBar: "charge_bar_ui_1.ogg",
  // the trash can [decompiled: TrashCanInventoryUI.TrashItemInSlot]
  metalSmall: "metalImpactSmall.ogg",
  woodBreak: "woodenDestructable.ogg",
  // a tool or armor piece breaking [decompiled: PlayerController.PlayEquipmentBreakSound]
  anvil: "anvil.ogg",
  toolBreak: "toolbreak.ogg",
  // fishing [data: Audio/AutoLoad/SFX; decompiled: PlayerState.Fishing, FishingMiniGame]
  fishFail: "fishFail.ogg", fishReel: "fishingReel.ogg", fishStruggle: "fishStruggle.ogg", fishHook: "fish_on_hook.ogg", lineSnap: "lineSnap.ogg",
  lineTension: "lineTension.ogg", fishSplash: "fish_splash_1_01.ogg", fishSplash2: "fish_splash_2_01.ogg", successTone: "successTone.ogg",
  // chests and keys [data: ui_chest_unlocked_1_01; which sound a chest coming out of a wall makes wasn't found: guess]
  chestOpen: "chestopen.ogg", chestUnlock: "ui_chest_unlocked_1_01.ogg",
  // staffs [data: basicStaffAttack / ProjectileImpact, arcaneStaffAttack / Impact, fireball / fireballImpact, sunStaffAttack / ProjectileImpact]
  staffBasic: "basicStaffAttack.ogg", staffBasicHit: "basicStaffProjectileImpact.ogg", staffArcane: "arcaneStaffAttack.ogg", staffArcaneHit: "arcaneStaffImpact.ogg",
  staffFire: "fireball.ogg", staffFireHit: "fireballImpact.ogg", staffSun: "sunStaffAttack.ogg", staffSunHit: "sunStaffProjectileImpact.ogg", staffMagic: "magic.ogg",
};
// the game's sound tables, and what plays when an object without an id of its own here is hit / broken [data: soundsData.ts]
export const SFX: Record<string, Sfx> = { ...GEN_SFX, ...STEP_SFX, ...VOICE_SFX, mushroomCollide: [16, 10, [[["dirtImpact.ogg", 1, 1.1, 0.1], ["punch2.ogg", 0.5, 1.15, 0.1]]]] /* [decompiled: MushroomEnemy] */, podUp: [16, 10, [[["anicentDevicePowerUp.ogg", 1, 1, 0.1]]]], sawLoop: [4, 4, [[["tableSaw.ogg", 0.9, 1, 0.05]]]], // [decompiled: AncientHologramPod.OnSpawn; TableSaw.OnActive]
  // the bosses' own [decompiled: BossLarva, LarvaHiveBoss, ShamanBoss play these clips directly; the distances are ours]
  ghormEarthquake: [32, 10, [[["EarthquakeLoop.ogg", 0.7, 1, 0]]]], ghormGrowl: [32, 10, [[["larvaBossGrowl.ogg", 0.7, 1, 0]]]],
  ghormRubble1: [24, 8, [[["rockDebris1.ogg", 0.5, 1, 0.1]]]], ghormRubble2: [24, 8, [[["rockDebris2.ogg", 0.5, 1, 0.1]]]],
  ghormEnrage: [40, 12, [[["slimeBossEnrage.ogg", 0.8, 1, 0]]]],
  hiveAntic: [32, 10, [[["hiveMotherAnticipation.ogg", 1, 1, 0.1]]]], hiveShoot: [32, 10, [[["hiveMotherShoot.ogg", 1, 1, 0.15]]]],
  hiveWake: [40, 12, [[["hiveMotherwakeUp.ogg", 1, 1, 0]]]], hiveHurt: [32, 10, [[["hiveMotherHurt.ogg", 0.7, 1, 0.1]]]],
  hiveDeath: [40, 12, [[["Hive_Mother_Death.ogg", 1, 1, 0]]]], hiveEnrage: [40, 12, [[["Hive_Mother_Enrage.ogg", 0.5, 0.9, 0]]]],
  hiveEggHatch: [24, 8, [[["eggHatch.ogg", 0.8, 1, 0.1]]]],
  igneousFire: [24, 8, [[["fireball.ogg", 0.8, 1, 0.1]]]], igneousHit: [24, 8, [[["fireballImpact.ogg", 0.7, 1, 0.1]]]],
  // [decompiled: ScarabBoss, SandExplosion; guess: raakarBurst, raakarHurt by their files' names]
  raakarScream: [42, 12, [[["scarabBossAttack.ogg", 0.3, 1.1, 0.15]]]], raakarRage: [42, 12, [[["scarabBossAttack.ogg", 1, 0.8, 0.05]]]], raakarBuild: [20, 6, [[["MagicBuildup.ogg", 0.5, 1.2, 0]]]],
  raakarBurst: [40, 12, [[["Scarab_Titan_sand_burst_big.ogg", 0.8, 1, 0.05]]]], raakarHurt: [30, 10, [[["Scarab_Titan_damage.ogg", 0.5, 1, 0.1]]]], raakarSand: [20, 6, [[["fireball.ogg", 0.4, 2, 0.1]]]],
  // cave-ins and the like [decompiled: EffectEventExtensions SmallRumble, Rumble, CaveInEffect]
  eventRumbleSmall: [16, 6, [[["rockDebris1.ogg", 0.8, 1.15, 0.1]]]], eventSea: [16, 6, [[["hiveMotherwakeUp.ogg", 0.35, 0.65, 0]]]], eventRumble: [16, 6, [[["rockDebris1.ogg", 1, 0.85, 0.1]]]], eventCaveIn: [40, 12, [[["EarthquakeSpawn.ogg", 1, 1, 0]]]],
  raakarStep: [20, 6, [[["snowfootstep.ogg", 0.35, 0.25, 0.1]]]], raakarDig: [30, 10, [[["Scarab_Titan_burrow_loop.ogg", 0.6, 1, 0]]]],
  // [decompiled: OctopusBoss, OctopusTentacle, OctopusBossProjectile]
  omorothSplash: [30, 10, [[["splash.ogg", 1, 0.6, 0.05]]]], omorothSplash2: [30, 10, [[["splash2.ogg", 1, 0.5, 0.1]]]], robotLavaStep: [24, 8, [[["puddle2.ogg", 0.6, 1.1, 0.1]]]], omorothArm: [24, 8, [[["puddle2.ogg", 0.6, 1.1, 0.1]], [["splash.ogg", 0.8, 0.75, 0.1]]]],
  omorothAttack: [42, 12, [[["hiveMotherwakeUp.ogg", 1, 0.75, 0.1]]]], omorothRage: [42, 12, [[["slimeBossEnrage.ogg", 1, 0.8, 0]]]], omorothWind: [6, 2, [[["windLoop.ogg", 0.8, 1, 0]]]],
  bubbleShoot: [24, 8, [[["bubble.ogg", 0.7, 0.9, 0.2]]]], // [guess: Morpha's shots' own sound wasn't read]
  // [decompiled: BirdBoss plays these clips directly]
  azeosScreech: [40, 12, [[["birdScreech.ogg", 1, 1, 0.05]]]], azeosTeleport: [32, 10, [[["Bird_Boss_Teleport.ogg", 1, 1, 0.1]]]], azeosDeath: [40, 12, [[["Bird_Boss_Death.ogg", 1, 1, 0]]]],
  // [decompiled: RobotBoss's own sounds]
  robotEnrage: [50, 14, [[["robot_b_boss_enrage_phase_1_01.ogg", 1, 1, 0]]]], robotDeathBang: [60, 16, [[["robot_b_boss_death_2_01.ogg", 1, 1, 0]]]], robotDeathBuild: [50, 14, [[["robot_b_boss_death_build_up_1_01.ogg", 1, 1, 0]]]], robotFlare: [50, 14, [[["robot_boss_big_charge_1_01.ogg", 0.8, 1, 0]]]],
  robotStandUp: [50, 14, [[["robot_boss_stand_up_1.ogg", 1, 1, 0]]]], robotFall: [50, 14, [[["robot_boss_fall_down_1.ogg", 1, 1, 0]]]], robotMoveLoop: [30, 10, [[["robot_boss_movement_1.ogg", 0.8, 1, 0]]]], robotIdleLoop: [30, 10, [[["robot_boss_idle_2.ogg", 0.22, 1, 0]]]],
  azeosBeamLoop: [7.5, 6.5, [[["void_electricity_ball_loop_1_03.ogg", 0.12, 1, 0]]]], // [decompiled: BirdBossBeam.LoopFX_Coroutine]
  azeosShock: [24, 8, [[["ElectricShock1.ogg", 0.8, 1, 0.1]]]],
  malugazCast: [32, 10, [[["fireWhoosh.ogg", 1, 1, 0.1]]]], malugazBlink: [32, 10, [[["fireball.ogg", 0.8, 1.5, 0.1]]]],
  // [decompiled: CavelingMerchant / SlimeMerchant.PlayInteractSound, InventoryUtility SfxID.coin, EffectID.SpawnNPC]
  merchantTalk: [16, 5, [[["merchantCaveling.ogg", 1, 1, 0.1]]]], merchantTalkLow: [16, 5, [[["merchantCaveling.ogg", 1, 0.8, 0.1]]]],
  goodieBag: [16, 10, [[["grassImpactHard.ogg", 1, 0.8, 0.2], ["CuteEvilLaugh1.ogg", 0.8, 1.2, 0.1]], [["grassImpactHard.ogg", 1, 0.8, 0.2], ["CuteEvilLaugh2.ogg", 0.8, 1.2, 0.1]]]], // [decompiled: EffectID.HalloweenEffect]
  coins: [8, 4, [[["coin.ogg", 0.9, 1.2, 0.1]]]], merchantComes: [16, 5, [[["bubble.ogg", 1, 0.8, 0.1], ["Dash.ogg", 1, 1, 0.1]]]],
  seekerFuse: [16, 5, [[["seekerBombLoop.ogg", 1, 1, 0]]]],
  // the off-hand: blocking, dashing, teleporting, the hook [decompiled: EntityMonoBehaviour 1637, EffectID.Parry / Dash; data: uiOffHandShieldSfx,
  // hookshotRope*Sfx volumes, ShortTeleportStart, switchClickGenericSfx; EffectID.RemoteDetonation / RemoteDetonatorExplosionSfx]
  shieldUp: [16, 5, [1, 2, 3, 4].map((i) => [[`ui_offhand_shield_1_0${i}.ogg`, 0.08, 1, 0.08]])], shieldBlock: [16, 10, [[["shieldBlock.ogg", 1, 1, 0.1], ["shieldBlock2.ogg", 0.5, 1, 0.1]]]],
  teleportLoop: [16, 10, [[["teleportLoop.ogg", 0.5, 1, 0]]]], // while you use a scanner, an egg... [decompiled: PlayerController.UpdateAnimationSounds]
  shieldParry: [16, 10, [[["shieldParry.ogg", 1, 1, 0.1], ["knockback.ogg", 1, 1, 0.1]]]], dash: [16, 5, [[["Dash.ogg", 1, 1, 0.2]]]], blinkAway: [16, 10, [[["teleportationRod.ogg", 1, 1, 0.05]]]],
  remoteClick: [12, 9, [1, 2, 3, 4].map((i) => [[`switch_click_1_0${i}.ogg`, 0.112, 0.95, 0.01], ["remote_clicker_1_01.ogg", 0.3, 0.93, 0.03]])], remoteBoom: [16, 5, [[["remote_clicker_1_01.ogg", 0.35, 1, 0.04], ["remote_clicker_2_01.ogg", 0.1, 1, 0.04]]]],
  hookFire: [16, 5, [1, 2, 3, 4].map((i) => [[`hookshot_shoot_rope_1_0${i}.ogg`, 0.38, 1, 0.03]])], hookHit: [16, 5, [1, 2, 3, 4, 5].map((i) => [[`hookshot_connect_projectile_rope_1_0${i}.ogg`, 0.27, 1, 0.03]])],
  hookMiss: [16, 5, [1, 2, 3, 4].map((i) => [[`hookshot_fail_rope_1_0${i}.ogg`, 0.2, 0.97, 0.03]])], hookReel: [16, 5, [1, 2, 3, 4].map((i) => [[`hookshot_reel_in_1_0${i}.ogg`, 0.17, 0.99, 0.03]])],
  soulPowerUp: [30, 0, [[["powerUp.ogg", 0.8, 0.85, 0]]]], // [decompiled: SoulOrb: SfxID.powerUp at 0.8, pitch 0.85]
  greatWallFalls: [60, 30, [[["lowering_the_Ancient_Wall.ogg", 1, 1, 0]]]], // [decompiled: SfxID.lowering_the_Ancient_Wall, volume 1]
  malugazChant: [32, 10, [1, 2, 3, 4, 5].map((i) => [[`Malguaz_Chant${i}.ogg`, 1, 1, 0.05]])],
  malugazHurt: [32, 10, [1, 2, 3, 4].map((i) => [[`Malguaz_Hurt${i}.ogg`, 1, 1, 0.1]])], malugazDeath: [40, 12, [[["Malguaz_Death.ogg", 1, 1, 0]]]],
  // [decompiled: SlimeBoss.AE_AnticipationSound / AE_AttackSound / AE_EnrageSound]
  glurchWarn: [32, 10, [[["slimeAnticipation.ogg", 0.8, 0.7, 0.1]]]], glurchJump: [32, 10, [[["jump2.ogg", 0.8, 0.7, 0.1]]]], glurchRage: [40, 12, [[["slimeBossEnrage.ogg", 1, 1, 0]]]],
  malugazRage: [40, 12, [[["slimeBossEnrage.ogg", 0.8, 1.3, 0]]]], malugazSlam: [32, 10, [[["CavelingAttack.ogg", 0.5, 0.6, 0.1], ["bomb2.ogg", 0.75, 1.2, 0.05], ["fireballImpact.ogg", 1, 1, 0.05]]]],
};
export const LAZY_SOUNDS = new Set(Object.values(SFX).flatMap(([, , vs]) => vs.flatMap((v) => v.map((s) => s[0]))));
for (const f of LAZY_SOUNDS) SOUND_FILES[f] ??= f;
// Title screen art (optional: falls back to plain colors)
// The game's own title screen art: the "Core Keeper" title text, its glow, and the background
export const TITLE_TEXT = "title_text_test.png";
export const TITLE_GLOW = "title_text_glow.png";
export const TITLE_BG = "title_background.png";
export const ROLE_FILES = ["miner", "fighter", "chef", "gardener", "fisherman", "nomad", "ranger", "mage", "warlock", "demolitionist", "magicMirror"].map((r) => `roleBackground_${r}.png`); // behind a new character, one for each role
export const MENU_FILES = ["background_CK.png", "32x32_menu_border.png", TITLE_TEXT, TITLE_GLOW, TITLE_BG,
  // the menu screens' sprite sheets and the two extra fonts they use [data: menu prefabs, see menuLayout.ts]
  ...MENU_TEXTURES, ...SEASON_FILES, "Font10L.asset", "rrs10thin.png", "Font18B.asset", "rrs18.png", ...ROLE_FILES];
// Read to import a character from the player's Core Keeper save: the save names its hair style and
// body by data address, and these files list the addresses in the game's order
// [data: HairSkinCollectionDataBlock/HairSkins, BodySkinDataBlock/MaleBody, FemaleBody]
export const CHARACTER_DATA_FILES = ["HairSkins.asset", "MaleBody.asset", "FemaleBody.asset"];
// The game's environment spawn rules and the art of what they place [data: Resources/
// EnvironmentSpawnObjectsTable.asset; sprite names from each object's SpriteAsset]
export const ENV_FILES = [
  "luckyCat_active.png",
  "EnvironmentSpawnObjectsTable.asset",
  "woodenDestructible_small.png", "woodenDestructible_small_2.png", "woodenDestructible_small_3.png",
  "woodenDestructible_small_4.png", "woodenDestructible_small_5.png", "woodenDestructible_small_6.png",
  "woodenDestructible_long.png", "woodenDestructible_large.png", "woodenDestructible_tall.png",
  // every crop: its stages, ripe, planted dry and watered, their glowing sprites and the gradient maps that colour them
  // [data: Plant.prefab, RootPlant.prefab and Seed.prefab with each crop's SpriteAsset(Skin); see cropsData.ts]
  ...GEN_CROPS.flatMap((c) => [...c.stages, ...c.seedArt, ...(c.bottom ? [c.bottom] : [])].flatMap((p) => (p[5] ? [p[0], p[5]] : [p[0]]))),
  ...GEN_CROPS.flatMap((c) => [c.gm, c.gold]).filter((f): f is string => !!f),
  // the machines at rest and at work
  "tableSaw_inactive.png", "seed_extractor_inactive.png", "shredder_inactive.png", "incinerator_inactive.png", "incinerator_active_emissive.png",
  "oreBoulder.png", "oreBoulder_shadow_copper.png", "oreBoulder_backDebris.png", "oreBoulder_frontDebris.png",
  "giantMushroom.png",

  // dug-up and watered ground, each biome's own sheet (tileset_main layers 16 / 17 are full-adaptive)
  ...["Dirt", "Clay", "Stone"].flatMap((b) => [`tileset_${b}_dugUpGround.png`, `tileset_${b}_wateredGround.png`]),
  // chrysalis cover (tile 134, tileset 0 = Dirt) [data: tileset_main layer 21, full-adaptive]
  "tileset_Dirt_chrysalis.png",
  // wires: tileset_extras layer 33 (tile 62) [data]; its sheet's colour texture isn't in the export, only the
  // glow (emissive) one, which is drawn instead [approximation]
  "tileset_extras.asset", "hartcore_special_tileset.png", "caustics_1.png",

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
  "repairStation_down.png", "chestGreen.png", "bossChestGlurch.png", "anvilTin_down.png", "salvage_icons.png", "upgrade_forge_ui.png", "crafting_ui_toolbox.png", "enhancement_UI.png", "character_customization_ui.png",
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
  "larvaBossStatue_emissive.png", "larvaBossStatue_top_emissive.png", "larvaBossStatue_ground_emissive.png", "hiveBossStatue_emissive.png", "hiveBossStatue_top_emissive.png",
  "hiveBossStatue_ground_emissive.png", "core_active.png", "core_active_emissive.png", "core_glow.png", "core_platform_glow.png",
];
// Files picked up by name pattern (their count varies): the character palettes
// [data: Data/ReplacementColorDataBlock/*Colors/*.asset], the hair shade sheets and the female body
export const OPTIONAL_PATTERNS: RegExp[] = [
  /^(BodySkin|EyeSkin|HairSkin|HairShade|ShirtSkin|PantsSkin)ReplacementColor\w*\.asset$/,
  /^miner_hairshade\d+\.png$/i,
  /^miner_hair\d+_helm\.png$/i,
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
export const STATUS_FILES = ["buff_debuff_icons.png", "buff_debuff_background.png", "mana_bar_limiter_minions.png"]; // the effects on you and what your minions keep of your mana
export const ICON_SHEETS = ["lootsprites_0.png", "pickaxeWood.png", "pickaxe.png", "pickaxe_tin.png", "sword_copper.png", "sword_tin.png",
  // UI sheets (see UI_SPRITES)
  "health_bar_expandable.png", "hunger_meter_expandable.png", "health_bar_divider.png", "crafting_ui_hand.png",
  "trashcan_ui.png", "quicktrash_item.png", "equipment_slot_silhouettes.png", "32x32_map_border.png", "FlareElements_0.png",
  "crafting_ui_tabs.png", "window_tab_icons.png", "gearset_icons.png", "tab_ui.png", "cattle_ui.png", "breed_toggle.png",
  "skill_icons.png", "skill_window_ui.png", "talent_icons.png", "talent_connections.png", "instrument_ui.png", "colorpicker_filtering_icon.png", "colorpicker_filtering_silhouette_icon.png", "eraser_icon.png", ...STATUS_FILES,
  // world objects
  "gravestone_.png"];
// ---------- UI pieces [data] ----------
// From the game's sprite data: [sheet, x, y, width, height, left, top, right, bottom], where the
// last four are the sprite's stretch borders (edges that keep their size when the piece is
// resized). Positions are from the sheet's top-left.
export const UI_SPRITES: Record<string, [string, number, number, number, number, number, number, number, number]> = {
  // the seasonal merchant's switch between the seasons [data: CraftingCategoryNavigationUI, seasonal_merchant_ui sprites; its windowInfos' icons by season number]
  seasonBox: ["seasonal_merchant_ui.png", 0, 0, 16, 32, 10, 10, 2, 4], seasonDown: ["seasonal_merchant_ui.png", 48, 8, 10, 8, 0, 0, 0, 0], seasonUp: ["seasonal_merchant_ui.png", 48, 16, 10, 8, 0, 0, 0, 0],
  seasonDownPressed: ["seasonal_merchant_ui.png", 48, 24, 10, 8, 0, 0, 0, 0], seasonUpPressed: ["seasonal_merchant_ui.png", 48, 32, 10, 8, 0, 0, 0, 0],
  season1: ["seasonal_merchant_ui.png", 64, 14, 14, 14, 0, 0, 0, 0], season2: ["seasonal_merchant_ui.png", 64, 28, 14, 14, 0, 0, 0, 0], season3: ["seasonal_merchant_ui.png", 28, 32, 14, 14, 0, 0, 0, 0],
  season4: ["seasonal_merchant_ui.png", 0, 32, 14, 14, 0, 0, 0, 0], season5: ["seasonal_merchant_ui.png", 64, 0, 14, 14, 0, 0, 0, 0], season7: ["seasonal_merchant_ui.png", 78, 0, 14, 14, 0, 0, 0, 0],
  // equipment slot silhouettes [data: equipment_slot_silhouettes sprites]
  // the reeling game [data: fishing_progression_bar, fishing_ui_3 / 7 / 8 / 9, fishingrod_with_reel_0-2] and the mana bar's divider
  fishBar: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 0, 60, 100, 8, 0, 0, 0, 0],
  fishTension: ["fishing_ui.png", 10, 10, 6, 5, 2, 2, 2, 2],
  fishTensionFill: ["fishing_ui.png", 0, 11, 6, 3, 2, 1, 2, 1],
  fishIcon: ["fishing_ui.png", 33, 0, 12, 8, 0, 0, 0, 0],
  fishIconFight: ["fishing_ui.png", 33, 8, 12, 8, 0, 0, 0, 0],
  reelRodPull: ["fishingrod_with_reel.png", 0, 0, 18, 42, 0, 0, 0, 0],
  reelRod: ["fishingrod_with_reel.png", 18, 0, 18, 42, 0, 0, 0, 0],
  reelHandle: ["fishingrod_with_reel.png", 36, 0, 18, 42, 0, 0, 0, 0],
  manaDivider: ["mana_bar_divider 1.png", 0, 0, 1, 6, 0, 0, 0, 0],
  minionIcon: ["minion_count_icon.png", 0, 0, 12, 8, 0, 0, 0, 0],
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
  tabIconSouls: ["window_tab_icons.png", 24, 0, 12, 12, 0, 0, 0, 0],
  soulLines: ["soul_ui.png", 0, 0, 63, 60, 0, 0, 0, 0],
  ...Object.fromEntries(SOULS.flatMap((s) => [[`soulSlot_${s.id}`, ["soul_ui.png", s.slot[0], s.slot[1], s.slot[2], s.slot[2], 0, 0, 0, 0]], [`soulIcon_${s.id}`, ["soul_ui.png", s.icon[0], s.icon[1], s.icon[2], s.icon[2], 0, 0, 0, 0]]])),
  // the skill window: its frame, and the icons in the game's order [data: SkillUIElement, Resources/SkillIconsTable]
  buffGood: ["buff_debuff_background.png", 0, 0, 14, 14, 0, 0, 0, 0], buffBad: ["buff_debuff_background.png", 14, 0, 14, 14, 0, 0, 0, 0],
  ...Object.fromEntries(Object.entries(CONDITIONS).map(([n, [, x, y]]) => [`cond:${n}`, ["buff_debuff_icons.png", x, y, 14, 14, 0, 0, 0, 0] as [string, number, number, number, number, number, number, number, number]])),
  manaLimit: ["mana_bar_limiter_minions.png", 0, 0, 10, 12, 0, 0, 0, 0], manaBack: ["health_bar_expandable.png", 8, 0, 8, 16, 3, 6, 3, 6],
  instWhite: ["instrument_ui.png", 0, 0, 20, 32, 6, 4, 6, 11], instWhiteDown: ["instrument_ui.png", 40, 0, 20, 32, 6, 4, 6, 10],
  instBlack: ["instrument_ui.png", 60, 0, 14, 32, 4, 2, 4, 18], instBlackDown: ["instrument_ui.png", 88, 0, 14, 32, 4, 2, 4, 18], instPanel: ["instrument_ui.png", 102, 0, 32, 32, 10, 10, 10, 10],
  // (the gold ones of the last level lie 24 lower on the same sheet)
  ...Object.fromEntries(([[0, 0], [12, 0], [24, 0], [0, 12], [12, 12], [36, 0], [24, 12], [36, 12], [48, 0], [48, 12], [60, 0], [60, 12]] as const).map(([x, y], i) => [`skillGold${i}`, ["skill_icons.png", x, y + 24, 12, 12, 0, 0, 0, 0] as [string, number, number, number, number, number, number, number, number]])),
  skillFrame: ["skill_window_ui.png", 0, 0, 16, 16, 2, 2, 2, 2], skillFrameGold: ["skill_window_ui.png", 16, 0, 16, 16, 2, 2, 2, 2], skillStar: ["skill_window_ui.png", 2, 19, 10, 10, 0, 0, 0, 0],
  skill0: ["skill_icons.png", 0, 0, 12, 12, 0, 0, 0, 0], skill1: ["skill_icons.png", 12, 0, 12, 12, 0, 0, 0, 0],
  skill2: ["skill_icons.png", 24, 0, 12, 12, 0, 0, 0, 0], skill3: ["skill_icons.png", 0, 12, 12, 12, 0, 0, 0, 0],
  skill4: ["skill_icons.png", 12, 12, 12, 12, 0, 0, 0, 0], skill5: ["skill_icons.png", 36, 0, 12, 12, 0, 0, 0, 0],
  skill6: ["skill_icons.png", 24, 12, 12, 12, 0, 0, 0, 0], skill7: ["skill_icons.png", 36, 12, 12, 12, 0, 0, 0, 0],
  skill8: ["skill_icons.png", 48, 0, 12, 12, 0, 0, 0, 0], skill9: ["skill_icons.png", 48, 12, 12, 12, 0, 0, 0, 0],
  skill10: ["skill_icons.png", 60, 0, 12, 12, 0, 0, 0, 0], skill11: ["skill_icons.png", 60, 12, 12, 12, 0, 0, 0, 0],
  gearIcon0: ["gearset_icons.png", 0, 0, 10, 10, 0, 0, 0, 0],
  gearIcon1: ["gearset_icons.png", 10, 0, 10, 10, 0, 0, 0, 0],
  gearIcon2: ["gearset_icons.png", 20, 0, 10, 10, 0, 0, 0, 0],
  statsTab: ["tab_ui.png", 0, 0, 24, 12, 2, 2, 2, 2],
  statsIcon: ["tab_ui.png", 24, 8, 8, 8, 0, 0, 0, 0],
  // trash can [data: TrashCanUI > Background trashcan_ui_8, trashCanIcon trashcan_ui_3, lid trashcan_ui_6]
  trashBg: ["trashcan_ui.png", 24, 33, 10, 10, 4, 4, 4, 4],
  trashSlot: ["trashcan_ui.png", 24, 1, 8, 8, 3, 3, 3, 3], // the green behind its slot, trashcan_ui_5, and the slot's frame, trashcan_ui_2
  trashFrame: ["trashcan_ui.png", 32, 1, 8, 8, 2, 2, 2, 2],
  trashIcon: ["trashcan_ui.png", 24, 17, 16, 16, 0, 0, 0, 0],
  trashLid: ["trashcan_ui.png", 40, 17, 16, 16, 0, 0, 0, 0],
  // the can while something is in the trash slot [data: trashCanIconFull = trashcan_ui_7]
  trashFull: ["trashcan_ui.png", 2, 36, 16, 16, 0, 0, 0, 0],
  // the salvage and repair window [data: SalvageAndRepairUI sprites]
  // the merchants' Sell button and its coin [data: SellUI: stats_button_0, ancient_coin_symbol]
  sellButton: ["stats_button.png", 0, 0, 24, 12, 2, 2, 2, 2],
  sellCoin: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 147, 84, 8, 8, 0, 0, 0, 0],
  salvPanel: ["crafting_ui_hand.png", 56, 0, 32, 32, 8, 8, 8, 8], // crafting_ui_hand_11
  salvButton: ["character_customization_ui.png", 32, 16, 16, 16, 7, 3, 7, 3], // character_customization_ui_6
  // the upgrade station's window, its button (up and pressed), the arrow, the preview's frame, and the marks on what was upgraded
  // (the second at the highest level) [data: upgrade_forge_ui sprites]
  upPanel: ["upgrade_forge_ui.png", 0, 0, 32, 32, 10, 8, 10, 8],
  upFrame: ["upgrade_forge_ui.png", 32, 0, 8, 8, 1, 1, 1, 1],
  upArrow: ["upgrade_forge_ui.png", 40, 0, 8, 8, 0, 0, 0, 0],
  upMark: ["upgrade_forge_ui.png", 32, 8, 6, 6, 0, 0, 0, 0],
  upMarkMax: ["upgrade_forge_ui.png", 40, 8, 6, 6, 0, 0, 0, 0],
  upIcon: ["upgrade_forge_ui.png", 32, 16, 16, 16, 0, 0, 0, 0],
  upButtonDown: ["upgrade_forge_ui.png", 48, 0, 16, 16, 2, 2, 2, 2],
  upButton: ["upgrade_forge_ui.png", 48, 16, 16, 16, 5, 6, 5, 6],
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
  // the magic barrier's border around the health bar: whole, and without its right edge for when it isn't full [data: barrier_bar_border]
  barrierBar: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 74, 71, 8, 16, 2, 2, 2, 2],
  barrierPart: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 74, 71, 6, 16, 2, 2, 0, 2],
  hpFrame: ["health_bar_expandable.png", 8, 0, 8, 16, 3, 6, 3, 6], // health_bar_expandable_1
  hpFill: ["health_bar_expandable.png", 0, 0, 8, 8, 1, 5, 1, 2], // health_bar_expandable_0
  foodFill: ["hunger_meter_expandable.png", 0, 0, 8, 4, 2, 0, 2, 0], // hunger_meter_expandable_0
  castFill: ["hunger_meter_expandable.png", 8, 6, 8, 4, 2, 0, 2, 0], // hunger_meter_expandable_3 (the cast bar's fill)
  castDivider: ["health_bar_expandable.png", 16, 0, 2, 8, 0, 2, 0, 2], // health_bar_expandable_3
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
  lockedBorder: ["sactx-0-256x128-Uncompressed-ui", 26, 18, 20, 20, 0, 0, 0, 0], // favorite_border
  // the torch's orange glow (Torch prefab > Glow: FlareElements2_0_0, a 256x256 cell of
  // FlareElements_0.png, tinted (1, 0.58, 0, 0.78), scale 0.3, 0.625 tiles up, TorchGlow material)
  torchGlow: ["FlareElements_0.png", 0, 0, 256, 256, 0, 0, 0, 0],
  // the item tooltip's frame (SlotHoverTooltip > Background: 32x32_map_border, borders 4)
  tooltipBorder: ["32x32_map_border.png", 0, 0, 32, 32, 4, 4, 4, 4],
  // beside the name of food, valuables and key items [data: SlotHoverTooltip hoverTitleIcons: food_symbol_0, ancient_coin_symbol, key_symbol]
  hoverFood: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 140, 64, 8, 8, 0, 0, 0, 0],
  hoverCoin: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 147, 84, 8, 8, 0, 0, 0, 0],
  hoverKey: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 199, 111, 4, 8, 0, 0, 0, 0],
  // key hints in the bottom-right corner [data: IngameButtonHintsUI; on_screen_icons_0-6]
  hintBag: [IBH, 52, 78, 24, 24, 0, 0, 0, 0],
  hintMap: [IBH, 78, 104, 24, 24, 0, 0, 0, 0],
  hintInteract: [IBH, 104, 104, 24, 24, 0, 0, 0, 0],
  hintClose: [IBH, 78, 78, 24, 24, 0, 0, 0, 0],
  hintPlace: [IBH, 0, 52, 24, 24, 0, 0, 0, 0],
  hintPickUp: [IBH, 104, 78, 24, 24, 0, 0, 0, 0],
  hintEat: [IBH, 26, 52, 24, 24, 0, 0, 0, 0],
  filterPick: ["colorpicker_filtering_icon.png", 0, 0, 16, 16, 0, 0, 0, 0],
  filterNone: ["colorpicker_filtering_silhouette_icon.png", 0, 0, 16, 16, 0, 0, 0, 0],
  filterClear: ["eraser_icon.png", 0, 0, 16, 16, 0, 0, 0, 0],
  hintShortcuts: [IBH, 26, 78, 24, 24, 0, 0, 0, 0], // on_screen_icons_10
  shortcutsPanel: ["instrument_ui.png", 74, 0, 14, 32, 4, 2, 4, 18], // instrument_ui_4
  // the hotbar's row arrows and row indicator [data: ItemSlotsBar > hotBarSwapButtonsContainer:
  // hotbar_navigation_arrows_0-3, hotbarIndicator, crafting_ui_hand_20]
  hotbarUp: ["sactx-0-256x128-Uncompressed-ui", 157, 95, 8, 7, 0, 0, 0, 0],
  hotbarUpPressed: ["sactx-0-256x128-Uncompressed-ui", 167, 89, 8, 7, 0, 0, 0, 0],
  hotbarDown: ["sactx-0-256x128-Uncompressed-ui", 171, 98, 8, 7, 0, 0, 0, 0],
  hotbarDownPressed: ["sactx-0-256x128-Uncompressed-ui", 157, 86, 8, 7, 0, 0, 0, 0],
  hotbarIndicator: ["sactx-0-256x128-Uncompressed-ui", 84, 75, 1, 2, 0, 0, 0, 0],
  arrowMarker: ["crafting_ui_hand.png", 128, 0, 8, 8, 3, 3, 3, 3],
  // the statues' window [data: BossStatueUI; rects boss_statue_ui_*]: its back, the lines (dark and lit), the lit frames, the
  // three crystals' places and the five stones over a recipe that isn't free yet
  statueBg: ["boss_statue_ui.png", 0, 0, 32, 32, 13, 13, 13, 14], statueLine: ["boss_statue_ui.png", 64, 24, 8, 8, 0, 0, 0, 0], statueLineOn: ["boss_statue_ui.png", 72, 24, 8, 8, 0, 0, 0, 0],
  statueBend: ["boss_statue_ui.png", 64, 16, 8, 8, 0, 0, 0, 0], statueBendOn: ["boss_statue_ui.png", 80, 24, 8, 8, 0, 0, 0, 0], statueFrame: ["boss_statue_ui.png", 72, 16, 8, 8, 1, 1, 1, 1],
  crystal0: ["boss_statue_ui.png", 65, 0, 15, 16, 0, 0, 0, 0], crystal1: ["boss_statue_ui.png", 81, 0, 15, 16, 0, 0, 0, 0], crystal2: ["boss_statue_ui.png", 97, 0, 15, 16, 0, 0, 0, 0],
  stone0: ["boss_statue_ui.png", 32, 0, 11, 11, 0, 0, 0, 0], stone1: ["boss_statue_ui.png", 43, 0, 13, 8, 0, 0, 0, 0], stone2: ["boss_statue_ui.png", 32, 12, 10, 13, 0, 0, 0, 0],
  stone3: ["boss_statue_ui.png", 42, 19, 10, 6, 0, 0, 0, 0], stone4: ["boss_statue_ui.png", 53, 8, 11, 16, 0, 0, 0, 0],
  statueSlot: ["crafting_ui_hand.png", 56, 32, 8, 8, 1, 1, 1, 1], statueLock: ["crafting_ui_hand.png", 88, 0, 8, 8, 3, 3, 3, 3], // crafting_ui_hand_12
  // the cook book [data: CookBook; rects cookbook_ui_*, food_category_icons_*]
  bookSide: ["cookbook_ui.png", 32, 0, 16, 32, 9, 10, 2, 10], bookIcon: ["cookbook_ui.png", 56, 0, 8, 10, 0, 0, 0, 0],
  food1: ["food_category_icons.png", 0, 20, 16, 10, 0, 0, 0, 0], food2: ["food_category_icons.png", 0, 10, 16, 10, 0, 0, 0, 0], food3: ["food_category_icons.png", 0, 0, 16, 10, 0, 0, 0, 0],
  smeltArrow: ["crafting_ui_hand.png", 56, 40, 8, 8, 0, 0, 0, 0], // crafting_ui_hand_14, the furnace window's arrow
  powerIcon: ["sactx-0-256x128-Uncompressed-ui-549e2db5.png", 190, 112, 6, 8, 0, 0, 0, 0], // electricity_symbol, in the same window
  // the mouse pointer (cursor_inv, recoloured by the cursor skin at load)
  pointer: ["sactx-0-256x128-Uncompressed-ui", 147, 94, 8, 8, 0, 0, 0, 0],
  // the placement cursor: blue when the item can go there, red when not, with its 9-sliced
  // padding frame 1.375 tiles wide [data: PlaceObjectSlot goodSprite / badSprite / padding]
  // the Creative item browser and options [data: CraftingSelectorUI, CreativeModeOptionsUI sprites]
  cBg: ["cookbook_ui.png", 0, 0, 32, 32, 8, 10, 8, 10], // cookbook_ui_0
  cCatBg: ["creative_ui.png", 0, 0, 16, 32, 9, 10, 2, 10], // creative_ui_0
  cSubBg: ["creative_ui.png", 40, 0, 16, 32, 9, 10, 2, 10], // creative_ui_6
  cCatSlot: ["creative_ui.png", 16, 0, 8, 8, 1, 1, 1, 1], // creative_ui_1
  cItemSlot: ["creative_ui.png", 16, 8, 8, 8, 1, 1, 1, 1], // creative_ui_11
  cHover: ["creative_ui.png", 16, 16, 8, 8, 3, 3, 3, 3], // creative_ui_12
  // the animal window [data: Main Manager CattleUI: cattle_ui_1 to _4, breed_toggle]
  cowInput: ["cattle_ui.png", 32, 0, 8, 8, 2, 2, 2, 2],
  cowInputOn: ["cattle_ui.png", 40, 0, 8, 8, 3, 3, 3, 3],
  cowTitle: ["cattle_ui.png", 48, 0, 32, 32, 4, 4, 4, 4],
  cowTop: ["cattle_ui.png", 80, 0, 32, 16, 12, 9, 12, 3],
  cowBreedOn: ["breed_toggle.png", 0, 0, 16, 16, 0, 0, 0, 0],
  cowBreedOff: ["breed_toggle.png", 16, 0, 16, 16, 0, 0, 0, 0],
  // the mount's window [data: Main Manager MountUI: mount_icons_0 to _3]
  mountFollow: ["mount_icons.png", 0, 0, 16, 16, 0, 0, 0, 0],
  mountStay: ["mount_icons.png", 16, 0, 16, 16, 0, 0, 0, 0],
  mountOff: ["mount_icons.png", 32, 0, 16, 16, 0, 0, 0, 0],
  mountCattle: ["mount_icons.png", 48, 0, 16, 16, 0, 0, 0, 0],
  cButton: ["creative_ui.png", 72, 0, 24, 12, 2, 2, 2, 2], // creative_ui_13
  cUp0: ["creative_ui.png", 24, 0, 8, 6, 0, 0, 0, 0], cDown0: ["creative_ui.png", 24, 6, 8, 6, 0, 0, 0, 0],
  cUp1: ["creative_ui.png", 32, 0, 8, 6, 0, 0, 0, 0], cDown1: ["creative_ui.png", 32, 6, 8, 6, 0, 0, 0, 0],
  cUp2: ["creative_ui.png", 64, 0, 8, 6, 0, 0, 0, 0], cDown2: ["creative_ui.png", 64, 6, 8, 6, 0, 0, 0, 0],
  cUp2Off: ["creative_ui.png", 56, 0, 8, 6, 0, 0, 0, 0], cDown2Off: ["creative_ui.png", 56, 6, 8, 6, 0, 0, 0, 0],
  cOptions: ["character_customization_ui.png", 0, 0, 32, 32, 9, 9, 5, 7], // character_customization_ui_0
  placeGood: ["cursor_placement.png", 16, 16, 16, 16, 0, 0, 0, 0],
  placeBad: ["cursor_placement.png", 32, 16, 16, 16, 0, 0, 0, 0],
  placePadGood: ["cursor_placement_padding.png", 16, 16, 16, 16, 3, 3, 3, 3],
  placePadBad: ["cursor_placement_padding.png", 32, 16, 16, 16, 3, 3, 3, 3],
};
// ---------- UI layout [data] ----------
// Positions and sizes from the game's UI (Global Objects (Main Manager) > UI Camera > IngameUI and
// the slot prefabs), in UI units: the screen is 30 units wide, (0, 0) is its center and +y is up.
// the pets' talents' pictures
// the skill talents' icons and the lines between them [data: talent_icons, talent_connections_0 / _1 (lit)]
for (const [k, l] of Object.entries(SKILL_TALENTS)) l.forEach((t, i) => { UI_SPRITES[`st_${k}${i}`] = ["talent_icons.png", t.icon[0], t.icon[1], 16, 16, 0, 0, 0, 0]; });
UI_SPRITES.talLine0 = ["talent_connections.png", 0, 0, 8, 8, 0, 0, 0, 0];
UI_SPRITES.talLine1 = ["talent_connections.png", 8, 0, 8, 8, 0, 0, 0, 0];
for (const [n, t] of Object.entries(PET_TALENTS)) for (const [type, [sheet, x, y, w, h]] of Object.entries(t.icons)) {
  if (!ICON_SHEETS.includes(sheet)) ICON_SHEETS.push(sheet);
  UI_SPRITES[`tal${n}${type}`] = [sheet, x, y, w, h, 0, 0, 0, 0];
}
export const UI_LAYOUT = {
  health: { x: -10.938, y: 6.812, frameW: 6.375, frameH: 0.469, fillW: 6.25, fillH: 0.375 },
  hunger: { x: -10.938, y: 6.188, frameDy: 0.106, frameW: 6.375, frameH: 0.3, fillDy: 0.1, fillW: 6.25, fillH: 0.2 },
  // the mana bar takes the food bar's place and the food bar moves down 0.625 [decompiled: PlayerHungerBarUI
  // VisibilityState.BelowManaBar y 5.5625, BelowHealthBar 6.1875; data: PlayerManaBarUI]
  mana: { x: -10.938, y: 6.188, frameW: 6.375, frameH: 0.469, fillW: 6.25, fillH: 0.375, hungerDrop: 0.625 },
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
  // the hand / station crafting windows [data: Main Manager > SimpleCraftingUIContainer (y -0.8125) > SimpleCraftingUI
  // (y 2.625) > RecipeUI (spread 1.42) > RecipesBackground (x -0.03125, 4.6875 x 3.25), titleBackground (y 1.817);
  // decompiled: SimpleCraftingUIContainer (root x -4.625 beside the character window, windows 5 apart)]
  craft: { rootX: -4.625, windowSpacing: 5, y: 1.8125, spread: 1.42, bgDx: -0.03125, bgW: 4.6875, bgH: 3.25, titleDx: 0.003, titleDy: 1.817, titleW: 2.994, titleH: 0.75 },
  // the character window that opens with the inventory [data: IngameUI > CharacterWindow, positions
  // added up through its parents; shown by UIManager whenever the player's own inventory opens]
  character: {
    bg: { x: 4.21875, y: 3.1875, w: 5.5625, h: 6 }, // crafting_ui_hand_0
    // top tabs: background pivot point (sprite pivot 0.5, 0.2217) and icon centre; the souls tab only
    // shows once souls are unlocked (CharacterWindowUI)
    tabs: [{ x: 2.1875, y: 6.1875, iconX: 2.1875, iconY: 6.5, icon: "tabIconCharacter" }, { x: 3.375, y: 6.1875, iconX: 3.4375, iconY: 6.5, icon: "tabIconSkills" }, { x: 4.5625, y: 6.1875, iconX: 4.5625, iconY: 6.5, icon: "tabIconSouls" }],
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
  // the Creative item browser [data: Main Manager > CraftingSelectorUI at (0, 3.75): 6 x 4 items showing, 1.375
  // apart; two tab columns 1.125 apart; decompiled: CraftingSelectorUI, CraftingSelectorFilterCategoryUI] and the
  // options panel [data: CreativeModeOptionsUI at (-11.5, 0.125), top 3.3125 up, 5.25 wide]
  creative: {
    bg: { x: 0, y: 3.75, w: 13.375, h: 7.625 }, cat: { x: -5.71875, y: 3.75, w: 1.9375, h: 7.625 }, sub: { x: -3.93, y: 3.75, w: 2, h: 7.625 },
    // what shows of each list [data: UIScrollWindow windowWidth x windowHeight; items 9 x 5.5, tabs 1.7 x 6.25]
    window: [{ x: -5.6875, y: 3.75, w: 1.7, h: 6.25 }, { x: -3.8675, y: 3.75, w: 1.7, h: 6.25 }, { x: 1.5625, y: 3.375, w: 9, h: 5.5 }],
    tabX: [-5.6875, -3.8675], tabY: 6.25, tabStep: 1.125, tabRows: 5, cols: 6, rows: 4, itemX: 1.5625, itemY: 5.4375, step: 1.375,
    arrows: [{ x: -5.625, up: 7.125, down: 0.3125 }, { x: -3.805, up: 7.125, down: 0.3125 }, { x: 6.0625, up: 6.3125, down: 0.375 }],
    title: { x: 1.625, y: 7.0625, color: 0x915b26 }, line: { x: 1.625, y: 6.6875, w: 8.75, color: 0xb96235, alpha: 0.51 },
    // UIManager.slotBorderRarityColors, from Poor (-1) up
    rarity: [0xffab5a, 0xffab5a, 0x2bc02d, 0x3680c8, 0xc537b8, 0xff5f00],
    options: { x: -11.5, top: 3.4375, w: 5.25, pad: 0.375, titleMax: 5, textMax: 4, gaps: [0.625, 0.4375, 0.4375], bottom: 0.5, titleColor: 0x80350d, minW: 2.5, textColor: 0xe7e7e7 },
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
export const BODY_OFFSET_Y = 10; // [data: Player.prefab SROffset: 0.6875 up and 0.0585 south, which shows 0.629 tiles up]
const runBob: AnimKey<number>[] = [[0, 0], [0.25, 1], [0.5, 2], [0.75, 0], [1, 1], [1.25, 2]];
const row = (r: number): AnimKey<[number, number]>[] => [0, 1, 2, 3, 4, 5].map((c) => [c * 0.25, [c, r]]);
export const PLAYER_ANIM: Record<string, Record<"D" | "R" | "U", PlayerClip>> = {
  idle: {
    D: { length: 1, loop: true, body: [[0, [0, 0]]], carry: [[0, [-5, -1]]] },
    R: { length: 1, loop: true, body: [[0, [1, 0]]], carry: [[0, [-3, -1]]] },
    U: { length: 1, loop: true, body: [[0, [2, 0]]], carry: [[0, [5, 0]]] },
  },
  // MinerShield*: raising the shield; it stays at the last frame (the shield's own sheet: see offhand.ts)
  shield: {
    D: { length: 0.0833, loop: false, body: [[0, [0, 0]], [0.033, [0, 4]]], carry: [[0, [0, 1]]] },
    R: { length: 0.0667, loop: false, body: [[0, [3, 4]], [0.033, [2, 4]]], carry: [[0, [0, 0]]] },
    U: { length: 0.0667, loop: false, body: [[0, [2, 0]], [0.033, [4, 4]]], carry: [[0, [0, -1]]] },
  },
  // MinerSitting*
  sit: {
    D: { length: 1, loop: true, body: [[0, [3, 5]]], carry: [[0, [-5, 0]]] },
    R: { length: 1, loop: true, body: [[0, [4, 5]]], carry: [[0, [-4, 0]]] },
    U: { length: 1, loop: true, body: [[0, [5, 5]]], carry: [[0, [6, -2]]] },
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
// the same under an object you can walk over (a rug, big floor tiles), placed by the player
export const ENV_FILL_SOFT = 3999;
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
// the ground (an index of GROUND_ITEM) an item lays over water or a hole: its own, or a wall block's; -1 for none
// [decompiled: PlaceObjectSlot.GetTileTypeToPlace: a wall where there is no ground lays the ground of its tileset first]
export const groundOf = (item: string | null | undefined) =>
  !item ? -1 : WALL_GROUND[item] ?? (/^ground/.test(item) ? GROUND_ITEM.indexOf(item) : -1);
// a wall item -> the ground of its own tileset, where that ground is an item too (filled in below)
const WALL_GROUND: Record<string, number> = {};
// holding the button, a wall follows a ground (or the other way) only after this long [decompiled: tilePlacementTimer]
export const GROUND_TO_WALL = 0.65;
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
  // the game's objectID (for its particle effects, see particles.ts)
  oid?: number;
  // each sprite has an emissive layer (name_emissive.png), added over the light map with the
  // SpriteObject's emissiveColor
  emissive?: boolean;
  // the main sprite is a strip of animation frames (the first is shown) / a rectangle of an atlas
  reduction?: number; // what a hit loses against it
  frames?: number; rect?: [number, number, number, number]; flipX?: boolean; anim?: PropAnim;
  unlit?: boolean; // shines by itself: light and darkness don't change it [data: material SpriteObject (Unlit Opaque)]
  emit?: number[][]; // light emitters: [x, z, width, height, r, g, b, cover] from the south-west tile's centre
  hang?: number; // the side of a wall it hangs on: 0 north, 1 east, 2 south, 3 west
  // more sprite parts drawn with the main one
  parts?: { files: string[]; pivots: [number, number][]; x: number; y: number; z: number; flat?: boolean; emissive?: boolean; frames?: number; anim?: PropAnim; rect?: [number, number, number, number]; flipX?: boolean; unlit?: boolean }[];
  mural?: GenProp["mural"];
  lit?: GenProp["lit"]; // a circuit's lights
  // drops itself when broken [decompiled: DropLootSystem.DropSelfJob]
  self?: boolean;
  smash?: boolean; // a go-kart breaks it
  // the most damage one hit does [data: maxDamagePerHit]
  cap?: number;
};
export const emissiveOf = (f: string) => PROP_GLOW[f] ?? (f.startsWith("flameTurret_") ? f.replace("flameTurret_", "flameTurret_emissive_") : f.replace(/\.png$/, "_emissive.png"));
const seq = (base: string, n: number) => [`${base}.png`, ...Array.from({ length: n - 1 }, (_, i) => `${base}_${i + 2}.png`)];
export const ANCIENT_POT = 42, STALAGMITE = 43, CAVELING_FLOOR = 44, CAVELING_FLOOR_DARK = 45, CAVELING_POT = 46, BUSH = 47;
export const TALL_GRASS = 48, STONE_PILLAR = 49, SLIME_SMALL = 50, SLIME_MEDIUM = 51, SLIME_LARGE = 52, CLAY_POT = 53;
export const HIVE_GROWTH = 54, NATURE_BONES = 55;
// caveling short walls: one tile per piece (B, T, L, R, BL, BR, TL, TR) [data: CavelingShortWall*Entity
// objectID 5708, health 10, layer DefaultLowTrigger; sprites cavelingSmallWall<piece>, flat]
export const SHORT_WALL_PIECES = ["B", "T", "L", "R", "BL", "BR", "TL", "TR"] as const;
export const SHORT_WALL0 = 56; // 56..63
// The glow on the floor in front of a station while it works, as PropDef.emit [data: Furnace.prefab SRLightEmitterActiveGlow,
// CookingPot.prefab SRLightEmitter: colour, alpha 0.102 / 0.1216, half a tile, LightEmitterAmplify.mat multiplier 10, through
// the Amplify/Additive shader as in tools/extract-props.cjs] [decompiled: Furnace.SetActiveState, CookingPot.OnActive]
export const STATION_GLOW: Record<number, number[][]> = {
  [FURNACE]: [[0, -0.504, 0.5, 0.5, 0.81869, 0.29985, 0.00796, 0]],
  [COOKINGPOT]: [[0, -0.008, 0.5, 0.5, 1.16384, 0.42626, 0.01131, 0]],
};
// and while finished bars lie in the furnace [data: SRLightEmitterPostGlow, alpha 0.0392]
export const FURNACE_AFTER = [[0, -0.504, 0.5, 0.5, 0.12111, 0.01993, 0.00118, 0]];
export const PROPS: Record<number, PropDef> = {
  // AncientDestructibleEntity 5520: health 10, loot table 40; its sprites glow [data: AncientDestructible.prefab emissiveColor (1, 1, 1)]
  [ANCIENT_POT]: { name: "Ancient pot", oid: 5520, files: seq("ancientDestructible", 14), x: 0, y: 0.3125, z: -0.25, randomVariant: true, randomFlip: true, blocking: true, hp: 10, loot: 40, emissive: true,
    emit: [[0, -0.25, 1, 1, 0, 0.05976, 0.13772, 0]], // [data: its SRLightEmitter]
    pivots: [[0.5, 0.25], [0.5, 0.33333334], [0.5, 0.30769232], [0.5, 0.22222222], [0.5, 0.25], [0.46153846, 0.23529412], [0.5, 0.30769232], [0.5, 0.2857143], [0.5, 0.30769232], [0.5, 0.30769232], [0.5, 0.30769232], [0.5, 0.2857143], [0.5, 0.33333334], [0.5, 0.25]] },
  // StalagmiteEntity / StalagmiteStoneEntity / StalagmiteTreeEntity 5610: no health, non-blocking.
  // (this entry only keeps its place in the numbers: the ones in the pits are among the generated props, see DEEP)
  [STALAGMITE]: { name: "Stalagmite", files: seq("stalagmite_dirt", 3), x: 0, y: 0, z: 0, randomVariant: true, randomFlip: true, blocking: false,
    pivots: [[0.5, 0.048780486], [0.53846157, 0.06666667], [0.5, 0.11111111]] },
  // CavelingFloorTileEntity 5700 / CavelingFloorTileDarkEntity 5710: health 2, flat at y 0.01
  [CAVELING_FLOOR]: { name: "Caveling floor tile", oid: 5700, files: seq("cavelingFloorTile", 4), x: 0, y: 0.01, z: 0, flat: true, randomVariant: true, blocking: false, hp: 2, pivots: [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  [CAVELING_FLOOR_DARK]: { name: "Caveling floor tile", oid: 5710, files: seq("cavelingFloorTileDark", 4), x: 0, y: 0.01, z: 0, flat: true, randomVariant: true, blocking: false, hp: 2, pivots: [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  // CavelingPotEntity 5702: health 20, loot table 450
  [CAVELING_POT]: { name: "Caveling pot", oid: 5702, files: seq("cavelingPot", 4), x: 0, y: 0.5625, z: -0.3125, randomVariant: true, randomFlip: true, blocking: true, hp: 20, loot: 450,
    pivots: [[0.5, 0.5], [0.36363637, 0.5], [0.5, 0.5], [0.5, 0.5]] },
  // BushEntity 5619: health 1; TallGrassEntity 5620: health 2
  [BUSH]: { name: "Bush", oid: 5619, files: seq("bush", 3), x: 0, y: 0, z: -0.1875, randomVariant: true, randomFlip: true, blocking: false, hp: 1, pivots: [[0.5, 0.1875], [0.5, 0.125], [0.5, 0.0625]] },
  [TALL_GRASS]: { name: "Tall grass", oid: 5620, files: seq("tallGrass", 4), x: 0, y: 0, z: -0.1875, randomVariant: true, randomFlip: true, blocking: false, hp: 2, pivots: [[0.5, 0.03125], [0.5, 0.03125], [0.5, 0.03125], [0.5, 0.03125]] },
  // BrokenStonePillarEntity 5701: health 2; variation 0 shows the tall pillar
  [STONE_PILLAR]: { name: "Broken stone pillar", oid: 5701, files: ["brokenStonePillar.png"], x: 0, y: 0.0625, z: -0.25, blocking: true, hp: 2, pivots: [[0.5, 0]] },
  // SlimeDestructSmall / Medium / LargeEntity 5602-5604: health 20 / 40 / 70, loot 10 / 31 / 31; large is 2x2
  [SLIME_SMALL]: { name: "Slime lump", oid: 5602, files: ["slimeDestructible.png"], x: 0, y: 0.375, z: -0.25, blocking: true, hp: 20, loot: 10, pivots: [[0.5, 0.3846154]] },
  [SLIME_MEDIUM]: { name: "Slime lump", oid: 5603, files: ["slimeDestructible_medium.png"], x: 0, y: 0.5625, z: -0.3125, blocking: true, hp: 40, loot: 31, pivots: [[0.5, 0.33333334]] },
  [SLIME_LARGE]: { name: "Slime lump", oid: 5604, files: ["slimeDestructible_large.png"], x: 0.5, y: 0.5, z: -0.3125, blocking: true, hp: 70, loot: 31, size: [2, 2], pivots: [[0.5, 0.25925925]] },
  // ClayPotEntity 5722: health 20, loot table 44; HiveDestructible1Entity 5609: health 2, loot 23
  [CLAY_POT]: { name: "Clay pot", oid: 5722, files: seq("clayPot", 4), x: 0, y: 0.5625, z: -0.3125, randomVariant: true, blocking: true, hp: 20, loot: 44,
    pivots: [[0.5, 0.42857143], [0.5, 0.46666667], [0.5, 0.5], [0.54545456, 0.3846154]] },
  [HIVE_GROWTH]: { name: "Hive growth", oid: 5609, files: seq("hiveGrowth", 2), x: 0, y: 0.5, z: -0.3125, randomVariant: true, randomFlip: true, blocking: true, hp: 2, loot: 23, pivots: [[0.5, 0.4375], [0.5, 0.4375]] },
  // NatureBonesEntity 5615: health 2, flat (the small bones)
  [NATURE_BONES]: { name: "Bones", oid: 5615, files: seq("natureBones", 5), x: 0, y: 0.015, z: 0, flat: true, randomVariant: true, randomFlip: true, blocking: false, hp: 2,
    pivots: [[0.41666666, 0.42857143], [0.54545456, 0.5], [0.44444445, 0.14285715], [0.46666667, 0.5714286], [0.46666667, 0.36363637]] },
  ...Object.fromEntries(SHORT_WALL_PIECES.map((p, i) => [SHORT_WALL0 + i, {
    name: "Caveling wall", oid: 5708, files: [`cavelingSmallWall${p}.png`], x: 0, y: 0.021, z: 0, flat: true, blocking: false, hp: 10, pivots: [[0.5, 0.5]] as [number, number][], // (a trigger, not solid: response 254)
  } satisfies PropDef])),
};
// The props read from the export by tools/extract-props.cjs (see propsData.ts): tiles 65 and up, in
// the generated list's order. Their object id and variation (for dungeons and environment spawns)
// and their entity name (for rooms) say which tile each becomes.
export const GEN_PROP0 = 65;
export const GEN_TILE_BY_OBJECT: Record<string, number> = {};
export const GEN_TILE_BY_ENTITY: Record<string, number> = {};
// the ones otherwise only the player builds, for the dungeons that have them too
export const GEN_TILE_MADE: Record<string, number> = {};
// from the tile a room or dungeon names for an object to its south-west tile [data: prefabCornerOffset]
export const TILE_CORNER: Record<number, [number, number]> = {};
// the electrical props' electricity data, by tile (see electricity.ts)
export const ELEC_BY_TILE: Record<number, { entity: string; source: number; blocks: boolean; circuit: number; mode: number; dir: [number, number]; radius?: number; variation: number }> = {};
const prettyName = (entity: string) => entity.replace(/Entity\d*$/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase())
  .replace(/ ([A-Z])/g, (_, c: string) => " " + c.toLowerCase());
GEN_PROPS.forEach((g, i) => {
  const tile = GEN_PROP0 + i;
  const [main, ...rest] = g.parts;
  PROPS[tile] = {
    name: prettyName(g.entity), oid: g.id, files: main.files, pivots: main.pivots, x: main.x, y: main.y, z: main.z, flat: main.flat,
    randomVariant: g.randomVariant, randomFlip: g.randomFlip, blocking: g.blocking, hp: g.hp, loot: g.loot,
    size: g.size[0] > 1 || g.size[1] > 1 ? g.size : undefined, emissive: main.emissive, frames: main.frames, anim: main.anim, rect: main.rect, flipX: main.flipX, unlit: main.unlit, hang: g.hang, emit: g.emit,
    parts: rest.length ? rest : undefined, mural: g.mural, self: g.self, smash: g.smash, cap: g.cap, lit: g.lit,
  };
  // a robot arm's moving parts are drawn as it works; what stands still is its stand and its base (see updateAutomation)
  if (/^Robot(Farm)?Arm/.test(g.entity)) {
    const art = g.entity.startsWith("RobotFarmArm") ? "seedArm" : "robotArm";
    const part = (f: string) => g.parts.find((q) => q.files[0] === f)!, st = part(`${art}_stand.png`);
    Object.assign(PROPS[tile], { files: st.files, pivots: st.pivots, x: st.x, y: st.y, z: st.z, flat: undefined, parts: [part(`${art}.png`)] });
  }
  // a splitter lies the way it faces, mirrored facing left
  if (g.entity.startsWith("ConveyorBeltSplitter")) Object.assign(PROPS[tile], { files: [SPLITTER_SHEETS[g.variation]], flipX: g.variation === 3 || undefined, anim: main.anim });
  if (g.inv) CHEST_KINDS[tile] = { slots: g.inv[0] * g.inv[1], cols: g.inv[0] };
  if (g.elec) ELEC_BY_TILE[tile] = { entity: g.entity, ...g.elec, variation: g.variation };
  if (g.corner) TILE_CORNER[tile] = g.corner;
  if (g.made) { GEN_TILE_MADE[`${g.id}:${g.variation}`] ??= tile; return; }
  GEN_TILE_BY_OBJECT[`${g.id}:${g.variation}`] ??= tile;
  GEN_TILE_BY_ENTITY[g.entity] = tile;
});
// (its hallway names it without the room's name) [data: PassageNorthHallway]
GEN_TILE_BY_ENTITY.PassageBossStatue = GEN_TILE_BY_ENTITY.PassageBossStatue_PassageNorthHallway_26;
// The glass stations, among those props [data: GlassSmelterEntity 4044, GlassWorkbenchEntity 4045]; the smelter's glow while
// it works [data: GlassSmelter.prefab SRActiveGlow at z -0.509, the cooking pot's colour and alpha]
export const GLASS_SMELTER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "GlassSmelterEntity");
export const GLASS_BENCH = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "GlassWorkbenchEntity");
STATION_GLOW[GLASS_SMELTER] = [[0, -0.509, 0.5, 0.5, 1.16384, 0.42626, 0.01131, 0]];
// The smelter kiln's fire and glow [data: SmelterKiln.prefab SRActiveEmitter: the furnace's colour at alpha 0.1569, z -0.509]
export const SMELTER_KILN = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "SmelterKilnEntity");
STATION_GLOW[SMELTER_KILN] = [[0, -0.509, 0.5, 0.5, 1.9377, 0.70969, 0.01884, 0]];
// their unlit part is the fire, which only shows while they work [decompiled: Furnace.SetOffState / SetActiveState]
export const FIRE_STATIONS = new Set([GLASS_SMELTER, SMELTER_KILN]);
// objects' own lights: x, height, z (tiles from their tile's middle), range, dimmest, brightest, r, g, b
// [data: Light and LightFlickerEffect of the graphical prefabs]. Torches have their own list (LIGHT_TILES)
export const PROP_LIGHTS: Record<number, number[][]> = {};
GEN_PROPS.forEach((g, i) => { if (g.lights && g.parts[0].files[0] !== "TorchFire_idle.png") PROP_LIGHTS[GEN_PROP0 + i] = g.lights; });
// a station's light, on while it works [data: LightOptimizer; decompiled: CookingPot.OnActive; for the others when it is on
// is a guess: their light starts switched off]
export const STATION_LIGHT: Record<number, number[]> = {};
for (const [t, y] of [[FURNACE, 0.9875], [COOKINGPOT, 1.3], [GLASS_SMELTER, 0.9875], [SMELTER_KILN, 0.9875]]) STATION_LIGHT[t] = [0, y, 0, 5, 0.6, 0.7, 1, 0.78425, 0.52358];
// the smoke and embers of a working station, and where they sit [data: each prefab's ParticleSystems]
export const STATION_SMOKE: Record<number, [string, number[]]> = {
  [FURNACE]: ["Furnace/ParticleSystems", [0, 0.125, -0.5]], [GLASS_SMELTER]: ["GlassSmelter/ParticleSystems", [0, 0, -0.5]], [SMELTER_KILN]: ["SmelterKiln/ParticleSystems", [0, 0, -0.5]],
};
// [data: PressurePlateEntity's shape is a trigger for stepping on it] walked over, not blocking
if (GEN_TILE_BY_ENTITY.PressurePlateEntity !== undefined) PROPS[GEN_TILE_BY_ENTITY.PressurePlateEntity].blocking = false;
for (const [id, p] of Object.entries(PROPS)) if (p.size) ENV_SIZE[Number(id)] = p.size;
// what came after the first release of these: an older pick of the game's files doesn't have their pictures, and still opens
const propFiles = (list: PropDef[]) => [...new Set(list.flatMap((p) => [p, ...(p.parts ?? [])]).flatMap((p) => (p.emissive ? [...p.files, ...p.files.map(emissiveOf)] : p.files)))];
const LATE_PROP0 = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "VendingMachineEntity");
export const PROP_FILES = propFiles(Object.entries(PROPS).filter(([t]) => Number(t) < LATE_PROP0).map(([, p]) => p)).filter((f) => !KART_FILES.includes(f));
export const LATE_PROP_FILES = [...propFiles(Object.entries(PROPS).filter(([t]) => Number(t) >= LATE_PROP0).map(([, p]) => p)).filter((f) => !PROP_FILES.includes(f)), "jellyfish.png", "jellyfish_2.png"];
// Which tile a room's object becomes, by its entity data file (read at runtime for its data
// address). Objects not listed aren't in this edition yet and are left out of the room.
export const SCENE_OBJECT_TILES: Record<string, number> = {
  AncientDestructibleEntity: ANCIENT_POT, 
  CavelingFloorTileEntity: CAVELING_FLOOR, CavelingFloorTileDarkEntity: CAVELING_FLOOR_DARK, CavelingPotEntity: CAVELING_POT,
  BushEntity: BUSH, TallGrassEntity: TALL_GRASS, BrokenStonePillarEntity: STONE_PILLAR,
  SlimeDestructSmallEntity: SLIME_SMALL, SlimeDestructMediumEntity: SLIME_MEDIUM, SlimeDestructLargeEntity: SLIME_LARGE,
  ClayPotEntity: CLAY_POT, HiveDestructible1Entity: HIVE_GROWTH, NatureBonesEntity: NATURE_BONES,
  ...Object.fromEntries(SHORT_WALL_PIECES.map((p, i) => [`CavelingShortWall${p}Entity`, SHORT_WALL0 + i])),
  // objects this edition already has
  WoodenDestructibleEntity: CRATE, LargeWoodenDestructibleEntity1: CRATE_LONG, LargeWoodenDestructibleEntity2: CRATE_LARGE,
  LargeWoodenDestructibleEntity3: CRATE_TALL, MushroomEntity: MUSHROOM, GiantMushroomEntity: GIANT_MUSHROOM,
  CompleteHeartBerryPlantEntity: HEARTBERRY_PLANT, CompleteGlowingTulipPlantEntity: TULIP_PLANT, DiggingSpotEntity: DIGSPOT,
  CompleteBombPepperPlantEntity: PEPPER_PLANT, BombPepperPlantEntity: PEPPER_PLANT,
  RootPlantEntity: ROOT, FurnaceEntity: FURNACE, WoodWorkBenchEntity: WORKBENCH, CookingPotEntity: COOKINGPOT, BedEntity: BED,
  ChestEntity: STORAGE, // (the other kinds of chest are themselves)
  // [approximation: the decorative torch is drawn as the ordinary torch; it gives light the same way]
  DecorativeTorch1Entity: TORCH,
  TorchEntity: TORCH,
};
for (const [e, like] of [["CompleteBloatOatPlantEntity", "BloatOatPlantEntity"], ["PressurePlateDownEntity", "PressurePlateEntity"], ["TitanChestWithEffectsEntity", "TitanChestEntity"], ["AncientChestWithEffectsEntity", "AncientChestEntity"]]) {
  const at = GEN_PROPS.findIndex((g) => g.entity === like);
  if (at >= 0) SCENE_OBJECT_TILES[e] = GEN_TILE_BY_ENTITY[like] ?? GEN_PROP0 + at;
}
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
  if (s) SCENE_OBJECT_SIZE[e] ??= { size: s, corner: TILE_CORNER[t] ?? [0, 0] };
}
// the objects otherwise only the player builds, when a room has them: doors, gates, what hangs on walls, chests, furniture...
GEN_PROPS.forEach((g, i) => {
  if (!g.made || SCENE_OBJECT_TILES[g.entity] !== undefined) return;
  SCENE_OBJECT_TILES[g.entity] = GEN_PROP0 + i;
  if (g.size[0] > 1 || g.size[1] > 1) SCENE_OBJECT_SIZE[g.entity] ??= { size: g.size, corner: g.corner ?? [0, 0] };
});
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
  ...LATER_ROOMS, // past the wall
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
  ...LATER_TABLES,
};
// The dungeons themselves (see worldgen/dungeons.ts): each dungeon's prefab, the spawn templates its
// rooms and paths use (by the guid in each template's .meta file, which the browser isn't given), and
// the hand-built rooms some dungeons place [data: GameObject/<dungeon>.prefab, MonoBehaviour/*.asset(.meta),
// Data/CustomSceneDataBlock/Biome_Clay]
// The bosses' places [data: MainAuthoringData LarvaBossSpawn, LarvaHiveBossDungeon, ShamanBossRoom (full release
// distances); Glurch's is in worldgen.ts]. radius = the room it keeps clear: a dungeon's radius + 2
// [decompiled: PugWorldGenConverter; it adds the largest room only if the placing object itself lists rooms, which these don't]
export const BOSS_SITES: LaterSite[] = [
  { key: "ghorm", scene: "BossLarvaScene", radius: 12, target: 230, biome: 2, sortIndex: 2 },
  { key: "hive", dungeon: "LarvaHiveBossDungeon", radius: 72, target: 330, biome: 2, sortIndex: 3 },
  { key: "malugaz", dungeon: "ShamanBossRoom", radius: 57, target: 300, biome: 3, sortIndex: 4 },
  { key: "cloaked", dungeon: "CavelingMerchantRoom", radius: 10, target: 270, biome: 3, sortIndex: 5 }, // where the Cloaked Merchant is first met
  ...LATER_SITES, // everything past the wall, in the game's order
];
// Places that only come with a content bundle a player can switch off for a new world [data: MainAuthoringData, contentBundle of each place].
// (AbioticFactor's and MossBiomeDungeons' own places aren't made here at all)
export const BUNDLE_SITES: Record<string, string[]> = {
  GiantCicadaBossDungeon: ["GiantCicadaBossDungeon"],
  NatureBiomeCicadas: ["CicadaNatureBurrow", "CicadaNatureBurrow1", "CicadaNatureBurrow2", "CicadaNatureBurrow3", "CicadaNatureBurrow4", "CicadaNatureBurrow5"],
  GuaranteedOases: ["GuaranteedOasis1", "GuaranteedOasis2", "GuaranteedOasis3"],
  BiomeStatues: ["NatureStatueRoom", "SeaStatueRoom", "DesertStatueRoom", "CrystalStatueRoom"],
  LegendaryScepterDungeon: ["LegendaryScepterDungeon"],
  DaveTheDiver: ["DtdScene"],
};
// Merchants who stand in their own rooms until a bed is made for them: the entity's data address, who it is and the place [data: FishingMerchantScene,
// CrystalMerchantScene, VoidMerchantScene; the Cobra Merchant has none]
export const ROOM_MERCHANTS: [address: string, name: string, site: string][] = [
  ["9013055283492294164/-3501496045852751653", "FishingMerchant", "FishingMerchantArea"], ["-9176935956033676305/5305152142066160936", "CrystalMerchant", "CrystalMerchantScene"],
  ["-3817835950558310012/-7356734741603486837", "VoidMerchant", "VoidMerchantScene"],
];
// What else rooms put down, by its data address: a larva or slime nest around a spot, so many tiles wide, and the planted seeds of the
// sprinkler farm [data: LarvaTerritory, LarvaTerritory1, LarvaTerritory2, SlimeTerritory1, SmallIslands, SprinklerFarmScene; *TerritorySpawner size]
export const ROOM_SPAWNS: [address: string, what: string][] = [
  ["-241834158475201358/-8733496613939313046", "nest:larva:16"], ["-1836096915962318683/5473009463284893512", "nest:larva:20"], ["-3412420337081470393/-5338272481359815125", "nest:larva:50"],
  ["-6898263172992948490/-2064368118503782440", "nest:slime:30"], ["2518705985949193371/9092221130347999784", "nest:slime:15"],
  ["4459890956291136966/-7847799764939963047", "seed:PewpayaSeed"], ["4342721003859036814/2667307073579432843", "seed:PinegrappleSeed"],
];
// what rooms have in worlds made since we have it: the old race tracks' own karts (all facing you) and the Mold Shell of a melody room
// [data: RuinKartEntity_RacingTrack1_0 to _RacingTrack3_3 objectID 6592, initialDirection (0, 0, -1); MoldShell 5054 in MelodyMuralSceneNature2]
export const LATE_KARTS = [
  "1613692512526205350/-47191407964537590",
  "7211528622654782231/5471527595999960376",
  "-895008703075223319/2395238303989929481",
  "4311134054461634590/3961638365141318826",
  "753312851820413939/-5735252161457113093",
  "-3817736492718628121/7756596343042842282",
  "5099461069777325893/-1917042921490303816",
  "-8091596989123525696/-5594194349727514982",
  "5720976825542850376/-567184518817198901",
  "-1138092882893734015/-7070631906338039573",
];
export const LATE_SHELL = "4428278527886221263/-3183479283882422950";
// the places whose rooms are looked through for a boss's spot as the world loads
export const BOSS_KEYS = new Set(["ghorm", "hive", "malugaz", "cloaked"]); // (those past the wall are made when you come near, see lateBosses in game.ts)
export const DUNGEON_NAMES = [...new Set([...Object.values(DUNGEON_TABLES).flat().map((d) => d.name), ...BOSS_SITES.flatMap((b) => (b.dungeon ? [b.dungeon] : []))])];
export const DUNGEON_TEMPLATES: Record<string, string> = {
  "6d17cee47e619fe4ababfeb48fab75fe": "SlimeAreaTemplate", "2133bbc0ede87454f8a0ab4aa64031d7": "SlimeAreaWithWater",
  "8ef30f5815eb49648aee6e7ddc326995": "SlimePathTemplate", c90ed8b331f5f504ab980035c7ade710: "MeadowAreaMiddleCowTemplate",
  fb8db333658b1d349b3435f7476380b8: "MeadowAreaMiddleGoatTemplate", "96f13ce44c244b6479d85bd7a56405d6": "MeadowAreaTemplate",
  "407b1d4166467984ea7a33c1f302e05f": "MeadowPathTemplate", a0d390dbc910f7c479dbb389508ed639: "BridgePit",
  b3815f22534f6524bb9f690a0b94e62e: "BridgeChestPlatue", db9304b2b1fbbd34c9f3fe48f8344ae6: "BridgePlatue",
  e2c29763ba593574e99b996467a4ce58: "BridgePath", "4250fb4e996b19747a74b5360712288b": "WoodRoom",
  "90d6af829c1c7684f9f31f8be71cee98": "WoodPath", "30706f603942f9e41a9c34691626adb0": "RailwayRoom",
  "8c6b53aa847ceba48847d0ac09696f4b": "ClayCavelingRoomTemplate", "832aa250c57aa384da60e08f27d94177": "ClayPathTemplate",
  // the Hive Mother's hive and Malugaz's ruin
  "130c4e613ddecf340a349228841416c1": "Entrance", "95706fce040de7b409f18c6fafb8c9cb": "TreasureRoom", "3a8fb08258ada6e49b99d8fc3b01122f": "CocoonRoom",
  c243c25f4d086ea41b97eb23dfbd1a84: "WaterRoom", e542210559a104b4e91ab59fec3b5427: "LarvaRoom", "04d17538de2050a41b1c6cdcc5bad81f": "LarvaRoomWithCenterWalls",
  ad10a1604fe25784f93b4855ed5fc3a6: "CocoonRoomWithSlime", fae1db99b2de6e24dbfabd72ffd0428b: "AcidLarvaRoom", "4e7d8d8462c5c1f43ae6415680748f11": "SpikeTrapRoom",
  "9205744faf632c54d9a8b10c81c66b6a": "HiveBossDungeonWaterPath", "3ede13d7d162ed1498f12c2f523310b9": "Path",
  "9fac2be2ad24e954cbf8729426f77037": "CavelingMerchantRoom",
  cf35a4d928b38b74a9634b3205793786: "ShamanBossDungeonConnectingRooms", b33f93e98795ebe4796354d638b2c71c: "ShamanBossDungeonEndRooms",
  "68a5af1613164e042bd9f8e0a05f8195": "ShamanBossDungeonPaths",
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
  ...LATER_TEMPLATES,
};
export const DUNGEON_SCENE_FILES = [
  ...LATER_DUNGEON_SCENES,
  "BossLarvaScene", "LarvaHiveBossScene", "CavelingThroneRoom", "WaypointRoomHive", "WaypointRoomStone", "WaypointRoomDirt",
  ...[1, 2, 3, 4].map((i) => `ClaySettlement${i}`), ...Array.from({ length: 11 }, (_, i) => `Railways${i + 1}`),
].map((n) => `${n}.asset`);
export const DUNGEON_FILES = [...DUNGEON_NAMES.map((n) => `${n}.prefab`), ...Object.values(DUNGEON_TEMPLATES).map((n) => `${n}.asset`), ...DUNGEON_SCENE_FILES];
// The tile layer a dungeon object id lays [data: each object's entity prefab tileType / tileset, by variation]
export const DUNGEON_LAYERS: Record<number, (v: number) => [number, number] | undefined> = {
  300: () => [35, 0], 301: () => [35, 1], 303: () => [35, 11], 320: () => [35, 5], 321: () => [35, 6], 357: () => [35, 35], 373: () => [35, 75], 333: () => [35, 27], 334: () => [35, 29], // (334: the walls of Malugaz's ruin)
  400: () => [46, 0], 401: () => [46, 1], 402: () => [46, 6], 406: () => [46, 11], 415: () => [46, 35], 416: () => [46, 54], 446: () => [46, 75],
  232: (v) => [126, v === 1 ? 6 : 0], 233: () => [33, 0], 231: () => [37, 0],
  4700: () => [64, 5], 4703: () => [65, 5], 4704: () => [64, 7], 4707: () => [65, 7],
  4750: (v) => { const s = [5, 15, 16, 17, 18, 19, 20, 21, 22, 37, 39, 38, 40, 61, 62][v]; return s === undefined ? undefined : [67, s]; },
  5505: () => [134, 1], 5510: () => [134, 11], 5511: () => [134, 0], 5647: () => [134, 75], 5512: () => [132, 0], 5513: () => [132, 6],
  5540: (v) => { const s = ({ 0: 0, 1: 1, 3: 11, 15: 75 } as Record<number, number>)[v]; return s === undefined ? undefined : [68, s]; },
  5542: (v) => [70, v === 8 ? 75 : 0],
};
// what the later dungeons lay, and every kind of water, small stones and wall growth
for (const [id, by] of Object.entries(LATER_LAYERS)) {
  const had = DUNGEON_LAYERS[Number(id)];
  if (!had || ["232", "4750", "5540", "5542"].includes(id)) DUNGEON_LAYERS[Number(id)] = (v) => by[v] ?? had?.(v) ?? by[0];
}
// The tile a dungeon object id becomes here [data: objectID of each entity]; ids not listed (cows,
// goats, raptors, cocoons, meadow and moss plants, caveling furniture, spike traps...) aren't in this
// edition yet and are left out
export const DUNGEON_OBJECTS: Record<number, (v: number) => number | undefined> = {
  100: () => STORAGE, 110: () => TORCH, 112: () => TORCH,
  4003: () => WORKBENCH, 4013: () => COOKINGPOT, 4770: () => WOODDOOR, 5520: () => ANCIENT_POT,
  5602: () => SLIME_SMALL, 5603: () => SLIME_MEDIUM, 5604: () => SLIME_LARGE,
  5611: (v) => [CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL][v] ?? CRATE,
  5700: () => CAVELING_FLOOR, 5710: () => CAVELING_FLOOR_DARK, 5701: () => STONE_PILLAR, 5702: () => CAVELING_POT, 5722: () => CLAY_POT,
  4004: () => FURNACE, 5615: (v) => (v === 0 ? NATURE_BONES : undefined), 8002: () => HEARTBERRY_PLANT, 8005: () => TULIP_PLANT, 8008: () => PEPPER_PLANT,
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
  HiveBigLarvaEntity: "BigLarva", HiveLarvaEntity: "larva", LarvaEntity: "larva",
  // only seen, not touched (see ENV_MARKERS in worldgen.ts)
  FishShoalEntity: "see:2060", JellyFishEntity: "see:3510", YellowFireflyEntity: "see:3500", BlueFireflyEntity: "see:3501", GreenFireflyEntity: "see:3502", RedFireflyEntity: "see:3503", PurpleFireflyEntity: "see:3504",
  RenegadeGoKartEntity: "vehicle:renegadegokart", BoatEntity: "vehicle:boat", SlimeBlobEntity: "slime", AggressiveSlimeBlobEntity: "slime",
  // [data: ElectricalWireEntity tileType 62 tileset 4] wires lie on the floor as their own layer
  ElectricalWireEntity: "wire", IndestrucbileAncientWireEntity: "wire",
  // where the bosses are (see bossSpots in worldgen.ts)
  BossLarvaEntity_0: "boss:ghorm", LarvaHiveBossEntity: "boss:hive", LarvaHiveEggEntity: "boss:egg", ShamanBossSummonAreaEntity: "boss:malugaz",
  LarvaBossSummonAreaEntity: "boss:ghormcall", HiveBossSummonAreaEntity: "boss:hivecall", CavelingMerchantEntity: "boss:cloaked",
  BirdBossSpawnLocationEntity: "boss:azeos", PoisonSlimeBossSummonAreaEntity: "boss:ivy", SlipperySlimeBossSummonAreaEntity: "boss:morpha", LavaSlimeBossSummonAreaEntity: "boss:igneous",
  OctopusBossSpawnLocationEntity: "boss:omoroth", OctopusTeleportLocationEntity: "boss:omorothpool", ScarabBossSpawnLocationEntity: "boss:raakar", GiantCicadaBossSpawnLocationEntity: "boss:nimruza", GiantCicadaBossSummonAreaEntity: "boss:nimruzacall", RobotBossSummonAreaEntity: "boss:sahabarcall", RobotBossEntity: "boss:sahabar",
};
// [data: StartScene radius 16; SlimeBossScene radius 17; BossLarva roamDistance 200, roamDeviation 10]
export const START_SCENE_RADIUS = 16, GLURCH_SCENE_RADIUS = 17, BOSS_LARVA_RING = [200, 10];
// the rooms' stone-brick walls [data: WallDecorativeStoneBlockEntity objectID 302, tileType 35 tileset 7
// (BaseBuildingStone), 300 health, reduction 55]
export const STONEWALL = 64;
export const WALLS = new Set([DIRT, COPPER, CLAY, TIN, CORE, STONE, IRON, WOODWALL, STONEWALL]);
// (the stations made from the game's own lists are added below, see STATION_INFO)
export const STATIONS = new Set([WORKBENCH, FURNACE, ANVIL, TINBENCH, COPPERBENCH, COOKINGPOT, ALCHEMY, SALVAGE, TINANVIL, GLASS_SMELTER, GLASS_BENCH]);
// Glass walls [data: the Glass* tilesets, 1 health, no reduction]. They aren't in WALLS: light, the floor under them and
// the walls beside them carry on as if they were open ground. In the order of the paint brushes' paintIndex, which is how
// you colour them [decompiled: PaintToolSlot.PaintIndexToTileset; white paint (7) gives back clear glass]. tint: what
// stands behind is multiplied by it [data: Material/<Colour>WallGlass.mat _Color], light: what light passing through
// keeps [data: Material/<Colour>GlassColorShadowAmplify.mat _Color], both sRGB.
export const GLASS_COLORS: { set: number; tint: number[]; light: number[] }[] = [
  { set: 34, tint: [1, 1, 1], light: [0.8, 0.8, 0.8] },
  { set: 41, tint: [1, 0.9278, 0.2028], light: [1, 0.9049, 0] },
  { set: 42, tint: [0.2748, 0.8962, 0.364], light: [0, 1, 0.1435] },
  { set: 43, tint: [1, 0.2123, 0.2123], light: [0.9528, 0.0854, 0.0854] },
  { set: 44, tint: [0.8118, 0.2863, 1], light: [0.8403, 0, 1] },
  { set: 45, tint: [0.2689, 0.5573, 1], light: [0, 0.275, 1] },
  { set: 46, tint: [0.6038, 0.4174, 0.3389], light: [0.5094, 0.2845, 0.1898] },
  { set: 47, tint: [1, 1, 1], light: [0.8, 0.8, 0.8] },
  { set: 48, tint: [0.217, 0.217, 0.217], light: [0, 0, 0] },
  { set: 49, tint: [0.9717, 0.6669, 0.2338], light: [1, 0.5615, 0] },
  { set: 51, tint: [0.2972, 0.96, 1], light: [0, 0.9721, 1] },
  { set: 50, tint: [1, 0.1934, 0.7779], light: [1, 0, 0.522] },
  { set: 52, tint: [0.6132, 0.6132, 0.6132], light: [0.6235, 0.6235, 0.6235] },
  { set: 63, tint: [1, 0.6691, 0.5519], light: [1, 0.5843, 0.404] },
  { set: 64, tint: [0, 0.6226, 0.5442], light: [0.0036, 0.7642, 0.56] },
];
export const GLASS0 = 3950, THIN_GLASS0 = 3970; // + the colour
export const glassOf = (id: number): { thin: boolean; color: number } | null =>
  id >= GLASS0 && id < GLASS0 + GLASS_COLORS.length ? { thin: false, color: id - GLASS0 }
  : id >= THIN_GLASS0 && id < THIN_GLASS0 + GLASS_COLORS.length ? { thin: true, color: id - THIN_GLASS0 } : null;
export const isGlass = (id: number) => glassOf(id) !== null;
export const paintedGlass = (id: number, paint: number) => (glassOf(id)!.thin ? THIN_GLASS0 : GLASS0) + (paint === 7 ? 0 : paint);
export const isSolid = (id: number) => WALLS.has(id); // walls (drawn with the wall tileset)
// Which biome's wall art a wall uses, by what the wall is made of (not where it is), so a dirt
// block placed in the stone area still looks like dirt: 0 = dirt, 1 = clay, 2 = stone
// 3 = the BaseBuildingWood tileset (wood walls), 4 = BaseBuildingStone (stone-brick walls)
export const wallSetOf = (id: number) => id >= BUILD_WALL0 && id < BUILD_WALL0 + BUILD_WALLS.length ? BUILD_ART0 + id - BUILD_WALL0 : id >= NAT_WALL0 && id < NAT_WALL0 + NAT_ARTS.length ? NAT_ART0 + id - NAT_WALL0 : (id === CLAY || id === TIN ? 1 : id === STONE || id === IRON ? 2 : id === WOODWALL ? 3 : id === STONEWALL ? 4 : 0);
// things you can't walk through (roots block you, as in the game; crates, boulders and the giant
// mushroom have colliders; plants don't)
export const isBlocking = (id: number) => WALLS.has(id) || STATIONS.has(id) || id === ROOT || id === WATER ||
  CRATES.has(id) || id === COPPER_BOULDER || id === GIANT_MUSHROOM || id === ENV_FILL || id === STORAGE || id === GLURCH_CHEST ||
  id === HOLE || id === FENCE || upright(id) === BED || isGlass(id) || !!PROPS[id]?.blocking;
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
export const PICKAXES: { id: string; mining: number; melee: number; cd?: number }[] = [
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
  fishing: { base: 5, mul: 1.0193 },
  running: { base: 200, mul: 1.0494 },
  vitality: { base: 2000, mul: 1.04943 },
  crafting: { base: 30, mul: 1.03706 },
  range: { base: 30, mul: 1.02983 },
  gardening: { base: 8, mul: 1.033 },
  cooking: { base: 5, mul: 1.03706 },
  magic: { base: 30, mul: 1.02983 },
  summoning: { base: 30, mul: 1.0464 },
  explosives: { base: 10, mul: 1.0128 },
};
export const skillLevelFromXp = (skill: string, xp: number) => {
  const c = SKILL_CURVE[skill];
  if (!c || xp <= 0) return 0;
  const lvl = Math.floor(Math.log(1 - (xp * (1 - c.mul)) / c.base) / Math.log(c.mul));
  return Math.max(0, Math.min(100, Number.isFinite(lvl) ? lvl : 100));
};
export const skillXpForLevel = (skill: string, lvl: number) => {
  const c = SKILL_CURVE[skill];
  if (!c) return 0;
  let xp = Math.round((c.base * (1 - Math.pow(c.mul, lvl))) / (1 - c.mul));
  while (skillLevelFromXp(skill, xp) < Math.min(lvl, 100)) xp++; // (rounding can leave it one short) [decompiled: SkillExtensions.GetSkillFromLevel]
  return xp;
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
// what a ripe plant gives, and its seed [data: *PlantEntity objectToDropWhenHarvested]
export const PLANT_CROP: Record<number, [string, string]> = { [HEARTBERRY_PLANT]: ["heartberry", "heartberryseed"], [TULIP_PLANT]: ["glowtulip", "glowtulipseed"], [PEPPER_PLANT]: ["bombpepper", "bombpepperseed"] };
export const SWORD_INTERVAL = 0.4; // CopperSwordEntity cooldown 0.4 [data]
export const FIST_DAMAGE = 10; // [decompiled: Constants.playerBaseDamage]
export const rollSpread = (dmg: number) => {
  const d = Math.max(1, Math.floor(0.1 * Math.abs(dmg)));
  const lo = Math.max(1, dmg - d), hi = dmg + d;
  return lo + Math.floor(Math.random() * (hi - lo + 1));
};
// Mushroom charge [data: MushroomEnemyEntity]: anticipation 1 s, charge 3 s at 8x move speed,
// 1 s stop after colliding, cooldown 1 s
export const SHROOM_CHARGE = { windup: 1, duration: 3, speedMul: 8, collide: 1, cooldown: 1, lock: 0.9 }; // lock: the part of the wind-up it still aims in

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
/** What a creature always leaves, besides its loot table [data: *Entity customLoot, chance 1]. */
export const SURE_LOOT: Record<string, [string, number]> = {
  CavelingBrute: ["Wood", 4], DesertBrute: ["Wood", 4], VoidCavelingBrute: ["Wood", 4], Camel: ["BlastingDung", 4],
  ...Object.fromEntries(["Cow", "CowBaby", "Goat", "GoatBaby", "Dodo", "DodoBaby", "RolyPoly", "RolyPolyBaby", "Turtle", "TurtleBaby", "Raptor", "RaptorBaby", "CamelBaby"].map((k) => [k, ["Meat", 1] as [string, number]])),
};
/** The loot table a broken wall rolls besides its own block: a ring once in a great while [data: Wall*BlockEntity lootTableID]. */
export function wallLoot(object: string | undefined, set: number): number {
  const w = object?.startsWith("Wall") ? object.slice(4).replace(/Block$/, "") : ["Dirt", "Clay", "Stone"][set]; // (an ore's wall is the one it sits in)
  if (w === "Stone") return LOOT.stoneWall;
  if (w === "Clay") return LOOT.clayWall;
  return w && /^(Dirt|Sand|Turf|Meadow|Snow|Straw|DecorativeStone|Scarlet|Galaxite|Coral|Obsidian|\w*Glass|\w*Paintable)$/.test(w) ? LOOT.dirtWall : 0;
}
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
//   mana    IncreasedManaRegen (a tenth of it a second)       manaPct ManaAdditionPercentage: gives value % of max mana, at once
//   magic   magic damage increase (per mille)
//   the rest have the name and the unit of the gear stat they add to; allDmg adds to all damage, atkSpd to all attack speed
export type CondKind = "food" | "healPct" | "hurt" | "regen" | "maxhp" | "glow" | "speed" | "crit" | "melee" | "range" | "mana" | "manaPct" | "magic" |
  "fishing" | "armor" | "dodge" | "meleeSpd" | "rangeSpd" | "atkSpd" | "allDmg" | "critDmg" | "mining" | "miningPct" | "mineSpd" | "maxMana" | "thorns" | "barrier" | "minionDmg" | "minionSpd" | "minionCrit" | "doubleFish" | "perm" | `x${number}`; // perm: max health for good, once for each food (its name is the tint) // x and a condition's number: see MORE_CONDS
export type Cond = { id: CondKind; value: number; dur: number; tint?: string; pot?: boolean };
/** Under what a timed effect is kept: a potion's has a place of its own, so it adds to the same one from food [data: the ...FromPotion conditions] */
export const buffKey = (c: Pick<Cond, "id" | "pot">) => (c.pot ? `${c.id}+` : c.id) as CondKind;
export const buffSum = (buffs: ReadonlyMap<CondKind, { value: number }>, k: CondKind) => (buffs.get(k)?.value ?? 0) + (buffs.get(`${k}+` as CondKind)?.value ?? 0);
// The light you give off with each glow condition [data: Global Objects (Main Manager) glowColors], and the item that has one: [condition, range]
export const GLOW_COLOR: Record<string, number[]> = {
  BlueGlow: [0.5254902, 1, 0.7607843], OrangeGlow: [1, 0.7254902, 0.4117647], GreenGlow: [0, 1, 0], PinkGlow: [1, 0.1372549, 0.7254902], VoidGlow: [0.4535181, 0.3066038, 1],
};
export const GLOW_OF: Record<string, [string, number]> = {};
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
// food_lootsprites.png]. The game recolours the icon with the ingredients' colours (see dishPics in game.ts).
// (the other ten, and the rare and epic ones, are added from foodData.ts below)
export const DISHES: Record<string, { name: string; object: string; base: Cond[]; icon: [number, number]; sheet?: string; mul?: number }> = {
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
// keeping the highest value of each condition; a rare dish is worth 1.25 times as much, an epic one 1.5 times, and
// 1.15 times more when both ingredients are golden plants (or the Starlight Nautilus).
export const consumeConds = (id: string): Cond[] | null => {
  const d = dishOf(id);
  if (!d) return FOOD[id]?.raw ?? POTIONS[id]?.conds ?? null;
  const best = new Map<string, Cond>();
  const mul = (DISHES[d.dish].mul ?? 1) * (leads(d.a) && leads(d.b) ? 1.15 : 1);
  for (const list of [DISHES[d.dish].base, FOOD[d.a]?.cooked ?? [], FOOD[d.b]?.cooked ?? []])
    for (const k of list) {
      // (a permanent one is worth the same in any dish, and each food has its own [data: isPermanent])
      const perm = k.id === "perm", key = perm ? `perm:${k.tint}` : k.id, have = best.get(key), value = perm ? k.value : Math.round(k.value * mul);
      if (!have || value > have.value) best.set(key, { ...k, value });
    }
  return [...best.values()];
};
// Potions [data: each potion's conditionData; HealingPotion cooldown 5 s]
export const POTIONS: Record<string, { conds: Cond[] }> = {
  healpotion: { conds: [c("healPct", 30)] },
  greaterhealingpotion: { conds: [c("healPct", 40)] }, // [data: GreaterHealingPotion value 40, cooldown 5]
  manapotion: { conds: [c("manaPct", 30)] },
  greatermanapotion: { conds: [c("manaPct", 40)] },
  enragepotion: { conds: [c("melee", 300, 60)] },
  keenpotion: { conds: [c("range", 300, 60)] },
  magicpotion: { conds: [c("magic", 300, 60)] },
  minionpotion: { conds: [c("minionDmg", 300, 60)] },
  stoneskinpotion: { conds: [{ ...c("armor", 58, 60), pot: true }] }, // [data: StoneskinPotion, condition 169 ArmorIncreaseFromPotion]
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
export const randFromIndex = (i: number) => {
  let s = wangHash((i + 62) >>> 0);
  const next = () => { const t = s; s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0; return t; };
  next(); // the constructor steps once
  const bits = (0x3f800000 | (next() >>> 9)) >>> 0;
  const f = new Float32Array(new Uint32Array([bits]).buffer)[0];
  return f - 1;
};
// [decompiled: CookedFoodCD.FirstIngredientIsPrimary] a and b are the two ingredients' object ids
export const firstIsPrimary = (a: number, b: number) => randFromIndex(a * 2 + b + 87931) > randFromIndex(b * 2 + a + 87931);
// golden plants and the Starlight Nautilus always lead [decompiled: IngredientShouldBePrimary]: they are the ones that make a rare dish
const leads = (id: string) => !!FOOD[id]?.dish?.endsWith("rare");
export const isIngredient = (id: string) => !!FOOD[id]?.dish;
const FOOD_OID: Record<string, number> = {}; // each ingredient's ObjectID
// the dish two ingredients make [decompiled: CookedFoodCD.GetPrimaryIngredient]
export const cookDish = (a: string, b: string): string | null => {
  if (!isIngredient(a) || !isIngredient(b)) return null;
  const aFirst = leads(a) !== leads(b) ? leads(a) : firstIsPrimary(FOOD_OID[a], FOOD_OID[b]);
  const [p, s] = aFirst ? [a, b] : [b, a];
  return `cooked:${FOOD[p].dish}:${p}:${s}`;
};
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
  magic?: number; rangeSpd?: number; critDmg?: number; speed?: number; mining?: number; miningPct?: number;
  meleeSpd?: number; mineSpd?: number; // attack and mining speed, per mille [decompiled: MeleeWeaponSlot.CalculateCooldown]
  glow?: number; // OrangeGlow: the player's light range in tiles [decompiled: ConditionsEffectsHandler]
  maxMana?: number; manaRegen?: number;
  thorns?: number; barrier?: number; // ThornsDamage, MagicBarrier
  minionDmg?: number; minions?: number; minionSpd?: number; minionCrit?: number; reserve?: number; // minions: damage and attack speed per mille, how many more, crit %, % less mana kept back
  more?: [number, number][]; // the conditions of MORE_CONDS it gives: number, value
  fishing?: number; bites?: number; moreFish?: number; moreLoot?: number; doubleFish?: number; keepBait?: number; // [decompiled: PlayerState.Fishing]
};
export const ARMOR: Record<string, Gear> = {
  woodhelm: { armor: 3, hp: 5, slot: 0 },
  woodchest: { armor: 4, hp: 6, slot: 1 },
  woodpants: { armor: 4, hp: 5, slot: 2 },
  helm: { armor: 4, hp: 8, slot: 0 },
  chestplate: { armor: 7, hp: 10, slot: 1 },
  pants: { armor: 6, hp: 9, slot: 2 },
  // [data: Bronze* givesConditionsWhenEquipped; the helm: MiningPercentageIncrease 5]
  bronzehelm: { armor: 6, hp: 12, miningPct: 5, slot: 0 },
  bronzechest: { armor: 9, hp: 18, melee: 74, slot: 1 },
  bronzepants: { armor: 8, hp: 14, range: 60, slot: 2 },
  woodshield: { armor: 6, hp: 0, slot: 6 },
  // crate loot (loot tables 42 / 43)
  peasanthelm: { armor: 2, hp: 0, dodge: 2, slot: 0 },
  peasantchest: { armor: 2, hp: 0, dodge: 2, slot: 1 },
  rangerhelm: { armor: 5, hp: 8, range: 37, slot: 0 },
  rangerchest: { armor: 7, hp: 10, rangeSpd: 36, slot: 1 },
  rangerpants: { armor: 6, hp: 9, slot: 2 }, // (its critical damage is for ranged hits only and comes from the gear data below)
  // (what the witch doctor set does for minions is added from the gear data below)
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
  orblantern: { armor: 0, hp: 0, glow: 5, miningPct: 9, slot: 7 }, // [data: OrbLanternEntity OrangeGlow 5, MiningPercentageIncrease (49) 9]
  jutebag: { armor: 0, hp: 6, slot: 8 },
  rainchest: { armor: 4, hp: 10, slot: 1 },
  rainpants: { armor: 4, hp: 9, slot: 2 },
  // a pet goes in the pet slot; what it does isn't in yet
  petbirdegg: { armor: 0, hp: 0, slot: 9 },
};
// Weapons beyond swords and pickaxes [data: WeaponDamage, cooldown, conditions; projectile speed
// (tiles a second) from each projectile prefab; projectiles live 10 s and stop at the first hit]
// wind: holding the right button charges the shot [data: SecondaryUse windupTime / windupTiers / extraDamageMultiplier /
// projectileSpeedMultiplier, RangeWeapon extraProjectiles / spreadAngle / pierceAtMaxWindup; decompiled: RangeWeaponSpawnProjectileSystem,
// RangeWeaponSlot.SpawnProjectiles]: more arrows for a bow that has them, otherwise up to time x dmg as much damage
export type Wind = { time: number; tiers: number; dmg: number; speed: number; extra?: number; spread?: number; pierce?: boolean; full?: boolean; bounce?: boolean; none?: boolean; mana?: number; alt?: Ranged }; // none: it has no charged shot; mana: what charging multiplies the cost by (2); alt: the charged shot is another one; // full: a charged shot only fires when all the way there
// blast: explodes where it ends, with the explosion's own damage; lob: thrown over what's between at a spot at most range tiles off
export type Blast = { damage: number; tileDamage: number; radius: number; fire?: boolean; stacks?: StackKind; share?: [number, number] }; // share: its damage and digging as parts of the shot's own damage; fire: leaves flames; stacks: what each enemy it hits builds up
// fall: comes down from above in so many seconds instead; spread: lands up to this far off; chain: more blasts after it; burst: see CURSE_BURST
export type Lob = { range: number; air: number; r: number; fall?: number; spread?: number; chain?: boolean; burst?: boolean; even?: boolean; snow?: boolean };
export type Ranged = { speed: number; sheet: string; frame: [number, number, number, number]; sound?: string; frames?: number; fps?: number; hit?: string; pierce?: boolean; random?: boolean; wind?: Wind; blast?: Blast; lob?: Lob; flight?: Flight; warm?: number; recoil?: number; stacks?: StackKind; tint?: number; oid?: number }; // warm: seconds the button is held before it starts
// staffs that burn a line for as long as you hold the button [data: AcidBeamEntity: attackDistance 5, manaCost 4, MiningIncrease 18,
// moveSpeedMultiplier 0.4; decompiled: BeamTargetUpdateSystem: through enemies, stopped by walls]
export const BEAMS: Record<string, Beam> = {};
const BEAM_OF: Record<string, Beam & { mana: number }> = { ...LATER_BEAMS, AcidBeam: { fx: "AcidBeamFX", reach: 5, mana: 4, move: 0.4, color: 0xd1911d, core: 0xffd955 } }; // [data: BeamAcid.mat _OuterColor, _InnerColor]
export const WEAPONS: Record<string, { damage: number; cooldown: number; crit?: number; mining?: number; ranged?: Ranged; magic?: boolean; mana?: number; curse?: number }> = {
  rustydagger: { damage: 54, cooldown: 0.3, crit: 5 },
  coppersledge: { damage: 17, cooldown: 0.7, mining: 23 },
  slingshot: { damage: 58, cooldown: 0.5, ranged: { oid: 9202, speed: 15, sheet: "slingshotProjectile.png", frame: [0, 0, 8, 8] } },
  woodcrossbow: { damage: 47, cooldown: 1.0, ranged: { oid: 9247, speed: 15, sheet: "bolt_projectile.png", frame: [0, 20, 10, 10], sound: "bow" } },
  musket: { damage: 230, cooldown: 2.0, ranged: { oid: 9200, speed: 25, sheet: "musketProjectile.png", frame: [0, 0, 8, 8] } },
  // BasicStaff: magic, crit 4; its projectile is the small energy shot in a cloud of glitter [data: BasicStaffProjectile.prefab: SpriteAsset smallEnergyProjectile]
  basicstaff: { damage: 68, cooldown: 1.0, crit: 4, magic: true, ranged: { oid: 9263, speed: 10, sheet: "smallEnergyProjectile_idle.png", frame: [0, 0, 14, 7], frames: 4, fps: 14, sound: "staffBasic", hit: "staffBasicHit" } },
  // [data: TinDaggerEntity 82 / 0.3 s, TinAxeEntity 140 / 0.6 s, WoodBowEntity 33 / 0.7 s]
  tindagger: { damage: 82, cooldown: 0.3 },
  tinaxe: { damage: 140, cooldown: 0.6 },
  // [data: WoodBowEntity projectileID 9232 = WoodArrowProjectileEntity, speed 15; its sheet
  // wood_arrow_projectile.png has the bolt sheet's 40x50 layout]
  woodbow: { damage: 33, cooldown: 0.7, ranged: { oid: 9232, speed: 15, sheet: "wood_arrow_projectile.png", frame: [0, 20, 10, 10], sound: "bow" } },
};
// Durability [data: each item's DurabilityAuthoring.maxDurability]. The game keeps durability in the
// item's amount; a broken item (0) stays in the slot but works like an empty hand / gives no stats
// [decompiled: ChangeDurabilitySystem, PlayerController melee: heldItemIsBroken]
export const DURABILITY: Record<string, number> = {
  woodpick: 200, pickaxe: 400, tinpickaxe: 550, roofingtool: 200,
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
  roofingtool: [8, 1], woodhoe: [1, 0.3], copperhoe: [2, 0.3], coppershovel: [2, 0.3], woodshovel: [1, 0.3], tinshovel: [4, 0.3], tinhoe: [4, 0.3],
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
// the upgrade station's window [data: UpgradeForgeUI at (0, 1.8125) with its root at (-5.8125, 0.75); the slot at the root itself]
export const UPGRADE_UI = {
  panel: { x: -4.906, y: 2, w: 4, h: 3.25 }, title: { x: -4.9375, y: 3.817, w: 3, h: 0.75 }, button: { x: -4.875, y: 1.265, w: 1.5, h: 1 },
  slot: { x: -5.8125, y: 2.5625 }, preview: { x: -3.9375, y: 2.5625, s: 1.25 }, arrow: { x: -4.875, y: 2.5 },
};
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
// (level: for the fire a talent leaves)
// What an explosion looks and sounds like, and what it does to those in it [data: Explosion.prefab explosionProperties, by explosionID;
// the grenades' GivesConditions: PoisonGrenade 13 100%, CharmGrenade 214 25%, FireGrenade 313 100%]
export type BombBlast = { damage: number; tileDamage: number; radius: number; stun?: boolean; sound?: string; puff?: string; poison?: boolean; charm?: number; flames?: boolean; oil?: boolean; light?: number };
export type BombSpec = BombBlast & { level?: number; thrown?: boolean; bounces?: number; sheet: string; frames: number; fw: number; fh: number; near?: boolean; pull?: boolean; row?: boolean; desc?: string };
export const BOMBS: Record<string, BombSpec> = {
  smallbomb: { damage: 289, tileDamage: 644, radius: 1.5, level: 4, sound: "smallBombExplode", puff: "Explosion_Small", sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  bomb: { damage: 437, tileDamage: 1155, radius: 2, level: 6, sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  // (the seeker bomb goes after enemies: see SEEKER)
  seekerbomb: { damage: 288, tileDamage: 1155, radius: 2, level: 6, sound: "smallBombExplode", puff: "Explosion_Small", sheet: "bomb.png", frames: 6, fw: 16, fh: 16 },
  dynamite: { damage: 437, tileDamage: 1155, radius: 3, level: 6, sound: "largeBombExplode", puff: "Explosion_Large", sheet: "dynamitePack.png", frames: 4, fw: 16, fh: 20 },
  largebomb: { damage: 673, tileDamage: 2205, radius: 3, level: 9, sound: "largeBombExplode", puff: "Explosion_Large", sheet: "largeBomb.png", frames: 1, fw: 16, fh: 16 }, // [data: LargeBombEntity]
  grenade: { damage: 231, tileDamage: 515, radius: 2, level: 4, thrown: true, sound: "scatterGrenadeExplode", puff: "Explosion_Scatter", sheet: "scatterGrenade_pulse.png", frames: 4, fw: 10, fh: 10 }, // [data: ScatterGrenadeEntity 9013, its projectile 9270]
  stungrenade: { damage: 144, tileDamage: 6, radius: 2, level: 4, thrown: true, stun: true, sheet: "stunGrenade_spin.png", frames: 5, fw: 7, fh: 7 },
  // the laboratory's [data: *BombEntity / *GrenadeEntity: damage, tile damage, level; their explosions' ExplosionAuthoring radius]
  blunderbomb: { damage: 673, tileDamage: 2205, radius: 2, level: 9, row: true, puff: "Explosion_Blunder", sheet: "blunderBomb_idle.png", frames: 1, fw: 14, fh: 17, desc: "Right click: place. Three explosions in a row, the way you face" },
  proximitybomb: { damage: 1007, tileDamage: 1235, radius: 1.5, level: 13, near: true, sound: "smallBombExplode", puff: "Explosion_Small", sheet: "proximityBomb_idle.png", frames: 1, fw: 12, fh: 11, desc: "Right click: place. Goes off when an enemy steps near" },
  sulfurbomb: { damage: 1269, tileDamage: 5936, radius: 3, level: 16, sound: "sulfurBombExplode", puff: "Explosion_Sulfur", sheet: "sulfurBomb.png", frames: 1, fw: 16, fh: 16 },
  voidbomb: { damage: 1357, tileDamage: 6615, radius: 3, level: 17, pull: true, sound: "voidBombExplode", puff: "Explosion_Void", sheet: "voidBomb_idle.png", frames: 1, fw: 14, fh: 16, desc: "Right click: place. Draws enemies in before it goes off" },
  firegrenade: { damage: 806, tileDamage: 3293, radius: 2, level: 13, thrown: true, flames: true, sound: "fieryGrenadeExplode", puff: "Explosion_Fiery", sheet: "fireGrenade_down_right.png", frames: 8, fw: 9, fh: 10, desc: "Left click: throw. Leaves fire" },
  poisongrenade: { damage: 806, tileDamage: 41, radius: 2, level: 13, thrown: true, poison: true, sound: "poisonGrenadeExplode", puff: "Explosion_Poison", sheet: "poisonGrenade_pulse.png", frames: 4, fw: 11, fh: 10, desc: "Left click: throw. Poisons" },
  charmgrenade: { damage: 20, tileDamage: 41, radius: 2, level: 13, thrown: true, charm: 25, bounces: 30, sound: "charmGrenadeExplode", puff: "Explosion_Charm", sheet: "charmGrenade_pulse.png", frames: 4, fw: 10, fh: 10, desc: "Left click: throw. 25% chance to charm" },
  oilgrenade: { damage: 814, tileDamage: 331, radius: 3, level: 17, thrown: true, oil: true, sound: "poisonGrenadeExplode", puff: "OilExplosion_Medium", sheet: "oilGrenade_pulse.png", frames: 4, fw: 10, fh: 10, desc: "Left click: throw. Covers the ground in oil that burns" },
  biggrenade: { damage: 1015, tileDamage: 4749, radius: 2.5, level: 17, thrown: true, sound: "bigGrenadeExplode", puff: "Explosion_BigGrenade", sheet: "bigGrenade_pulse.png", frames: 3, fw: 15, fh: 14 },
};
// The blunder bomb's row: 2 tiles ahead of it, then 3 further each 0.1 s; its picture turns the way you faced [data: BlunderBombEntity sequence]
export const BLUNDER = { at: [2, 5, 8], every: 0.1, looks: { down: ["", 14, 17, 16, 21], side: ["_side", 19, 14, 20, 22], up: ["_up", 14, 18, 15, 20] } as Record<string, [string, number, number, number, number]> };
// The proximity bomb: an enemy within 1 tile, then 0.5 s [data: ProximityTriggerAuthoring]; the void bomb: 3 s, everything within 4 tiles
// is drawn in from 0.4 s on [data: AddForceToNearbyEntities -50; approximation: how fast, and when it spins faster]
export const PROXIMITY = { reach: 1, wait: 0.5 };
export const VOID_BOMB = { fuse: 3, reach: 4, from: 0.4, warn: 0.3 };
const BOMB_SHEETS = [...Object.keys(BLUNDER.looks).flatMap((k) => ["idle", "fire"].map((a) => `blunderBomb_${a}${BLUNDER.looks[k][0]}.png`)), "proximityBomb_idle.png", "proximityBomb_beep.png", "sulfurBomb.png",
  "voidBomb_idle.png", "voidBomb_spin.png", "voidBomb_spin_fast.png", "voidBomb_implode.png", "fireGrenade_down_right.png", "poisonGrenade_pulse.png", "charmGrenade_pulse.png", "oilGrenade_pulse.png", "bigGrenade_pulse.png",
  "galaxiteTrapBase_attack.png", "galaxiteTrapFire_attack.png"];
// The seeker bomb [data: SeekerBombEntity: finds a creature within 4 tiles, sets off after 0.25 s at 8 tiles/s, goes off on
// touching it (0.5) or a wall, or after 5 s; decompiled: ProjectileMovementSystem: always straight at the one it follows]
export const SEEKER = { life: 5, delay: 0.25, reach: 4, speed: 8, touch: 0.5 };
export const BOMB_FUSE = 4;
// A burning bomb wobbles and flashes white at these times; its fuse sparks until the next to last but one [data: Bomb / SmallBomb /
// LargeBomb / SulfurBomb.prefab TickEvents; TransformAnimation wobble, 1 s; decompiled: Bomb.PlayWobbleEffect, Flashable.FlashLinearNoCurve
// 0.15 s]. up: how high its middle is above the tile's; sparks: where they fly off (x, height, z) [data: SO and BombSparks in each prefab]
export const BOMB_TICKS = { at: [1.1, 1.6, 2.1, 2.6, 2.93, 3.26, 3.59, 3.69, 3.79], sparks: 3.59, flash: 0.15, fps: 1.2,
  sx: [[0, 1, 5.658704, 5.658704], [0.07640445, 1.4323502, 0.00664, 0.00664], [0.17725605, 0.8196818, -0.013, -0.013], [0.29562575, 1.2366023, 0.31796, 0.31796], [0.422234, 0.92601025, -0.11653, -0.11653], [0.60839844, 1, 0.03869, 0.03869]],
  sy: [[0, 1, -1.8245572, -1.8245572], [0.07640445, 0.8605957, 0.00664, 0.00664], [0.2048592, 1.2288921, -0.013, -0.013], [0.30731398, 0.9096217, 0.31796, 0.31796], [0.42647594, 1.0736238, -0.11653, -0.11653], [0.60839844, 1, 0.03869, 0.03869]] };
export const BOMB_LOOK: Record<string, { up: number; sparks?: [number, number, number] }> = { smallbomb: { up: 0.0625, sparks: [0.1875, 0.6875, -0.375] }, bomb: { up: 0.1875, sparks: [0.25, 0.875, -0.375] },
  largebomb: { up: 0.1875, sparks: [0, 0.5625, -0.4375] }, sulfurbomb: { up: 0.1875 }, blunderbomb: { up: 0.1875 } };
// The light an explosion throws, by its puff: colour, tiles, seconds to fade [data: Explosion / SmallExplosion / LargeExplosion /
// BlunderBombExplosion / (Desert)ExplosiveWallExplosion.prefab lightColor, Light range and fadeOutTime; intensity 1]
export const BLAST_LIGHT: Record<string, [number[], number, number]> = { Explosion_Medium: [[255, 200, 134], 8, 0.5], Explosion_Small: [[255, 200, 134], 5, 0.5], Explosion_Large: [[255, 200, 134], 10, 0.5], Explosion_Blunder: [[255, 200, 134], 8, 0.5],
  Explosion_Charm: [[255, 134, 223], 8, 0.5], Explosion_Fiery: [[255, 92, 57], 8, 0.5], Explosion_Scatter: [[255, 255, 255], 8, 0.5], Explosion_Stun: [[255, 200, 134], 8, 0.5], Explosion_Sun: [[255, 237, 85], 8, 0.5], Explosion_Void: [[0, 153, 255], 8, 0.5],
  Explosion_Poison: [[200, 0, 255], 8, 0.5], Explosion_NatureWall: [[200, 0, 255], 8, 0.5], Explosion_Sulfur: [[150, 255, 134], 8, 0.5], Explosion_SulfurSmall: [[150, 255, 134], 8, 0.5], OilExplosion_Medium: [[150, 150, 150], 8, 0.5],
  Explosion_VoidFused: [[111, 23, 255], 8, 0.5], Explosion_BigGrenade: [[255, 255, 255], 8, 0.5], Explosion_Legendary: [[133, 57, 209], 8, 0.5], Explosion_DesertWall: [[255, 110, 54], 5, 0.6] };
// A thrown grenade [data: StunGrenadeProjectileEntity / StunGrenadeEntity; decompiled: RangeWeaponSlot.SpawnProjectile,
// ProjectileAspect.GetSpeed, ProjectileMovementSystem, FireGrenade.maxHeight]: holding the button winds it up over 1 s;
// its speed is 5 x lerp(1, 3.5, windup) tiles/s times the speed curve sampled at 16 steps (round(lifetime% x 15)); it
// flies 1.25 s (DestroyTimer) and explodes then, or on touching an enemy (ExplodeOnEnemyCollision, radius 0.4), and
// bounces off walls up to 4 times (maxBounceCount). Its height is verticalCurve x 0.625: out of the hand, three hops
// (at 0.4, 0.6 and 0.75 of the flight), then rolling. Cooldown 1.5 s. The plain grenade flies the same [data: ScatterGrenadeProjectileEntity]
// The cast bar under the player while winding up [data: Global Objects (Main Manager) > CastBar: centre 5.75 UI units
// below the screen centre; CastBarBackground health_bar_expandable_1 6.375 x 0.46875; fill hunger_meter_expandable_3
// 6.25 x 0.375 masked from the left; dividers health_bar_expandable_3 0.125 x 0.44; decompiled: CastBarUI.DisplayWindup:
// when full the background flashes white over 0.3 s, at most every 0.4 s]
export const CAST_BAR = { y: 5.75, bgW: 6.375, bgH: 0.46875, fillW: 6.25, fillH: 0.375, divW: 0.125, divH: 0.44, flash: 0.3, flashEvery: 0.4 };
export const GRENADE = {
  // [data: Stun / FireGrenadeEntity windupTiers 1, movementSpeedMultiplier 0.5 while winding up]
  tiers: 1, windupMove: 0.5,
  speed: 5, speedMul: 3.5, windup: 1, life: 1.25, maxH: 0.625, bounces: 4, hitR: 0.4, cooldown: 1.5,
  speedPts: [1, 1, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.2, 0.1667, 0.1333, 0.1, 0.0667, 0.0333, 0],
  // keys (t, value, inSlope, outSlope)
  vert: [[0, 0.7175, Infinity, 1.0955], [0.4, 0.1, -6.5746, 6.8156], [0.6, 0.1, -6.7732, 4.2383], [0.75, 0.0997, -4.3231, 0.0011], [1, 0.1, 0.0011, -3.569]],
};
// [data: TransformAnimation/plantShakeR.asset; plantShakeL is the mirror] a plant brushed past: rotation (degrees, Unity's
// counter-clockwise) and scaleY keys (t, value, inSlope, outSlope) over its normalized time [decompiled: TallGrass / Bush
// OnPlayerTriggerEnter: PlayShakeAnim(player, sprite, 2): R when the player is on its right (times its x scale)]
// the camera shake [decompiled: CameraManager.ShakeCameraNow / GetCameraShakeOffset: offset = curve(elapsed ratio) x
// amplitude, in tiles; data: Global Objects (Main Manager) defaultShakeCurveX / Y, keys [t, value, inSlope, outSlope]]
export const CAMERA_SHAKE = {
  x: [[0,0,0,0],[0.0292,0.0514,0,0],[0.1523,0.0271,-0.72,-0.72],[0.1772,-0.0295,-0.588,-0.588],[0.3028,-0.0352,-0.056,-0.056],[0.3101,0.0041,1.068,1.068],[0.4089,0.0521,0.047,0.047],[0.5023,0.0276,-0.895,-0.895],[0.5671,-0.0498,-0.134,-0.134],[0.609,-0.0056,0.86,0.86],[0.6338,0.048,0.21,0.21],[0.7088,0.0187,-1.321,-1.321],[0.7943,-0.0444,-0.37,-0.37],[1,0,0,0]],
  y: [[0,0,0,0],[0.0452,-0.0463,0.272,0.272],[0.1457,0.0365,0.461,0.461],[0.2332,-0.0181,1.661,1.661],[0.3292,0.0606,0,0],[0.3667,0.0062,-3.683,-3.683],[0.4203,-0.0414,-0.127,-0.127],[0.4626,-0.0053,0.619,0.619],[0.6065,0.0352,0.138,0.138],[0.704,-0.0388,-0.169,-0.169],[0.8451,0.0325,0.242,0.242],[1,0,0,0]],
};
// a hit tile's wobble [decompiled: EffectsManager.WobbleSequence: 0.2 s, amount = wobbleCurve(ratio) x random 0.15-0.2
// x multiplier (a weak hit 0.5); data: Global Objects (Main Manager) wobbleCurve; how the tiles move is in game.ts
// wobbleOffset, from the Amplify/TopWall vertex shader]
export const WOBBLE = { dur: 0.2, amt: [0.15, 0.2], curve: [[0, -2, 0.652, 0.652], [1, 0, 3.418, 3.418]] };
export const PLANT_SHAKE = {
  dur: 2,
  rot: [[0, 0, -217.44, -217.44], [0.0934, -20.316, 0.0066, 0.0066], [0.2113, 9.219, -0.013, -0.013], [0.3977, -5.878, 0.318, 0.318], [0.6084, 0, 0.0387, 0.0387]],
  sy: [[0, 1, 1.2982, 1.2982], [0.0764, 1.0992, 0.0066, 0.0066], [0.1773, 0.9232, -0.013, -0.013], [0.2956, 1.043, 0.318, 0.318], [0.4222, 0.9538, -0.1165, -0.1165], [0.6084, 1, 0.0387, 0.0387]],
};
// a Unity AnimationCurve from (t, value, inSlope, outSlope) keys: Hermite between keys, stepped on infinite slopes
export const curveAt = (keys: number[][], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], d = b[0] - a[0];
    if (!isFinite(a[3]) || !isFinite(b[2])) return t >= b[0] ? b[1] : a[1];
    const u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * d * a[3] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * d * b[2];
  }
  return keys[keys.length - 1][1];
};
export const STUN_SECONDS = 2; // [decompiled: EntityUtility, ConditionID.Stunned duration = 2f]

// Survival [decompiled: Constants, HungerCD, HungerAndRunningSystem]
export const BASE_MAX_HP = 100; // playerBaseHealth
export const MAX_HUNGER = 100; // HungerCD.MAX_HUNGER
export const START_FOOD = 70; // HungerCD.START_HUNGER_AFTER_DEATH (also a new character's start)
export const TILES_PER_FOOD = 20; // DISTANCE_TO_MOVE_BETWEEN_HUNGER_TICKS
export const WELL_FED_AT = 75; // at or above: +5% damage (50 per mille) and +5% max health
export const STARVING_BELOW = 25; // below: -1% damage and -1% max health per missing point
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
export type CreatureMode = "walk" | "charge" | "still" | "trap" | "explode" | "worm";
export type EnemySpec = {
  hp: number; damage: number; chase: number; idle: number; aggro: number; aggressive: boolean; hops: boolean;
  jump?: number; air?: number; // its jump lasts this long
  leap?: { at: number; antic: number; speed: number; cd: number }; // a jump unlike the slimes' (SLIME_JUMP): from how far, wind-up, speed, wait
  trap?: { r: number; cd: number }; // mode trap: how wide it hits and how often
  hurt: string; death: string; loot: number; radius: number;
  life?: number; // seconds until it's gone by itself
  gen?: CreatureDef; mode?: CreatureMode;
  // seconds between melee hits; reach (tiles) to start a hit
  cd?: [number, number]; reach?: number;
  // spawned on death (cocoon: 3-9 larvae)
  // it opens `time` s after you come near (cocoons) [data: HatchWhenPlayerNearbyStateAuthoring; decompiled: within 5 tiles to start, 10 to go on];
  // broken, half the time critters come out [data: SpawnOnDeathAuthoring spawnChance 0.5, 2 to 5]
  hatch?: { kind: EnemyKind; min: number; max: number; time: number; sound: string; critter: string };
  explode?: { at: number; radius: number; damage: number };
  // the random walk's distances (tiles)
  walk?: [number, number];
  // vulnerable: seconds open after a charge connects (0 = straight to collide); pushbackCollides: a hit
  // while charging ends the charge as a collision and skips TookDamage [decompiled: ChargeAttackStateSystem,
  // TookDamageStateRequest]
  charge?: { windup: number; duration: number; collide: number; cooldown: number; vulnerable?: number; pushbackCollides?: boolean };
  // most damage a hit does, except while vulnerable [decompiled: CalculateDamageReductionFromStatesSystem]
  maxHit?: number;
};
export const ENEMY: Record<EnemyKind, EnemySpec> = {
  // SlimeBlobEntity: speed 10, jumpDamage 19, jumpMoveSpeed 100, attack within 3 tiles; loot 10
  // (slimes attack only by jumping, see SLIME_JUMP)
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
  BigLarva: ["larvahurt.ogg", "larvadeath.ogg"], AcidLarva: ["larvahurt.ogg", "Larva_Acid_death.ogg"],
  MushroomBrute: ["damage.ogg", "Larva_Small_splat_1.ogg"], Wingling: ["larvahurt.ogg", "wingling_death_1_01.ogg"],
  ClayWormSegment: ["clayWormTakeDmg.ogg", "clayWormDeath.ogg"], Raptor: ["damage.ogg", "raptor_death_1_01.ogg"],
  RaptorBaby: ["damage.ogg", "raptor_baby_death_1_01.ogg"], Cow: ["a_cow_mount_hit_1_01.ogg", "a_cow_mount_death_1_01.ogg"],
  CowBaby: ["cowBabyHurt1.ogg", "cowBabyDeath1.ogg"], Goat: ["goatHurt1.ogg", "goatDeath1.ogg"], GoatBaby: ["goatBabyHurt1.ogg", "goatBabyDeath1.ogg"],
  RolyPoly: ["rolyPolyHurt1.ogg", "rolyPolyDeath2.ogg"], RolyPolyBaby: ["rolyPolyBabyHurt1.ogg", "rolyPolyBabyDeath1.ogg"],
  HiveSpikeTrap: ["metalImpactSmall.ogg", "metalImpactSmall.ogg"],
};
// [data: CocoonEntity objectToSpawn 3001 (larva), 3-9; AcidLarvaEntity distanceToExplode 1,
// explodeRadius 2, explodeDamage 64; ClayWormSegmentEntity damage 45 x 0.7; HiveSpikeTrapEntity damage
// 36 x 0.3, hitRadius 0.49]
const CREATURE_EXTRA: Record<string, Partial<EnemySpec>> = {
  Cocoon: { mode: "still", hatch: { kind: "larva", min: 3, max: 9, time: 3, sound: "cocoonHatchDefaultSfx", critter: "CritterLarva" } },
  VoidLarvaCocoon: { mode: "still", hatch: { kind: "VoidLarva" as EnemyKind, min: 3, max: 9, time: 3, sound: "voidCocoonEruptSfx", critter: "CritterLarvaVoid" } },
  AcidLarva: { mode: "explode", explode: { at: 1, radius: 2, damage: 64 } },
  // the King Slime's [data: RoyalSlimeBlobEntity: jumpDamage 102, jumps within 3 tiles, gone after 60 s]
  RoyalSlimeBlob: { hops: true, jump: 10, damage: 102, aggressive: true, aggro: 8, life: 60, hurt: "slimeHurt", death: "slimeDeath" },
  // [data: MushroomBruteEntity damage 58, anticipationDuration 0.5, chargeDuration 3, collideDuration 0.8,
  // cooldown 1, vulnerabilityDuration 2, pushbackCountsAsCollision 1, maxDamagePerHit 1 (lifted while
  // vulnerable); the charge starts within 6 tiles like the small mushroom: guess]
  MushroomBrute: { mode: "charge", aggressive: true, aggro: 6, damage: 58, maxHit: 1,
    charge: { windup: 0.5, duration: 3, collide: 0.8, cooldown: 1, vulnerable: 2, pushbackCollides: true } },
  // [data: distanceAllowedToMoveAwayFromCombatStartPosition 30; decompiled: SnakeMovementStateConverter: damage has its multiplier in it already] see worm.ts
  ClayWormSegment: { damage: 45, aggressive: true, aggro: 30, mode: "worm" },
  WormSegment: { damage: 189, aggressive: true, aggro: 30, mode: "worm" },
  SerpentWormSegment: { damage: 205, aggressive: false, aggro: 30, mode: "worm" },
  // [data: AmoebaWormSegmentEntity: damage 293, wantsToAttack the player, distanceToAttackPlayer 40] see worm.ts
  AmoebaWormSegment: { damage: 293, aggressive: true, aggro: 30, mode: "worm" },
  // [data: AmoebaGiantSegmentEntity: damage 351 (its multiplier 1.2 in it), distanceToAttackPlayer 40] see amoeba.ts
  AmoebaGiantSegment: { damage: 351, aggressive: true, aggro: 40, mode: "worm" },
  // [data: AFPestElectricEntity: chaseAtDistance 5; jumps within 6 tiles, anticipationTime 0.4, airTime 0.7, jumpDamage 122, jumpMoveSpeed 200, cooldown 1]
  AFPestElectric: { hops: true, damage: 122, aggressive: true, aggro: 5, air: 0.7, leap: { at: 6, antic: 0.4, speed: 20, cd: 1 } },
  HiveSpikeTrap: { mode: "trap", damage: Math.round(36 * 0.3), aggressive: true },
  // slimes jump at whoever comes within 3 tiles, chasing or not [decompiled: JumpAttackStateRequest; data: their JumpAttackStateAuthoring]
  PoisonSlimeBlob: { hops: true, damage: 142, aggressive: true, aggro: 3 },
  SlipperySlimeBlob: { hops: true, damage: 184, aggressive: true, aggro: 3, air: 1 },
  LavaSlimeBlob: { hops: true, damage: 248, aggressive: true, air: 0.7 },
  // see foes.ts: damage here only says that they fight
  BombScarab: { damage: 226, aggressive: true }, GoldenBombScarab: { damage: 226, aggressive: true },
  Mimite: { damage: 270, aggressive: true }, CicadaEnemy: { damage: 381, aggressive: true }, CicadaEnemyNature: { damage: 226, aggressive: true },
  CavelingMummy: { damage: 195, aggressive: true }, RobotPatroller: { damage: 192, aggressive: true }, RobotMiner: { aggressive: true },
  // [data: AttackContinuously damage 32 x 0.2, hitRadius 1, 4 s, then 1 s]
  SnarePlant: { mode: "trap", damage: 32, aggressive: true, trap: { r: 1, cd: 5 } },
};
export const CREATURE_BY_ID: Record<number, EnemyKind> = {};
export const CREATURE_ENTITY_FILES: string[] = [];
// (the export names the orange slime's pictures; the game swaps them for the royal ones, the same size)
for (const c of CREATURES) if (c.entity === "RoyalSlimeBlobEntity") for (const a of c.anims) for (const s of [a.down, a.side, a.up]) if (s) s.file = s.file.replace("_orange_", "_royal_");
for (const c of CREATURES) {
  const kind = c.entity.replace(/Entity$/, "");
  if (!c.anims.length || c.entity.startsWith("Pet") || Object.values(MINIONS).some((m) => c.entity === `${m.entity}Entity`)) continue; // (pets and minions aren't wild: see pets.ts, minions.ts)
  const [hurt, death] = CREATURE_SOUNDS[kind] ?? ["damage.ogg", "Larva_Small_splat_1.ogg"];
  SOUND_FILES[hurt] ??= hurt;
  SOUND_FILES[death] ??= death;
  const sp = c.speed / 10;
  ENEMY[kind] = {
    hp: c.hp, damage: c.melee ?? c.ranged?.damage ?? 0, chase: sp * c.chaseMul, idle: sp * Math.max(0.1, Math.abs(c.walkMul)),
    // (those that can't chase but shoot, tentacles and the miner, shoot at whoever is within range [decompiled: RangeAttackStateRequest])
    aggro: c.chaseAt ?? (c.ranged ? c.ranged.range || 15 : 0), aggressive: c.hostile || (!!c.ranged && c.chaseAt === undefined), hops: false, hurt, death, loot: c.loot ?? 0, radius: c.radius, gen: c, mode: "walk",
    cd: c.meleeCd[0] != null ? [c.meleeCd[0], c.meleeCd[1] ?? c.meleeCd[0]] : undefined, reach: c.meleeReach,
    walk: c.walk[0] != null ? [c.walk[0], c.walk[1] ?? c.walk[0]] : undefined,
    ...CREATURE_EXTRA[kind],
  };
  CREATURE_BY_ID[c.id] = kind;
  DUNGEON_ENEMIES[c.id] ??= kind;
  SCENE_SPAWNS[c.entity] ??= kind;
}
const NEWER = /^(nilipede|serpent|amoebaWorm|ElectroPestEnemy|(camel|raptor)MountSaddle)/;
const NEWER_FILES = [...new Set(CREATURES.flatMap((c) => [...c.anims, ...(c.parts ?? []).flatMap((p) => p.anims)]).flatMap((a) => [a.down, a.side, a.up]).flatMap((s) => (s && NEWER.test(s.file) ? [s.file] : [])))];
// every strip the creatures (and their projectiles) draw
export const CREATURE_FILES = [...new Set(CREATURES.flatMap((c) => [...c.anims, ...(c.parts ?? []).flatMap((p) => p.anims), ...(c.ranged?.sprite ? [c.ranged.sprite] : [])])
  .flatMap((a) => [a.down, a.side, a.up]).filter((s) => !!s).map((s) => s!.file))].filter((f) => !NEWER.test(f)); // (an older pick of the game's files lacks those: see OPTIONAL_FILES)
// and the gradient maps coloring them
export const CREATURE_GM_FILES = [...new Set([...Object.values(PET_POOLS).flatMap((p) => p.skins), ...CREATURES.flatMap((c) => [c.gm, c.ranged?.gm, ...(c.parts ?? []).map((p) => p.gm)]).filter((g): g is string => !!g)])];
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
// a slime's jump attack [data: SlimeBlobEntity / AggressiveSlimeBlobEntity JumpAttackState; decompiled:
// JumpAttackStateSystem: recovery 0.5 s, hit radius 0.375]; targetR is the player's combat radius
// [our reading: the player's 0.2 sphere]
// a larva's bite [data: LarvaEntity MeleeAttackStateAuthoring; decompiled: MeleeAttackStateSystem]: tried within 2 tiles,
// anticipation 0.4 s (keeps facing the target), then 0.3 s hitting: a lunge at moveForceForward 13 x min(distance, 1)
// tiles/s unless within 0.5 of the target, slowed by linear damping 10; the bite lands 0.05 s in, radius 0.5.
// Cooldown 0.1-2 s. The attack strip is 4 frames at 10 fps, not looping [data: SpriteAsset/larva.asset].
export const LARVA_MELEE = { at: 2, antic: 0.4, hit: 0.3, dealAt: 0.05, lunge: 13, still: 0.5, damping: 10, hitR: 0.5, cd: [0.1, 2] };
export const SLIME_JUMP = { at: 3, antic: 0.55, air: 0.45, recover: 0.5, speed: 10, hitR: 0.375, targetR: 0.2 };
// [data: MainAuthoringData "SlimeBoss" targetDistanceFromCore 65; placed by worldgen.ts placeGlurch]
export const BOSS_DISTANCE = 65;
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

export type Station = string; // "hand", "workbench", ... (see STATION_INFO)
export type Recipe = {
  id: string;
  name: string;
  desc: string;
  cost: Record<string, number>;
  station: Station;
  gives?: number;
  time?: number; // furnace smelting seconds
  any?: { label: string; items: string[] }; // takes one of any of these [data: craftingSettings.canOnlyUseAnyMaterialsWithTag]
  slot?: number; // its place in the station's window, when the game's list has gaps
};
// Recipes [data: each station prefab's canCraftObjects list, in its order, and each crafted
// object's requiredObjectsToCraft]. Hand recipes work anywhere; the rest need you near that
// station. Objects of the lists that aren't in the web edition yet (cooking pot, salvage station,
// doors, fences, lanterns, bags, glass, ...) are left out.
export const RECIPES: Recipe[] = [
  // [data: Player prefab CraftTorch / CraftMiningPick / CraftWorkbench]
  { id: "torch", name: "Torch x3", desc: "Lights up the dark", cost: { wood: 1 }, gives: 3, station: "hand" },
  { id: "woodpick", name: "Wood pickaxe", desc: "Mining damage 15", cost: { wood: 4 }, station: "hand" },
  // [data: PlayerGhostEntity canCraftObjects: Torch, WoodMiningPick, WoodShovel, WoodenWorkBench, InventoryChest, WoodBridge]
  { id: "woodshovel", name: "Wood Shovel", desc: "Left click: dig up the ground", cost: { wood: 4 }, station: "hand" },
  { id: "workbench", name: "Basic workbench", desc: "Crafts wooden gear and the copper workbench", cost: { wood: 8 }, station: "hand" },
  { id: "storagechest", name: "Chest", desc: "Stores 18 stacks of items", cost: { wood: 5 }, station: "hand" },
  { id: "woodbridge", name: "Wood Bridge", desc: "Right click: build a walkway over water and holes", cost: { wood: 1 }, station: "hand" },
  // WoodWorkBenchEntity
  { id: "woodsword", name: "Wood sword", desc: "33 damage", cost: { wood: 5 }, station: "workbench" },
  { id: "woodhoe", name: "Wood hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4 }, station: "workbench" },
  { id: "watercan", name: "Water can", desc: "Right click: water dug-up ground", cost: { copperbar: 4 }, station: "workbench" },
  { id: "woodhelm", name: "Wood helm", desc: "+3 armor, +5 max health", cost: { wood: 4 }, station: "workbench" },
  { id: "woodchest", name: "Wood chest", desc: "+4 armor, +6 max health", cost: { wood: 6 }, station: "workbench" },
  { id: "woodpants", name: "Wood pants", desc: "+4 armor, +5 max health", cost: { wood: 5 }, station: "workbench" },
  { id: "furnace", name: "Furnace", desc: "Smelts ore into bars", cost: { dirt: 20 }, station: "workbench" },
  { id: "copperbench", name: "Copper workbench", desc: "Crafts copper tools", cost: { wood: 8, copperbar: 6 }, station: "workbench" },
  // [data: WoodWorkBenchEntity: WoodSpikeTrap wood 3, WallWoodBlock wood 1 + dirt block 1, WoodFloor wood 1,
  // WoodDoor wood 4 + copper bar 2, WoodFence wood 2; canCraftObjects amount 2 for the wall, floor and fence]
  { id: "woodspiketrap", name: "Wooden Spike Trap", desc: "Hurts enemies that step on it (24)", cost: { wood: 3 }, station: "workbench" },
  { id: "woodwall", name: "Wood Wall", desc: "A wall you can build", cost: { wood: 1, dirt: 1 }, gives: 2, station: "workbench" },
  { id: "woodfloor", name: "Wood Floor", desc: "Right click: lay a floor", cost: { wood: 1 }, gives: 2, station: "workbench" },
  { id: "wooddoor", name: "Wood Door", desc: "Opens for you, keeps enemies out", cost: { wood: 4, copperbar: 2 }, station: "workbench" },
  { id: "woodfence", name: "Wood Fence", desc: "Blocks the way", cost: { wood: 2 }, gives: 2, station: "workbench" },
  // CopperWorkBenchEntity
  { id: "pickaxe", name: "Copper pickaxe", desc: "Mining damage 42", cost: { wood: 4, copperbar: 2 }, station: "copperbench" },
  { id: "coppershovel", name: "Copper Shovel", desc: "Left click: dig up the ground", cost: { wood: 4, copperbar: 2 }, station: "copperbench" },
  { id: "copperhoe", name: "Copper hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4, copperbar: 2 }, station: "copperbench" },
  // [data: SmallLantern copper bar 3 + slime 3, JuteBag wood 5 + copper bar 2, Bed wood 10 + fiber 5]
  { id: "smalllantern", name: "Small Lantern", desc: "Lantern slot: light around you", cost: { copperbar: 3, slime: 3 }, station: "copperbench" },
  { id: "jutebag", name: "Small Backpack", desc: "Bag slot: +6 max health", cost: { wood: 5, copperbar: 2 }, station: "copperbench" },
  { id: "bed", name: "Bed", desc: "Lie down in it to heal; you come back here when you die. R: turn it", cost: { wood: 10, fiber: 5 }, station: "copperbench" },
  { id: "glasssmelter", name: "Glass Smelter", desc: "Turns any sand block into glass", cost: { copperbar: 5 }, station: "copperbench" },
  { id: "anvil", name: "Copper anvil", desc: "Crafts copper armor and weapons", cost: { copperbar: 8 }, station: "copperbench" },
  { id: "tinbench", name: "Tin workbench", desc: "Crafts tin tools", cost: { wood: 10, copperbar: 6, tinbar: 10 }, station: "copperbench" },
  { id: "glassworkbench", name: "Glass Workbench", desc: "Shapes glass into walls and tanks", cost: { wood: 8, glass: 8 }, station: "copperbench" },
  // CopperAnvilEntity
  { id: "helm", name: "Copper helm", desc: "+4 armor, +8 max health", cost: { copperbar: 6 }, station: "anvil" },
  { id: "chestplate", name: "Copper chest", desc: "+7 armor, +10 max health", cost: { copperbar: 8 }, station: "anvil" },
  { id: "pants", name: "Copper pants", desc: "+6 armor, +9 max health", cost: { copperbar: 7 }, station: "anvil" },
  { id: "sword", name: "Copper sword", desc: "50 damage, 2.5 hits/sec", cost: { copperbar: 5 }, station: "anvil" },
  // [data: CopperAnvil also: RainBreastArmor slime 12 + copper 5, RainPantsArmor slime 10 + copper 4, WoodBow wood 15]
  { id: "rainchest", name: "Rain Coat", desc: "+4 armor, +10 max health", cost: { slime: 12, copperbar: 5 }, station: "anvil" },
  { id: "rainpants", name: "Rubber Boots", desc: "+4 armor, +9 max health", cost: { slime: 10, copperbar: 4 }, station: "anvil" },
  { id: "woodbow", name: "Wood Bow", desc: "33 range damage", cost: { wood: 15 }, station: "anvil" },
  // TinWorkBenchEntity
  { id: "tinpickaxe", name: "Tin pickaxe", desc: "Mining damage 83, breaks stone", cost: { wood: 4, tinbar: 3 }, station: "tinbench" },
  // [data: TinSwordEntity costs 7 tin bars; the game makes it at the tin anvil, which isn't in yet,
  // so it stays at the tin workbench here]
  // [data: TinWorkBenchEntity: TinShovel wood 4 + tin 3, TinHoe wood 4 + tin 3, SpikeTrap tin bar 1]
  { id: "tinshovel", name: "Tin Shovel", desc: "Left click: dig up the ground", cost: { wood: 4, tinbar: 3 }, station: "tinbench" },
  { id: "tinhoe", name: "Tin Hoe", desc: "Right click: dig up the ground for seeds", cost: { wood: 4, tinbar: 3 }, station: "tinbench" },
  { id: "spiketrap", name: "Spike Trap", desc: "Hurts enemies that step on it (56)", cost: { tinbar: 1 }, station: "tinbench" },
  { id: "tinanvil", name: "Tin Anvil", desc: "Crafts bronze armor and the tin sword", cost: { tinbar: 8 }, station: "tinbench" },
  // TinAnvil canCraftObjects [data: BronzeHelm / BronzeBreastArmor / BronzePantsArmor / TinSword]
  { id: "bronzehelm", name: "Bronze Helm", desc: "+6 armor, +12 max health", cost: { tinbar: 4, copperbar: 4, fiber: 3 }, station: "tinanvil" },
  { id: "bronzechest", name: "Bronze Breastplate", desc: "+9 armor, +18 max health, +7.4% melee damage", cost: { tinbar: 6, copperbar: 6, fiber: 4 }, station: "tinanvil" },
  { id: "bronzepants", name: "Bronze Pants", desc: "+8 armor, +14 max health, +6% range damage", cost: { tinbar: 5, copperbar: 5, fiber: 5 }, station: "tinanvil" },
  { id: "tinsword", name: "Tin sword", desc: "98 damage", cost: { tinbar: 7 }, station: "tinanvil" },
  // [data: SlimeBossStatueEntity canCraftObjects LarvaBossScanner, ShamanBossScanner, SlimeSword; only with the
  // Glurch Eye in the statue (BossStatueRecipeSlotUI); SlimeSword copper bar 10 + slime 15. The scanners point to
  // bosses that aren't in yet, so they're left out]
  { id: "slimesword", name: "Slime Sword", desc: "99 damage, slows what it hits", cost: { copperbar: 10, slime: 15 }, station: "glurchstatue", slot: 2 },
  // [data: TinAnvil also: TinAxe tin 9, TinDagger tin 7, Slingshot tin 3 + wood 10]
  { id: "tinaxe", name: "Tin Axe", desc: "140 damage, slow", cost: { tinbar: 9 }, station: "tinanvil" },
  { id: "tindagger", name: "Tin Dagger", desc: "82 damage, fast", cost: { tinbar: 7 }, station: "tinanvil" },
  { id: "slingshot", name: "Slingshot", desc: "58 range damage", cost: { tinbar: 3, wood: 10 }, station: "tinanvil" },
  // CopperAnvil also makes the wooden shield [data: WoodShield 10 wood + 5 copper bars]
  { id: "woodshield", name: "Wooden Shield", desc: "+6 armor (off-hand)", cost: { wood: 10, copperbar: 5 }, station: "anvil" },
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
  { id: "dynamite", name: "Dynamite pack", desc: "Right click: place. Goes off when it gets electricity", cost: { bombpepper: 2, slime: 2, tinbar: 1 }, station: "alchemy" },
  { id: "grenade", name: "Grenade", desc: "Left click: throw. 231 damage", cost: { bombpepper: 1, copperbar: 1 }, station: "alchemy" },
  { id: "stungrenade", name: "Stun grenade", desc: "Left click: throw. Stuns", cost: { bombpepper: 1, tinbar: 1 }, station: "alchemy" },
];
export const COOK_TIME = 10; // [data: CookingPotEntity craftingTime 10]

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
/** What kind of thing each object is and how rare (-1 poor to 4 legendary), by its ObjectID name. */
export const ITEM_LOOK: Record<string, { type: number; rarity: number }> = {};
for (const [obj, oid, lbl, sheet, x, y, w, h, type, rarity, stack, sell] of GEN_ITEMS) {
  ITEM_LOOK[obj] = { type, rarity };
  // things written by hand above go by the game's name too
  if (ITEM_FROM_OBJECT[obj]) { ITEM_LABEL[ITEM_FROM_OBJECT[obj]] = obj === "GiantMushroom2" ? "Giant Mushroom" : lbl; continue; }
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
// Conditions that gear and food give besides the plain stats, by the game's own number, which is how the talents that give the
// same ones are looked up too (tal in game.ts). The ones not named here have nothing to act on yet and are left out:
// immunity to mold (nothing infects you)
const MORE_CONDS = new Set(["Love", "ImmuneToOil", "IncreasedChanceForHigherRarityFish", "CritDamageIncreaseAgainstBurning", "ImmuneToBurning", "ChanceToApplyPoisonOnBlock","HealOverTime", "ChanceToApplyPoisoned", "ApplySlowedBySlime", "LifeOnHit", "ImmuneToSlimeSlow", "ExtraHarvestChance", "ChanceOnHitToKnockback", "ApplyBurning",
  "ReducedDamageFromBosses", "ImmuneToPoison", "ImmuneToAcid", "ArmorPercentageIncrease", "ChanceForAdditionalOre", "IncreasedExplosivesDamage", "MovementSpeedBoostAfterMining",
  "ImmuneToSlipperyMovement", "DrainLessHunger", "MovementSpeedBoostAfterDodge", "AuraApplyMovementSpeedDecrease", "ChanceOnHitToGainMeleeAttackSpeed", "IncreasedDamageAgainstBosses",
  "GainRangeDamageIncreaseFromStandingStill", "ChanceOnRangeShotToStun", "IncreasedHealthRegenEffectiveness", "GainHealthRegenWhileBelowHalfHealth", "CheatDeath",
  "EquipmentDurabilityLastsLonger", "GainArmorAtLowHealth", "GainMoreFoodFromPlants", "DamageIncreaseAgainstPoisoned", "AuraApplyDamageIncrease", "AuraApplyHealingOverTime",
  "CriticalDamagePercentageIncreaseFromRange", "AllDamageDecrease", "ExtraHealFromSleepPercentage", "IncreasedPickUpRadius", "DamageIncreaseAgainstBurning", "HealOverTimePercentage", "ChanceOnMeleeHitToStun",
  "ChanceToDealTripleDamage", "ChanceToConsumeBurning", "ReducedImpactOfSlowedBySlime", "ApplyPetDamageIncrease", "ApplyPetCritDamageIncrease", "ApplyPetCritChanceIncrease",
  "ApplyPetAttackSpeedIncrease", "IncreasedDamageTakenPercentage", "PercentageOfMagicBarrierAsMagicDamage", "IncreasedMaxHealthPercentage", "ChanceToNotConsumeExplosives",
  "ChanceToDropExplosivesComponents", "IncreasedExplosivesRadiusPercentage", "ReducedDamageFromExplosions", "ExplosionReduceManaCostByPercentage", "ChanceToSpawnNapalmFromExplosives", "ChanceOnHitToStun", "ChanceToApplyCharmed", "IncreasedBoatSpeed", "RedGlowingEyes", "LookLikeGhost", "Snowing",
  "ChanceOnHitToApplySlipperyMovement", "ManaBarrier", "IncreaseLegendaryMiningPickAoeOnHit", "ChanceToShootShockWaveOnBlock", "DealAoeFireDamageOnBlock", "VisibleOreDistanceIncrease", "ApplyPetBuffsIncrease",
  "AdditionalChanceOnCritToSpawnThunderBeam", "AdditionalChanceOnHitToSpawnScarabBossProjectile", "AdditionalChanceOnRangeHitToSpawnOctopusBossProjectile", "CriticalHitChanceFromShot", "ApplyMovementSpeedReduction",
  "DamageIncreaseAgainstStunned", "ChanceToAddRandomConditionOnHit", "ChanceOnKillToSummonGhost", "LightningGunChainLightning", "ChanceToSpawnFireOnAttack", "IncreaseSequenceExplosionTotalMaxExplosionsOnHit",
  "IncreaseManaCostAndMagicDamagePercentagePerSecond", "IncreaseCountCurseLegendaryExplosionOnHit", "ApplyExplodeCursedEnemy"]);
// the game's words for one [data: I2Languages]; the few it has no text for are named here
export const MORE_WORDS: Record<string, string> = { Love: "Gives you a heart-warming feeling", AllDamageDecrease: "{0}% damage", CriticalDamagePercentageIncreaseFromRange: "{0}% critical hit damage", IncreasedMaxHealthPercentage: "{0}% max health", ApplyBurning: "{0} burn damage applied on hit" };
export const MORE_TEXT: Record<number, [string, number, number]> = {};
for (const n of MORE_CONDS) { const q = GEN_CONDS[n]; if (q) MORE_TEXT[q[0]] = [MORE_WORDS[n] ?? q[1], q[2], q[3]]; }
MORE_TEXT[380] = ["{0}% damage while near water", 1, 0]; // IncreasedAllDamagePercentageWhileAdjacentToWater
export const moreText = (cond: number, v: number) => {
  const [t, dec, nosign] = MORE_TEXT[cond] ?? ["", 0, 0], n = dec ? v / 10 : v;
  return t.replace("{0}", nosign ? String(Math.abs(n)) : `${n > 0 ? "+" : ""}${n}`);
};
// Every ingredient and dish of the cooking pot [data: tools/extract-food.cjs -> foodData.ts]
const FOOD_COND: Record<string, CondKind> = {
  HungerAddition: "food", IncreasedMaxHealth: "maxhp", HealOverTime: "regen", HealthReduction: "hurt", MovementSpeedIncrease: "speed", CritChance: "crit",
  PhysicalMeleeDamageIncrease: "melee", PhysicalRangeDamageIncrease: "range", IncreasedMagicDamagePercentage: "magic", AllDamageIncrease: "allDmg", IncreasedManaRegen: "mana",
  OrangeGlow: "glow", BlueGlow: "glow", VoidGlow: "glow", PinkGlow: "glow", AttackSpeedIncreaseFromPotion: "atkSpd", IncreasedFishing: "fishing", ArmorIncrease: "armor", DodgeChance: "dodge", MeleeAttackSpeedIncrease: "meleeSpd",
  RangeAttackSpeedIncrease: "rangeSpd", AttackSpeed: "atkSpd", CriticalDamagePercentageIncrease: "critDmg", MiningIncrease: "mining", MiningPercentageIncrease: "miningPct",
  MiningSpeedIncrease: "mineSpd", IncreasedMaxMana: "maxMana", ThornsDamage: "thorns", MagicBarrier: "barrier",
  IncreasedMinionDamagePercentage: "minionDmg", IncreasedMinionAttackSpeed: "minionSpd", IncreasedMinionCritChance: "minionCrit",
  // [data: ConditionsTable: the effect each of these works through; those with "perm" are permanent, each once only]
  MovementSpeedDecrease: "speed", RemovePoison: "x34", SnareAndStunDurationReduction: "x69", ChanceToGetDoubleFish: "doubleFish", IncreasedAllDamagePercentageWhileAdjacentToWater: "x380",
  AnniversaryCakeBuff: "perm", FruitBasketBuff: "perm", MitochondrionBuff: "perm", GoldenChocolateBuff: "perm", LiquidMetalBuff: "perm",
  AmberLarvaBuff: "perm", GiantMushroomBuff: "perm", StarlightNautilusBuff: "perm", VoidHydraHeartBuff: "perm", AtlantianWormHeartBuff: "perm",
};
for (const n of MORE_CONDS) if (GEN_CONDS[n]) FOOD_COND[n] ??= `x${GEN_CONDS[n][0]}`;
const foodConds = (list: FoodCond[]): Cond[] => list.filter(([n]) => FOOD_COND[n]).map(([n, v, t]) => ({ ...c(FOOD_COND[n], FOOD_COND[n] === "hurt" ? Math.abs(v) : v, t), ...((GLOW_COLOR[n] || FOOD_COND[n] === "perm") && { tint: n }), ...(/FromPotion$/.test(n) && { pot: true }) }));
for (const [, conds] of EAT_ROWS) for (const [n] of conds) { const k = FOOD_COND[n.replace(/FromPotion$/, "")]; if (k) FOOD_COND[n] ??= k; }
const FOOD_WORDS: Record<string, [string, string]> = {}; // an ingredient's word in a dish's name: as the second, as the leading one
const dishKey = (o: string) => o.replace(/^Cooked/, "").toLowerCase();
for (const [obj, oid, dish, , adj, noun, raw, cooked] of FOOD_ROWS) {
  // (AmberLarva2 took AmberLarva's place [decompiled: IsIngredientObsolete]; the item list has the old name)
  const id = (ITEM_FROM_OBJECT[obj] ??= ITEM_FROM_OBJECT[obj.replace(/2$/, "")]);
  if (!id) continue;
  FOOD[id] = { raw: foodConds(raw), cooked: foodConds(cooked), dish: dishKey(dish) };
  FOOD_OID[id] = oid;
  if (adj || !FOOD_WORDS[id]) FOOD_WORDS[id] = [adj, noun];
  HOTBAR_ITEMS.add(id);
}
for (const [obj, conds] of EAT_ROWS) {
  const id = ITEM_FROM_OBJECT[obj];
  if (!id || FOOD[id] || POTIONS[id]) continue;
  FOOD[id] = { raw: foodConds(conds) };
  HOTBAR_ITEMS.add(id);
}
for (const [obj, , , , rarity, , cooked] of DISH_ROWS) {
  const plain = GEN_ITEMS.find((g) => g[0] === obj.replace(/(Rare|Epic)$/, ""));
  if (!plain) continue;
  // the rare and epic pictures sit at the same spot of their own sheets [data: Sprite food_lootsprites_sparkly_0 / _epic_0]
  DISHES[dishKey(obj)] = { name: plain[2], object: obj, base: foodConds(cooked), icon: [plain[4], plain[5]],
    sheet: rarity === 2 ? "food_lootsprites_sparkly.png" : rarity === 3 ? "food_lootsprites_epic.png" : plain[3], mul: rarity === 2 ? 1.25 : rarity === 3 ? 1.5 : 1 };
}
GEN_ITEM_FILES.push("food_lootsprites_sparkly.png", "food_lootsprites_epic.png");
// The pouches [data: each *Pouch prefab: size and the object tags it takes; decompiled: PouchInventoryUI's slot colour per tag]
export const POUCHES: Record<string, { size: number; items: Set<string>; fill: number }> = {};
{
  const KINDS: Record<string, [number[], number]> = { OreAndBlock: [[11, 15], 0x462213], SeedAndCrops: [[16, 37], 0x0c2e0c], Valuable: [[38], 0x47203f], Fish: [[22], 0x23293b], Potion: [[43], 0x7b2f1f], Critter: [[31], 0x1e4642] };
  for (const [name, [tags, fill]] of Object.entries(KINDS)) {
    const items = new Set(tags.flatMap((t) => TAG_ITEMS[t] ?? []).map((o) => ITEM_FROM_OBJECT[o]).filter((i) => !!i));
    for (const [size, pre] of [[5, ""], [8, "Medium"], [10, "Large"]] as const) { const id = ITEM_FROM_OBJECT[`${pre}${name}Pouch`]; if (id) POUCHES[id] = { size, items, fill }; }
  }
}
// The glass stations' recipes. Glass takes one block of any sand [data: Glass.prefab tag 29 (Sand), craftingTime 10; the 8
// blocks with that tag; decompiled: InventoryUtility, 1 x the amount made]. The workbench's list has the glass floor and
// bridge in places 2 and 3 (they can't be laid here yet, so they are left out) and two gaps [data: GlassWorkbenchEntity]
RECIPES.push({ id: "glass", name: "Glass Piece", desc: "Smelts in 10 sec", cost: {}, station: "glasssmelter", time: 10, any: { label: "Any sand block",
  items: ["GroundBeachSandBlock", "GroundSandBlock", "GroundDesertSandBlock", "GroundOasisBlock", "WallLimestoneBlock", "WallSandBlock", "WallDesertBlock", "WallOasisBlock"]
    .map((o) => ITEM_FROM_OBJECT[o]).filter((i) => !!i) } });
([["WallGlassBlock", "Lets light through", { Glass: 2 }, 0, 2], ["ThinWallGlass", "Lets light through", { Glass: 1 }, 1, 2],
  ["Terrarium", "", { Glass: 4, Plank: 4 }], ["TerrariumNature", "", { Glass: 4, Plank: 4, NatureDestructible: 1, Bush: 1 }],
  ["TerrariumBeach", "", { Glass: 4, CoralPlank: 4, WallLimestoneBlock: 2, LandKelp: 1 }],
  ["TerrariumDesert", "", { Glass: 4, WallDesertBlock: 4, DesertDestructible: 1, DesertRockSmall: 1 }],
  ["TerrariumCrystal", "", { Glass: 4, GleamWoodPlank: 4, CrystalDestructible: 2 }],
  ["TerrariumPassage", "", { Glass: 4, CalcifiedBone: 4, SmallFeatherTree: 1, SmallFeatherTreeCyan: 1 }],
  ["Aquarium", "", { Glass: 4, Plank: 4 }], ["AquariumNature", "", { Glass: 4, Plank: 4, WaterKelp: 1, WaterLily: 1 }],
  ["AquariumBeach", "", { Glass: 4, CoralPlank: 4, WallLimestoneBlock: 2, GlowingCoral: 1 }],
  ["AquariumDesert", "", { Glass: 4, WallDesertBlock: 6, DesertRockSmall: 1 }],
  ["AquariumCrystal", "", { Glass: 4, GleamWoodPlank: 4, CrystalDestructible: 2 }],
  ["AquariumPassage", "", { Glass: 4, CalcifiedBone: 4, TallBarnacleGrass: 1, SmallBarnacleGrass: 1 }],
] as [string, string, Record<string, number>, number?, number?][]).forEach(([obj, desc, cost, slot, gives], i) => {
  const id = ITEM_FROM_OBJECT[obj], items = Object.entries(cost).map(([o, n]) => [ITEM_FROM_OBJECT[o], n] as const);
  if (!id || items.some(([o]) => !o)) return;
  RECIPES.push({ id, name: ITEM_LABEL[id], desc: desc || "Decoration", cost: Object.fromEntries(items), gives, station: "glassbench", slot: slot ?? i + 4 });
});
// our item for each ObjectID, and the icons of the Creative item browser's tabs (as "cat_<name>")
export const ITEM_OF_OID: Record<number, string> = {};
for (const [obj, oid] of GEN_ITEMS) if (ITEM_FROM_OBJECT[obj]) ITEM_OF_OID[oid] ??= ITEM_FROM_OBJECT[obj];
// Every crop [data: *SeedEntity turnsIntoPlantID, *PlantEntity objectToDropWhenHarvested; see cropsData.ts], by its plant's tile,
// and what a golden one gives. 3% of planted seeds grow golden [decompiled: Constants.baseChanceToGainRarePlantPercentage 3]
// Furniture that holds things and shows them, by tile (see holdersData.ts), and what has each tag its slots ask for. Not the
// doors, murals and legendary pedestals, which have ways of their own, nor the net, which has its own slots
// The Materializer: with power it makes the monster of the figurine in it, over and over [data: EnemySpawnerPlatformEntity, *TrophyEntity
// enemyToSpawnFromSpawnerPlatform; decompiled: EnemySpawnerPlatformSystem]. The bosses' figurines make nothing
export const FIGURINES: Record<string, string> = {
  AcidLarva: "AcidLarva", AtlantianWorm: "", Azeos: "", BigLarva: "BigLarva", BigLarvaVampire: "BigLarva", BlueSlime: "SlipperySlimeBlob", BombScarab: "BombScarab",
  CavelingAssassin: "CavelingAssassin", CavelingBrute: "CavelingBrute", CavelingFarmer: "CavelingGardener", CavelingHunter: "CavelingHunter", CavelingInfected: "InfectedCaveling",
  CavelingShaman: "CavelingShaman", CavelingSkirmisher: "CavelingSkirmisher", CavelingSpearman: "CavelingSpearman", Caveling: "Caveling", ChristmasBrute: "CavelingBrute",
  ChristmasCaveling: "Caveling", ChristmasShaman: "CavelingShaman", ChristmasShrooman: "shrooman", ChristmasSlime: "slime", ChristmasSpikedSlime: "redslime",
  CicadaNature: "CicadaEnemyNature", CicadaNymph: "CicadaNymph", Cocoon: "Cocoon", ColossalAmoeba: "", CoreCommander: "", Core: "", Crab: "CrabEnemy", EasterAzeos: "",
  FrankensteinCavelingBrute: "CavelingBrute", Ghorm: "", GhostBlanketCaveling: "Caveling", Glurch: "", GoldenBombScarab: "GoldenBombScarab",
  Golem: "AncientGolem", HiveBigLarva: "BigLarva", HiveHalloweenBoss: "", HiveLarva: "larva", HiveMother: "", Igneous: "", Ivy: "", KingSlime: "", Larva: "larva",
  LavaButterfly: "LavaButterfly", LavaSlime: "LavaSlimeBlob", Malugaz: "", Mimite: "Mimite", MoldTentacle: "MoldTentacle", Morpha: "", MushroomEnemy: "shrooman",
  Nilipede: "WormSegment", Omoroth: "", OrbitalTurret: "OrbitalTurret", PumpkinHeadCavelingShaman: "CavelingShaman", PurpleSlime: "PoisonSlimeBlob", RaAkar: "",
  RedSlime: "redslime", RobotMiner: "RobotMiner", RobotPatroller: "RobotPatroller", RobotSwarmer: "RobotSwarmer", Scholar: "CavelingScholar", Serpent: "",
  Slime: "slime", SnarePlant: "SnarePlant", SulfurWorm: "", Tentacle: "", UnleashedCoreCommander: "", VoidCavelingBrute: "VoidCavelingBrute", VoidCavelingMiner: "VoidCavelingMiner",
  VoidCavelingShaman: "VoidCavelingShaman", VoidLarvaCocoon: "VoidLarvaCocoon", VoidLarva: "VoidLarva", Wingling: "Wingling",
};
const FIGURINE_TAG = 35;
HOLDERS.EnemySpawnerPlatformEntity ??= { size: [1, 1], one: 1, takes: [FIGURINE_TAG] }; // (sizeX 1, sizeY 1, acceptsObjectsWithTags 35)
HOLD_TAGS[FIGURINE_TAG] ??= Object.keys(FIGURINES).map((n) => `${n}Trophy`);
export const HOLDER_OF: Record<number, Holder> = {};
// the giant shells: not opened, a hit knocks the necklace out of them [data: DropAllItemsOnHitAuthoring; decompiled: AttackSystem]
export const HIT_DROPS: Record<number, [number, number]> = {};
GEN_PROPS.forEach((g, i) => {
  const h = HOLDERS[g.entity];
  // each of these takes one legendary part only, and what lies on one stays there [data: InventoryAuthoring acceptsObjectIds, objectsGetLockedInPlace]
  const part = /^PressurePedestalLegendary(Stone|Nature|Sea|Crystal|Pandorium)Entity$/.exec(g.entity);
  if (h && part) h.only = { Stone: 9185, Nature: 9186, Sea: 9188, Crystal: 9189, Pandorium: 9190 }[part[1]];
  if (!h || /^(ShrineMural|PuzzleDoor|Excavation\w*Door|FishingNetEntity|EnemySpawnerPlatform\w+Entity)/.test(g.entity)) return;
  HOLDER_OF[GEN_PROP0 + i] = h;
  CHEST_KINDS[GEN_PROP0 + i] = { slots: h.size[0] * h.size[1], cols: h.size[0] };
  if (/^(Large|Tower|Conch)ShellEntity$/.test(g.entity)) HIT_DROPS[GEN_PROP0 + i] = h.has![0];
});
// (the props list gave pots the sprout of an empty one, and left out the planter's box) [data: PlanterBox.prefab "Sprite object" (0, 0.125, -0.25)
// from its middle tile; planterBox.asset pivot (0.5, 0.0625)]
for (const [t, h] of Object.entries(HOLDER_OF)) if (h.show === "plant") {
  const p = PROPS[Number(t)];
  delete p.emit;
  if (p.files[0] === "plant_stage1.png") Object.assign(p, { files: ["planterBox.png"], pivots: [[0.5, 0.0625]], x: 1, y: 0.125, z: -0.25, parts: undefined });
  else p.parts = p.parts?.filter((q) => q.files[0] !== "plant_stage1.png");
}
if (!ENV_FILES.includes("planterBox.png")) ENV_FILES.push("planterBox.png");
// a critter catcher: a plant in a slot draws a critter in 480-720 s [data: CritterCatcherEntity minMaxRandomDefaultCraftingTime]
export const CATCHER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "CritterCatcherEntity"), CATCH_TIME = [480, 720];
export const SIGN = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "SignTextEntity"), MAP_TABLE = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "CartographyTableEntity");
export const DRESSER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "DresserEntity"), MIRROR = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "MagicMirrorEntity");
// What you can sit on, by tile: how far east of its south-west tile's middle (tiles), and how much higher than your place you are
// drawn (pixels) [data: SitTransforms of each graphical prefab: visualSitPosition y + z; you sit 0.25 tiles north of its middle]
export const SEATS: Record<number, [number, number]> = {};
for (const [t, p] of Object.entries(PROPS)) {
  const n = p.name ?? "";
  if (/^(Wood|Driftwood|Easter meadow) stool|^Temple throne|^Contributor item 1/.test(n)) SEATS[+t] = [0, 6];
  else if (/^(Christmas|Ruins|Sushi bar) stool/.test(n)) SEATS[+t] = [0, 9];
  else if (/^Eerie stool/.test(n)) SEATS[+t] = [0, 8];
  else if (/^Floor pillow/.test(n)) SEATS[+t] = [0, 2];
  else if (/^Caveling chair/.test(n)) SEATS[+t] = [0, 7];
  else if (/^Caveling toilet/.test(n)) SEATS[+t] = [0.5625, 7];
  else if (/^Caveling throne/.test(n)) SEATS[+t] = [0.5, 6];
}
SEATS[BED] = [0, 6]; // lying in it [data: Bed.prefab VisualSleepTransform (0, 0.5, -0.125), you at 0.375 tiles north]
// asleep you heal this many tenths of a percent of your health a second, and can get up after 0.3 s [decompiled: PlayerState.Sleep]
export const SLEEP = { heal: 20, min: 0.3 };
export const SIT_TIME = 0.15; // seconds before you can get up, and that you must keep walking to do it [data: PlayerAuthoringConverter]
// furniture a paint brush colours (see paintData.ts)
export const PAINT_ONE: Record<number, string> = { [BED]: "bed.png", [STORAGE]: "chestGreen.png" }; // (drawn as one picture)
export const PAINT_TILES = new Set([BED, STORAGE, ...Object.entries(PROPS).filter(([, p]) => [p, ...(p.parts ?? [])].some((q) => q.files.some((f) => PAINTED_ART[f]))).map(([t]) => +t)]);
export const CRYSTAL_METEOR = GEN_TILE_BY_ENTITY.CrystalMeteorEntity, METEOR_ROCK = GEN_TILE_BY_ENTITY.CrystalMeteorBoulderEntity;
// what only makes its sound when you use it [decompiled: ValentinePlushie, PugPlush, SingingCrystal]
export const TOYS: Record<number, string> = Object.fromEntries(([["ValentinePlushieEntity", "plushie"], ["ContributorItem0Entity", "squeakyToy"], ["SingingCrystalEntity", "singingCrystalInteract"]] as const)
  .flatMap(([entity, s]) => GEN_PROPS.flatMap((g, i) => (g.entity === entity ? [[GEN_PROP0 + i, s]] : []))));
export const SPECIAL_USE = new Set([CRYSTAL_METEOR, SIGN, MAP_TABLE, DRESSER, MIRROR, ...Object.keys(SEATS).map(Number), ...Object.keys(TOYS).map(Number)]);
export const SIGN_WIDTH = 91; // how much fits on a sign, in pixels of the small font [data: SignTextUI TextInputField maxWidth 5.6875, one line]
export const HOLD_ITEMS: Record<number, Set<string>> = Object.fromEntries(Object.entries(HOLD_TAGS).map(([t, l]) => [t, new Set(l.map((o) => ITEM_FROM_OBJECT[o]).filter(Boolean))]));
// whether a slot (or any slot) of it takes this item
export const holderTakes = (h: Holder, item: string, slot?: number): boolean => {
  if (h.shut) return false;
  if (h.only) return ITEM_OF_OID[h.only] === item;
  if (slot === undefined) return Array.from({ length: h.size[0] * h.size[1] }, (_, k) => k).some((k) => holderTakes(h, item, k));
  const own = h.takes && (Array.isArray(h.takes[0]) ? (h.takes as number[][])[slot] : (h.takes as number[]));
  return !own?.length || own.some((t) => HOLD_ITEMS[t]?.has(item));
};
export const CROP_ART: Record<number, GenCrop> = {};
export const RARE_CROP: Record<number, string> = {};
export const RARE_PLANT_CHANCE = 0.03;
{
  const first: Record<number, number> = { 8002: HEARTBERRY_PLANT, 8005: TULIP_PLANT, 8008: PEPPER_PLANT };
  for (const c of GEN_CROPS) {
    const i = GEN_PROPS.findIndex((g) => g.id === c.oid), tile = first[c.oid] ?? (i < 0 ? undefined : GEN_PROP0 + i);
    const seed = ITEM_FROM_OBJECT[c.seed], crop = ITEM_FROM_OBJECT[c.crop], rare = c.rare && ITEM_FROM_OBJECT[c.rare];
    if (tile === undefined || !seed || !crop) continue;
    CROP_ART[tile] = c;
    PLANTS.add(tile);
    SEED_PLANT[seed] = tile;
    PLANT_CROP[tile] = [crop, seed];
    if (rare) RARE_CROP[tile] = rare;
    HOTBAR_ITEMS.add(seed);
  }
}
// Machines that work on what lies in their one slot while they have power, and put what they make down in front of them
// [data: SeedExtractorEntity extractableType 41, 2 pieces in 40 s; ShredderEntity 25 (what can be salvaged), 15 s;
// IncineratorEntity 20 s, a whole stack, nothing legendary; decompiled: PugAutomationExtractionSystem, ...IncinerateSystem]
export const EXTRACT: Record<string, [string, number, number][]> = {};
for (const [o, out] of Object.entries(GEN_EXTRACT)) if (ITEM_FROM_OBJECT[o]) EXTRACT[ITEM_FROM_OBJECT[o]] = out.filter(([x]) => ITEM_FROM_OBJECT[x]).map(([x, a, b]) => [ITEM_FROM_OBJECT[x], a, b]);
export const MACHINES: Record<number, { kind: "extract" | "shred" | "burn"; time: number }> = {};
// how machines look at work and at rest: the picture, how many are in its strip, how many a second [data: SpriteAsset
// tableSaw, seed_extractor, shredder, incinerator, their "active" and "inactive" animations]
// (power: they look at work whenever they have power [decompiled: ItemCollector.UpdateVisuals, FlamethrowerTurret.ManagedLateUpdate])
export const MACHINE_ART: Record<number, { on: [string, number, number]; off: string; emissive?: boolean; power?: boolean }> = {};
// what can be turned with R before it is put down, facing south at first; each way has its own pictures
// [data: RotationAuthoring initialDirection (0, 0, -1); decompiled: SpriteVariationFromEntityDirection: up, side, side2]
export const TURNS = new Set<number>();
export const DROP_GATE = GEN_TILE_BY_ENTITY.ElectricalDropGateEntity;
if (DROP_GATE !== undefined) TURNS.add(DROP_GATE); // R turns it [data: RotationAuthoring]
export const FACE_SUFFIX = ["_up", "_side", "", "_side2"]; // north, east, south, west
export const faceFile = (f: string, dir: number) => f.replace(/\.png$/, `${FACE_SUFFIX[dir]}.png`);
// [data: ItemCollectorEntity, FlamethrowerTurretEntity RayAttackState (it hurts everyone, you too: faction UnfriendlyAgainstAll),
// GalaxiteTurret*Entity RangeAttackState (faction AttacksAllButNotPlayer; aimDegreesMax 15 is the whole cone)]
export const COLLECTOR = { tile: GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "ItemCollectorEntity"), take: 0.5, cool: 0.5 };
export const FLAMER = { tile: GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "FlamethrowerTurretEntity"), len: 5, from: 0.5, radius: 0.2, dmg: 207, every: 0.1, intro: 0.1, expand: 1 };
export const TURRET = { near: 10, min: 0.5, cone: 0.008722222 * 15, windup: 0.2, attack: 0.2, cool: 2, dmg: 248,
  shot: { oid: 9244, speed: 15, sheet: "energyProjectile_idle.png", frame: [0, 0, 12, 11] as [number, number, number, number], frames: 12, fps: 20 } };
export const TURRET_TILES = new Map<number, number>(); // tile -> direction
// the stone turret needs no power and shoots iron arrows at anyone, you too [data: TempleTurret*Entity RangeAttackState, faction
// UnfriendlyAgainstAll; TurretActiveD/R.anim: its picture runs 3, 2, 1 as it draws and back after the shot]
export const STONE_TURRETS = new Set<number>();
export const STONE_TURRET = { near: 15, windup: 0.5, attack: 0.2, dmg: 136, shot: { oid: 9230, speed: 15, sheet: "iron_arrow_projectile.png", frame: [0, 20, 10, 10] as [number, number, number, number] } };
export const MACHINE_SOUND: Record<number, string> = {}; // the sound a machine makes while it works
for (const [entity, key] of [["TableSawEntity", "sawLoop"], ["SeedExtractorEntity", "seedExtractorSfx"], ["ShredderEntity", "shredderSfx"], ["IncineratorEntity", "incineratorSfx"]])
  MACHINE_SOUND[GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === entity)] = key;
// what is always heard near it [decompiled: Torch, ConveyorBelt, ElectricityGenerator, UndergroundElectricityGenerator]
export const TILE_SOUND = new Map<number, string>([[TORCH, "torchFireSfx"]]);
// [decompiled: RadiationCrystal, ImmuneZoneEmitter]
for (const [entity, key] of [["RadiationCrystalEntity", "radiationCrystalLoop"], ["ImmuneZoneEmitterEntity", "ImmunityZoneEmitterAudioLoop"], ["ImmuneZoneEmitterMediumEntity", "ImmunityZoneEmitterAudioLoop"], ["ImmuneZoneEmitterLargeEntity", "ImmunityZoneEmitterAudioLoop"]])
  GEN_PROPS.forEach((g, i) => { if (g.entity === entity) TILE_SOUND.set(GEN_PROP0 + i, key); });
// what a creature sounds like as it goes about; true: only while it moves [decompiled: RobotMiner.OnShow, RobotPatroller.ManagedLateUpdate,
// CicadaEnemy / CicadaNymph.HandleAnimationTrigger (the nymph at 0.35), BombScarab.StartAudioLoop]
// the orbital turret's gun: its start and its end apart [decompiled: OrbitalTurret.SetGunSoundPlaying]
if (SFX.laserGunLoop) for (const [k, i] of [["laserGunHead", 0], ["laserGunTail", 2]] as const) SFX[k] = [SFX.laserGunLoop[0], SFX.laserGunLoop[1], SFX.laserGunLoop[2].map((v) => [v[i] ?? v[0]])];
if (SFX.cicadaEmerge) SFX.nymphEmerge = [SFX.cicadaEmerge[0], SFX.cicadaEmerge[1], SFX.cicadaEmerge[2].map((v) => v.map(([f, vol, p, d]) => [f, vol * 0.4, p * 1.1, d]))];
if (SFX.cicadaWalk) SFX.nymphWalk = [SFX.cicadaWalk[0], SFX.cicadaWalk[1], SFX.cicadaWalk[2].map((v) => v.map(([f, vol, p, d]) => [f, vol * 0.35, p, d]))];
export const CREATURE_LOOP: Record<string, [string, boolean]> = {
  RobotMiner: ["robotMinerIdleSfx", false], RobotPatroller: ["robotPatrollerMovementSfx", true], CicadaEnemy: ["cicadaWalk", true], CicadaEnemyNature: ["cicadaWalk", true],
  CicadaNymph: ["nymphWalk", true], BombScarab: ["insectLoop", false], GoldenBombScarab: ["insectLoop", false],
};
// Tools and beams that run while you hold the button: the sound as they start, the one that goes on `wait` seconds later, and what plays as they
// stop [decompiled: SpecialWeaponHandler.UpdateDrillTool, UpdateBeamWeaponVisuals]
export const RUN_SOUNDS: Record<string, { start: string; loop: string; wait: number; end: string[] }> = {
  drilltool: { start: "drillToolStart", loop: "drillToolLoop", wait: 0.48, end: ["drillToolJam", "drillToolEnd"] },
  drilltoolscarlet: { start: "scarletDrillToolStart", loop: "scarletDrillToolLoop", wait: 0.48, end: ["scarletDrillToolJam", "scarletDrillToolEnd"] },
  flamethrower: { start: "flamethrowerStartSfx", loop: "flamethrowerLoopSfx", wait: 0.08, end: ["flamethrowerEndSfx"] },
  acidbeam: { start: "acidBeamStartSfx", loop: "acidBeamLoopSfx", wait: 0.08, end: ["magicBeamEndSfx"] },
  legendarystaff: { start: "magicBeamStartSfx", loop: "magicBeamLoopSfx", wait: 0.08, end: ["magicBeamEndSfx"] },
  beam: { start: "laserDrillToolStart", loop: "laserDrillToolLoop", wait: 0.08, end: ["laserDrillToolJam", "laserDrillToolEnd"] },
};

for (const [entity, key] of [["ElectricityGeneratorEntity", "electricityGeneratorSfx"], ["UndergroundElectricityGeneratorEntity", "undergroundGeneratorSfx"]]) {
  const i = GEN_PROPS.findIndex((g) => g.entity === entity);
  if (i >= 0) TILE_SOUND.set(GEN_PROP0 + i, key);
}
// the entities of this edition's own tiles and first creatures, for their sounds
const SFX_ENTITY: Record<number, string> = {
  [CRATE]: "WoodenDestructible", [CRATE_LONG]: "LargeWoodenDestructibleEntity1", [CRATE_LARGE]: "LargeWoodenDestructibleEntity2", [CRATE_TALL]: "LargeWoodenDestructibleEntity3",
  [CLAY_POT]: "ClayPot", [BUSH]: "Bush", [TALL_GRASS]: "TallGrass", [HIVE_GROWTH]: "HiveDestructible1", [NATURE_BONES]: "NatureBones", [GIANT_MUSHROOM]: "GiantMushroom",
  [CHEST]: "ChestEntity", [STORAGE]: "ChestEntity", [COPPER_BOULDER]: "CopperOreBoulder", [DIGSPOT]: "DiggingSpot", [GLURCH_CHEST]: "SlimeBossChest", [ANCIENT_POT]: "AncientDestructible",
  [CAVELING_POT]: "CavelingPot", [STALAGMITE]: "Stalagmite", [STONE_PILLAR]: "BrokenStonePillar", [WORKBENCH]: "CopperWorkBenchEntity", [TINBENCH]: "CopperWorkBenchEntity", [COPPERBENCH]: "CopperWorkBenchEntity", // (every workbench sounds the same)
  [SLIME_SMALL]: "SlimeDestructSmall", [SLIME_MEDIUM]: "SlimeDestructMedium", [SLIME_LARGE]: "SlimeDestructLarge", [HEARTBERRY_PLANT]: "HeartBerryPlant", [TULIP_PLANT]: "GlowingTulipPlant", [PEPPER_PLANT]: "BombPepperPlant",
};
SFX_ENTITY[GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "OasisStalagmiteEntity")] = "OasisStalagmite"; // (silent [data])
export const KIND_ENTITY: Record<string, string> = { slime: "SlimeBlob", redslime: "AggressiveSlimeBlob", shrooman: "MushroomEnemy", larva: "Larva", boss: "SlimeBoss" };
// [hit, broken] sounds of a tile's object; nothing: not known
export function tileSfx(t: number): [string, string] | undefined {
  const oid = PROPS[t]?.oid, item = ITEM_OBJECT[TILE_TO_ITEM[t]];
  return (oid !== undefined ? GEN_OBJECT_SFX[oid] : undefined) ?? GEN_NAMED_SFX[SFX_ENTITY[t]] ?? GEN_TILE_SFX[item + "Entity"] ?? GEN_NAMED_SFX[item];
}
// a tile that is an item: its [hit, broken] sounds
export const itemTileSfx = (item?: string): [string, string] | undefined => (item === undefined ? undefined : GEN_TILE_SFX[ITEM_OBJECT[item] + "Entity"] ?? GEN_TILE_SFX[ITEM_OBJECT[item]]);
// Big roots, by the ground's tileset: their object, its loot table [data: WoodEntity, ThornWoodEntity, CoralWoodEntity, GleamWoodEntity]
export const ROOT_KINDS: Record<number, [string, number]> = { 0: ["Wood", 150], 8: ["ThornWood", 151], 10: ["CoralWood", 152], 55: ["GleamWood", 153] };
export const GRAVE_SFX = GEN_NAMED_SFX["PlayerGraveEntity"];
export const rootSfx = (ground?: number) => GEN_TILE_SFX[(ROOT_KINDS[ground ?? 0] ?? ROOT_KINDS[0])[0] + "Entity"];
// [decompiled: Caveling, CavelingShaman and CavelingBrute.OnTakeDamage / OnDeath choose by the creature, whatever the prefab says]
const OWN_VOICE: Record<string, [string, string]> = {
  VoidCavelingMiner: ["voidCavelingTakeDamageSfx", "voidCavelingDeathSfx"], VoidCavelingShaman: ["voidCavelingTakeDamageSfx", "voidCavelingDeathSfx"],
  VoidCavelingBrute: ["voidBruteTakeDamageSfx", "voidBruteDeathSfx"], CavelingShaman: ["cavelingShamanTakeDamage", "cavelingShamanDeath"],
};
export const creatureSfx = (kind: string, id?: number): [string, string] | undefined => OWN_VOICE[kind] ?? (id !== undefined ? GEN_OBJECT_SFX[id] : undefined) ?? GEN_NAMED_SFX[KIND_ENTITY[kind]];
// Fireworks: seconds they burn, the seconds they fly and how high, when they twitch, and their colours: the two of the
// sparks' trails, the crackle and the lingering glitter (null: none), and how long the trails are
// [decompiled: Firework.AE_Explosion, FireworkBig; data: TickingFirework(Big), FlyFirework(Big).anim]
const FW_TICKS = [0.983, 1.567, 2.067, 2.483, 2.817, 3.117, 3.4, 3.55, 3.7, 3.85], W3 = [1, 1, 1], BLUE = [0, 0.2, 1], GOLD = [1, 0.5, 0];
export type FireworkSpec = { burn: number; fly: number; high: number; ticks: number[]; colors: [number[], number[], number[] | null, number[] | null, number]; sparkle?: boolean; big?: boolean };
export const FIREWORKS: Record<number, FireworkSpec> = {};
for (const [name, ...colors] of [
  ["Red", [1, 0, 0], W3, null, W3, 0.5], ["Green", [0, 1, 0], W3, null, W3, 0.5], ["Blue", BLUE, W3, null, W3, 0.5],
  ["Yellow", GOLD, BLUE, W3, null, 0.1], ["Purple", [1, 0, 1], GOLD, W3, null, 0.1], ["Big", GOLD, W3, null, null, 0.5],
] as [string, ...FireworkSpec["colors"]][]) {
  const i = GEN_PROPS.findIndex((g) => g.entity === `Firework${name}Entity`), big = name === "Big";
  if (i >= 0) FIREWORKS[GEN_PROP0 + i] = { burn: big ? 8 : 4, fly: big ? 2 : 1.0833, high: big ? 20 : 6.05, ticks: big ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : FW_TICKS, colors, sparkle: colors[4] < 0.5, big: big || undefined };
}
for (const [entity, kind, time, on, off, emissive] of [
  ["TableSawEntity", "", 0, ["tableSaw_active.png", 4, 30], "tableSaw_inactive.png"],
  ["SeedExtractorEntity", "extract", 40, ["seed_extractor_active.png", 1, 10], "seed_extractor_inactive.png"],
  ["ShredderEntity", "shred", 15, ["shredder_active.png", 3, 20], "shredder_inactive.png"],
  ["IncineratorEntity", "burn", 20, ["incinerator_active.png", 5, 25], "incinerator_inactive.png", true],
  ["ItemCollectorEntity", "power", 0, ["item_collector_active.png", 1, 10], "item_collector_inactive.png", true],
  ["FlamethrowerTurretEntity", "power", 0, ["flameTurret_active.png", 2, 12], "flameTurret_inactive.png", true],
] as [string, "" | "power" | "extract" | "shred" | "burn", number, [string, number, number], string, boolean?][]) {
  const i = GEN_PROPS.findIndex((g) => g.entity === entity);
  if (i < 0) continue;
  MACHINE_ART[GEN_PROP0 + i] = { on, off, emissive, power: kind === "power" || undefined };
  if (kind) TURNS.add(GEN_PROP0 + i);
  for (const d of kind ? [0, 1, 2, 3] : [2]) { const a = faceFile(on[0], d); ENV_FILES.push(a, faceFile(off, d)); if (emissive) ENV_FILES.push(emissiveOf(a)); }

  if (entity === "ItemCollectorEntity") CHEST_KINDS[GEN_PROP0 + i] = { slots: 1, cols: 1 };
  if (kind && kind !== "power") { MACHINES[GEN_PROP0 + i] = { kind, time }; CHEST_KINDS[GEN_PROP0 + i] = { slots: 1, cols: 1 }; }
}
for (const [name, , sheet, x, y, w, h] of CREATIVE_CATS.flatMap(([c, subs]) => [c, ...subs.map((s) => s[0])])) {
  ITEM_ICONS[`cat_${name}`] = [sheet, x, y, w, h];
  if (sheet.startsWith("sactx-")) { if (!ICON_SHEET_PREFIXES.includes(sheet) && !OPTIONAL_ICON_PREFIXES.includes(sheet)) OPTIONAL_ICON_PREFIXES.push(sheet); }
  else if (!ICON_SHEETS.includes(sheet) && !GEN_ITEM_FILES.includes(sheet)) GEN_ITEM_FILES.push(sheet);
}
GEN_ITEM_FILES.push("creative_ui.png", "cookbook_ui.png", "boss_statue_ui.png", "food_category_icons.png");
// The statues' window, in tiles from the screen's middle [data: Main Manager > BossStatueUI]
export const STATUE_UI = {
  bg: { x: 0, y: 2.1875, w: 6, h: 4 }, title: { y: 4.375, h: 0.75 }, crystal: { x: 0, y: 3.25 },
  slots: [[-1.75, 2], [0.0625, 1.3125], [1.8125, 2]] as [number, number][], frame: 1.375,
  across: [[-0.5625, 3.25], [-0.8125, 3.25], [0.5, 3.25], [0.75, 3.25]] as [number, number][], down: [[0, 2.5], [0, 2.1875], [0, 2.75]] as [number, number][],
  bends: [[-1.25, 3.0625, -1], [-1.4375, 2.875, -1], [1.25, 3.0625, 1], [1.4375, 2.875, 1]] as [number, number, number][],
  stones: [[-0.28125, 0.28125], [0.21875, 0.375], [-0.3125, -0.21875], [0, -0.4375], [0.28125, -0.125]] as [number, number][],
  light: 1, reveal: 0.5, // seconds: the lines light up, then one recipe after the other comes free [decompiled: BossStatueSlotUI]
};
// The other biomes' natural tilesets, each with its own wall and ground sheets [data: Tileset enum;
// tileset_<name>_wall/ground.png; tools/extract-items.cjs: each tileset's Wall*/Ground*Block health,
// damage reduction and item]. Art set n (see zoneOf) is NAT_ART0 + its place here; its wall tile is
// NAT_WALL0 + its place.
export const NAT_ARTS: [number, string][] = [[8, "Nature"], [9, "Mold"], [10, "Sea"], [12, "Sand"], [26, "Desert"], [27, "DesertTemple"],
  [29, "DesertTemple2"], [31, "Snow"], [35, "Meadow"], [54, "DarkStone"], [55, "Crystal"], [60, "Passage"], [66, "Oasis"], [2, "Obsidian"],
  [3, "Lava"], [75, "Moss"], [24, "City"], [69, "Excavation"], [70, "ExcavationDungeon"], [71, "ExcavationRock"], [74, "ExcavationVoid"]];
export const NAT_ART0 = 5, NAT_WALL0 = 4000;
// walls only the player builds: tileset, its sheets' name, its master sheet (the one in the tileset's own folder of the
// export), and whether it uses the base-building layer table. Wall tile BUILD_WALL0 + its place: add new ones at the end.
export const BUILD_WALLS: [number, string, string, boolean][] = [
  [14, "BaseBuildingUnpainted", "paintable_tileset.png", true], [23, "BaseBuildingScarlet", "decoration3.png", true],
  [25, "BaseBuildingCoral", "decoration4.png", true], [28, "BaseBuildingGalaxite", "decoration5.png", true],
  [53, "BaseBuildingMeadow", "decoration_meadow.png", true], [57, "BaseBuildingGleamWood", "decoration6_crystal.png", true],
  [58, "Eerie", "eerie_tileset.png", true], [6, "LarvaHive", "larva_hive_tileset.png", false], [13, "Turf", "turf_tileset.png", false],
  [56, "Alien", "alien_tileset.png", false], [72, "ExcavationBorder", "industrial_border_tileset.png", false],
  // the paintable wall's colours
  ...([[15, "Yellow"], [16, "Green"], [17, "Red"], [18, "Purple"], [19, "Blue"], [20, "Brown"], [21, "White"], [22, "Black"], [37, "Orange"], [39, "Cyan"],
    [38, "Pink"], [40, "Grey"], [61, "Peach"], [62, "Teal"]] as [number, string][]).map(([set, c]): [number, string, string, boolean] => [set, `BaseBuilding${c}`, `paintable_${c.toLowerCase()}_tileset.png`, true]),
  // the explosive walls the world puts in each biome (no ground of their own) [data: tileset_<name>_wall.png and its
  // folder's decoration sheet]
  [36, "Explosive", "decoration_explosive.png", true], [59, "NaturalExplosive", "decoration_natural_explosive.png", true],
  [67, "ExplosiveForest", "decoration_bangberry_explosive.png", true], [68, "ExplosiveDesert", "decoration_hot_coals_explosive.png", true],
  [4, "Extras", "hartcore_special_tileset.png", false], // the Great Wall (see greatWall.ts)
];
// paintIndex -> tileset of a painted wall or floor [decompiled: PaintToolSlot.PaintIndexToTileset]; 0 is unpainted
export const PAINT_SETS = [14, 15, 16, 17, 18, 19, 20, 21, 22, 37, 39, 38, 40, 61, 62];
export const HIVE_WALL = 3900 + BUILD_WALLS.findIndex((w) => w[0] === 6); // the hive's wall, which breathes (see hivePulse)
export const BUILD_WALL0 = 3900, BUILD_ART0 = NAT_ART0 + NAT_ARTS.length;
// fences: tileset -> master sheet and the name of its shadow sheet
export const FENCE_SETS: [number, string, string][] = [[5, "decoration.png", "BaseBuildingWood"], [7, "decoration2.png", "BaseBuildingStone"],
  [20, "paintable_brown_tileset.png", "BaseBuildingBrown"], [23, "decoration3.png", "BaseBuildingScarlet"], [25, "decoration4.png", "BaseBuildingCoral"],
  [28, "decoration5.png", "BaseBuildingGalaxite"], [57, "decoration6_crystal.png", "BaseBuildingGleamWood"]];
// what each building item lays [data: the items' tileType 64 floor / 65 bridge / 66 fence / 67 rug, and tileset]
export type BuildKind = "floor" | "bridge" | "fence" | "rug" | "lit";
// loose flooring is kept with the rugs, as this "tileset" [data: LooseFlooringEntity tileType 77, tileset 20; approximation: in the
// game a tile can hold a rug and loose flooring on top of it]
export const LOOSE = 120;
export const LOOSE_SHEETS: Record<number, string> = { [LOOSE]: "paintable_brown_tileset.png", [LOOSE + 1]: "decoration_easter.png", [LOOSE + 2]: "decoration_valentine.png" }; // [data: DaisyFloorSpread tileset 33, ValentineFloorPetals 32]
export const BUILD_ITEMS: Record<string, { kind: BuildKind; set: number }> = {};
export const BUILD_ITEM_OF: Record<string, string> = {}; // "<kind>:<set>" -> item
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
BUILD_WALLS.forEach(([ts], i) => {
  const wall = BUILD_WALL0 + i, w = GEN_WALLS[ts] ?? [150, 1, "WallPaintableBlock"]; // [data: WallPaintableBlockEntity 150 health, reduction 1]
  WALLS.add(wall);
  WALL_HP[wall] = w[0];
  WALL_REDUCTION[wall] = w[1];
  const item = ITEM_FROM_OBJECT[w[2]];
  if (item) { TILE_TO_ITEM[wall] = item; ITEM_TO_TILE[item] ??= wall; HOTBAR_ITEMS.add(item); } // (a painted wall breaks into the plain one)
});
// The grounds only a player lays, with the art of their tileset's wall. (Not in ART_OF_TILESET: the world's own hive, turf
// and alien floors stay as they are.)
export const LAID_ART: Record<number, number> = { 0: 0, 11: 1, 1: 2, ...ART_OF_TILESET };
for (const ts of [6, 13, 56]) {
  const art = (LAID_ART[ts] = BUILD_ART0 + BUILD_WALLS.findIndex(([s]) => s === ts)), g = GEN_GROUNDS[ts];
  GROUND_HP[art] = g[0];
  GROUND_ITEM[art] = ITEM_FROM_OBJECT[g[2]];
}
for (const [ts, w] of Object.entries(GEN_WALLS)) {
  const item = ITEM_FROM_OBJECT[w[2]], g = GEN_GROUNDS[+ts], art = LAID_ART[+ts];
  if (item && g && ITEM_FROM_OBJECT[g[2]] && art !== undefined) WALL_GROUND[item] = art;
}
// the Great Wall: nothing breaks it and nothing makes it
export const GREAT_WALL = BUILD_WALL0 + BUILD_WALLS.findIndex(([s]) => s === 4);
WALL_HP[GREAT_WALL] = Infinity;
delete TILE_TO_ITEM[GREAT_WALL];
// Explosive walls [data: Wall(Natural|Forest|Desert)ExplosiveBlockEntity: health, no damage reduction, ExplodeStateAuthoring
// explodeDuration / damage / tileDamage / explosionID, the explosion's ExplosionAuthoring radius (ExplosiveWallExplosion 2,
// SmallPoisonExplosion 1, DesertExplosiveWallExplosion 4.5), dropsLoot 0; decompiled: WallExplosiveBlock /
// WallDesertExplosiveBlock wobble at their flash timings once damaged]. A hit starts the fuse; when it runs out, or the wall's
// health does, it goes in an explosion and leaves nothing.
// The wall is gone first and its blast comes after, in seconds: burnt down, or broken by another blast [decompiled: ExplodeStateSystem,
// ExplosiveSystem]. rings: four more blasts that many tiles off, and when [data: WallForestExplosiveBlockEntity SequenceExplosiveAuthoring]
export const WALL_BLAST = { burnt: 0.2, killed: 0.1 };
export const EXPLOSIVE_WALLS: Record<number, { fuse: number; flashes: number[]; damage: number; tileDamage: number; radius: number; sound: string; puff: string; light?: number; rings?: [number, number][] }> = {};
export const EXPLOSIVE_OF_TILESET: Record<number, number> = {};
{
  const slow = [0, 0.5, 1, 1.25, 1.5, 1.75, 2, 2.1, 2.2, 2.3, 2.4, 2.5], fast = [0, 0.3, 0.5, 0.7];
  for (const [ts, fuse, flashes, damage, tileDamage, radius] of [[36, 2.5, slow, 101, 644, 2], [59, 2.5, slow, 101, 644, 2],
    [67, 2.5, slow, 148, 910, 1], [68, 0.7, fast, 369, 2688, 4.5]] as [number, number, number[], number, number, number][]) {
    const i = BUILD_WALLS.findIndex(([s]) => s === ts);
    if (i < 0) continue;
    // [data: ExplosiveWallExplosion, Explosion (SmallPoisonExplosion) and DesertExplosiveWallExplosion.prefab: sound, puff; the first one's light reaches 5 tiles]
    const boom = ts === 68 ? { sound: "explodingWallDesertBlockDamageDestroy", puff: "Explosion_DesertWall" } : ts === 67 ? { sound: "poisonGrenadeExplode", puff: "Explosion_NatureWall", rings: [[2, 0.4], [4, 0.6]] as [number, number][] } : { sound: "ruinsPiece2Death", puff: "Explosion_Medium", light: 5 };
    EXPLOSIVE_WALLS[BUILD_WALL0 + i] = { fuse, flashes, damage, tileDamage, radius, ...boom };
    EXPLOSIVE_OF_TILESET[ts] = BUILD_WALL0 + i;
    const item = TILE_TO_ITEM[BUILD_WALL0 + i];
    if (item) { delete TILE_TO_ITEM[BUILD_WALL0 + i]; if (ITEM_TO_TILE[item] === BUILD_WALL0 + i) delete ITEM_TO_TILE[item]; HOTBAR_ITEMS.delete(item); }
    // the blocks made at the alchemy table and the laboratory can be put up, but give nothing back [data: Wall*ExplosiveBlockEntity]
    const made = ({ 36: ITEM_FROM_OBJECT.WallExplosiveBlock, 67: ITEM_FROM_OBJECT.WallForestExplosiveBlock, 68: ITEM_FROM_OBJECT.WallDesertExplosiveBlock } as Record<number, string>)[ts];
    if (made) { ITEM_TO_TILE[made] = BUILD_WALL0 + i; HOTBAR_ITEMS.add(made); }
  }
}
{ // the thermite walls the world makes can be put down too, and give nothing back [data: WallNaturalExplosiveBlockEntity tileset 59, dropsLoot 0]
  const item = ITEM_FROM_OBJECT.WallNaturalExplosiveBlock;
  if (item) { ITEM_TO_TILE[item] = BUILD_WALL0 + BUILD_WALLS.findIndex(([s]) => s === 59); HOTBAR_ITEMS.add(item); }
}
// the painted version of a wall tile, or null when it can't be painted
export const paintedWall = (id: number, paint: number): number | null => {
  const of = (set: number) => BUILD_WALL0 + BUILD_WALLS.findIndex(([s]) => s === set);
  return PAINT_SETS.some((s) => of(s) === id) ? of(PAINT_SETS[paint]) : null;
};
{
  const brick = ITEM_FROM_OBJECT.WallStoneBricksBlock;
  if (brick) { TILE_TO_ITEM[STONEWALL] = brick; ITEM_TO_TILE[brick] = STONEWALL; HOTBAR_ITEMS.add(brick); }
  const lay: Record<BuildKind, Record<string, number>> = {
    floor: { WoodFloor: 5, StoneFloor: 7, PaintableFloor: 14, ScarletFloor: 23, CoralFloor: 25, GalaxiteFloor: 28, WovenStrawFloor: 53, GleamWoodFloor: 57, EerieFloor: 58, GrimyStoneFloor: 65, GlassFloor: 34 },
    bridge: { WoodBridge: 5, StoneBridge: 7, ScarletBridge: 23, CoralBridge: 25, GalaxiteBridge: 28, MetalGrateBridge: 30, GleamWoodBridge: 57, ExcavationBridge: 73, GlassBridge: 34 },
    fence: { WoodFence: 5, StoneFence: 7, ScarletFence: 23, CoralFence: 25, GalaxiteFence: 28, GleamWoodFence: 57 },
    lit: { PaintableLitFloor: 14 },
    rug: { Rug: 5, WovenMat: 7, LooseFlooring: LOOSE, EasterDaisyFloorspread: LOOSE + 1, ValentineFloorPetals: LOOSE + 2 },
  };
  for (const [kind, of] of Object.entries(lay) as [BuildKind, Record<string, number>][]) for (const [obj, set] of Object.entries(of)) {
    const item = ITEM_FROM_OBJECT[obj];
    if (!item) continue;
    BUILD_ITEMS[item] = { kind, set };
    BUILD_ITEM_OF[`${kind}:${set}`] = item;
    if (kind === "fence") ITEM_TO_TILE[item] = FENCE;
    HOTBAR_ITEMS.add(item);
  }
}
// glass walls break back into the clear item whatever their colour [decompiled: the tile's drop has variation 0]
for (const [obj, first] of [["WallGlassBlock", GLASS0], ["ThinWallGlass", THIN_GLASS0]] as const) {
  const item = ITEM_FROM_OBJECT[obj];
  if (!item) continue;
  ITEM_TO_TILE[item] = first;
  GLASS_COLORS.forEach((_, i) => { TILE_TO_ITEM[first + i] = item; });
  HOTBAR_ITEMS.add(item);
}
// painting a floor or bridge: its tileset in the new colour, or null; and the plain tileset a painted one came from
export const paintedSet = (set: number, paint: number): number | null =>
  PAINT_SETS.includes(set) ? PAINT_SETS[paint] : GLASS_COLORS.some((c) => c.set === set) ? GLASS_COLORS[paint === 7 ? 0 : paint].set : null;
export const plainSet = (set: number) => (PAINT_SETS.includes(set) ? 14 : GLASS_COLORS.some((c) => c.set === set) ? 34 : set);
// What else gives light by itself: GleamWood walls, fences, floors and bridges, the desert's explosive walls and the crystal land's roots
// [data: the tilesets' overrideMaterials: WallIndirectLightAmplify (GleamWood) 0, 0.804, 0.561 and (ExplosiveDesert) 0.5, 0.118, 0, both x 2;
// GleamWood _Emissive 0.047, 0.2, 0.184 x 2.5; GleamWoodIndirect 0, 0.786, 1. Galaxite has none. approximation: the walls' pictures let
// a tenth through, the floors' a quarter, a root covers half its tile]
export const TILE_GLOW = { gleamWall: [0, 0.16, 0.112], gleamFloor: [0.03, 0.125, 0.115], blastWall: [0.1, 0.024, 0], root: [0, 0.393, 0.5] };
// how they shine themselves: their _Emissive, for a screen [data: GleamWood, GleamWoodWall 0.078, 0.349, 0.325, Root (Crystal) 0, 0.51, 0.125]
export const GLEAM_SET = 57, GLEAM_TINT = 0x3d7b78, GLEAM_WALL_TINT = 0x4fa09b, ROOT_TINT = 0x00bd63, LIT_TINT = 0x808080;
export const BLAST_SHINE = ["tileset_ExplosiveDesert_wall_emissive.png", "decoration_hot_coals_explosive_emissive.png"];
// the paint brushes: their paintIndex [data: PaintBrush*.prefab PaintToolAuthoring] and the puff painting makes [decompiled: PaintToolSlot.PlayEffect]
export const PAINT_BRUSH: Record<string, number> = {};
export const PAINT_PUFF = [27, 78, 76, 31, 28, 77, 30, 27, 107, 31, 77, 28, 107, 28, 77];
["", "Yellow", "Green", "Red", "Purple", "Blue", "Brown", "White", "Black", "Orange", "Cyan", "Pink", "Grey", "Peach", "Teal"].forEach((n, i) => {
  const item = ITEM_FROM_OBJECT[`PaintBrush${n}`];
  if (n && item) { PAINT_BRUSH[item] = i; HOTBAR_ITEMS.add(item); }
});
// a biome's own tileset, for walls whose tileset has no art here [our mapping: Forest -> Nature, Desert,
// Sea, Crystal, Passage, Excavation]
export const BIOME_ART: Record<number, number> = { 4: ART_OF_TILESET[8], 5: ART_OF_TILESET[26], 6: ART_OF_TILESET[10], 7: ART_OF_TILESET[55], 8: ART_OF_TILESET[60], 9: ART_OF_TILESET[69] };
for (const [k, d] of Object.entries(DISHES)) ITEM_ICONS[`dish_${k}`] = [d.sheet ?? "food_lootsprites.png", d.icon[0], d.icon[1], 16, 16];
for (const id of ["electricalwire", "largebomb", "greaterhealingpotion", "rustydagger", "coppersledge", "slingshot", "woodcrossbow", "musket", "basicstaff", "grenade", "stungrenade",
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
  return `${FOOD_ADJECTIVE[d.b] ?? (FOOD_WORDS[d.b]?.[0] || ITEM_LABEL[d.b])} ${FOOD_NOUN[d.a] ?? (FOOD_WORDS[d.a]?.[1] || ITEM_LABEL[d.a])} ${DISHES[d.dish].name}`;
};
// the key of an item's icon (dishes share their dish's icon)
export const iconKeyOf = (id: string) => { const d = dishOf(id); return d ? `dish_${d.dish}` : id; };

export const DOOR_ITEMS: Record<string, { tiles: number[]; fence?: number }> = {}; // tiles: closed, open, closed upright, open upright
export const DOORS: Record<number, { item: string; v: number }> = {};
export const ELEC_DOORS: Record<number, { item: string; v: number }> = {}; // the same for the electric door: 0 across, 2 upright
// Electric doors and drop gates, open by o (0 - 1). Each piece: file, its left and top from the tile's middle in pixels, then what
// shows of the picture: x, y from the top, width, height, and whether it glows.
// [data: ElectricalDoor.prefab, closed / open.anim: the halves slide 0.375 apart, or 0.375 north and 0.625 south; ElectricalDropGate.prefab,
// Opening.anim: it sinks 0.825 in 1/3 s; decompiled: ElectricalDoor openValue takes 0.5 s, only the way it faces is shown.
// approximation: what slides into a wall or the floor is cut off there; the north half's front, and the heights of the drop gate's
// sideways pieces, whose sprites don't say]
export type GatePiece = [file: string, left: number, top: number, x: number, y: number, w: number, h: number, glow?: boolean];
export const GATE_TIME = { door: 0.5, drop: 1 / 3 };
export function gatePieces(kind: "door" | "drop", upright: boolean, o: number): GatePiece[] {
  const q = Math.round;
  if (kind === "drop") {
    const d = q(13.2 * o);
    return upright ? [["electricalDropGate_vertical_top.png", -3, d - 24, 0, 0, 6, 16], ["electricalDropGate_vertical_side.png", -3, d - 8, 0, 0, 6, 16 - d]]
      : [["electricalDropGate_horizontal.png", -8, d - 14, 0, 0, 16, 16 - d, true]];
  }
  const s = q(6 * o);
  if (!upright) return [["electricalDoor_horizontal_left.png", -8, -14, s, 0, 8 - s, 16, true], ["electricalDoor_horizontal_right.png", s, -14, 0, 0, 8 - s, 16, true]];
  const n = q(5 * o), hid = q(4 * o), so = q(11 * o);
  // (the wall south of it covers all from 8 pixels above the middle down, lights and all)
  return [["electricalDoor_vertical_side.png", -3, -13 - n, 0, 0, 6, 5 + n, true], ["electricalDoor_vertical_top.png", -3, -21 - n + hid, 0, hid, 6, 8 - hid],
    ["electricalDoor_vertical_side.png", -3, -5 + so, 0, 0, 6, 16], ["electricalDoor_vertical_bottom.png", -3, -13 + so, 0, 0, 6, 8]];
}
export const HANG_TILES: Record<string, number[]> = {}; // item -> its tile on the north, east, south and west side of a wall
// What the item of an object puts down, for every object that only needs its picture, its storage or its electricity
// [data: PlaceableObjectAuthoring canBePlacedOnAnyWalkableTile]. The lowest variation is the one you place.
{
  const self = new Set(GEN_PROPS.filter((g) => g.self).map((g) => g.id));
  const put = (oid: number | undefined, tile: number) => {
    const item = oid === undefined ? undefined : ITEM_OF_OID[oid];
    if (!item || ITEM_TO_TILE[item] !== undefined || SEED_PLANT[item] !== undefined || (BOMBS[item] && oid !== 6509)) return;
    ITEM_TO_TILE[item] = tile;
    HOTBAR_ITEMS.add(item);
  };
  // what can hang on a wall: its tile for each side [data: canPlaceOnSideOfWall]
  GEN_PROPS.forEach((g, i) => {
    const item = g.hang === undefined ? undefined : ITEM_OF_OID[g.id];
    if (!item) return;
    (HANG_TILES[item] ??= [])[g.hang!] = GEN_PROP0 + i;
    HOTBAR_ITEMS.add(item);
  });
  // doors and fence gates: the four tiles of each; a gate goes between two fences of its set, a door between two walls
  // [data: AdaptiveEntityBufferAuthoring adaptiveCondition, matchesNeeded 2]
  const gateSet: Record<string, number> = { WoodFenceGate: 5, StoneFenceGate: 7, ScarletFenceGate: 23, CoralFenceGate: 25, GalaxiteFenceGate: 28, GleamWoodFenceGate: 57 };
  GEN_PROPS.forEach((g, i) => {
    const item = g.door === undefined ? undefined : ITEM_OF_OID[g.id];
    if (!item) return;
    const d = (DOOR_ITEMS[item] ??= { tiles: [], fence: gateSet[ITEM_OBJECT[item]] });
    d.tiles[g.door!] = GEN_PROP0 + i;
    DOORS[GEN_PROP0 + i] = { item, v: g.door! };
    HOTBAR_ITEMS.add(item);
  });
  // the electric door stands between two walls too, a tile for each way; power opens it, not you [data: the same adaptiveCondition]
  const [eh, ev] = ["ElectricalDoorHorizontalEntity", "ElectricalDoorVerticalEntity"].map((e) => GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === e));
  const ed = ITEM_FROM_OBJECT.ElectricalDoor;
  if (ed && eh >= GEN_PROP0 && ev >= GEN_PROP0) { DOOR_ITEMS[ed] = { tiles: [eh, eh, ev, ev] }; ELEC_DOORS[eh] = { item: ed, v: 0 }; ELEC_DOORS[ev] = { item: ed, v: 2 }; TILE_TO_ITEM[eh] = TILE_TO_ITEM[ev] = ed; HOTBAR_ITEMS.add(ed); }
  const crate = ITEM_FROM_OBJECT.WoodenDestructible;
  if (crate) { ITEM_TO_TILE[crate] = CRATE; HOTBAR_ITEMS.add(crate); }
  // the props listed by hand (the stalagmite stands in a pit)
  for (const [t, p] of Object.entries(PROPS)) if (Number(t) < GEN_PROP0 && p.oid !== undefined) {
    // [data: CavelingFloorTileEntity, CavelingFloorTileDarkEntity, BrokenStonePillarEntity have no DontDropSelf]
    p.self = self.has(p.oid) || [5700, 5710, 5701].includes(p.oid);
    put(p.oid, Number(t));
  }
  [...GEN_PROPS.entries()].filter(([, g]) => g.place).sort((a, b) => a[1].variation - b[1].variation).forEach(([i, g]) => put(g.id, GEN_PROP0 + i));
}
// What stands in water (w), lava (l) or a pit (p) and nowhere else: its tile, and the item that puts it there. (The Bait
// Pillar and the fishing net have their own rules.)
export const OVER_ON: Record<number, string> = {}, OVER_ITEMS: Record<string, number> = {};
// Stalagmites and the like (5610, 5988) stand 3.3125 tiles down in a pit, 1 to 4 tiles tall: from the second tile of a pit on their
// tips come out of the mist [data: Stalagmite.prefab, OasisStalagmite.prefab; decompiled: Stalagmite.cs only sets a glow].
// [open: the game lets them stand in water too]
export const DEEP = new Set<number>();
GEN_PROPS.forEach((g, i) => {
  if (!g.over || g.id === 4054) return;
  if (g.id === 5610 || g.id === 5988) { DEEP.add(GEN_PROP0 + i); OVER_ON[GEN_PROP0 + i] = "p"; } else OVER_ON[GEN_PROP0 + i] = g.over;
  const item = ITEM_OF_OID[g.id];
  if (item && g.id !== 152 && (OVER_ITEMS[item] === undefined || (DEEP.has(GEN_PROP0 + i) && g.variation === 0))) { OVER_ITEMS[item] = GEN_PROP0 + i; HOTBAR_ITEMS.add(item); }
});
// What a shovel lifts whole [data: DiggableAuthoring]; pots, crates and crystals come up as themselves instead of breaking
// [decompiled: ShovelSlot.Dig, EntityUtility.DropDestructible]. Plants too (see PLANTS).
export const DIGGABLE = new Set([MUSHROOM, CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL, ANCIENT_POT, CAVELING_POT, CLAY_POT, HIVE_GROWTH, WOODSPIKES, SPIKES]);
export const LIFTS_AS: Record<number, string> = {};
// mushrooms a hoe picks like ripe plants [decompiled: HoeSlot.EntityIsPlantReadyForHarvest]
export const HOE_PICKS = new Set([MUSHROOM]);
{
  const as = (tile: number, oid: number) => { if (ITEM_OF_OID[oid]) LIFTS_AS[tile] = ITEM_OF_OID[oid]; };
  for (const c of CRATES) as(c, 5611);
  as(ANCIENT_POT, 5520); as(CAVELING_POT, 5702); as(CLAY_POT, 5722); as(HIVE_GROWTH, 5609);
  GEN_PROPS.forEach((g, i) => {
    if (g.dig) DIGGABLE.add(GEN_PROP0 + i);
    if (g.dig && g.smash) as(GEN_PROP0 + i, g.id);
    if (g.entity === "MossMushroomEntity" || g.entity === "GlowingMushroomEntity") HOE_PICKS.add(GEN_PROP0 + i);
  });
}
// Conveyor belts and drills: one tile per direction (see automation.ts). A belt is walked over [data: its collider is a
// trigger the player stands in, as the VelocityAffector query needs].
export const DIR_TILES: Record<string, number[]> = {};
export const BELT_TILES = new Map<number, number>(); // tile -> direction
export const DRILL_TILES = new Map<number, { dir: number; crude: boolean }>();
export const ARM_TILES = new Map<number, number>(); // tile -> the direction it takes from
export const SPLIT_TILES = new Map<number, number>(); // tile -> direction
export const FARM_ARM_TILES = new Set<number>(); // the arms that plant and harvest (also in ARM_TILES)
export const CIRCUIT_ITEMS = new Set<string>();
export const SPRINKLER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "SprinklerEntity");
GEN_PROPS.forEach((g, i) => {
  const m = /^(GalaxiteTurret|TempleTurret|ConveyorBeltSplitter|ConveyorBelt|CrudeDrill|Drill|RobotArm|RobotFarmArm|[TLI]Circuit|CrossCircuit|DelayCircuit|LogicCircuit)(Forward|Right|Backward|Back|Left|\d)Entity$/.exec(g.entity);
  if (!m) return;
  const t = GEN_PROP0 + i, item = ITEM_OF_OID[g.id];
  if (item) (DIR_TILES[item] ??= [])[g.variation] = t;
  if (m[1] === "ConveyorBelt") { BELT_TILES.set(t, g.variation); TILE_SOUND.set(t, "conveyorBeltSfx"); if (PROPS[t]) PROPS[t].blocking = false; }
  else if (m[1] === "ConveyorBeltSplitter") { SPLIT_TILES.set(t, g.variation); if (PROPS[t]) PROPS[t].blocking = false; }
  else if (m[1] === "GalaxiteTurret") TURRET_TILES.set(t, g.variation);
  else if (m[1] === "TempleTurret") { TURRET_TILES.set(t, g.variation); STONE_TURRETS.add(t); }
  else if (m[1] === "RobotArm") ARM_TILES.set(t, g.variation);
  else if (m[1] === "RobotFarmArm") { ARM_TILES.set(t, g.variation); FARM_ARM_TILES.add(t); }
  else if (m[1].endsWith("Circuit")) { if (item) CIRCUIT_ITEMS.add(item); }
  else DRILL_TILES.set(t, { dir: g.variation, crude: m[1] === "CrudeDrill" });
});
// instruments are held and played (see automation.ts)
export const INSTRUMENT_OF: Record<string, (typeof INSTRUMENTS)[string]> = {};
for (const [obj, d] of Object.entries(INSTRUMENTS)) { const id = ITEM_FROM_OBJECT[obj]; if (id) { INSTRUMENT_OF[id] = d; HOTBAR_ITEMS.add(id); } }
// rails, boats and carts are laid down and ridden (see vehicles.ts), not put down as objects
for (const [obj, oid] of GEN_ITEMS) if ((isCattle(oid) || Object.values(MOUNT_OF).includes(oid) || obj === "Saddle" || obj === "ImprovedSaddle") && ITEM_FROM_OBJECT[obj]) HOTBAR_ITEMS.add(ITEM_FROM_OBJECT[obj]);
for (const id of Object.keys(POTIONS)) HOTBAR_ITEMS.add(id);
// sheet music: a sheet on a stand within 1.5 tiles of you is played, over and over, by the instrument you play [decompiled:
// PlayInstrumentHandler.UpdatePlayingSheetMusic; data: MusicSheet*Entity InstrumentSongInfo]. Only the three the Music Workbench makes.
export const SHEETS: Record<string, string> = {};
for (const s of ["OwlBoyMainTheme", "CoreKeeperBaseTheme", "CookServeDelicious3ItsDangerousToGoAlone"]) { const id = ITEM_FROM_OBJECT["MusicSheet" + s]; if (id) { SHEETS[id] = s; HOTBAR_ITEMS.add(id); } }
for (const id of Object.keys(BOMBS)) HOTBAR_ITEMS.add(id);
// the Galaxite trap: a jet of flame at whatever stands on it [data: GalaxiteTrapEntity damage 130, hitRadius 0.49, cooldownAfterHit 1.25]
export const GALAXITE_TRAP = { tile: GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "GalaxiteTrapEntity"), damage: 130, cooldown: 1.25 };
export const SHEET_STAND = ITEM_TO_TILE[ITEM_FROM_OBJECT.MusicSheetStand], SHEET_REACH = 1.5;
export const INSTRUMENT_NAME: Record<string, string> = {};
for (const obj of Object.keys(INSTRUMENTS)) if (ITEM_FROM_OBJECT[obj]) INSTRUMENT_NAME[ITEM_FROM_OBJECT[obj]] = obj.replace("Instrument", "").toLowerCase();
CHEST_KINDS[SHEET_STAND] = { slots: 1, cols: 1 };
CHEST_KINDS[ITEM_TO_TILE[ITEM_FROM_OBJECT.CattleFeedTray]] = { slots: 3, cols: 3 }; // [data: CattleFeedTrayEntity InventoryAuthoring 3 x 1]
for (const id of ["rail", NET.item, DUMMY.item, LEASH.item, LEASH.cage, ...Object.keys(VEHICLES)]) { delete ITEM_TO_TILE[id]; HOTBAR_ITEMS.add(id); }
HOTBAR_ITEMS.add("bugnet");
// the karts standing at the old race tracks; and what a kart drives to pieces [decompiled: PlayerController.TryGoKartAttack: destructible objects and big roots]
export const RUIN_KART = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "PrimitiveGoKartEntity");
export const SMASHED = new Set([ROOT, ...CRATES, ...Object.keys(PROPS).map(Number).filter((t) => PROPS[t].smash && t !== RUIN_KART)]);
SPECIAL_USE.add(RUIN_KART);
const tileOf = (entity: string) => GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === entity);
export const SIGNS = new Set([SIGN, tileOf("SignTextExcavationEntity"), tileOf("SignTextMetropolisEntity")]);
export const LEVER = tileOf("LeverEntity"), RUIN_CART = tileOf("MinecartEntity"), DYNAMO = tileOf("KinematicDynamoInactiveEntity");
// what only says something when you use it [decompiled: AncientForge.Use, GiantDrill.Use; text: Emotes/TheAncientForge, Emotes/ItsPowerRemainsSealed]
export const SAYS: Record<number, [string, string]> = { [tileOf("AncientForgeEntity")]: ["TheAncientForge", '"The Ancient Forge"'], [tileOf("GiantDrillEntity")]: ["ItsPowerRemainsSealed", "Its energy is sealed for now.\nIt can be activated in a future update."] };
for (const t of [...SIGNS, LEVER, RUIN_CART, ...Object.keys(SAYS).map(Number)]) SPECIAL_USE.add(t);
const propTile = (entity: string) => { const i = GEN_PROPS.findIndex((g) => g.entity === entity); return i < 0 ? -1 : GEN_PROP0 + i; };
// ---------- Explosives that wait for electricity, or for another blast to reach them ----------
// [decompiled: ExplosiveSystem: without enough electricity, and not killed by another explosive, it only drops itself; data:
// DynamitePackEntity 437 / 1155 to tiles, RemoteExplosiveEntity 1269 / 2493, explosionVariation 3]
export const CHARGES: Record<number, { damage: number; tileDamage: number; radius: number }> = {
  [propTile("DynamitePackEntity")]: { damage: BOMBS.dynamite.damage, tileDamage: BOMBS.dynamite.tileDamage, radius: BOMBS.dynamite.radius },
  [propTile("RemoteExplosiveEntity")]: { damage: 1269, tileDamage: 2493, radius: 3 },
};
export const REMOTE_CHARGE = propTile("RemoteExplosiveEntity"); // what the remote detonator sets off
// ---------- The machine that sells for coins, as often as you like [data: VendingMachineEntity items; decompiled: InventoryUtility.Buy] ----------
export const VENDING = propTile("VendingMachineEntity");
export const VENDING_STOCK = [9603, 9604, 9605, 9407, 9408, 9409, 8875, 5124, 5122].map((o) => ITEM_OF_OID[o]).filter((i): i is string => !!i);
// ---------- The obsidian door's lock: it keeps the key and is an ordinary door from then on [data: PuzzleDoorHorLockedEntity] ----------
export const LOCKED_DOOR = propTile("PuzzleDoorHorLockedEntity"), OPENED_DOOR = propTile("PuzzleDoorHorClosedEntity");
// ---------- Emitters that keep the ground around them from harm until you switch them off ----------
// offset x and z, radius (0: a rectangle), half width, half height [data: ImmunityZoneAuthoring; the puzzles' own are ZONES in laterData.ts]
export const EMITTERS: Record<number, number[]> = {
  [propTile("ImmuneZoneEmitterEntity")]: [0, 0, 0, 5, 5], [propTile("ImmuneZoneEmitterMediumEntity")]: [0, 0, 0, 12, 12], [propTile("ImmuneZoneEmitterLargeEntity")]: [0, 0, 0, 20, 20],
};
// [decompiled: ImmunityZoneSystem: a round one reaches 1.41 past its radius, within its square]
export const inZone = (z: number[], dx: number, dz: number) => {
  const x = Math.abs(dx - z[0]), y = Math.abs(dz - z[1]);
  return z[2] ? x <= z[2] && y <= z[2] && Math.hypot(x, y) <= z[2] + 1.41 : x <= z[3] && y <= z[4];
};
for (const t of [VENDING, LOCKED_DOOR, ...Object.keys(EMITTERS).map(Number)]) SPECIAL_USE.add(t);
// ---------- Every tool, weapon and piece of armour of the game not written out above, and what every station makes ----------
// [data: tools/extract-gear.cjs -> gearData.ts]
// what each condition does here [decompiled: ConditionID]; the others have nothing to act on yet
const COND_STAT: Record<string, Exclude<keyof Gear, "more">[]> = {
  IncreasedMaxHealth: ["hp"], ArmorIncrease: ["armor"], CritChance: ["crit"], DodgeChance: ["dodge"], PhysicalMeleeDamageIncrease: ["melee"], MeleeDamageIncrease: ["melee"],
  PhysicalRangeDamageIncrease: ["range"], RangeDamageIncrease: ["range"], IncreasedMagicDamagePercentage: ["magic"], AllDamageIncrease: ["melee", "range", "magic"],
  RangeAttackSpeedIncrease: ["rangeSpd"], MeleeAttackSpeedIncrease: ["meleeSpd"], AttackSpeed: ["meleeSpd", "rangeSpd"], CriticalDamagePercentageIncrease: ["critDmg"],
  MovementSpeedIncrease: ["speed"], MiningIncrease: ["mining"], MiningPercentageIncrease: ["miningPct"], MiningSpeedIncrease: ["mineSpd"], OrangeGlow: ["glow"], GreenGlow: ["glow"], BlueGlow: ["glow"], MovementSpeedDecrease: ["speed"],
  IncreasedMaxMana: ["maxMana"], IncreasedManaRegen: ["manaRegen"], ThornsDamage: ["thorns"], MagicBarrier: ["barrier"],
  IncreasedFishing: ["fishing"], FishBitesFaster: ["bites"], IncreasedChanceToGetFish: ["moreFish"], IncreasedChanceToGetFishLoot: ["moreLoot"],
  ChanceToGetDoubleFish: ["doubleFish"], ChanceToPreserveBait: ["keepBait"],
  IncreasedMinionDamagePercentage: ["minionDmg"], IncreasedMaxMinions: ["minions"], IncreasedMinionAttackSpeed: ["minionSpd"], IncreasedMinionCritChance: ["minionCrit"], ReducedManaReservationPercentage: ["reserve"],
};
const moreOf = (conds: [string, number][] | undefined) => (conds ?? []).flatMap(([n, v]): [number, number][] => (MORE_CONDS.has(n) && GEN_CONDS[n] ? [[GEN_CONDS[n][0], v]] : []));
const statsOf = (conds: [string, number][] | undefined) => {
  const g: Partial<Record<Exclude<keyof Gear, "more">, number>> = {};
  for (const [cond, v] of conds ?? []) for (const k of COND_STAT[cond] ?? []) g[k] = (g[k] ?? 0) + v;
  return g;
};
// a thing's numbers at the level it was upgraded to (as it was made without one), see upgrade.ts
const leveled = new Map<string, unknown>();
const atLevel = <T extends object>(kind: string, id: string, l: number | undefined, own: T | undefined, make: (obj: string) => Partial<T>): T | undefined => {
  if (l === undefined || !own) return own;
  const k = `${kind} ${id} ${l}`;
  if (!leveled.has(k)) leveled.set(k, { ...own, ...make(ITEM_OBJECT[id] ?? id) });
  return leveled.get(k) as T;
};
const drop0 = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
export const gearAt = (id: string, l?: number): Gear | undefined => atLevel<Gear>("worn", id, l, ARMOR[id], (o) => { const c = condsAt(o, l), more = moreOf(c); return c ? { ...statsOf(c), ...(more.length ? { more } : {}) } : {}; });
export const heldGearAt = (id: string, l?: number): Partial<Gear> | undefined => atLevel<Partial<Gear>>("held", id, l, HELD_GEAR[id], (o) => { const c = condsAt(o, l), more = moreOf(c), { mining, crit, hp, armor, ...held } = statsOf(c); void [mining, crit, hp, armor]; return c ? { ...held, ...(more.length ? { more } : {}) } : {}; });
export const weaponAt = (id: string, l?: number) => atLevel<(typeof WEAPONS)[string]>("weapon", id, l, WEAPONS[id], (o) => { const { crit, mining } = statsOf(condsAt(o, l)); return drop0({ damage: damageAt(o, l) as number, mana: manaAt(o, l), crit, mining }); });
export const pickAt = (id: string, l?: number) => atLevel<(typeof PICKAXES)[number]>("pick", id, l, PICKAXES.find((p) => p.id === id), (o) => drop0({ melee: damageAt(o, l) as number, mining: statsOf(condsAt(o, l)).mining as number }));
export const toolDamageAt = (id: string, l?: number): number | undefined => (WEAPON_DAMAGE[id] === undefined ? undefined : damageAt(ITEM_OBJECT[id] ?? id, l) ?? WEAPON_DAMAGE[id]);
export const digAt = (id: string, l?: number): number | undefined => (SHOVELS[id] === undefined ? undefined : condsAt(ITEM_OBJECT[id] ?? id, l)?.find((c) => c[0] === "DiggingIncrease")?.[1] ?? SHOVELS[id]);
// what a tool or weapon gives while you hold it (its mining and crit are in PICKAXES and WEAPONS) [data: givesConditionsWhenHeldInHand]
export const HELD_GEAR: Record<string, Partial<Gear>> = {};
// the picture of each projectile we can draw [data: sheets of 8 x 10 px frames; the chakram's 16 px ones]
// (animated ones: frames, frames a second; then the sound of the hit) [data: SpriteAsset energyProjectile 12 at 20, fireballProjectile 6
// at 17, slimeProjectile 4 at 10, energyProjectileSmall 4 at 14; approximation: the sun staff's shot is particles, drawn as the energy ball]
const SHOT_ART: Record<number, [string, [number, number, number, number], string?, number?, number?, string?]> = {
  9203: ["jellyfishProjectile.png", [0, 0, 16, 16], "staffBasic", 7, 16], // [data: SpriteAsset jellyfish_projectile]
  9201: ["fireballProjectile_idle.png", [0, 0, 19, 12], "staffFire", 6, 17, "staffFireHit"], 9319: ["fireballChargedProjectile_idle.png", [0, 0, 23, 19], "staffFire", 6, 17, "staffFireHit"], 9237: ["energyProjectile_idle.png", [0, 0, 12, 11], "staffMagic", 12, 20, "staffBasicHit"],
  9246: ["slime_projectile.png", [0, 0, 8, 8], "staffBasic", 4, 10, "slimeDeath"], 9262: ["magic_dart.png", [0, 0, 13, 13], "staffArcane", 5, 15, "staffArcaneHit"],
  9264: ["energyProjectile_idle.png", [0, 0, 12, 11], "staffSun", 12, 20, "staffSunHit"],
  // the scepters' [data: WhisperScepterProjectile, PiercingScepterProjectile; guess: which sounds]
  9274: ["warlockSmallProjectile_idle.png", [0, 0, 11, 10], "staffBasic", 6, 12, "staffBasicHit"], 9275: ["warlockPiercingProjectile_idle.png", [0, 0, 20, 11], "staffMagic", 10, 15, "staffBasicHit"],
  9230: ["iron_arrow_projectile.png", [0, 20, 10, 10], "bow"], 9231: ["octarine_arrow_projectile.png", [0, 20, 10, 10], "bow"], 9232: ["wood_arrow_projectile.png", [0, 20, 10, 10], "bow"],
  9247: ["bolt_projectile.png", [0, 20, 10, 10], "bow"], 9248: ["bolt_projectile_scarlet.png", [0, 20, 10, 10], "bow"], 9249: ["bolt_solarite_projectile.png", [0, 20, 10, 10], "bow"],
  9210: ["acidProjectile2_idle.png", [0, 0, 8, 8], "grubzookaProjectileSpawn", 6, 10, "grubzookaProjectileImpact"], // [data: GrubzookaProjectile's sprite asset acidProjectile2]
  9221: ["grenadeProjectile.png", [0, 0, 8, 8], undefined, 5, 10], 9344: ["stoneMortarProjectile_state0.png", [0, 0, 5, 12]], // the mortars'
  9229: ["cupid_arrow_projectile.png", [0, 20, 10, 10], "bow"], 9223: ["BlowDartProjectile.png", [0, 20, 10, 10], "bow"], 6838: ["quill_projectile_AF.png", [0, 20, 10, 10], "bow"], // [guess: their sounds]
  9245: ["snowballProjectile.png", [0, 0, 8, 8], "snowballProjectileSpawn", 6, 10, "snowballProjectileImpact"], // [data: SnowBallProjectileAsset]
  9200: ["musketProjectile.png", [0, 0, 8, 8]], 9202: ["slingshotProjectile.png", [0, 0, 8, 8]], 9226: ["GalaxiteChakramProjectile.png", [0, 0, 16, 16]],
  // past the wall [data: each projectile's SpriteAsset and sounds]
  9234: ["shockwaveProjectile_side.png", [0, 0, 13, 9], undefined, 6, 20],
  9233: ["legendaryProjectile_idle.png", [0, 0, 14, 4], "legendaryEnergyProjectileSpawn", 4, 15, "legendaryEnergyProjectileImpact"], 9225: ["bubble_0.png", [0, 0, 16, 16], "bubblePlayerProjectileSpawn", 6, 10, "bubblePlayerProjectileImpact"],
  9238: ["caveling_assassin_throwingdagger.png", [0, 0, 16, 16], "assassinDaggerProjectileSpawn", 8, 20, "assassinDaggerProjectileImpact"], 9211: ["Lava_projectile.png", [0, 0, 8, 8], "burnzookaProjectileSpawn", 5, 10, "burnzookaProjectileImpact"],
  9243: ["scarab_grenade.png", [0, 0, 8, 8], "scarabMortarProjectileSpawn", 8, 16, "scarabMortarProjectileImpact"], 9253: ["razorFlake_idle.png", [0, 0, 9, 9], "galaxiteChakramProjectileSpawn", 4, 20, "galaxiteChakramProjectileImpact"],
  9258: ["Projectile_VoidOrb.png", [0, 0, 32, 32], "voidOrbGunProjectileSpawn", 4, 10, "voidOrbGunProjectileImpact"], 9282: ["minigun_projectile.png", [0, 11, 9, 4], "minigunProjectileSFX", 1, 1, "minigunProjectileImpactSFX"],
  9341: ["legendaryMortarProjectile_state0.png", [0, 0, 7, 20], "mortarAttackLaunchSfx"], 9342: ["legendaryMortarBigProjectile_state0.png", [0, 0, 13, 32], "mortarAttackLaunchSfx"], 9343: ["volcanoMortar_state0.png", [0, 0, 7, 17], "mortarFireLaunchAttackSfx"],
  9325: ["MeteorMortarRift.png", [0, 0, 48, 48], "fireballStaffAttack"], 9331: ["MeteorMortarRiftLesser.png", [0, 0, 48, 48], "fireballStaffAttack"], 9345: ["", [0, 0, 1, 1], "scepterChargeLegendaryUltimateSfx"], 9346: ["", [0, 0, 1, 1], "seaMageStaffAttackSfx"],
  9278: ["warlockProjectile_idle.png", [0, 0, 14, 15], "scepterProjectileShoot2Sfx", 12, 12, "scepterProjectileImpactSfx"], 9289: ["warlockProjectile_idle.png", [0, 0, 14, 15], "scepterProjectileNatureUltimateSfx", 12, 12, "scepterProjectileImpactSfx"],
  9277: ["warlockTriangleProjectile_idle.png", [0, 0, 19, 19], "scepterProjectileShoot3Sfx", 12, 12, "scepterProjectileImpactSfx"], 9279: ["warlockStarProjectile_idle.png", [0, 0, 18, 18], "scepterProjectileShoot5Sfx", 10, 16, "scepterProjectileImpactSfx"],
  9276: ["warlockCrossProjectile_idle.png", [0, 0, 17, 15], "scepterProjectileShoot4Sfx", 8, 12, "scepterProjectileImpactSfx"], 9290: ["warlockSmallProjectile_idle.png", [0, 0, 11, 10], undefined, 6, 12, "scepterProjectileImpactSfx"], // [guess: the splinters' picture]
  9286: ["warlockRoundProjectile_idle.png", [0, 0, 15, 16], "scepterProjectileShoot6Sfx", 8, 12, "scepterProjectileImpactSfx"], 9206: ["soulOrbProjectile_idle.png", [0, 0, 16, 19], "sunStaffProjectileSpawn", 6, 14, "sunStaffProjectileImpact"],
  18768: ["harpoon_projectile.png", [0, 0, 8, 5], "DtDSfxHarpoonShoot", 1, 1, "DtDSfxHarpoonCatch"], 18819: ["sniperProjectile.png", [0, 0, 7, 2], "sniperRifleNormalShotSfx", 1, 1, "flintlockMusketProjectileImpact"],
};
const LATER_SHOTS = new Set([9203, 9319, 9234, 9233, 9225, 9238, 9211, 9243, 9253, 9258, 9282, 9341, 9342, 9343, 9325, 9331, 9345, 9278, 9289, 9277, 9279, 9276, 9290, 9286, 9206, 18768, 18819]);
// the shots from past the wall came later: their pictures may be missing from files picked before
export const LATER_SHEETS = [...new Set(["voidClubTrail_spawn.png", ...BOMB_SHEETS, ...Object.entries(SHOT_ART).filter(([k]) => LATER_SHOTS.has(Number(k))).map(([, s]) => s[0]).filter((s) => !!s)])];
export const SHOT_SHEETS = [...new Set([...Object.values(SHOT_ART).map((s) => s[0]).filter((s) => !!s && !LATER_SHEETS.includes(s)), "smallEnergyProjectile_idle.png", TURRET.shot.sheet])];
// the charged shots that aren't the usual 1 s, 1 tier, unchanged [data: each weapon's prefab], by object
// [data: Hand/StoneMortarProjectileEntity ExplodeOnDeath: explosion 2020 variation 1, radius 1.5; StoneMortarEntity mortarTargetRange 7]
// [data: FireballExplosiveProjectileEntity: explosion 2020 variation 1, mayExplodeWithWindup; decompiled: RangeWeaponSlot: half its damage, all of it digs; ExplosiveSystem: x 0.3]
const BLAST: Record<number, Blast> = { 9319: { damage: 0, tileDamage: 0, radius: 1.5, share: [0.15, 0.3] }, 9221: { damage: 178, tileDamage: 364, radius: 1.5 }, 9344: { damage: 54, tileDamage: 223, radius: 1.5 },
  9211: { damage: 302, tileDamage: 1235, radius: 1.5 }, 9243: { damage: 328, tileDamage: 937, radius: 2 }, 9343: { damage: 133, tileDamage: 890, radius: 1.5, fire: true },
  9341: { damage: 171, tileDamage: 1349, radius: 1.5, fire: true, stacks: "blasts" }, 9342: { damage: 342, tileDamage: 1775, radius: 2 } };
const LOB: Record<number, Lob> = { 9344: { range: 7, air: 0.6, r: 1 }, 9343: { range: 7, air: 0.7, r: 1, spread: 1 }, 9341: { range: 7, air: 0.7, r: 1, spread: 1 }, 9342: { range: 7, air: 0.9, r: 1, chain: true, even: true },
  9325: { range: 7, air: 0, r: 1.5, fall: 1 }, 9331: { range: 7, air: 0, r: 1.5, fall: 1 }, 9345: { range: 7, air: 0, r: 3, burst: true },
  9346: { range: 7, air: 0, r: 1.5, snow: true } }; // [data: SeaMageShootMortarProjectileEntity: every time 0, leaves BlizzardNapalm]
// the blizzard it leaves [data: BlizzardNapalmEntity: hitRadius 2.6, attackTime 0.7 + cooldownAfterHit 0.3, damageMultiplier 0.23 of 20 a level, lifetime 8]
export const BLIZZARD = { r: 2.6, first: 0.7, again: 1, life: 8, mul: 0.23 };
const RECOIL: Record<string, number> = { Minigun: 0.1, HarpoonGun: 0.2, SniperRifle: 1 };
// the charged shot of these is another projectile
const ALT: Record<string, number> = { FireballStaff: 9319, LegendaryMortar: 9342, NatureScepter: 9289, LegendaryScepter: 9345 };
const rangedOf = (shot: number): Ranged => {
  const [sheet, frame, sound, frames, fps, hit] = SHOT_ART[shot];
  return { oid: shot, speed: GEN_SHOTS[shot]?.[1] || 15, sheet, frame, sound, frames, fps, hit, blast: BLAST[shot], lob: LOB[shot], pierce: PIERCES.has(shot) || undefined, flight: FLIGHT[shot] };
};
export const SWINGS: Record<string, Swing> = {}; // by item id (see laterWeapons.ts)
// what a shot plays that its table can't say: the flash as it leaves (that far ahead of you) and the splat where it ends
// [decompiled: OnSpawn and OnDeath of Flintlock/HandMortar/Burnzooka, SniperRifle/Harpoon, Grubzooka, Minigun, Bubble, Jellyfish and Mold projectiles]
export const SHOT_FLASH: Record<number, [string, number]> = { 9200: ["MusketFire", 0.5], 9211: ["MusketFire", 0.5], 9221: ["MusketFire", 0.5], 18768: ["SniperFire", 0.65], 18819: ["SniperFire", 0.65], 9210: ["GrubzookaFire", 0.5], 9282: ["MinigunProjectileSpawn", 0.5] };
export const SHOT_SPLAT: Record<number, string> = { 9210: "AcidSplat2", 9224: "BlueSplat2", 9225: "BlueSplat2", 9227: "BlueSplat2", 9203: "MoldSplat2", 9222: "MoldSplat2" };
// what bursts out of each pet's egg [data: Pet*EggCrackedEntity spawnEffects; decompiled: EffectEventExtensions Hatch*Egg]
export const EGG_BURST: Record<string, string> = { PetDog: "EggBrownDebris", PetBird: "EggGreenDebris", PetFrog: "EggGreenDebris", PetMagic: "EggGreenDebris", PetBunny: "HatchYellowEgg",
  PetBirdBoss: "HatchBlueEgg", PetDave: "HatchBlueEgg", PetPrinceSlimeBlob: "HatchBlueEgg", PetSlipperySlimeBlob: "HatchBlueEgg", PetTardigrade: "HatchBlueEgg", PetLavaSlimeBlob: "HatchBlackEgg",
  PetMomo: "HatchBlackEgg", PetWarlock: "HatchBlackEgg", PetPoisonSlimeBlob: "HatchPurpleEgg", PetSlimeBlob: "HatchOrangeEgg" }; // (the rest: white)
export const SHOCK_SHOT: Ranged = { ...rangedOf(9234), speed: 8 };
export const SHARD_SHOT: Ranged = { ...rangedOf(9290), speed: 6 };
export const ORB_SHOT: Ranged = { ...rangedOf(9206), speed: 3 };
const WIND: Record<string, Partial<Wind>> = {
  // [data: SecondaryUseAuthoring mechanic 0, or none at all: no charged shot]
  ...Object.fromEntries(["Slingshot", "FlintlockMusket", "AFQuillRifle", "Grubzooka", "HandMortar", "GalaxiteChakram", "Snowball", "CupidBow", "StoneMortar",
    "BasicStaff", "ArcaneStaff", "SlimeStaff", "BasicScepter", "StoneScepter"].map((o) => [o, { none: true }])),
  WoodBow: { dmg: 2, speed: 3 }, IronBow: { time: 1.4, tiers: 2, extra: 2, spread: 12 }, OctarineBow: { time: 2.1, tiers: 3, extra: 3, spread: 10 }, LegendaryBow: { time: 2.8, tiers: 4, extra: 4, spread: 10 },
  WoodCrossbow: { pierce: true }, ScarletCrossbow: { pierce: true }, SolariteCrossbow: { pierce: true }, Blowpipe: { pierce: true }, HarpoonGun: { time: 1.5, speed: 1.5, pierce: true }, SniperRifle: { time: 2.4, dmg: 1.2, speed: 2, pierce: true }, RazorFlake: { pierce: true }, ThrowingDaggers: { dmg: 1.2, bounce: true },
  BubbleGun: { none: true }, Burnzooka: { none: true }, ScarabMortar: { none: true }, VoidOrbGun: { none: true }, Minigun: { none: true }, LavaMortar: { none: true }, MeteorStaff: { none: true }, MeteorStaffLesser: { none: true }, BlizzardStaff: { none: true }, SeaScepter: { none: true }, PandoriumScepter: { none: true },
  LegendaryMortar: { time: 0.5, full: true }, NatureScepter: { time: 1.4, full: true, speed: 1.25, mana: 1.5 }, LegendaryScepter: { time: 1.4, full: true, mana: 1.4 }, CrystalScepter: { time: 1.4, tiers: 2, extra: 2, spread: 25 },
  FireballStaff: { time: 1.4 },
  ChaosStaff: { time: 1.4, tiers: 2, extra: 2, spread: 12 }, ScholarStaff: { time: 1.4, tiers: 2, extra: 2, spread: 20 }, SunStaff: { time: 1.4, tiers: 2, extra: 2, spread: 20 },
};
// what a cast costs [data: ConsumesMana manaCost]; a fully charged one costs twice that
const MANA_COST: Record<string, number> = { BasicStaff: 12, ArcaneStaff: 5, FireballStaff: 18, SlimeStaff: 14, ScholarStaff: 23, SunStaff: 28, ChaosStaff: 27, BasicScepter: 10, StoneScepter: 11,
  MeteorStaff: 56, MeteorStaffLesser: 42, NatureScepter: 11, LegendaryScepter: 20, SeaScepter: 14, CrystalScepter: 16, PandoriumScepter: 16, ZealotSword: 18, BlizzardStaff: 54 };
// the tomes that call minions, by item id (see minions.ts)
export const TOMES: Record<string, { tome: string; level: number }> = {};
export const MANA = { base: 100, regen: 10, casting: 0.5, castingFor: 1 }; // [decompiled: ManaSystem] a second; halved for 1 s after a cast
export const RODS: Record<string, string> = {}; // fishing rod -> its sheet (10 x 10 cells of 40 px)
// where each rod's float is in the items atlas [data: fishing_rod_sinker sprites, y from the bottom of its 256 px]
export const SINKER_SHEET = "sactx-0-256x256-Uncompressed-items-c578e26e_0.png";
const SINKER_AT: Record<string, [number, number]> = { wood: [134, 108], tin: [72, 182], iron: [0, 176], scarlet: [190, 0], octarine: [152, 108], galaxite: [116, 72], solarite: [18, 122] };
export const sinkerRect = (rod: string): [number, number, number, number] => { const [x, y] = SINKER_AT[/fishing_rod_(\w+)\.png/.exec(RODS[rod] ?? "")?.[1] ?? "wood"] ?? SINKER_AT.wood; return [x, 240 - y, 16, 16]; };
export const isBait = (id: string) => id.startsWith("bait") && ARMOR[id]?.slot === 6;
export const FISHING_FILES = ["fishing_ui.png", "fishingrod_with_reel.png", "sactx-0-256x128-Uncompressed-ui-549e2db5.png", "mana_bar_divider 1.png", SINKER_SHEET,
  "FlowMap.png", "OffsetMap.png", "WaterHeightmap.png", ...["wood", "tin", "iron", "scarlet", "octarine", "galaxite", "solarite"].map((n) => `fishing_rod_${n}.png`)];
// the swing sheets of the tools and melee weapons added here (3 x 3 cells of 40 px), read when first held
export const SWING_SHEETS: Record<string, string> = { bugnet: "bug_net.png" };
for (const [obj, g] of Object.entries(GEN_GEAR)) {
  const id = ITEM_FROM_OBJECT[obj];
  if (!id) continue;
  const shine = g.conds?.find((q) => GLOW_COLOR[q[0]]);
  if (shine) GLOW_OF[id] = [shine[0], shine[1]];
  const more = moreOf(g.conds), s = statsOf(g.conds), wear = ({ 100: 0, 101: 1, 102: 2, 103: 3, 104: 4, 105: 6, 106: 8, 107: 7 } as Record<number, number>)[g.type];
  const tool = [500, 600, 601, 603, 605, 607, 609].includes(g.type), beam = BEAM_OF[obj], bow = g.type === 501 && g.shot !== undefined && !!SHOT_ART[g.shot];
  if (MINIONS[obj]) {
    TOMES[id] = { tome: obj, level: g.level ?? 1 };
    HOTBAR_ITEMS.add(id);
    DURABILITY[id] ??= g.dur ?? 100;
    GEAR_LEVEL[id] ??= [g.level ?? 1, g.repair ?? 1];
    continue;
  }
  if (wear === undefined && !tool && !bow && !beam) continue;
  if (g.dur) DURABILITY[id] ??= g.dur;
  if (g.dur && g.level) GEAR_LEVEL[id] ??= [g.level, g.repair ?? 1];
  if (wear !== undefined) {
    const own = ARMOR[id] ??= { armor: 0, hp: 0, ...s, slot: wear };
    for (const k of ["minionDmg", "minions", "minionSpd", "minionCrit", "reserve"] as const) if (s[k]) own[k] ??= s[k];
    if (more.length) own.more = more;
    continue;
  }
  HOTBAR_ITEMS.add(id);
  const known = !!WEAPONS[id] || WEAPON_DAMAGE[id] !== undefined || PICKAXES.some((p) => p.id === id);
  const { mining, crit, hp: _hp, armor: _armor, ...held } = s;
  if (Object.keys(held).length || more.length) HELD_GEAR[id] = more.length ? { ...held, more } : held;
  if (g.wind) SWINGS[id] = { ...swingOf(g.wind), storm: obj === "LegendaryMiningPick" || undefined };
  if (known) continue;
  if (beam) {
    BEAMS[id] = beam; WEAPONS[id] = { damage: g.dmg ?? 0, cooldown: g.cd ?? 0.2, crit, mining, magic: beam.mana > 0 || undefined, mana: beam.mana };
    if (obj === "LegendaryStaff") SWINGS[id] = { time: 0.5, tiers: 1, area: 0, dmg: 1, move: 0.5, push: false, orb: true };
    continue;
  }
  const art = ITEM_ICONS[id];
  if (g.type === 605) { RODS[id] = art?.[0] ?? ""; continue; }
  if (tool && art && art[3] === 40 && art[4] === 40 && !art[0].startsWith("sactx-")) SWING_SHEETS[id] = art[0];
  if (bow) {
    const [sheet, frame, sound, frames, fps, hit] = SHOT_ART[g.shot!];
    WEAPONS[id] = { damage: g.dmg ?? 0, cooldown: g.cd ?? 0.4, crit, magic: !!g.magic || undefined, ranged: { oid: g.shot, speed: GEN_SHOTS[g.shot!]?.[1] || 15, sheet, frame, sound, frames, fps, hit,
      // [data: ChaosStaff spawnRandomProjectile]
      blast: BLAST[g.shot!], lob: LOB[g.shot!], pierce: PIERCES.has(g.shot!) || undefined, random: obj === "ChaosStaff" || undefined,
      flight: FLIGHT[g.shot!], warm: obj === "Minigun" ? 1 : undefined, recoil: RECOIL[obj], stacks: obj === "LegendaryScepter" ? "curse" : undefined },
      curse: g.conds?.some((q) => q[0] === "ApplyTakeMoreDamageFromMinions") ? CURSE.more : undefined };
    continue;
  }
  const [base, extra, fx, arc, quick] = g.box ?? [1.5, 0, 0, 1, 0];
  // [decompiled: EquipmentSlot.GetHitCollider: a full circle (arc360) drawn as an Arc is round; arc180 / arc270 are twice as wide]
  MELEE_HITBOX[id] ??= { base, extra, wide: arc === 3 || arc === 4 ? 1 : 0, round: fx === 3 || (fx === 2 && arc === 5), quick: !!quick, kind: g.type === 607 ? "sledge" : g.type === 500 ? "weapon" : "tool" };
  // (a hand drill is a quick pickaxe [decompiled: MeleeWeaponSlot.CalculateCooldown: mining speed counts for it too])
  if (g.type === 603 || g.type === 609) PICKAXES.push({ id, mining: mining ?? 0, melee: g.dmg ?? 0, ...(g.type === 609 ? { cd: g.cd } : {}) });
  else if (g.type === 600) { SHOVELS[id] = g.conds?.find((c) => c[0] === "DiggingIncrease")?.[1] ?? 20; WEAPON_DAMAGE[id] = g.dmg ?? 0; }
  else if (g.type === 601) { HOES.add(id); WEAPON_DAMAGE[id] = g.dmg ?? 0; }
  else WEAPONS[id] = { damage: g.dmg ?? 0, cooldown: g.cd ?? 0.4, crit, mining, magic: !!g.magic || undefined, mana: MANA_COST[obj] };
}
for (const [id, w] of Object.entries(WEAPONS)) if (w.ranged) {
  const obj = ITEM_OBJECT[id] ?? "";
  w.ranged.wind = { time: 1, tiers: 1, dmg: 1, speed: 1, ...WIND[obj], ...(ALT[obj] ? { alt: rangedOf(ALT[obj]) } : {}) };
  w.mana = MANA_COST[obj];
}
// what the random staff can shoot [data: ChaosStaffEntity alternativeProjectiles]
export const CHAOS_SHOTS: Ranged[] = [9225, 9234, 9203, 9211, 9200, 9253, 9264, 9258].map((n) => ({ ...rangedOf(n), sound: undefined }));
// ---------- Armour sets ----------
// What wearing enough of a set gives [data: SetBonusesTable, via tools/extract-sets.cjs]. The ones that change a stat or that a
// talent gives too work the same way; what has nothing to act on here yet is left out (see TODO.md)
const SET_CONDS = new Set([...MORE_CONDS, "PercentageOfMiningAsMelee", "PercentageOfFishingAsRange", "GainDamageIncreaseAtMaxHealth", "StrongerWellFedBuffs",
  "ChanceOnHitToIncreaseRangeDamage", "ChanceOnShotToIncreaseMeleeDamage", "GainMagicDamagePercentageBoostAfterCrit", "GainRemainingManaAsMagicDamagePercentage",
  "IncreasedManaRegenPercentageWhileCasting", "IncreasedMagicDamageToMinionDamage", "GainRangeDamageFromShooting", "MagicBarrierAsManaRegen",
  "GainDamageIncreaseAfterMining", "GainCriticalHitChanceFromStandingStill", "IncreaseCritChanceAfterPoisonApply", "BuffsFromQualitySleep", "GainSleepFromStandingStill",
  "GainAttackSpeedBoostAfterDodge", "GainAttackSpeedFromMissingHealth", "IncreasedArmorPercentageWhileAdjacentToWater",
  "IncreasedMagicDamagePercentageWhileAdjacentToWater", "LarvaDisguise", "KillsIncreaseCritChance", "GainGardeningLevelAsArmor", "GainCookingLevelAsArmor",
  "AuraApplyBurning", "ApplySlipperyMovementWhenHit", "KingOfSlimes", "ThornsDamageAddedToMeleeAndRange", "AuraApplyRadioactiveDamageOverTime", "IncreasedCharmDuration", "SpawnExplosionOnDamageTaken",
  "MinionsExplodeAsTheyDespawn", "ApplyBurningIfBurning", "DamageIncreaseIfBurning", "ExplosivesApplyOilOnGround",
  "IncreasedDashDuration", "GainIncreasedMaxHealthFromPet", "PiercingProjectiles", "GainMeleeDamageAsLongAsNotTakenDamage", "ChanceOnHitToKillTargetWithLowerHealth", "ReadyToAmassThenReciprocateDamage",
  "ImmuneToRadioactiveDamage"]); // (the last one only shows: nothing here radiates at you)
export const SETS: { pieces: string[]; gives: { need: number; id: string; text: string }[] }[] = [];
/** The bonuses as if each were one more thing you wear. */
export const SET_GEAR: Record<string, Gear> = {};
export const SET_OF: Record<string, number> = {};
for (const [no, objects, gives] of GEN_SETS) {
  const set = { pieces: objects.map((o) => ITEM_FROM_OBJECT[o]).filter((i) => !!i), gives: [] as { need: number; id: string; text: string }[] };
  for (const [cond, v, need] of gives) {
    const [num, words, dec, nosign] = GEN_CONDS[cond] ?? [0, "", 0, 0], n = dec ? v / 10 : v, id = `set:${no}:${cond}`;
    if (!COND_STAT[cond] && !(SET_CONDS.has(cond) && num)) continue;
    SET_GEAR[id] = { armor: 0, hp: 0, ...statsOf([[cond, v]]), slot: -1, ...(COND_STAT[cond] ? {} : { more: [[num, v]] }) };
    set.gives.push({ need, id, text: words.replace("{0}", nosign ? String(Math.abs(n)) : `${n > 0 ? "+" : ""}${n}`) });
  }
  if (set.gives.length) { for (const p of set.pieces) SET_OF[p] = SETS.length; SETS.push(set); }
}
/** The set bonuses that what you wear switches on; the same piece twice counts once [decompiled: SummarizeConditionsSystem]. */
export function setsOn(ids: string[]): string[] {
  const have = new Map<number, number>();
  for (const id of new Set(ids)) if (SET_OF[id] !== undefined) have.set(SET_OF[id], (have.get(SET_OF[id]) ?? 0) + 1);
  return [...have].flatMap(([s, n]) => SETS[s].gives.filter((g) => n >= g.need).map((g) => g.id));
}
// ---------- Locked chests ----------
// [data: each Locked...ChestEntity: the key it takes, the chest it becomes (reinstantiateToNewObjectId), the loot table and items put in it]
export type Locked = { key: string; open: number; loot?: number; items: [string, number][] };
export const LOCKED_CHESTS: Record<number, Locked> = {};
export const LOCKED_TILE: Record<string, number> = {}; // Copper, Iron, ... -> the locked chest's tile
{
  const LOCK: [string, number, number, number, number, [number, number][]][] = [
    ["Copper", 210, 212, 211, 280, []], ["Iron", 213, 215, 214, 281, []], ["Scarlet", 216, 218, 217, 282, []], ["Octarine", 219, 221, 220, 283, []], ["Galaxite", 222, 224, 223, 284, []],
    ["Solarite", 225, 227, 226, 285, []], ["Relucite", 950, 952, 951, 729, []], ["Prince", 181, 7300, 184, 0, [[8722, 1], [5152, 1], [8815, 1], [1600, 10], [8359, 1]]],
    ["Queen", 182, 7100, 185, 0, [[8631, 1], [5152, 1], [8888, 1], [1600, 10], [8341, 1]]], ["King", 183, 7200, 186, 0, [[8532, 1], [5152, 1], [8895, 1], [1600, 10], [8351, 1]]]];
  for (const [name, oid, key, open, loot, items] of LOCK) {
    const at = GEN_PROPS.findIndex((g) => g.id === oid), to = GEN_PROPS.findIndex((g) => g.id === open && g.inv);
    if (at < 0 || to < 0 || !ITEM_OF_OID[key]) continue;
    LOCKED_TILE[name] = GEN_PROP0 + at;
    LOCKED_CHESTS[GEN_PROP0 + at] = { key: ITEM_OF_OID[key], open: GEN_PROP0 + to, loot: loot || undefined, items: items.flatMap(([o, n]) => (ITEM_OF_OID[o] ? [[ITEM_OF_OID[o], n] as [string, number]] : [])) };
  }
}
// A wall you break has 1 chance in 370 that the wall beside it was hiding a locked chest, by the land's Biome number
// [decompiled: the wall chest spawn in DestroyTileSystem, chance 0.0027027]
export const WALL_CHEST_CHANCE = 0.0027027;
export const WALL_CHEST: Record<number, string> = { 1: "Copper", 2: "Copper", 3: "Iron", 5: "Scarlet", 7: "Octarine", 8: "Galaxite", 11: "Relucite" };
for (const [obj, [cost]] of Object.entries(GEN_COSTS)) {
  const id = ITEM_FROM_OBJECT[obj];
  if (id && GEAR_LEVEL[id] && !SALVAGE_RECIPES[id]) SALVAGE_RECIPES[id] = Object.fromEntries(cost.map(([o, n]) => [ITEM_FROM_OBJECT[o], n]).filter(([o]) => !!o));
}
// our own names for the stations written out by hand
// Water cans: what they hold and how many tiles across they can water [data: WaterCanEntity 100, LargeWaterCanEntity 300, 2 x 2]
export const LARGE_CAN = ITEM_FROM_OBJECT.LargeWaterCan;
export const CANS: Record<string, number> = { watercan: WATER_CAN_MAX, [LARGE_CAN]: 300 };
// Tools that work on a square of tiles; R changes how many across [data: prefabTileSize; decompiled: EquipmentSlot.ChangeSize,
// one size for each kind of tool]
export const AREA_TOOLS: Record<string, { kind: "can" | "seed" | "dig" | "hoe"; max: number }> = {
  [LARGE_CAN]: { kind: "can", max: 2 }, [ITEM_FROM_OBJECT.StoneSeeder]: { kind: "seed", max: 2 }, [ITEM_FROM_OBJECT.OctarineSeeder]: { kind: "seed", max: 5 },
};
for (const id of Object.keys(AREA_TOOLS)) { HOTBAR_ITEMS.add(id); if (AREA_TOOLS[id].kind === "seed") DURABILITY[id] ??= 250; }
// how many tiles across shovels and hoes work, at most; R makes it smaller [data: *ShovelEntity, *HoeEntity prefabTileSize]
for (const [kind, sizes] of [["dig", { Wood: 1, Copper: 1, Tin: 2, Iron: 2, Scarlet: 3, Octarine: 3, Galaxite: 3 }], ["hoe", { Wood: 1, Copper: 2, Tin: 3, Iron: 4, Scarlet: 5 }]] as const)
  for (const [m, max] of Object.entries(sizes)) { const id = ITEM_FROM_OBJECT[m + (kind === "dig" ? "Shovel" : "Hoe")]; if (id) AREA_TOOLS[id] = { kind, max }; }
// The bucket, empty or full of a kind of water (its variation is the water's tileset + 1) [data: *BucketEntity variation, icon]
export const BUCKET = ITEM_FROM_OBJECT.Bucket;
export const BUCKET_OF_WATER: Record<number, string> = {}, BUCKET_WATER: Record<string, number> = {};
{
  const sheet = "lootspritesAnimalUpdate.png", passage = "sactx-0-256x256-Uncompressed-Lootsprites-1.0";
  if (!GEN_ITEM_FILES.includes(sheet) && !ICON_SHEETS.includes(sheet)) GEN_ITEM_FILES.push(sheet);
  if (!ICON_SHEET_PREFIXES.includes(passage) && !OPTIONAL_ICON_PREFIXES.includes(passage)) OPTIONAL_ICON_PREFIXES.push(passage);
  ITEM_ICONS[BUCKET] = [sheet, 48, 32, 16, 16];
  HOTBAR_ITEMS.add(BUCKET);
  // (the names in brackets are ours: the game calls them all Bucket)
  const kinds: [number, string, [string, number, number, number, number]][] = [[0, "water", [sheet, 64, 32, 16, 16]], [3, "lava", [sheet, 128, 32, 16, 16]], [6, "acid", [sheet, 96, 32, 16, 16]],
    [9, "mold water", [sheet, 112, 32, 16, 16]], [10, "sea water", [sheet, 80, 32, 16, 16]], [55, "crystal water", ["lootsprites_crystal.png", 288, 64, 16, 16]], [60, "passage water", [passage, 216, 150, 16, 16]]];
  for (const [ts, label, icon] of kinds) {
    const id = `${BUCKET}_${ts + 1}`;
    BUCKET_OF_WATER[ts] = id;
    BUCKET_WATER[id] = ts;
    ITEM_LABEL[id] = `Bucket (${label})`;
    ITEM_OBJECT[id] = "Bucket";
    ITEM_ICONS[id] = icon;
    ITEM_COLOR[id] = 0x9a9a9a;
    if (GEN_ITEM_INFO[BUCKET]) GEN_ITEM_INFO[id] = { ...GEN_ITEM_INFO[BUCKET], stack: false };
    HOTBAR_ITEMS.add(id);
  }
}
// the seasonal merchant's window shows one season at a time: which of its things [data: SeasonalMerchant craftingCategoryWindowInfos]
export const SEASON_TABS: { season: number; from: number; to: number }[] = [{ season: 3, from: 0, to: 2 }, { season: 4, from: 3, to: 5 }, { season: 5, from: 6, to: 11 }, { season: 1, from: 12, to: 13 },
  { season: 2, from: 14, to: 16 }, { season: 7, from: 17, to: 24 }];
// Things you hold up for a moment: a scanner puts its boss on your map and is used up; the recall idol takes you home
// [data: castTime, objectToScan; decompiled: Casting.Scan (consumeItemFromInventory), ObjectID.RecallIdol]
export const CASTS: Record<string, { time: number; scan?: string; echo?: string; summon?: string; hatch?: string; combine?: string; cost?: Record<string, number>; near?: number; loot?: number; what?: string; desc: string }> = {
  larvabossscanner: { time: 2, scan: "ghorm", desc: "Right click: shows where Ghorm is on your map" },
  shamanbossscanner: { time: 2, scan: "malugaz", desc: "Right click: shows where Malugaz is on your map" },
  hivemotherscanner: { time: 2, scan: "hive", desc: "Right click: shows where the Hive Mother is on your map" },
  recallidol: { time: 3, desc: "Right click: takes you back to the Core" },
};
for (const [o, scan, who] of [["BirdBossScanner", "azeos", "Azeos"], ["OctopusBossScanner", "omoroth", "Omoroth"], ["ScarabBossScanner", "raakar", "Ra-Akar"], ["GiantCicadaBossScanner", "nimruza", "Nimruza"], ["PoisonSlimeBossScanner", "ivy", "Ivy"], ["SlipperySlimeBossScanner", "morpha", "Morpha"], ["LavaSlimeBossScanner", "igneous", "Igneous"], ["HydraBossNatureScanner", "druidra", "Druidra"], ["HydraBossSeaScanner", "crydra", "Crydra"], ["HydraBossDesertScanner", "pyrdra", "Pyrdra"], ["HydraBossVoidScanner", "oblidra", "Oblidra"], ["SnakeBossScanner", "worm", "the Atlantean Worm"], ["RobotBossScanner", "sahabar", "S.A.H.A.B.A.R."], ["CoreBossScanner", "commander", "the Core Commander"], ["WallBossScanner", "urschleim", "Urschleim"]]) if (ITEM_FROM_OBJECT[o]) CASTS[ITEM_FROM_OBJECT[o]] = { time: 2, scan, desc: `Right click: shows where ${who} is on your map` };
// Echo maps do the same for a place [data: EchoMap...Entity castTime 2, objectToScan; the marks' names: I2Languages Names/EchoMap...]
export const ECHO_MAPS: Record<string, { site: string; name: string }> = {
  EchoMapFishingMerchant: { site: "FishingMerchantArea", name: "Stillwater Echo" }, EchoMapWorshipMural: { site: "WorshipMuralNature", name: "Runic Echo" },
  EchoMapShrineRoom: { site: "ShrineRoom", name: "Phantasmal Echo" }, EchoMapBindingString: { site: "BindingStringScene", name: "Fateful Echo" },
  EchoMapTitanTemple: { site: "TitanTemple", name: "Sacred Echo" }, EchoMapAlienTerminal1: { site: "AlienTerminal1", name: "Verdant Echo" },
  EchoMapAlienTerminal2: { site: "AlienTerminal2", name: "Gelid Echo" }, EchoMapAlienTerminal3: { site: "AlienTerminal3", name: "Pyric Echo" },
  EchoMapLegendaryScepter: { site: "LegendaryScepterDungeon", name: "Veil Echo" },
};
for (const [o, e] of Object.entries(ECHO_MAPS)) if (ITEM_FROM_OBJECT[o]) CASTS[ITEM_FROM_OBJECT[o]] = { time: 2, echo: o, desc: `Right click: puts the ${e.name} on your map` };
// The marks' pictures: a cell of 16 on the big map's sheet and one of 10 on the small map's, as column + row * columns
// (16 and 8 of them), and the mark's name [data: Global Objects (Main Manager) uniqueMarkerInfo; I2Languages]
export const MARK_FILES = ["boss_map_symbols.png", "boss_map_symbols_minimap.png", "boss_map_symbols_echo.png", "boss_map_symbols_minimap_echo.png"];
export const MARK_ART: Record<string, [big: number, small: number, name?: string]> = {
  ghorm: [0, 1, "Ghorm the Devourer"], hive: [1, 2, "The Hive Mother"], azeos: [2, 0, "Azeos the Sky Titan"], morpha: [3, 3, "Morpha the Aquatic Mass"], ivy: [4, 4, "Ivy the Poisonous Mass"],
  omoroth: [5, 5, "Omoroth the Sea Titan"], raakar: [6, 8, "Ra-Akar the Sand Titan"], igneous: [7, 9, "Igneous the Molten Mass"], worm: [8, 10, "Atlantean Worm"],
  druidra: [9, 11, "Druidra the Wild Titan"], crydra: [10, 12, "Crydra the Ice Titan"], pyrdra: [11, 13, "Pyrdra the Fire Titan"], commander: [12, 6, "Core Commander"],
  malugaz: [13, 14, "Malugaz the Corrupted"], urschleim: [14, 7, "Urschleim"], nimruza: [15, 15, "Nimruza, Queen of the Burrowed Sands"], oblidra: [17, 17, "Oblidra the Void Lord"], sahabar: [18, 18, "S.A.H.A.B.A.R."],
  EchoMapFishingMerchant: [1, 1], EchoMapWorshipMural: [11, 11], EchoMapShrineRoom: [4, 4], EchoMapBindingString: [9, 9], EchoMapTitanTemple: [20, 20],
  EchoMapAlienTerminal1: [2, 2], EchoMapAlienTerminal2: [12, 12], EchoMapAlienTerminal3: [6, 6], EchoMapLegendaryScepter: [3, 3],
};
if (ITEM_FROM_OBJECT.WallBossSummoningItem) CASTS[ITEM_FROM_OBJECT.WallBossSummoningItem] = { time: 2, summon: "urschleim", desc: "Right click in the Passage: calls Urschleim back" }; // [data: castTime 2, onlyInBiome 10]
// Things held up to become another, for what that one is made of: what you hold, what comes of it, seconds, and what you must
// stand by [data: CastItem useType 1 and castTime, Recipe objectToCraft and requiresNearbyObject; every item that has them]
export const COMBINES: [from: string, to: string, time: number, near?: number][] = [
  ["LegendarySwordParchment", "LegendarySword", 10], ["LegendaryBowParchment", "LegendaryBow", 10], ["LegendaryMiningPickParchment", "LegendaryMiningPick", 10, 5880],
  ["LegendaryMortarParchment", "LegendaryMortar", 10], ["LegendaryStaffPart1", "LegendaryStaff", 10], ["LegendaryStaffPart2", "LegendaryStaff", 10], ["LegendaryStaffPart3", "LegendaryStaff", 10],
  ["ProtocolSlate", "ProtocolSlateKey", 10], ["BindingString", "OracleDeck", 10], ["CrystalMeteorShard", "CrystalMeteorShardOffhand", 10],
  ["ShamanBossCrystalShard", "ShamanBossSummoningItem", 3], ["HydraBossVoidCraftingItem", "HydraBossVoidBait", 3], ["PinkCherryFlower", "PinkCherryTree", 3], ["WhiteCherryFlower", "WhiteCherryTree", 3],
];
for (const [from, to, time, near] of COMBINES) {
  const id = ITEM_FROM_OBJECT[from], combine = ITEM_FROM_OBJECT[to], cost = GEN_COSTS[to]?.[0] ?? [];
  if (id && combine && cost.length && cost.every(([o]) => ITEM_FROM_OBJECT[o])) CASTS[id] = { time, combine, near, cost: Object.fromEntries(cost.map(([o, n]) => [ITEM_FROM_OBJECT[o], n])), desc: `Right click: combines the materials into ${ITEM_LABEL[combine]}` };
}
// a cracked egg opens in your hand [data: CastItem useType 7, no castTime; onUseLootDrops: the pet]
for (const n of Object.keys(PETS)) { const egg = ITEM_FROM_OBJECT[`${n}EggCracked`], pet = ITEM_FROM_OBJECT[n]; if (egg && pet) CASTS[egg] = { time: 0, hatch: pet, desc: "Right click: open it" }; }
// a present: what is in it falls at your feet [data: CastItem useType 2, no castTime; onUseLootDrops]
for (const [o, loot] of Object.entries(OPENS)) if (ITEM_FROM_OBJECT[o]) CASTS[ITEM_FROM_OBJECT[o]] = { time: 0, loot, what: o, desc: "Right click: open it" };
for (const id of Object.keys(CASTS)) HOTBAR_ITEMS.add(id);
// pets by item id, and what feeds them
export const PET_OF: Record<string, string> = Object.fromEntries(Object.keys(PETS).filter((n) => ITEM_FROM_OBJECT[n]).map((n) => [ITEM_FROM_OBJECT[n], n]));
// The smaller picture of an item for the ground, the hand and the machines that carry it, where it isn't the bag's
// [data: InventoryItemAuthoring smallIcon, via tools/extract-small-icons.cjs; decompiled: DroppedItem, PlayerController 3817, RobotArm]
export const SMALL_ICONS: Record<string, [string, number, number, number, number]> = {};
for (const key of Object.keys(ITEM_ICONS)) {
  const obj = key.startsWith("dish_") ? DISHES[key.slice(5)]?.object : BUCKET_WATER[key] !== undefined ? `Bucket_${BUCKET_WATER[key] + 1}` : ITEM_OBJECT[key];
  const icon = obj && GEN_SMALL_ICONS[obj];
  if (!icon) continue;
  SMALL_ICONS[key] = icon;
  const sheet = icon[0];
  if (sheet.startsWith("sactx-")) { if (!ICON_SHEET_PREFIXES.includes(sheet) && !OPTIONAL_ICON_PREFIXES.includes(sheet)) OPTIONAL_ICON_PREFIXES.push(sheet); }
  else if (!ICON_SHEETS.includes(sheet) && !GEN_ITEM_FILES.includes(sheet)) GEN_ITEM_FILES.push(sheet);
}
export const TREATS: Record<string, number> = Object.fromEntries(Object.entries(PET_TREATS).filter(([n]) => ITEM_FROM_OBJECT[n]).map(([n, xp]) => [ITEM_FROM_OBJECT[n], xp]));
for (const id of Object.keys(TREATS)) HOTBAR_ITEMS.add(id);
export const PET_DEFS: Record<string, CreatureDef> = Object.fromEntries(CREATURES.filter((c) => c.entity.startsWith("Pet")).map((c) => [c.entity.replace(/Entity$/, ""), c]));
export const MINION_DEFS: Record<string, CreatureDef> = Object.fromEntries(Object.values(MINIONS).flatMap((m) => { const d = CREATURES.find((c) => c.entity === `${m.entity}Entity`); return d ? [[m.entity, d]] : []; }));
const STATION_ID: Record<string, Station> = { WoodenWorkBench: "workbench", Furnace: "furnace", CopperAnvil: "anvil", TinWorkbench: "tinbench", CopperWorkbench: "copperbench", AlchemyTable: "alchemy",
  SalvageAndRepairStation: "salvage", TinAnvil: "tinanvil", GlassSmelter: "glasssmelter", GlassWorkbench: "glassbench" };
// each station: its tile, its name and its windows' titles [data: CraftingBuilding's titles]
export const STATION_INFO: Record<Station, { tile?: number; name: string; titles: string[] }> = {};
// the lower stations whose lists a better one has too, one at a time after its own [data: includeCraftedObjectsFromBuildings;
// decompiled: CraftingBuilding.OnSpawn], and the item each station is
export const STATION_INCLUDES: Record<Station, Station[]> = {};
export const STATION_ITEM: Record<Station, string> = {};
// the egg incubator: one egg at a time, only with power [data: EggIncubatorEntity craftingType 1, ElectricityAuthoring]
export const EGG_INCUBATOR = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "EggIncubatorEntity");
STATION_INFO.incubator = { tile: EGG_INCUBATOR, name: "Egg Incubator", titles: ["Egg Incubator"] };
STATIONS.add(EGG_INCUBATOR);
for (const n of Object.keys(PETS)) {
  const egg = ITEM_FROM_OBJECT[`${n}Egg`], open = ITEM_FROM_OBJECT[`${n}EggCracked`];
  if (egg && open) RECIPES.push({ id: open, name: labelOf(open), desc: "Hatches in 30 min while it has power", cost: { [egg]: 1 }, station: "incubator", time: HATCH_SECONDS });
}
{
  const gearDesc = (id: string) => {
    const a = ARMOR[id], w = WEAPONS[id], p = PICKAXES.find((x) => x.id === id);
    if (POUCHES[id]) return `${POUCHES[id].size} slots of its own`;
    if (id === "bugnet") return "Left click: catch critters";
    if (BOMBS[id]) return `${BOMBS[id].desc ?? (BOMBS[id].thrown ? "Left click: throw" : "Right click: place")}. ${BOMBS[id].damage} damage`;
    if (id === "improvedsaddle") return "Right click an animal: ride it, faster than with a plain saddle";
    if (id === "galaxitetrap") return `Burns enemies that step on it. ${GALAXITE_TRAP.damage} damage`;
    if (CIRCUIT_ITEMS.has(id)) return "Leads electricity on. R: turn it";
    if (DIR_TILES[id] && FARM_ARM_TILES.has(DIR_TILES[id][0])) return "Plants seeds and harvests crops on both sides of it while it has power. R: turn it";
    if (ITEM_TO_TILE[id] === SPRINKLER) return "Waters dug-up ground around it";
    if (MACHINES[ITEM_TO_TILE[id]]) return { extract: "Turns crops into seeds", shred: "Takes gear apart", burn: "Burns up what you put in it" }[MACHINES[ITEM_TO_TILE[id]].kind] + " while it has power";
    if (id === BUCKET) return "Right click: pick up water, and pour it out";
    if (AREA_TOOLS[id]) return `Right click: ${AREA_TOOLS[id].kind === "can" ? "water dug-up ground" : "plant seeds from your bag"}, up to ${AREA_TOOLS[id].max} x ${AREA_TOOLS[id].max} tiles. R: change size`;
    if (DIR_TILES[id] && ARM_TILES.has(DIR_TILES[id][0])) return "Takes things from the side it reaches to and puts them down behind it while it has power. R: turn it";
    if (DIR_TILES[id] && SPLIT_TILES.has(DIR_TILES[id][0])) return "Sends things both ways, turn about. R: turn it";
    if (DIR_TILES[id]) return BELT_TILES.has(DIR_TILES[id][0]) ? "Carries things along. R: turn it" : "Mines what it faces while it has power. R: turn it";
    if (INSTRUMENT_OF[id]) return "Right click: play it";
    if (id === "rail") return "Right click: lay it down";
    if (VEHICLES[id]?.kart) return "Right click on open ground, then E to get in. W and S: gas and reverse, A and D: turn, Space: brake, left click: honk";
    if (VEHICLES[id]) return VEHICLES[id].cart ? "Right click on a rail" : "Right click on water";
    if (id === NET.item) return "Right click on open water, 3 x 3 tiles, then E to put critters in as bait";
    if (id === DUMMY.item) return "Right click: put it down, then hit it to see your damage";
    if (id === LEASH.item) return "Right click an animal: it follows you while you hold this";
    if (id === LEASH.cage) return "Right click an animal: carry it with you";
    return a ? [a.armor && `+${a.armor} armor`, a.hp && `+${a.hp} max health`].filter(Boolean).join(", ") : p ? `Mining damage ${p.mining}` : w ? `${w.damage} damage`
      : RODS[id] !== undefined ? `Fishing ${HELD_GEAR[id]?.fishing ?? 0}. Right click: cast` : SHOVELS[id] ? "Left click: dig up the ground" : HOES.has(id) ? "Right click: dig up the ground for seeds" : PAINT_BRUSH[id] !== undefined ? "Right click: paint glass, paintable walls and floors" : "";
  };
  // what is worth making here: gear that works, things you can put down or use, and what goes into those; the rest of the
  // game's lists (go-karts, machines, instruments, ...) waits until it does something
  const works = new Set<string>([...HOTBAR_ITEMS, ...Object.keys(CASTS), ...Object.keys(ARMOR), ...Object.keys(POUCHES), ...Object.keys(BUILD_ITEMS), ...Object.keys(PAINT_BRUSH), "roofingtool", ...Object.values(LOCKED_CHESTS).map((l) => l.key)]);
  for (const [obj] of GEN_STATIONS) { const id = ITEM_FROM_OBJECT[obj]; if (id && ITEM_TO_TILE[id] !== undefined) works.add(id); }
  const item = (o: string) => ITEM_FROM_OBJECT[o];
  for (const id of works) if (/^baitoctopus/.test(id)) works.delete(id); // boss baits aren't in yet
  const needed = new Set<string>();
  for (const [, , , , makes] of GEN_STATIONS) for (const [o] of makes) if (item(o) && works.has(item(o))) for (const [c] of GEN_COSTS[o]?.[0] ?? []) if (item(c)) needed.add(item(c));
  for (const [obj, , timed, titles, makes] of GEN_STATIONS) {
    const own = item(obj), st = STATION_ID[obj] ?? obj.toLowerCase(), tile = own ? ITEM_TO_TILE[own] : undefined;
    const add: Recipe[] = [];
    makes.forEach(([o, n], slot) => {
      const id = item(o), [cost, time] = GEN_COSTS[o] ?? [[], 0];
      if (!id) return;
      const had = RECIPES.find((r) => r.station === st && r.id === id);
      if (had) { had.slot = slot; return; }
      if (!cost.length || cost.some(([c]) => !item(c)) || !(works.has(id) || needed.has(id))) return;
      add.push({ id, name: ITEM_LABEL[id], desc: gearDesc(id) || (timed ? `Takes ${time} sec` : ""), cost: Object.fromEntries(cost.map(([c, k]) => [item(c), k])),
        gives: n, station: st, slot, time: timed ? time : undefined });
    });
    if (STATION_ID[obj]) { RECIPES.push(...add); STATION_INFO[st] = { name: own ? ITEM_LABEL[own] : obj, titles }; continue; }
    if (tile === undefined || !add.length) continue;
    RECIPES.push(...add);
    STATIONS.add(tile);
    STATION_INFO[st] = { tile, name: ITEM_LABEL[own], titles };
  }
  for (const [obj] of GEN_STATIONS) STATION_ITEM[STATION_ID[obj] ?? obj.toLowerCase()] = item(obj);
  for (const [obj, lower] of Object.entries(GEN_INCLUDES)) STATION_INCLUDES[STATION_ID[obj] ?? obj.toLowerCase()] = lower.map((o) => STATION_ID[o] ?? o.toLowerCase()).filter((st) => STATION_INFO[st]);
  { const id = item("UpgradeForge"), tile = id ? ITEM_TO_TILE[id] : undefined; if (tile !== undefined) { STATIONS.add(tile); STATION_INFO.upgradeforge = { tile, name: ITEM_LABEL[id], titles: ["Upgrade"] }; } }
  // The titans' statues past the wall make what calls each titan and what finds it [data: canCraftObjects of each; names: ours]
  for (const [entity, st, name, makes] of [["NatureBossStatueEntity", "azeosstatue", "Azeos Statue", ["BirdBossScanner", "LargeShinyGlimmeringObject"]],
    ["SeaBossStatueEntity", "omorothstatue", "Omoroth Statue", ["OctopusBossScanner", "BaitOctopusBoss"]], ["DesertBossStatueEntity", "raakarstatue", "Ra-Akar Statue", ["ScarabBossScanner", "Thumper"]],
    ["PassageBossStatue_PassageNorthHallway_26", "nimruzastatue", "Nimruza Statue", ["GiantCicadaBossScanner", "GiantCicadaBossSummoningItem"]],
    ["ExcavationBossStatueEntity", "robotstatue", "S.A.H.A.B.A.R. Statue", ["RobotBossScanner", "RobotBossSummoningItem"]],
    ["HydraBossStatueEntity", "hydrastatue", "Hydra Statue", ["HydraBossNatureScanner", "HydraBossNatureBait", "HydraBossSeaScanner", "HydraBossSeaBait", "HydraBossDesertScanner", "HydraBossDesertBait"]],
    // the hologram pod finds every boss and makes what calls them [data: AncientHologramPodEntity canCraftObjects, in order]
    ["AncientHologramPodEntity", "hologrampod", "Ancient Hologram Pod", ["BirdBossScanner", "OctopusBossScanner", "ScarabBossScanner", "LargeShinyGlimmeringObject", "BaitOctopusBoss", "Thumper",
      "HydraBossNatureScanner", "HydraBossSeaScanner", "HydraBossDesertScanner", "HydraBossNatureBait", "HydraBossSeaBait", "HydraBossDesertBait",
      "HiveMotherScanner", "PoisonSlimeBossScanner", "SlipperySlimeBossScanner", "LavaSlimeBossScanner", "SnakeBossScanner"]],
    ["PassageCraftingStatueEntity", "riftstatue", "Rift Statue", ["PandoriumHelm", "PandoriumBreastArmor", "PandoriumPantsArmor", "PandoriumAxe", "ChaosStaff", "LightningGun", "PandoriumScepter", "GrimyStoneFloor", "GrimyStonePillar", "StoneLantern", "", "", "WallBossSummoningItem", "WallBossScanner"]]] as [string, Station, string, string[]][]) {
    const i = GEN_PROPS.findIndex((g) => g.entity === entity), tile = GEN_PROP0 + i;
    if (i < 0) continue;
    makes.forEach((o, slot) => {
      const id = item(o), cost = GEN_COSTS[o]?.[0] ?? [];
      if (!id || !cost.length || cost.some(([c]) => !item(c)) || (st === "riftstatue" && !works.has(id) && !CASTS[id])) return; // (what does nothing yet isn't offered)
      RECIPES.push({ id, name: ITEM_LABEL[id], desc: CASTS[id]?.desc ?? gearDesc(id), cost: cost.reduce<Record<string, number>>((a, [c, k]) => ({ ...a, [item(c)]: (a[item(c)] ?? 0) + k }), {}), gives: 1, station: st, slot });
      HOTBAR_ITEMS.add(id);
    });
    STATIONS.add(tile);
    STATION_INFO[st] = { tile, name, titles: st === "riftstatue" ? ["Equipment", "Crafting", "Crafting"] : st === "hologrampod" ? ["Titans", "Hydras", "Remnants"] : ["Ancient Shrine"] }; // [data: titles in PassageCraftingStatue, AncientHologramPod and NatureBossStatue.prefab; the statues without one: the window's own]
  }
  // The other two statues by the Core, and Glurch's scanners [data: each BossStatueEntity's canCraftObjects, in order]
  for (const [st, makes] of [["glurchstatue", ["LarvaBossScanner", "ShamanBossScanner"]], ["ghormstatue", ["LarvaSpikeClub", "Grubzooka", "RecallIdol"]],
    ["hivestatue", ["RitualDagger", "CavelingSkinTome", "AncientHologramPod"]]] as [Station, string[]][])
    makes.forEach((o, slot) => {
      const id = item(o), cost = GEN_COSTS[o]?.[0] ?? [];
      if (!id || !cost.length || cost.some(([c]) => !item(c))) return;
      RECIPES.push({ id, name: ITEM_LABEL[id], desc: CASTS[id]?.desc ?? gearDesc(id), cost: Object.fromEntries(cost.map(([c, k]) => [item(c), k])), gives: 1, station: st, slot});
      HOTBAR_ITEMS.add(id);
    });
  // the seasonal merchant's window [data: SeasonalMerchantEntity canCraftObjects, in order]
  SEASON_WARES.forEach(([o, cost], slot) => {
    const id = item(o);
    if (id && cost.every(([c]) => item(c))) RECIPES.push({ id, name: ITEM_LABEL[id], desc: CASTS[id]?.desc ?? gearDesc(id), cost: Object.fromEntries(cost.map(([c, k]) => [item(c), k])), gives: 1, station: "seasonalmerchant", slot });
  });
  STATION_INFO.seasonalmerchant = { name: "Seasonal Merchant", titles: ["Trading", "Trading", "Trading"] };
  // a station none of whose things work yet can be made, but says so
  for (const r of RECIPES) if (GEN_STATIONS.some(([o]) => item(o) === r.id)) r.desc ||= STATIONS.has(ITEM_TO_TILE[r.id]) ? "Crafting station" : "Only decoration for now";
}
// (after the lists it gathers)
// building tilesets the rooms lay floors, bridges and rugs in [data: PugTilemap.Tileset enum values;
// counted over the rooms' tile lists: 5, 7, 17, 18, 20, 21, 22, 40]
export const BUILD_SET_NAMES: Record<number, string> = {
  5: "BaseBuildingWood", 7: "BaseBuildingStone", 17: "BaseBuildingRed", 18: "BaseBuildingPurple",
  20: "BaseBuildingBrown", 21: "BaseBuildingWhite", 22: "BaseBuildingBlack", 40: "BaseBuildingGrey",
  // the others the player builds with
  14: "BaseBuildingUnpainted", 23: "BaseBuildingScarlet", 25: "BaseBuildingCoral", 28: "BaseBuildingGalaxite", 30: "BaseBuildingMetal",
  53: "BaseBuildingMeadow", 57: "BaseBuildingGleamWood", 58: "Eerie", 65: "GrimyStone", 73: "BaseBuildingExcavation", 34: "Glass",
  15: "BaseBuildingYellow", 16: "BaseBuildingGreen", 19: "BaseBuildingBlue", 37: "BaseBuildingOrange", 38: "BaseBuildingPink", 39: "BaseBuildingCyan",
  61: "BaseBuildingPeach", 62: "BaseBuildingTeal",
};
// Lit floors lie under other floors and light the room [data: tileset_base_building layers 42 litFloor (LitFloorAmplify emissiveStrength 0.5)
// and 46 litFloorEmissive (LitFloorEmissiveAmplify emissiveStrength 3)]: each colour's picture, averaged, in linear light, times 3
export const LIT_FILES: Record<number, string> = Object.fromEntries(PAINT_SETS.map((s) => [s, `tileset_${BUILD_SET_NAMES[s]}_litFloor.png`]));
export const LIT_GLOW: Record<number, number[]> = Object.fromEntries(Object.entries({ 14: [0.415, 0.374, 0.645], 15: [0.841, 0.742, 0.362], 16: [0.337, 0.567, 0.304], 17: [0.731, 0.35, 0.324],
  18: [0.6, 0.337, 0.612], 19: [0.202, 0.445, 0.783], 20: [0.689, 0.443, 0.323], 21: [0.714, 0.738, 0.86], 22: [0.26, 0.231, 0.312], 37: [0.792, 0.425, 0.179], 38: [0.861, 0.443, 0.672],
  39: [0.187, 0.63, 0.728], 40: [0.378, 0.461, 0.614], 61: [0.865, 0.555, 0.526], 62: [0.156, 0.525, 0.54] }).map(([s, c]) => [s, c.map((v) => 3 * v ** 2.2)]));
const LOOK_FILES = [...new Set(Object.values(WORN_LOOKS).flatMap((l) => (l.glow ? [l.file, l.glow] : [l.file])))]; // what you wear, on you
// Furniture you can turn with R before you put it down, like the machines, and its pictures from the other sides (see turnsData.ts).
export const ONE_PIC: Record<number, string> = { [WORKBENCH]: "workbenchWood_down.png", [COPPERBENCH]: "workbenchCopper_down.png", [TINBENCH]: "workbenchTin_down.png", [FURNACE]: "furnace.png",
  [ALCHEMY]: "alchemistTable_down.png", [SALVAGE]: "repairStation_down.png", [STORAGE]: "chestGreen.png" };
// How far down its tile (px) the foot of each of these stands: up against the wall behind, not on the tile's front edge [data: SimpleCraftingBuilding,
// Furnace, SalvageAndRepairStation, CookingPot, Chest and BossChest prefabs' sprite places, their pictures' pivots; approximation: the anvils
// as the workbenches, their own prefab isn't named]
export const PROP_FOOT: Record<number, number> = { [WORKBENCH]: 14, [COPPERBENCH]: 14, [TINBENCH]: 14, [ANVIL]: 14, [TINANVIL]: 14, [ALCHEMY]: 14, [SALVAGE]: 14, [FURNACE]: 14, [COOKINGPOT]: 12,
  [CHEST]: 13, [STORAGE]: 13, [GLURCH_CHEST]: 13, [SPIKES]: 15, [WOODSPIKES]: 15 };
export const TURN_ART: Record<number, (typeof TURNED)[string]["parts"]> = {};
const FRONTS: string[] = [];
export const SIDE_TILE0 = 6000, SIDEWAYS: Record<number, number> = {}, UPRIGHT: Record<number, number> = {};
export const upright = (t: number) => UPRIGHT[t] ?? t;
const turnName: Record<string, string> = { WoodenWorkBench: "WoodWorkBench", CopperWorkbench: "CopperWorkBench", TinWorkbench: "TinWorkBench", InventoryChest: "Chest" };
for (const [id, t] of Object.entries(ITEM_TO_TILE)) {
  const e = GEN_PROPS[t - GEN_PROP0]?.entity.replace(/Entity$/, "") ?? ITEM_OBJECT[id] ?? "", o = turnName[e] ?? e, g = TURNED[o], pic = ONE_PIC[t] ?? PROPS[t]?.files[0];
  if (!g || (g.swap && !PROPS[t]?.size) || MACHINE_ART[t] || /^(SeekerBomb|BlunderBomb|TempleGuardian)/.test(o) || !pic) continue;
  // so are the boss chests and the wide benches; the prefab's own picture of a boss chest or feed tray is its back, but facing south you see
  // the front [data: initialDirection (0, 0, -1), SpriteAssetSkin bossChest<name>]
  if (g.swap && !g.parts[pic]) {
    const key = Object.keys(g.parts)[0], base = key.replace(/\.png$/, ""), front = pic === `${base}up.png` ? key : pic.replace(/_up\.png$/, ".png"), own = front.replace(base.endsWith("_") ? /\.png$/ : /_?\.png$/, ""); // (the Upgrade Forge's front is upgradeForge_, its others upgradeForge_up and so on)
    if (!/^(bossChestAncient|boatWorkbench|cattleFeedingTray_)$/.test(base)) continue;
    if (front !== pic) PROPS[t] = { ...PROPS[t], files: [front] };
    TURN_ART[t] = { [front]: g.parts[key].map(([f, x, y]) => [f.replace(base, own), x, y] as [string, number, number]) };
    FRONTS.push(front, emissiveOf(front));
  } else {
  // the workbenches are one prefab whose sprite takes each one's skin
  const shared = g.parts["anvilCopper.png"], skin = pic.replace(/(_down)?\.png$/, "").replace("Table_inactive", "Table");
  TURN_ART[t] = shared ? { [pic]: shared.map(([f, x, y]) => [f.replace("anvilCopper", skin), x, y] as [string, number, number]) } : g.parts;
  }
  TURNS.add(t);
  // one that isn't square takes other tiles when it faces east or west: a tile of its own, with its size turned
  // [data: DirectionAuthoring; decompiled: the footprint turns with the direction]
  const [w, h] = PROPS[t]?.size ?? [1, 1], s = SIDE_TILE0 + t;
  if (!g.swap || w === h) continue;
  SIDEWAYS[t] = s;
  UPRIGHT[s] = t;
  PROPS[s] = { ...PROPS[t], size: [h, w] };
  ENV_SIZE[s] = [h, w];
  TURN_ART[s] = TURN_ART[t];
  TURNS.add(s);
  for (const m of [CHEST_KINDS, TILE_TO_ITEM, PLACED_HP, PAINT_ONE, SEATS] as Record<number, unknown>[]) if (m[t] !== undefined) m[s] = m[t];
  for (const m of [STATIONS, SPECIAL_USE, PAINT_TILES, FIRE_STATIONS] as Set<number>[]) if (m.has(t)) m.add(s);
  // a turned table shows its things along its length [approximation: the same steps, turned]
  const hold = HOLDER_OF[t];
  if (hold) HOLDER_OF[s] = { ...hold, at: hold.at?.map(([x, y, z]) => (w > h ? [z < -0.05 ? 0.1 : -0.1, y, x - 0.1] : [z, y, x])) };
}
// Mirrored rooms: belts, drills, arms and temple turrets point the other way, and what hangs on walls changes sides; each way is a
// variation, so a tile, of its own [decompiled: DirectionBasedOnVariationCD.GetFlippedVariation, TryFlipWallMountedObjects]
const WAYS = /^(ConveyorBelt|ConveyorBeltSplitter|CrudeDrill|RobotArm|TempleTurret)(Forward|Right|Backward|Left)Entity$/;
const wayTiles = new Map<string, number>(); // "objectID:way" (0 north, 1 east, 2 south, 3 west) -> tile
const wayOf = (g: (typeof GEN_PROPS)[number] | undefined) => (!g ? undefined : g.hang !== undefined ? g.hang : WAYS.test(g.entity) ? g.variation : undefined);
GEN_PROPS.forEach((g, i) => { const w = wayOf(g); if (w !== undefined && !wayTiles.has(`${g.id}:${w}`)) wayTiles.set(`${g.id}:${w}`, GEN_PROP0 + i); });
const flipWay = (w: number, fx: number, fz: number) => ((fx < 0 && w % 2 === 1) || (fz < 0 && w % 2 === 0) ? (w + 2) % 4 : w);
export function mirroredTile(tile: number, fx: number, fz: number, hung = true): number {
  const g = GEN_PROPS[tile - GEN_PROP0], w = fx < 0 || fz < 0 ? wayOf(g) : undefined;
  return w === undefined || (!hung && g.hang !== undefined) ? tile : wayTiles.get(`${g.id}:${flipWay(w, fx, fz)}`) ?? tile;
}
// the way a room's object faces, after mirroring; undefined for things that face you anyway [decompiled: ApplyCustomScene, direction *= flip]
export const mirroredFace = (tile: number, face: number | undefined, fx: number, fz: number): number | undefined => {
  if (!TURNS.has(tile)) return undefined;
  const f = flipWay(face ?? 2, fx, fz);
  return f === 2 && face === undefined ? undefined : f;
};
// the console that wakes S.A.H.A.B.A.R.
// the event terminals: how they look asleep, at work (by the wires that have power) and used up; their middle tile has nothing under it
export const TERMINAL_TILES: Record<number, string> = Object.fromEntries(Object.keys(TERMINALS).map((n) => [SCENE_OBJECT_TILES[n], n]));
export const MATERIALIZER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "EnemySpawnerPlatformEntity");
export const PLATFORM_TILES: Record<number, string> = Object.fromEntries(Object.entries(PLATFORM_MAKES).map(([n, k]) => [SCENE_OBJECT_TILES[n], k]));
export const TERMINAL_WIRES: [string, number, number, [number, number]][] = [["TR", 2.0625, 2, [0.46154, 0.52632]], ["BR", 2.0625, -0.0625, [0.5, 0.53846]], ["BL", -0.0625, -0.0625, [0.53846, 0.53846]], ["TL", -0.0625, 2, [0.53846, 0.52632]]];
export const TERMINAL_FILES = ["eventTerminal_active.png", "eventTerminal_end.png", "eventTerminal_active_emissive.png", "enemySpawnerPlatform_emissive.png", ...TERMINAL_WIRES.flatMap(([w]) => [2, 3, 4].flatMap((i) => [`eventTerminalWire${w}_${i}.png`, `eventTerminalWire${w}_${i}_emissive.png`]))];
for (const t of Object.keys(TERMINAL_TILES)) SPECIAL_USE.add(Number(t));
export const ROBOT_CONSOLE = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === "RobotBossActivatorConsoleEntity");
SPECIAL_USE.add(ROBOT_CONSOLE);
// Portals, and the waypoints with their pictures' names (see portals.ts) [data: PortalEntity 4099, WayPointEntity 6514 and its variations]
const genTile = (e: string) => GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === e);
export const PORTAL = genTile("PortalEntity"), AF_PORTAL = genTile("AFPortalEntity"); // the second has its own look only [decompiled: AFPortal]
// what the hologram pod only makes once that boss is beaten [data: AncientHologramPodEntity prerequisites]
export const POD_NEEDS: Record<string, string> = Object.fromEntries(Object.entries({ azeos: ["BirdBossScanner", "LargeShinyGlimmeringObject"], omoroth: ["OctopusBossScanner", "BaitOctopusBoss"], raakar: ["ScarabBossScanner", "Thumper"],
  druidra: ["HydraBossNatureScanner", "HydraBossNatureBait"], crydra: ["HydraBossSeaScanner", "HydraBossSeaBait"], pyrdra: ["HydraBossDesertScanner", "HydraBossDesertBait"] }).flatMap(([b, l]) => l.map((o) => [ITEM_FROM_OBJECT[o], b])));
export const isPortal = (t: number) => t === PORTAL || t === AF_PORTAL;
export const WAYPOINTS: Record<number, string> = Object.fromEntries([["WayPointEntity", "waypoint"], ["WayPointEntity (NatureForge)", "waypoint_nature_forge"], ["WayPointEntity (SeaForge)", "waypoint_sea_forge"],
  ["WayPointEntity (DesertForge)", "waypoint_desert_forge"], ["WayPointEntity (CrystalForge)", "waypoint_crystal_forge"], ["WayPointEntity (PassageStatue)", "waypoint_passage_forge"], ["WayPointEntity (ExcavationStatue)", "waypoint_excavation_forge"]].map(([e, f]) => [genTile(e), f]));
export const GATES = new Set([PORTAL, AF_PORTAL, ...Object.keys(WAYPOINTS).map(Number)]);
for (const t of GATES) SPECIAL_USE.add(t);
// both drop themselves; what a hit loses against them [data: customLoot, DamageReductionAuthoring]
for (const [e, r] of [["PortalEntity", 30], ["AFPortalEntity", 700], ["WayPointEntity", 850]] as const) Object.assign(PROPS[genTile(e)], { self: true, reduction: r });
// the markers you can put on the map, the pings, and the game's own window sheet with your mark, the Core's and the gravestone's
export const UI_SHEET = "sactx-0-256x128-Uncompressed-ui-549e2db5.png";
export const MAP_FILES = ["map_marker_large.png", "map_marker_small.png", "map_marker_color.png", "ping.png", UI_SHEET];
export const GATE_FILES = [...MAP_FILES, ...MARK_FILES,"portal.png", "portal_effect.png", "waypoint_glow.png", "map_markers.png", "waypoint_core_active.png", "waypoint_core_active_emissive.png", "waypoint_biome_forge_idle_emissive.png", "waypoint_biome_forge_active_emissive.png",
  "waypoint_idle_emissive.png", "waypoint_active_emissive.png", ...Object.values(WAYPOINTS).flatMap((f) => [`${f}_idle.png`, `${f}_active.png`])];
// The tiles' pictures under Christmas snow [data: Art/Tilesets/<set>/Christmas; decompiled: TilesetDataBlock.GetSeasonalRef]: only these
// sets have them. Same layout, so each takes its plain one's place
export const SNOW_TILES: Record<string, string> = {
  "dirt_tileset.png": "dirt_tileset_christmas.png", "stone_tileset.png": "stone_tileset_christmas.png", "darkstone_tileset.png": "darkstone_tileset_christmas.png",
  ...Object.fromEntries(["tileset_Dirt_bigRoot", "tileset_Dirt_ground", "tileset_Dirt_groundSlime", "tileset_Dirt_roofHole", "tileset_Dirt_water", "tileset_Stone_ground", "tileset_DarkStone_ground"].map((f) => [`${f}.png`, `${f}_Christmas.png`])),
};
// A bed has two pictures a side (see refreshCell) and you lie in it four ways, by the way it faces (north, east, south, west): its
// pictures' ending, how many pixels down the tile their feet stand (blanket, pillow), where you are from its south-west tile's corner,
// how many pixels your middle is above that, and how you're turned: feet the way it faces [data: Bed.prefab, its
// OffsetFromEntityDirectionOrVariation, SleepPosition and VisualSleepTransform; BedEntity OccupiableAuthoring; MinerSleepU / R / D]
export const BED_LIE: { pic: string; y: [number, number]; at: [number, number]; up: number; turn: number; flip: number; col: number }[] = [
  { pic: "_up", y: [12, 15], at: [0.5, -0.125], up: -1, turn: Math.PI, flip: 1, col: 0 },
  { pic: "_side", y: [17, 16], at: [1, 0.5625], up: 6, turn: -Math.PI / 2, flip: 1, col: 1 },
  { pic: "", y: [15, 16], at: [0.5, 0.125], up: 6, turn: 0, flip: 1, col: 0 },
  { pic: "_side", y: [17, 16], at: [1, 0.5625], up: 6, turn: Math.PI / 2, flip: -1, col: 1 },
];
{
  const s = SIDEWAYS[BED] = SIDE_TILE0 + BED;
  UPRIGHT[s] = BED;
  ENV_SIZE[s] = [2, 1];
  SEATS[s] = SEATS[BED];
  PAINT_ONE[s] = PAINT_ONE[BED];
  TILE_TO_ITEM[s] = TILE_TO_ITEM[BED];
  PAINT_TILES.add(s); SPECIAL_USE.add(s); TURNS.add(BED).add(s);
}
export const sideArt = (tile: number, file: string, dir: number) => {
  const a = dir === 2 ? undefined : TURN_ART[tile]?.[file], q = a && (dir === 0 ? a[0] : dir === 1 ? a[1] : a[2] ?? a[1]);
  return q ? { file: q[0], pivot: [q[1], q[2]] as [number, number], flip: dir === 3 && !a[2] } : null;
};
// the fire in a furnace, over its picture: while it works, and while finished bars lie in it [data: furnaceFire.asset: active 4 frames
// at 10 fps, done; decompiled: Furnace.SetActiveState / SetOffState]
export const FURNACE_FIRE = "furnaceFire_active.png";
export const furnaceFire = (dir: number, done: boolean) => {
  const a = (dir === 2 ? null : sideArt(FURNACE, "furanceFire.png", dir)) ?? { file: FURNACE_FIRE, flip: false };
  return { file: done ? a.file.replace("_active", "_done") : a.file, flip: a.flip };
};
export const TURN_FILES = [FURNACE_FIRE, ...["", "_up", "_side", "_side2"].map((s) => `furnaceFire_done${s}.png`), "bedPillow.png", "bed_up.png", "bed_side.png", "bedPillow_up.png", "bedPillow_side.png", ...FRONTS, ...new Set(Object.values(TURN_ART).flatMap((a) => Object.values(a).flatMap((v) => v.flatMap((q) => [q[0], emissiveOf(q[0])]))))];
const PAINT_FILES = [...new Set([...PROP_FILES, ...TURN_FILES, ...Object.values(PAINT_ONE)].flatMap((f) => PAINTED_ART[f]?.[1] ?? []))].filter(Boolean); // furniture in its painted colours
export const METEOR_CRACKS = [1, 2, 3].map((n) => `meteorCracks_crack${n}.png`);
export const SHOT_GLOW_FILES = [...new Set(Object.values(SHOT_GLOW).flatMap((s) => (s.glow ? [s.glow[0]] : [])))];
export const OPTIONAL_FILES = ["SlimeBossScene.asset", "hartcore_special_tileset_emissive.png", "mount_icons.png", ...FIRST_FILES, ...SHOT_GLOW_FILES, ...ROLE_FILES, ...MAP_FILES, "rainbow_swipes_0.png", "TorchFire.png", "tileset_LarvaHive_ground.png", "tileset_Turf_ground.png", ...FILTER_LIGHTS, ...METEOR_CRACKS, "instrument_ui.png", "colorpicker_filtering_icon.png", "colorpicker_filtering_silhouette_icon.png", "eraser_icon.png", "ui_clear_filter_1_01.ogg", "biome_title_icons.png", "StunEffect.png", ...PIC_FILES, ...AMBIENCE_FILES,...HAUNTED_FILES, ...FOE_FILES, "electricProjectile_idle.png", "falling_rock.png", "lava.png", "lava2.png", "AbstractOverlay1.png", ...Object.values(LIT_FILES), ...BLAST_SHINE,...WORM_PICS.filter((f) => /^(nilipede|serpent|amoebaWorm)/.test(f)), ...NEWER_FILES, ...LATER_SHEETS, ...KART_FILES, ...LATE_PROP_FILES, ...ENDING_FILES, ...TERMINAL_FILES, "aim_0.png", "aim_Outline_0.png", ...GATE_FILES, ...Object.values(SNOW_TILES), "pausemenu_list_icon.png", "I2Languages.asset", "loading_icon.png", "seasonal_merchant_ui.png", "snowballProjectile.png", ...new Set(Object.values(SEASON_SKINS).flatMap((s) => Object.values(s).map((v) => v[0]))), "scatterGrenade_pulse.png", "stunGrenade_spin.png", ...OFFHAND_FILES, ...LOOK_FILES, ...TURN_FILES, ...PAINT_FILES, ...SLIDE_FILES, ...WAKE_FILES, ...VEHICLE_FILES, ...NET_FILES, ...DUMMY.files, ...BELT_FILES, ...DRILL_FILES, ...ARM_FILES, ...Object.values(SOUND_FILES), ...MUSIC_FILES, ...MENU_FILES, ...CHARACTER_DATA_FILES, ...ENV_FILES,
  // the rooms (see scenes.ts): their data files, the data files of the objects in them (for their
  // data addresses) and the new props' sprites
  ...SCENE_FILES, ...Object.keys(SCENE_OBJECT_TILES).map((n) => `${n}.asset`), ...PROP_FILES, ...SHADOW_FILES, ...CREATURE_FILES, ...CREATURE_GM_FILES, "flash_0.png", "sactx-0-2048x1024-Uncompressed-particles-23508630_0.png", "larva_attack.png", "larva_attack_side.png", "larva_attack_up.png",
  ...["Head", "Body", "Tail"].flatMap((p) => Array.from({ length: p === "Body" ? 6 : 11 }, (_, i) => `starGrub${p}${i ? "_" + i * 18 : ""}.png`)),
  ...Object.keys(SCENE_SPAWNS).map((n) => `${n}.asset`), ...GHORM_FILES, ...HIVE_FILES, ...MALUGAZ_FILES, ...KING_FILES, ...SLIME_FILES, ...OMOROTH_FILES, ...RAAKAR_FILES, ...NIMRUZA_FILES, ...COMMANDER_FILES, ...SAHABAR_FILES, ...HYDRA_FILES, ...WORM_FILES, ...SOUL_FILES, "soul_ui.png", ...RIG_FILES, ...AZEOS_FILES, ...new Set(Object.values(BOSS_GM)), ...MERCHANT_FILES,
  // the dungeons (see worldgen/dungeons.ts): prefabs, spawn templates and their hand-built rooms
  ...DUNGEON_FILES,
  // the stone-brick wall's sheet and master sheet [data: Art/Tilesets/BaseBuildingStone]
  "tileset_BaseBuildingStone_wall.png", "paintable_brown_tileset.png", "tileset_BaseBuildingStone_fenceShadow.png", "tileset_BaseBuildingBrown_fenceShadow.png", "decoration2.png",
  "wood_arrow_projectile.png",
  "tileset_glass.asset", "decoration_glass.png", "decoration_glass_normal.png", "tileset_Glass_wall.png", "tileset_Glass_wall_normals.png", "glassDestroy.ogg",
  // the rooms' floors, bridges and rugs in the other building tilesets (same layer layout as wood)
  ...Object.values(LOOSE_SHEETS), ...BUILD_WALLS.flatMap(([, n, m]) => [`tileset_${n}_wall.png`, m]), ...FENCE_SETS.flatMap(([, m, n]) => [m, `tileset_${n}_fenceShadow.png`]),
  ...Object.values(BUILD_SET_NAMES).flatMap((n) => ["floor", "bridge", "rug"].map((k) => `tileset_${n}_${k}.png`)),
  ...SHOT_SHEETS, "fireBig_idle.png", "minion_count_icon.png", "largeBomb.png", ...FISHING_FILES,
  // the particle effects' textures (see particles.ts) [data: Resources/puffs]
  ...PARTICLE_TEXTURES];
// The other plants that shake as you walk through them: [volume, sound] [decompiled: OnPlayerTriggerEnter of Mushroom, Plant, Fern,
// MossPlant, TallCrystalGrass, BarnacleGrass, WaterReed; all at pitch 1.15 +-0.125]
export const BRUSH_SFX: Record<number, string[]> = Object.fromEntries(GEN_PROPS.flatMap((g, i) => (/^(Tall|Small)BarnacleGrassEntity/.test(g.entity) ? [[GEN_PROP0 + i, ["barnacleBrush"]]]
  : /^(Small)?FeatherTree(Cyan)?Entity/.test(g.entity) ? [[GEN_PROP0 + i, ["featherBrush", "featherBrush2"]]] : []))); // [decompiled: BarnacleGrass, FeatherTree.TreeImpactByEntity]
// Feather trees light up when brushed past [decompiled: FeatherTree.AnimateLights; data: FeatherTree / SmallFeatherTree prefabs]: the light's
// colour (times its picture's average, as in propsData.ts emit) and how long it lasts. Before that their light is off
export const FEATHER_LIGHT: Record<number, { c: number[]; time: number }> = Object.fromEntries(GEN_PROPS.flatMap((g, i) => {
  const m = /^(Small)?FeatherTree(Cyan)?Entity/.exec(g.entity);
  const c = m?.[2] ? [0.05, 0.09899, 0.1] : [0.1125, 0.05, 0.075];
  return m ? [[GEN_PROP0 + i, { c: c.map((v) => v * 0.25726), time: m[1] ? 4 : 5 }]] : [];
}));
// how far up the light is at 0..1 of that time [data: lightAnimationCurve]
export function featherCurve(u: number): number {
  const [a, b] = u < 0.28364757 ? [[0, 0, 2.5776985], [0.28364757, 0.977544, -0.0048533217]] : [[0.28364757, 0.977544, -0.0048533217], [1, 0, -0.17194441]];
  const d = b[0] - a[0], s = Math.min(1, Math.max(0, (u - a[0]) / d)), s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * a[1] + (s3 - 2 * s2 + s) * d * a[2] + (3 * s2 - 2 * s3) * b[1] + (s3 - s2) * d * b[2];
}
// how bright its tips are, from 0.05-0.2 at rest to 4-5, a little different for each tree [data: glowingTipsMinRange, glowingTipsMaxRange;
// approximation: that is linear light, so as a factor on the picture's own colours it is its 2.2th root, 0.26-2.1]
export function featherTips(x: number, y: number, up: number): number {
  const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, lo = 0.05 + 0.15 * h;
  return (lo + (4 + h - lo) * up) ** (1 / 2.2);
}
export const BRUSH_PAST: Record<number, [number, string]> = {
  [MUSHROOM]: [0.2, "plop"], ...Object.fromEntries([...PLANTS].map((t) => [t, [0.2, "grassImpact"]])),
  ...Object.fromEntries(Object.entries(SCENE_OBJECT_TILES).filter(([n, t]) => typeof t === "number" && /^(Fern|MossPlant|TallCrystalGrass|BarnacleGrass|WaterReed)Entity/.test(n)).map(([n, t]) => [t, [n.startsWith("WaterReed") ? 0.3 : 0.2, "grassImpact"]])),
};
for (const t of [COLLECTOR.tile, ...ARM_TILES.keys()]) if (!FARM_ARM_TILES.has(t)) SPECIAL_USE.add(t); // machines with a filter (src/filter.ts)
