import { Application, ColorMatrixFilter, Container, Filter, GlProgram, Graphics, MeshSimple, Rectangle, RenderTexture, Sprite, Text, Texture, UniformGroup, type Mesh } from "pixi.js";
import { glows, gpuWaves, makeWater, matOf, SIM_H, SIM_W, WAKE, type Water, WATER_MATS, waterAlbedo } from "./water";
import { type Catch, Fishing, FISHING, fishingNeeded, fishingTables, rodPose } from "./fishing";
import { BEAMS, CHAOS_SHOTS, isBait, LOCKED_CHESTS, LOOSE_SHEETS, INSTRUMENT_NAME, SHEETS, SHEET_REACH, SHEET_STAND, LOCKED_TILE, MANA, RODS, SINKER_SHEET, sinkerRect, WALL_CHEST, WALL_CHEST_CHANCE, type Ranged } from "./config";
import { CREATIVE_CATS } from "./creativeData";
import { CRITTER, critterOf, CRITTERS, inNet, isCritter, pickCritter } from "./critters";
import { BOAT_FRAMES, boatStep, CART, cartStep, type Dir, dirOf, KART, KART_FILES, KART_SHADOW, type Kart, kartDir, kartFace, kartFrame, kartStep, LIFT, newKart, VEHICLE_FILES, VEHICLES } from "./vehicles";
import { PROP_LIGHTS, STATION_LIGHT } from "./config";
import { CROP_ART, EXTRACT, MACHINE_ART, MACHINES, RARE_CROP, RARE_PLANT_CHANCE } from "./config";
import { GEN_SFX, GEN_TILE_SFX } from "./soundsData";
import { SFX, creatureSfx, tileSfx, itemTileSfx, rootSfx, ROOT_KINDS, GRAVE_SFX, TILE_SOUND, MACHINE_SOUND, FIREWORKS, type FireworkSpec, COLLECTOR, faceFile, FLAMER, TURNS, TURRET, TURRET_TILES } from "./config";
import { GEN_CROPS, type GenCrop } from "./cropsData";
import { AREA_TOOLS, BUCKET, BUCKET_OF_WATER, BUCKET_WATER, CANS, FARM_ARM_TILES, LARGE_CAN, PLANT_CROP, SPRINKLER } from "./config";
import { skillXpForLevel, cookDish, isIngredient, ITEM_OBJECT, POUCHES, ARM_TILES, SPLIT_TILES, BELT_TILES, DIR_TILES, DRILL_TILES, EXPLOSIVE_WALLS, INSTRUMENT_OF } from "./config";
import { ARM, ARM_AT, ARM_FILES, armPose, FARM_ARM_AT, farmPose, splitDir, stash, BELT, BELT_FILES, beltCarry, beltFile, beltPush, beltVariant, DIRS, DRILL_FILES, DRILLS, drillSheet, NOTE_KEYS, noteSound } from "./automation";
import { type Hole, makeSunBeams } from "./sunbeams";
import { BUILD_ART0, BUILD_ITEMS, BUILD_ITEM_OF, BUILD_WALLS, ENV_FILL_SOFT, FENCE_SETS, DOOR_ITEMS, DOORS, HANG_TILES, isGlass, glassOf, paintedGlass, PAINT_BRUSH, PAINT_PUFF, GLASS_SMELTER, GLASS_BENCH, GLASS_COLORS, paintedWall, paintedSet, plainSet,
  FIRE_STATIONS, STATION_SMOKE, STATION_INFO, HELD_GEAR, GLOW_COLOR, GLOW_OF, SHOT_SHEETS, LATER_SHEETS, SWING_SHEETS, SHARD_SHOT, SHOCK_SHOT, ORB_SHOT, SWINGS, type Gear } from "./config";
import { type GlassArt, lightTile, makeGlassArt } from "./glass";
import { doorFacing, footprint, placeAnchor, SIDES, wallSide } from "./placing";
import { ROOF_COOLDOWN, ROOF_SIZES, roofCorner, toggleRoof } from "./roofing";
import { DUNGEON_ENEMIES, GEN_ITEM_INFO, ITEM_OF_OID } from "./config";
import { GEN_PROPS } from "./propsData";
import { charge, exitOf, type Gate, type GateSave, glow as gateGlow, isOn, middle, newGate, RISE, saveGate, stepGates, useAnswer, WAITS } from "./portals";
import { MiniView, PIECE, WorldMap } from "./worldMap";
import { MAP_COLORS } from "./mapColors";
import { FIGURINES, MATERIALIZER, ROOM_MERCHANTS, ECHO_MAPS, GATE_FILES, GATES, MARK_ART, MARK_FILES, PORTAL, SNOW_TILES, WAYPOINTS } from "./config";
import { blocked, DASH_TIME, hookCurve, hookTime, hookTo, OFFHAND_WORDS, OFFHANDS, SHIELD, teleportTo } from "./offhand";
import { CORE_WAKES, FACE as GW_FACE, GLOW_AT, LOWER, lowerGlow, lowerLeft, lowerShake, lowerSmoke, nearGlow, topPiece, wrapText } from "./greatWall";
import { HOVER_COLOR, HOVER_WIDTH, hoverLines, range as spread, readWords, say, type HoverLine } from "./hover";
import { GROUND_TO_WALL, groundOf, ITEM_LOOK } from "./config";
import { CASTS, COMBINE, DISHES, dishOf, GREAT_WALL, randFromIndex, SEASON_TABS } from "./config";
import { BED_CHECK, BED_LEASH, Merchant, MERCHANT_FILES, ROWS, type MerchantHost, type MerchantSave, PLAYER_CLEAR, TALK_REACH, VOICES, coinValue, detectRoom, type Worth } from "./merchants";
import { BUY_MULT, CANT_SELL } from "./merchantsData";
import { seasonNow } from "./season";
import { FPS, gameKey, keyName } from "./prefs";
import { AIM_FILES, aimRamp, cursorRamp, recolour } from "./cursors";
import { makePost } from "./postFilter";
import { SEASON_LOOT, SEASON_SKINS } from "./seasonData";
import { wrap as wrapPx } from "./menuUI";
import { BURN, C as PC, canTake, freePoints, hasTalent, newCard, Pet, PET_MAX, PET_RANGE, PET_RESET, PET_SLOT, PET_STUN, type PetCard, petDamage, petEffect, petHit, type PetHost, petLevel, petSums, petXpFor, petXpFrom, PETS, spentPoints, talentType, talentValue } from "./pets";
import { PET_POOLS, PET_TALENTS } from "./petsData";
import { DISH_COLORS, FOOD_COLORS, FOOD_ROWS } from "./foodData";
import { SKILL_TALENTS } from "./talentsData";
import { MINION_DEFS, PET_DEFS, PET_OF, TOMES, TREATS } from "./config";
import { STORM, swingBox, swingDamage, TRAIL_HIT, trailOf, TRAILS, chained, chainFrom, CHAIN_REACH, CURSE_BURST, CURSE_CLOUD, type Flight, SIPHON, speedAt, STACKS, Stacks, type StackKind } from "./laterWeapons";
import { MINION_SOUNDS, GHOST, poisonOf, RAYS, burnOf, CURSE, FIRE_FLOOR, heldBack, Minion, minionBase, minionCost, minionDig, type MinionHost, MINIONS, TOME } from "./minions";
import { GEN_ITEMS as ALL_ITEMS } from "./itemsData";
import { setWallDown } from "./worldgen";
import { WORN_LOOKS } from "./looksData";
import { PAINTED_ART } from "./paintData";
import { POT_PLANT } from "./holdersData";
import { EVENT_FX, type EventFx } from "./creaturesData";
import { RUIN_KART, SMASHED, BRUSH_PAST, SURE_LOOT, wallLoot, moreText, SMALL_ICONS, GEN_PROP0, BOSS_LARVA_RING, LATER_ORE, NAT_MASTER, COVER_TILESETS, NAT_ARTS, NAT_ART0, ELEC_BY_TILE, ACTION_DELAY, AIR, ANVIL, ARMOR, DURABILITY, DUR_BAR, SALVAGE, GEAR_LEVEL, SALVAGE_RECIPES, SALVAGE_UI, ASSETS_KEY, AUTOSAVE_SECONDS, BASE_MAX_HP, BASE_SPEED, BOSS_AGGRO_TILES, BOSS_AGGRO_HURT_TILES, BOSS_CALM, BOSS_HOME_REST, BOSS_JUMP, BOSS_LEASH_TILES, BOSS_ENRAGE, BOSS_HP, BOSS_LEAP_DAMAGE, BOSS_LOOT, BOSS_REGEN, CHEST, CHUNK, CHUNK_PX, CORE, ENEMY, ENEMY_HEAL_DELAY, ENEMY_REGEN, type EnemyKind, FIST_DAMAGE, FLECK, FLOOR_TINT, FURNACE, GROUND_SLIME_SLOW, FONTS, STATUES, STATUE_BASE_OFFSET, STATUE_GROUND_OFFSET, CORE_WAYPOINT, BODY_OFFSET_Y, PLACE_ITEM_OFFSET, PLAYER_ANIM, keyAt, ITEM_FROM_OBJECT, ITEM_ICONS, ITEM_LABEL, UI_LAYOUT, UI_SPRITES, ITEM_TO_TILE, LOOT, MAX_ENEMIES, MAX_HUNGER, MINING_XP_MIN_DAMAGE, MUSHROOM, NO_SPAWN_NEAR_CORE, PICKAXES, PICKUP_TILES, PLAZA_TINT, REACH, RECIPES, REGEN, RESPAWN_SECONDS, ROOT, ROOT_HP, WALL_REDUCTION, WATER, type Recipe, START_FOOD, STARVING_BELOW, SWING_TIME, SWORD_INTERVAL, STATUE_GLOW_SECONDS, SLOW_ON_HIT, SLOW_ON_HIT_SECONDS, HIT_DELAY, MELEE_HITBOX, FIST_BOX, type MeleeHitbox, AIM_MAX, AIM_DEFAULT, AIM_ANGLE, BOSS_BODY_R,type Station, TILE, TILE_BASE_DAMAGE, TILE_TO_ITEM, TINBENCH, TORCH, WALL_HP, WANDER, WELL_FED_AT, WORKBENCH, armorReduce, isBlocking, isSolid, rollDamage, rollSpread, skillLevelFromXp, wallSetOf, ROOT_SEED_CHANCE, SHROOM_CHARGE, PLACED_HP, WALL_REGEN_DELAY, CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL, CRATES, PLANTS, COPPER_BOULDER, GIANT_MUSHROOM, ENV_FILL, ENV_SIZE, ENV_FILES, COPPERBENCH, WEAPON_DAMAGE, HOES, HOE_COOLDOWN, WATER_CAN_COOLDOWN, WATER_CAN_MAX, WATER_PER_USE, WATERED_SECONDS, SEED_STAGE_SECONDS, PLANT_STAGE_SECONDS, PLANT_HIGHEST_STAGE, SEED_PLANT,
  UPGRADE_UI, gearAt, heldGearAt, weaponAt, pickAt, toolDamageAt, digAt as shovelAt, STONE_TURRET, STONE_TURRETS, PLATFORM_TILES, CHARGES, VENDING, VENDING_STOCK, LOCKED_DOOR, OPENED_DOOR, EMITTERS, inZone, LATE_PROP_FILES, TERMINAL_FILES, CRYSTAL_METEOR, METEOR_ROCK, TERMINAL_TILES, TERMINAL_WIRES, COOKINGPOT, FURNACE_AFTER, SEEKER, STATION_GLOW, ALCHEMY, STATIONS, STORAGE, TINANVIL, GLURCH_CHEST, CATCH_TIME, CATCHER, DRESSER, MAP_TABLE, MIRROR, SPECIAL_USE, ROBOT_CONSOLE, SEATS, SIT_TIME, SLEEP, HIVE_WALL, SETS, SET_GEAR, SET_OF, setsOn, SIDEWAYS, BED_LIE, upright, PAINT_TILES, PAINT_ONE, ONE_PIC, TURN_ART, TURN_FILES, sideArt, SIGN, SIGN_MAX, HOLDER_OF, holderTakes, CHEST_KINDS, type CondKind, type Cond, WEAPONS, BOMBS, BOMB_FUSE, GRENADE, CAST_BAR, PLANT_SHAKE, CAMERA_SHAKE, WOBBLE, curveAt as unityCurve, STUN_SECONDS, PROJECTILE_LIFE, CRIT_MULT,
  POTIONS, POTION_COOLDOWN, consumeConds, COOK_TIME, labelOf, iconKeyOf as plainKeyOf,
  HOLE, WOODDOOR, FENCE, WOODSPIKES, SPIKES, BED, DIGSPOT, FLOOR_WOOD, BRIDGE_WOOD, FLOOR_ITEM, GROUND_HP, GROUND_ITEM, SHOVELS,
  SPIKE_DAMAGE, SPIKE_COOLDOWN, DIGSPOT_LOOT, SCENE_SPAWNS, SLIME_JUMP, type EnemySpec } from "./config";
import type { CreatureAnim, CreatureStrip } from "./creaturesData";
import { loadLootTables, loadObjectIds, lootLoaded, objectIdOf, rollLoot } from "./loot";
import { type BitFont, drawText, loadFont, texA, textWidth } from "./font";
import { bossSites, bossSpots, BOSS_POS, WORLD_SEED, CREATIVE, setCreative, setBundlesOff, setSeed, generate, setWorldGenData, setEnvTable, wallGrassAt, envMarkerAt, FIREFLIES, ENV_JELLYFISH, zoneOfEmitter, usingGameGenerator, territoryKindAt, territoryRoll, inStartRoom, isGroundSlime, isPlaza, rnd, roomAt, setStartScene, setupWorld, startCell, START, zoneOf, setScenes, SCENES, scenesNear, sceneAt, dungeonEnemyAt, dungeonCount, envCreatureAt, ENV_FISH } from "./worldgen";
import { CREATURE_BY_ID, GEN_TILE_BY_ENTITY, PROPS, PROP_FILES, SCENE_FILES, SCENE_OBJECT_TILES, BUILD_SET_NAMES, emissiveOf } from "./config";
import { groundSlimeSet, SPECIAL_SLIME, groundTileset, natOreAt, territoryCover, gameTopAt, gameBiomeAt, genCell, roofHoleAt, sceneGround, isChrysalis, sceneLootAt, prepareWorld, missingObjects, wireAt as genWireAt } from "./worldgen";
import { respawnRules, ruleMatches } from "./envspawn";
import { AZEOS, AZEOS_FILES, Azeos, BigSlime, IGNEOUS, IVY, MORPHA, OMOROTH, OMOROTH_FILES, Omoroth, RAAKAR, RAAKAR_FILES, Raakar, SLIME_FILES, BOSS_GM, type Boss, type BossHost, type BossSave, GHORM, GHORM_FILES, Ghorm, HIVE, HIVE_FILES, HiveMother, KING, KING_FILES, KingSlime, MALUGAZ, MALUGAZ_FILES, Malugaz, type Mob, ghormRing } from "./bosses";
import { COMMANDER, Commander } from "./commander";
import { playEnding } from "./ending";
import { COMMANDER_FILES } from "./commanderData";
import { NIMRUZA, NIMRUZA_FILES, Nimruza } from "./nimruza";
import { SAHABAR, SAHABAR_FILES, Sahabar } from "./sahabar";
import { URSCHLEIM, Urschleim } from "./urschleim";
import { pad, padSign, rumble, setPadHost, startPad } from "./gamepad";
import { HYDRAS, HYDRA_FILES, Hydra, type HydraKind } from "./hydra";
import { BURROW, newSnake, record, SNAKE, snakeStep, type Snake, WORM_FILES, Worm, wormFacing, wormFollow, wormLook } from "./worm";
import { NILIPEDE } from "./wormData";
import { SOUL, SOULS, SOUL_FILES, SoulOrbs, SoulPowers, coreAdvice, wayTo } from "./souls";
import { RIG_FILES } from "./rigData";
import { URandom } from "./scenes";
import { canUpgrade, levelOf, MAX_LEVEL, upgradeCost, upgradeSound } from "./upgrade";
import { CORNERS, IMMUNE, KILL_REACH, LOOT as TERMINAL_LOOT, POWER, Platform, Terminal } from "./terminal";
import { update as elecUpdate, connFor, newConn, powered as elecPoweredConn, BY_DIR, type Conn } from "./electricity";
import { propLook, randomFromIndex } from "./scenes";
import { parseAddress, parseStartScene, TILESET_ALIEN, TILESET_STONE } from "./startscene";
import { type SaveData, dbDelete } from "./db";
import { loadParams, openSaves, PARAM_NAMES, permaKill, readGame, resetWorld, writeGame, type CharacterType } from "./saves";
import { applyWorldMode, DEATH_DURABILITY, graveFrom, modeScale, roundEven, tilesPerFood } from "./modes";
import { bitmapOf, ensureAssets, onBitmap } from "./assets";
import { HOURGLASS, type WorldLoading, worldLoading } from "./loading";
import { quitToMenu, showMenu, showPause } from "./menu"; // (and the magic mirror's screen)
import { Hints, WAKE_CUES, WAKE_LENGTH, introOver, playIntro, swirlColor, wakeAt } from "./opening";
import { Particles } from "./particles";
import { kindShadow, loadShadows, placeShadow, type ShadowSprite, shadowSprite, tileBoxes, tileEntity, tileShadows } from "./shadows";
import { NO_SHIFT } from "./noShiftData";
import { GEN_GROUNDS, GEN_WALLS } from "./itemsData";
import { chaseMove } from "./chase";
import { clearLine, nextStep } from "./path";
import { cornerShift, hivePulse } from "./wallShape";
import { BUILD_WALL0, NAT_WALL0, WOODWALL } from "./config";
import { SHADOWS } from "./shadowsData";
import { CLAY_POT, BUSH, TALL_GRASS, HIVE_GROWTH, NATURE_BONES, LARVA_MELEE } from "./config";
import { PARTICLE_TEXTURES } from "./particleTextures";
import { droppedPose, PICKUP_DELAY, PICKUP_NEAR, pickupStep, REENTER } from "./droppedItem";
import { prefs } from "./prefs";
import { heardLog, initSound, loopSounds, musicDeck, musicNow, musicVolume, play, sfx, sound, startSound, toggleMusic } from "./sound";
import { CATTLE, DUMMY, type Dummy, dummyDps, dummyHit, dummySwing, fullAt, HERD, isCattle, KELP_FOOD, LEASH, looksForFood, moodOf, MOUNT_OF, newDummy, partRank, PLANT_FOOD, reachAnimal, readyToBreed, RIDE, riderRank, SADDLE, seatLift } from "./livestock";
import { NET, NET_BAIT, NET_FILES, NET_PARTS, netCovers, type NetSave, netStep, newNet } from "./nets";
import { type Area, Music, PLACE_HALF, PLACES, ROSTERS } from "./music";
import { buildCharacter, buildClothesGlow } from "./character";
import { type SigTable, type TileSet, buildTileSet, pickTile, sliceSheet, tileSignature } from "./tiles";
import { type LayerLut, lutTexture, maskOf, parseTilesetLayers, simpleLayer, quadRand } from "./tilesetLayers";
import { AREA_H, AREA_W, LIGHT_RANGE, MAX_EMITTERS, PugLighting, type PugEmitter, type PugLight, type PugQuad, type PugSprite, TALL, TILES_H, TILES_W } from "./pugLighting";

// Average color of a texture's pixels (sRGB 0-255; see-through pixels count as black, which is what
// shows behind them). Used as the surface color (albedo) the lighting bounces off.
const albedoCache = new Map<number, [number, number, number]>();
let albedoCanvas: CanvasRenderingContext2D | null = null;
function texAlbedo(tex: Texture): [number, number, number] {
  const hit = albedoCache.get(tex.uid);
  if (hit) return hit;
  let out: [number, number, number] = [0, 0, 0];
  const res = tex.source?.resource as CanvasImageSource | undefined;
  const f = tex.frame;
  if (res && f.width >= 1 && f.height >= 1 && tex !== Texture.EMPTY) {
    albedoCanvas ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const g = albedoCanvas!;
    const w = Math.ceil(f.width), h = Math.ceil(f.height);
    g.canvas.width = w;
    g.canvas.height = h;
    g.clearRect(0, 0, w, h);
    try {
      g.drawImage(res, f.x, f.y, f.width, f.height, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      let r = 0, gg = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; r += d[i] * a; gg += d[i + 1] * a; b += d[i + 2] * a; }
      const n = d.length / 4;
      out = [r / n, gg / n, b / n];
    } catch { /* not drawable: leave black */ }
  }
  albedoCache.set(tex.uid, out);
  return out;
}
// albedo of a tile as drawn: its floor or wall art times its tint, or the water's colour
function tileAlbedo(tx: number, ty: number): [number, number, number] {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = chunks.get(`${cx},${cy}`);
  const DIRT_FLOOR: [number, number, number] = [209, 152, 126];
  if (!c || !c.root) return DIRT_FLOOR;
  const i = (ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK);
  const sp = c.sprites[i];
  if (!sp) return DIRT_FLOOR;
  const a = texAlbedo(sp.texture), t = sp.tint;
  let r = a[0] * ((t >> 16) & 255) / 255, g = a[1] * ((t >> 8) & 255) / 255, b = a[2] * (t & 255) / 255;
  if (c.data[i] === WATER) [r, g, b] = waterAlbedo(waterTsAt(tx, ty));
  return [r, g, b];
}

let CHAR_ID = "default"; // the picked character's guid
// ---------- Editable chunk store ----------
type Chunk = {
  key: string;
  cx: number;
  cy: number;
  data: Uint16Array;
  root: Container | null;
  sprites: MeshSimple[];
  ore: Container | null;
  decor: Graphics | null;
  faces: Container | null;
  props: Map<number, Sprite>;
  overlays: Map<number, MeshSimple>; // ground slime drawn over the floor
  torches: Map<number, { base: Sprite; flame: Sprite }>;
  topMeshes: Map<number, MeshSimple>; // this chunk's wall tops, inside depthLayer
  oreTops: Map<number, MeshSimple>; // the ore on them
  glass: Map<number, Sprite[]>; // glass walls, inside depthLayer
  boxes: Map<number, number[][]>; // what blocks light in its objects: [west, north, east, south, top] in tiles
  shadows: Map<number, { id: number; sprs: Sprite[] }>; // the ground shadows under its objects, inside depthLayer
  under?: Container | null; // the cliffs under the water's surface
  waterBox?: Container | null; // the water's surface, one mesh for each kind of water (see water.ts)
  waterDirty?: boolean; // its water changed and has to be built again
};
const chunks = new Map<string, Chunk>();
const edited = new Set<string>();
let savedChunks: Record<string, Uint8Array | Uint16Array> = {};

function getChunk(cx: number, cy: number): Chunk {
  const key = `${cx},${cy}`;
  let c = chunks.get(key);
  if (!c) {
    let data: Uint16Array;
    if (savedChunks[key]) {
      // (saves from before tile numbers went past 255 hold bytes; the values carry over)
      data = new Uint16Array(savedChunks[key]);
      edited.add(key);
      // (a stretch of the Great Wall saved before it was lowered)
      if (wallIsDown) for (let i = 0; i < data.length; i++) if (data[i] === GREAT_WALL) data[i] = generate(cx * CHUNK + (i % CHUNK), cy * CHUNK + Math.floor(i / CHUNK));
    } else {
      data = new Uint16Array(CHUNK * CHUNK);
      for (let y = 0; y < CHUNK; y++)
        for (let x = 0; x < CHUNK; x++)
          data[y * CHUNK + x] = generate(cx * CHUNK + x, cy * CHUNK + y);
    }
    seedSceneGround(cx, cy);
    c = { key, cx, cy, data, root: null, sprites: [], ore: null, decor: null, faces: null, props: new Map(), overlays: new Map(), torches: new Map(), topMeshes: new Map(), oreTops: new Map(), glass: new Map(), boxes: new Map(), shadows: new Map() };
    chunks.set(key, c);
  }
  return c;
}
function getTile(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = getChunk(cx, cy);
  return c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)];
}
// Floors and bridges laid on the ground ("tx,ty" -> FLOOR_WOOD / BRIDGE_WOOD), saved with the world
// how far each tile corner is pushed (see shiftOf), remembered until a tile, floor or rug changes
const cornerCache = new Map<number, [number, number]>();
class LaidMap extends Map<string, number> {
  set(k: string, v: number) { cornerCache.clear(); return super.set(k, v); }
  delete(k: string) { cornerCache.clear(); return super.delete(k); }
}
const floors = new LaidMap();
// What hangs on a wall over a tile that already holds something, over water or over a hole ("tx,ty" -> its tile). On a free
// tile it is the tile itself; setTile moves it here and back [decompiled: PlacementHandler.CheckEntityIsBlockingPlacement]
const hungOver = new Map<string, number>();
const isHung = (t: number) => PROPS[t]?.hang !== undefined;
const hungViews = new WeakMap<Chunk, Map<number, { id: number; sprs: Sprite[] }>>();
function dropHungView(c: Chunk, i: number) {
  hungViews.get(c)?.get(i)?.sprs.forEach((s) => s.destroy());
  hungViews.get(c)?.delete(i);
}
function updateHung(c: Chunk, tx: number, ty: number, i: number) {
  const id = hungOver.size ? hungOver.get(`${tx},${ty}`) : undefined, old = hungViews.get(c)?.get(i);
  if (old?.id === id) return;
  dropHungView(c, i);
  const parts = id === undefined ? undefined : ENV_VIEW[id]?.parts;
  if (id === undefined || !parts || !c.root || !parts.every((p) => p.tex ?? envTex[p.files[0]])) return;
  const sprs: Sprite[] = [], paint = PAINT_TILES.has(id) && !PAINT_TILES.has(c.data[i]) ? paints.get(`${tx},${ty}`) ?? 0 : 0;
  for (const p of parts) {
    const base = p.tex ?? (paint ? paintedTex(p.files[0], paint) : undefined) ?? envTex[p.files[0]];
    const fw = p.rect ? p.rect[2] : p.frameW ?? (p.frames ? Math.floor(base.width / p.frames) : base.width), fh = p.rect ? p.rect[3] : base.height;
    const s = new Sprite(p.rect ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x + p.rect[0], base.frame.y + base.height - p.rect[1] - p.rect[3], fw, fh) })
      : fw !== base.width ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x, base.frame.y, fw, fh) }) : base);
    const pv = p.pivots?.[p.files[0]] ?? p.pivot, x = (tx + 0.5 + p.x) * TILE, left = Math.round(p.flipX ? x - (1 - pv[0]) * fw : x - pv[0] * fw);
    if (p.flipX) s.scale.x = -1;
    if (p.alpha) s.alpha = p.alpha;
    s.position.set(p.flipX ? left + fw : left, Math.round((ty + 0.5 - p.y - p.z) * TILE - (1 - pv[1]) * fh));
    s.zIndex = depthOfTile(ty) - 0.05 + sprs.length * 0.001; // behind what stands on the tile
    (p.unlit ? propEmisLayer : depthLayer ?? c.root).addChild(s);
    sprs.push(s);
    const strip = !p.rect && p.frames && p.frames > 1 && !p.frameW ? p.frames : 0, et = (p.emissive ?? ENV_VIEW[id]!.emissive) ? envTex[emissiveOf(p.files[0])] : undefined;
    if (strip && p.anim) propPlays.add({ spr: s, fps: p.anim.fps, at: 0, frames: stripOf(base, strip, fw) });
    if (et) {
      const e = new Sprite(strip ? stripOf(et, strip, fw)[0] : et);
      if (strip && p.anim) propPlays.add({ spr: e, fps: p.anim.fps, at: 0, frames: stripOf(et, strip, fw) });
      e.scale.x = s.scale.x;
      e.position.copyFrom(s.position);
      e.blendMode = "add";
      propEmisLayer.addChild(e);
      sprs.push(e);
    }
  }
  if (!hungViews.has(c)) hungViews.set(c, new Map());
  hungViews.get(c)!.set(i, { id, sprs });
}
// doors standing open ("tx,ty"); a door is closed until used [decompiled: TriggerSetVariationSystem toggles
// the door's variation to variationToToggleTo (WoodDoorEntity 0 -> 1) on the use interaction]; saved
const doorOpen = new Set<string>();
// Enemies stay in the world when you walk away [decompiled: enemies are ordinary entities saved with
// the world, not despawned]: an enemy whose chunk unloads is kept here ("cx,cy" -> enemies) and put
// back when the chunk loads again. Saved with the world.
type StashedEnemy = { kind: EnemyKind; x: number; y: number; hp: number; aggro: boolean; kept?: boolean; food?: number; meals?: number; called?: string; noBreed?: boolean };
const enemyStash = new Map<string, StashedEnemy[]>();
// chunks whose world-generation enemies have been placed (once per chunk)
const enemyPopulated = new Set<string>();
// Respawning [decompiled: SpawnEnvironmentObjectsPeriodicallySystem]: the game visits one 16x16
// area at a time so that every area of every generated 64x64 submap comes up once per 900 s, and
// spawns there only if no player is within 200 tiles of the area's corner. areaLastNear holds, for
// each 16x16 area (game coordinates, "ax,az") of a populated chunk, the world time the player was
// last within 200 tiles; respawns owed while away are counted in areaPending and run once the
// area's tiles are loaded.
const areaLastNear = new Map<string, number>();
const areaPending = new Map<string, number>();
// world time in seconds (only passes while the world is being played, like the game's server)
let worldTime = 0;
// the live enemies, filled in by the game loop so a save can include them
let liveEnemies: () => StashedEnemy[] = () => [];
// a floor kind: FLOOR_WOOD / BRIDGE_WOOD for wood (what the player lays), else the rooms' floors
// and bridges in other building tilesets as 1000 + tileset * 2 (+1 for a bridge)
const floorKind = (set: number, bridge: boolean) => (set === 5 ? (bridge ? BRIDGE_WOOD : FLOOR_WOOD) : 1000 + set * 2 + (bridge ? 1 : 0));
const isBridge = (k: number | undefined) => k === BRIDGE_WOOD || (k !== undefined && k >= 1000 && (k & 1) === 1);
const floorSheets = new Map<number, Texture>();
// rugs laid over the floor ("tx,ty" -> building tileset), saved with the world [data: tile type 67, layer 32]
const rugs = new LaidMap();
const rugSheets = new Map<number, Texture>();
let rugLut: LayerLut | null = null;
let looseLut: LayerLut | null = null; // loose flooring's
// rails ("tx,ty"), saved with the world [data: tile type 73]. Their colour sheet isn't in the export, so they are drawn here:
// one picture for each set of joined sides (1 north, 2 east, 4 south, 8 west) [approximation]
const rails = new (class extends Set<string> {
  add(k: string) { cornerCache.clear(); return super.add(k); }
  delete(k: string) { cornerCache.clear(); return super.delete(k); }
})();
const railMask = (x: number, y: number) => (rails.has(`${x},${y - 1}`) ? 1 : 0) | (rails.has(`${x + 1},${y}`) ? 2 : 0) | (rails.has(`${x},${y + 1}`) ? 4 : 0) | (rails.has(`${x - 1},${y}`) ? 8 : 0);
const railTex: Texture[] = [];
function railTexture(mask: number): Texture {
  if (railTex[mask]) return railTex[mask];
  const cv = document.createElement("canvas"); cv.width = cv.height = TILE;
  const g = cv.getContext("2d")!;
  // a tie every 4 px across the two rails; `along` is the way down the track and `across` 0-16 over it
  const part = (along: number, across: number) => {
    const rail = Math.floor(across) === 4 || Math.floor(across) === 11, under = Math.floor(across) === 5 || Math.floor(across) === 12;
    if (rail) return "#b9b3ad";
    if (Math.floor(along) % 4 === 1 && across >= 2 && across < 14) return "#6b4a2f";
    if (under) return "#4d4540";
    return Math.floor(along) % 4 === 2 && across >= 2 && across < 14 ? "#3f2a1c" : "";
  };
  const bend = ({ 3: [1, 0], 6: [1, 1], 12: [0, 1], 9: [0, 0] } as Record<number, number[]>)[mask]; // the corner a curve turns about
  const upright = (mask & 5) !== 0, level = (mask & 10) !== 0 || mask === 0;
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      let col = "";
      if (bend) {
        const dx = x + 0.5 - bend[0] * TILE, dy = y + 0.5 - bend[1] * TILE;
        col = part((Math.atan2(Math.abs(dy), Math.abs(dx)) / (Math.PI / 2)) * 12, Math.hypot(dx, dy));
      } else {
        if (level) col = part(x, y);
        if (upright) { const up = part(y, x); if (up === "#b9b3ad" || !col) col = up || col; }
      }
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  const t = Texture.from(cv);
  t.source.scaleMode = "nearest";
  return (railTex[mask] = t);
}
// boats and carts standing about, in px, saved with the world; the one you sit in
type Vehicle = { id: string; x: number; y: number; dir: Dir; vx: number; vy: number; v: number; roll: number; front?: Sprite; back?: Sprite; ang?: number; kart?: Kart; shade?: Sprite };
const vehicles: Vehicle[] = [];
SHADOWS.GoKartWorkBenchEntity ??= SHADOWS.BoatWorkBenchEntity; // (the two are the same shape)
let riding: Vehicle | null = null;

// a room's fences that aren't wood ("tx,ty" -> building tileset: 7 stone, 20 brown), saved with the world;
// every other fence is wood (set 5)
const fenceSets = new Map<string, number>();
const fenceSetAt = (x: number, y: number) => fenceSets.get(`${x},${y}`) ?? 5;
// holes filled with a ground item ("tx,ty" -> ground art: 0 dirt, 1 clay, 2 stone, ...), saved with the world: the
// tile shows that ground and gives it back when dug [data: each Ground*BlockEntity places its own tileset]
const placedGround = new Map<string, number>();
const placedWater = new Map<string, number>(); // water poured from a bucket: its kind
// a water tile's kind (its tileset)
const waterTsAt = (tx: number, ty: number) => placedWater.get(`${tx},${ty}`) ?? genCell(tx, ty)?.["waterTs"] ?? 0;
// each fence set's master sheet and ground shadow [data: Art/Tilesets/BaseBuilding*/NoSeason: Wood decoration.png,
// Stone decoration2.png, Brown paintable_brown_tileset.png, and tileset_*_fenceShadow.png]
const fenceMaster = new Map<number, Texture>();
const fenceShadowSheets = new Map<number, Texture>();
// chunks whose rooms' floors and dug ground have been laid down (saved, so a floor the player takes up
// doesn't come back)
const groundSeeded = new Set<string>();
function seedSceneGround(cx: number, cy: number) {
  const key = `${cx},${cy}`;
  if (groundSeeded.has(key)) return;
  groundSeeded.add(key);
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const tx = cx * CHUNK + x, ty = cy * CHUNK + y, g = sceneGround(tx, ty);
      if (!g) continue;
      const k = `${tx},${ty}`;
      if (g.floor && !floors.has(k)) floors.set(k, floorKind(g.floor.set, g.floor.bridge));
      if (g.dug) tilled.add(k);
      if (g.rug !== undefined && !rugs.has(k)) rugs.set(k, g.rug);
      if (g.rail) rails.add(k);
      if (g.fence !== undefined && g.fence !== 5) fenceSets.set(k, g.fence);
    }
}
// each character's bed (where they come back when they die), saved with the world
const beds: Record<string, [number, number]> = {};
// ground slime changed since generation ("tx,ty" -> has slime), saved with the world
const slimeEdits = new Map<string, boolean | number>(); // false: none, true: orange, a number: the slime of that tileset
// boss crystals offered to the Core's statues (by crystal item id) [decompiled: LarvaBossStatue, BossStatueSystem]
const statueCrystals = new Set<string>();
// the woken Core's lines said so far, whether the Great Wall is down, and what scanners have found
const machT = new Map<string, { id: string; t: number }>(); // what each machine works on and the seconds left
const nets: NetSave[] = [];
const dummies = new Map<string, Dummy>(); // by tile
let merchantSaves: MerchantSave[] = [];
const merchants: Merchant[] = [];
let ended = false; // you have seen the game's ending [decompiled: CharacterData.HasPlayedOutro]
let coreTalk = 0, wallIsDown = false, wallArt: Texture | null = null;
const STATUE_STATIONS = new Set<string>(["glurchstatue", "ghormstatue", "hivestatue"]);
const mapMarks = new Set<string>();
// how each waypoint and portal looks: 0 to 7 of a portal's lamps lit, 8 working (see updateGates)
const gateLook = new Map<string, number>();
let gateSaves: GateSave[] = [];
let coreWp: { x: number; y: number; spr: Sprite } | null = null; // the Core's waypoint
// the titans' souls you have, and the ones whose power you switched off [decompiled: SaveManager.HasCollectedSoul, SoulPowerIsEnabled]
const souls = new Set<string>(), soulsOff = new Set<string>();
const soulOn = (id: string) => souls.has(id) && !soulsOff.has(id);
let orbSaves: [string, number, number, number][] = [];
// Smelting takes time; each station makes its own one after another, side by side with the others. Saved with the world.
const smelting: NonNullable<SaveData["smelting"]> = []; // at: the station's tile, which glows; used: what went in
// which slime lies there: its tileset (0 orange, 6 acid, 8 poison, 10 slippery), -1 for none
const slimeSetAt = (tx: number, ty: number) => { const e = slimeEdits.get(`${tx},${ty}`); return e === undefined ? groundSlimeSet(tx, ty) : typeof e === "number" ? e : e ? 0 : -1; };
const hasGroundSlime = (tx: number, ty: number) => { const s = slimeSetAt(tx, ty); return s >= 0 && !SPECIAL_SLIME.has(s); }; // the orange one
// chrysalis tiles broken since generation ("tx,ty"), saved with the world
const chrysBroken = new Set<string>();
// ceiling holes opened (1) or closed (0) since the world was made, saved with the world
const roofEdits = new Map<string, number>();
const roofOpen = (tx: number, ty: number) => { const e = roofEdits.get(`${tx},${ty}`); return e === undefined ? roofHoleAt(tx, ty) : e === 1; };
const hasChrysalis = (tx: number, ty: number) => !chrysBroken.has(`${tx},${ty}`) && isChrysalis(tx, ty);
// the moss or special slime lying there, unless it's been broken or covered
const coverAt = (tx: number, ty: number) => {
  const c = territoryCover(tx, ty), e = slimeEdits.get(`${tx},${ty}`);
  if (typeof e === "number") return { type: 132, ts: e };
  return c && !(c.type === 134 ? chrysBroken.has(`${tx},${ty}`) : slimeEdits.has(`${tx},${ty}`)) ? c : null;
};
const hasMoss = (tx: number, ty: number) => coverAt(tx, ty)?.type === 134;
// levers switched on ("tx,ty"), saved with the world; tiles with power now (see updateElectricity)
const leverOn = new Set<string>();
const terminals = new Map<string, Terminal>(), terminalsDone = new Set<string>(); // by their own tile, "tx,ty"
// wires laid or taken away by the player, over the generator's
const wireEdits = new Map<string, boolean>();
const wireAt = (tx: number, ty: number) => wireEdits.get(`${tx},${ty}`) ?? genWireAt(tx, ty);
const elecPowered = new Set<string>();
const spokeAt = new Set<string>(); // speakers that have been without power, so the next time it comes they sound
// electric doors and drop gates open while powered [decompiled: ElectricalDoor / ElectricalDropGate follow
// SwapColliderCD.swap, set by ActivatedByElectricity]
const ELEC_GATES = new Set(["ElectricalDoorHorizontalEntity", "ElectricalDoorVerticalEntity", "ElectricalDropGateEntity"].map((e) => GEN_TILE_BY_ENTITY[e]).filter((t) => t !== undefined));
// no ground to stand on: water, chasms and dug-out holes
// tiles that light up like a torch: every torch, standing or on a wall, and its light's range in tiles
// [data: Torch.prefab and DecorativeTorch.prefab Point Light: range 5 and 6, intensity 0.65]
const LIGHT_TILES = new Map([[TORCH, 5]]);
for (const [t, p] of Object.entries(PROPS)) if (p.files[0] === "TorchFire_idle.png") LIGHT_TILES.set(Number(t), p.name.startsWith("Decorative") ? 6 : 5);
const LAMP = GEN_TILE_BY_ENTITY.LampEntity, SIREN = Number(Object.keys(PROPS).find((t) => PROPS[Number(t)].files[0].startsWith("sirenLamp")) ?? -1);
// how bright a light is now: every quarter of a second it goes for another brightness between its two
// [decompiled: LightManager lightFlickerFrequency 4]
const flickerAt = (clock: number, seed: number, lo: number, hi: number) => {
  const t = clock * 4 + rnd(seed, 11), i = Math.floor(t), u = t - i;
  const at = (k: number) => lo + (hi - lo) * rnd(seed + k * 31, k * 17 + 5);
  return at(i) + (at(i + 1) - at(i)) * u;
};
const isPit = (t: number) => t === WATER || t === HOLE;
// Solid things that don't fill whole tiles (the statues by the Core): west, north, east and south edge, in tiles
const solids: [number, number, number, number][] = [];
let bossSolids: [number, number, number, number][] = []; // and what a boss has put up
const hitsSolid = (x0: number, y0: number, x1: number, y1: number) => { const on = (b: [number, number, number, number]) => x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]; return solids.some(on) || (bossSolids.length > 0 && bossSolids.some(on)); };
const solidOn = (tx: number, ty: number) => hitsSolid(tx + 0.05, ty + 0.05, tx + 0.95, ty + 0.95); // something of one stands on this tile
// The player walks over bridges and through doors (a door opens for players; enemies can't use it)
function blocksPlayer(tx: number, ty: number): boolean {
  const t = getTile(tx, ty);
  if (dummies.size && dummies.has(`${tx},${ty}`)) return true;
  // a closed door's collider blocks; an open one's doesn't [data: DoorAuthoring changesColliderByVariation]
  if (t === WOODDOOR) return !doorOpen.has(`${tx},${ty}`);
  if (ELEC_GATES.has(t)) return !elecPowered.has(`${tx},${ty}`);
  if (isPit(t) && isBridge(floors.get(`${tx},${ty}`))) return false;
  return isBlocking(t);
}
// a wall of any kind, glass ones too: what stops bodies, shots and sight, and holds up a door
const isWallLike = (t: number) => isSolid(t) || isGlass(t);
let glassArt: GlassArt | null = null;
// what stops an enemy (it only reads loaded chunks): all that stops you, furniture, crates, pots and roots too, and closed doors
// [data: their PhysicsShapes meet category 4, the creatures' bodies]; not water or holes under a bridge
function blocksEnemy(tx: number, ty: number): boolean {
  const t = peekTile(tx, ty);
  if (dummies.size && dummies.has(`${tx},${ty}`)) return true;
  if (isPit(t)) return !isBridge(floors.get(`${tx},${ty}`));
  if (t === WOODDOOR) return !doorOpen.has(`${tx},${ty}`);
  if (ELEC_GATES.has(t)) return !elecPowered.has(`${tx},${ty}`);
  if (DOORS[t]) return DOORS[t].v % 2 === 0;
  return isWallLike(t) || isBlocking(t);
}
const ENV_MAX = [0, 1].map((k) => Math.max(...Object.values(ENV_SIZE).map((s) => s[k])));
// The anchor (south-west) tile of the big object covering an ENV_FILL tile; null for other tiles
function envAnchorOf(tx: number, ty: number): [number, number] | null {
  const here = getTile(tx, ty);
  if (here !== ENV_FILL && here !== ENV_FILL_SOFT) return null;
  for (let i = 0; i < ENV_MAX[0]; i++)
    for (let j = 0; j < ENV_MAX[1]; j++) {
      const s = ENV_SIZE[peekTile(tx - i, ty + j)];
      if (s && i < s[0] && j < s[1]) return [tx - i, ty + j];
    }
  return null;
}
// Read a tile without creating or keeping a chunk (used for neighbors at chunk borders)
function tileAt(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const key = `${cx},${cy}`;
  const idx = (ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK);
  const c = chunks.get(key);
  if (c) return c.data[idx];
  const s = savedChunks[key];
  if (s) return s[idx];
  return generate(tx, ty);
}
function peekTile(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = chunks.get(`${cx},${cy}`);
  if (!c) return 0;
  return c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)];
}

// ---------- Rendering state (filled in once sprites are loaded) ----------
let tileSets: TileSet[] = [];
let groundLut: LayerLut | null = null, wallLut: LayerLut | null = null, slimeLut: LayerLut | null = null;
// chrysalis cover: tileset_main layer 21 (tile 134, TOP face just over the ground like slime), cells of tileset_Dirt_chrysalis.png
let chrysLut: LayerLut | null = null, chrysSheet: Texture | null = null;
// wires: tileset_extras layer 33 (tile 62), cells of the special tileset's glow sheet [approximation: the
// colour sheet isn't in the export]
let wireLut: LayerLut | null = null, wireSheet: Texture | null = null;
// chrysalis ("c" + tileset) and ground slime ("s" + tileset) sheets of the other tilesets
const coverSheets = new Map<string, Texture>();
// Everything that stands up from the floor: wall tops, props, torches, the player, enemies,
// pickups and the Core room's objects. The game draws these as 3D with a depth buffer; here they
// are sorted by how far south they stand (zIndex = world y in pixels), so whatever is nearer the
// camera covers what is behind it. A wall top sits a wall's height up, over the tile north of its
// wall: something standing north of a wall is behind it and the top hides its lower part, and
// something south of a wall is in front and drawn over it.
let depthLayer: Container | null = null;
// depth of something standing at world y (px); things lying flat on the floor go under everything
const DEPTH_FLOOR = -1e7;
const depthOfTile = (ty: number) => (ty + 0.5) * TILE;
let faceLut: LayerLut | null = null, waterLut: LayerLut | null = null, rootLut: LayerLut | null = null;
let waterSheet: Texture | null = null, rootSheet: Texture | null = null;
// each tileset's own water foam and big-root sheets [data: tileset_<name>_water.png / _bigRoot.png], by tileset
const waterSheets = new Map<number, Texture>(), rootSheets = new Map<number, Texture>();
const tsSheet = (m: Map<number, Texture>, ts: number | undefined, dflt: Texture | null) => (ts !== undefined && m.get(ts)) || dflt;
let cliffLut: LayerLut | null = null;
// dug-up and watered ground (tileset_main layers 16 / 17, full-adaptive: cells of each biome's own
// tileset_<Biome>_dugUpGround / _wateredGround sheet), by zone (0 dirt, 1 clay, 2 stone)
let dugLut: LayerLut | null = null, wetLut: LayerLut | null = null;
const dugSheet: (Texture | null)[] = [], wetSheet: (Texture | null)[] = [];
// Building [data: Data/TilesetLayerDefinitionDataBlock/tileset_base_building.asset, the layer table of
// the BaseBuilding* tilesets: 28 floor (tile 64), 29 bridge (tile 65), 3 / 4 wall top / face (tile 35),
// 31 fence (tile 66, master sheet), 49 fence front, 48 fence shadow; TilesetDataBlock/BaseBuildingWood:
// floor / bridge / wall / fence shadow sheets, master sheet decoration.png]
let bbFaceLut: LayerLut | null = null, floorLut: LayerLut | null = null, bridgeLut: LayerLut | null = null;
let fenceLut: LayerLut | null = null, fenceFrontLut: LayerLut | null = null, fenceShadowLut: LayerLut | null = null;
let floorSheet: Texture | null = null, fenceShadowSheet: Texture | null = null;
const cliffCache = new Map<string, Texture>();
// the top of one of layer 9's cliff strips (variant by the tile's byte): the strip's 64 rows cover the
// face's 3 tiles of height, so one tile of screen shows its top 64/3 rows (drawn squeezed to 16)
// (row 1 and 2: the next tiles down)
function cliffTexture(sheet: Texture, rnd: number, row = 0): Texture | null {
  if (!cliffLut) return null;
  const n = cliffLut.len[0] ?? 0;
  if (n <= 0) return null;
  const idx = cliffLut.start[0] + (n === 1 ? 0 : rnd % n);
  const key = `${sheet.source.uid}:${idx}:${row}`;
  let t = cliffCache.get(key);
  if (!t) {
    const r = cliffLut.rects[idx];
    const W = sheet.source.width, H = sheet.source.height;
    t = new Texture({ source: sheet.source, frame: new Rectangle(Math.floor(r.x * W + 0.01), Math.floor(H * (1 - r.y - r.h) + 0.01) + Math.round((row * 64) / 3), 16, Math.round(64 / 3)) });
    cliffCache.set(key, t);
  }
  return t;
}
// each biome's master tileset sheet (dirt_tileset.png, clay_tileset.png, stone_tileset.png)
const masterTex: (Texture | null)[] = [];
let torchBaseTex: Texture;
let flameTex: Texture[] = [];
let mushroomTex: Texture[] = [];
let chestTex: Texture | null = null;
// one texture per placed object type (roots, workbench, furnace, anvil)
const propTex: Record<number, Texture> = {};
// digging spots by zone [data: DiggingSpot.prefab sprites digging_spot_0 / _clay_0 / _stone_0]
const digSpotTex: (Texture | null)[] = [];
// the wood door's four looks [data: woodDoor_* sprites; which shows when is our reading of the names]
const doorTex: Record<string, Texture> = {};
const fxTex: Record<string, Texture> = {}; // bomb, projectile and explosion sheets
let pointerTex: Texture | null = null; // the game's mouse pointer
// Environment object art [data: each object's graphical prefab - its SpriteObjects' local
// positions (tiles: x east, y up, z north, from the object's south-west tile center), their
// SpriteAssets' pivots (from the bottom-left), and the XScaler's randomlyFlipX]. Flat parts lie on
// the floor (rotated 90 degrees) and are drawn under everything standing.
type EnvPart = { files: string[]; x: number; y: number; z: number; pivot: [number, number]; pivots?: Record<string, [number, number]>; frameW?: number; flat?: boolean;
  frames?: number; anim?: { fps: number; hold?: number[]; rnd?: boolean }; rect?: [number, number, number, number]; emissive?: boolean; flipX?: boolean; unlit?: boolean;
  glow?: number[]; // the emissive sprite's colour (white if not given)
  tex?: Texture; // a picture of its own, not one of the files
  alpha?: number };
// painted furniture: each piece's colour by "x,y", and its pictures in that colour, read when first needed
const paints = new Map<string, number>(), paintAsked = new Set<string>();
let readPaint: ((file: string, paint: number, key: string) => Promise<void>) | null = null;
const paintKey = (f: string, paint: number) => (PAINTED_ART[f]?.[1][paint] ? `paint${paint}/${f}` : "");
const paintedTex = (f: string, paint: number): Texture | undefined => {
  const key = paintKey(f, paint);
  if (!key || envTex[key]) return key ? envTex[key] : undefined;
  if (readPaint && !paintAsked.has(key)) { paintAsked.add(key); void readPaint(f, paint, key).then(() => { for (const [k, p] of paints) if (p === paint) { const [x, y] = k.split(",").map(Number); refreshNear(x, y); } }); }
  return undefined;
};
const CROP_GLOW = 0.36742; // the light emitter picture's average [data: IndirectLightSprite's, as in propsData.ts emit]
const rootSpread = new Map<string, number>(); // ripe root plants ("x,y"): seconds until each grows another root
// objects that keep moving by themselves (flames, generators, aquariums): their pictures in playing order
type PropPlay = { spr: Sprite; frames: Texture[]; fps: number; at: number };
const propPlays = new Set<PropPlay>();
const stripTex = new Map<string, Texture[]>();
const stripOf = (base: Texture, n: number, w: number) => {
  const k = `${base.uid}/${n}`;
  let f = stripTex.get(k);
  if (!f) stripTex.set(k, (f = Array.from({ length: n }, (_, i) => new Texture({ source: base.source, frame: new Rectangle(base.frame.x + i * w, base.frame.y, w, base.height) }))));
  return f;
};
function animateProps(clock: number) {
  for (const a of propPlays) {
    if (a.spr.destroyed) { propPlays.delete(a); continue; }
    const t = a.frames[Math.floor(clock * a.fps + a.at) % a.frames.length];
    if (a.spr.texture !== t) a.spr.texture = t;
  }
}
type EnvSprite = Sprite & { envId?: number; envStage?: string; outlines?: Sprite[]; pv?: [number, number] };
const SMALL_CRATES = ["woodenDestructible_small.png", "woodenDestructible_small_2.png", "woodenDestructible_small_3.png",
  "woodenDestructible_small_4.png", "woodenDestructible_small_5.png", "woodenDestructible_small_6.png"];
// a ripe plant: the SpriteObject at (0, 1/64, -5/16), its "ripe" animation's first 16x16 frame
// [data: Plant.prefab; Plant.cs plays stage1/stage2/stage3/ripe by growth stage]
// A crop's sprites at a stage: 0-2 its "stage1"-"stage3", 3 "ripe", which sways and may glow; a golden one in its own colours
// (kept as "gold/<file>"). A ripe root plant has its foot too [data: Plant.prefab, RootPlant.prefab; decompiled: Plant.UpdateVisuals, RootPlant]
const cropParts = (c: GenCrop, stage: number, gold: boolean): EnvPart[] => {
  const [file, px, py, frames, fps, em] = c.stages[stage], g = stage === 3 ? c.glow?.[gold ? 1 : 0] : undefined;
  const parts: EnvPart[] = [{ files: [gold && c.gold ? `gold/${file}` : file], x: 0, y: c.bottom ? 0.095 : 0.015625, z: -0.3125, pivot: [px, py],
    ...(frames > 1 ? { frames, anim: { fps, rnd: true } } : {}), emissive: !!g && !!em, glow: g?.em, unlit: g?.unlit }];
  if (c.bottom && stage === 3) parts.push({ files: [c.bottom[0]], x: 0, y: 0.0625, z: -0.25, pivot: [c.bottom[1], c.bottom[2]], emissive: !!g && !!c.bottom[5], glow: g?.em });
  return parts;
};
// the golden plants ("x,y"), growing or ripe
const goldPlants = new Set<string>();
// which way machines and flame turrets face where it isn't south (see TURNS)
const faces = new Map<string, number>();
const faceOf = (tx: number, ty: number) => faces.get(`${tx},${ty}`) ?? 2;
// fireworks that are lit: how long ago, and the picture that burns and flies
const rockets = new Map<string, { tile: number; spec: FireworkSpec; t: number; spr: Sprite; n: number }>();
// the galaxite turrets that are shooting: the picture of their glow
const turretFlash = new Map<string, number>();
type EnvView = { parts: EnvPart[]; extra?: (tx: number, ty: number) => EnvPart[]; stage?: (tx: number, ty: number) => string; flip?: boolean; look?: (tx: number, ty: number) => { variant: number; flip: boolean }; emissive?: boolean };
// props' emissive layers: emission isn't lit, so they're added over the light map (like the Core's)
const propEmisLayer = new Container();
const ENV_VIEW: Record<number, EnvView> = {
  // WoodenDestructible.prefab: SpriteObject (Small/Long/Large/Tall) by variation, random small sprite
  [CRATE]: {
    flip: true,
    parts: [{ files: SMALL_CRATES, x: 0, y: 0.5625, z: -0.25, pivot: [0.5, 0.5],
      pivots: { "woodenDestructible_small.png": [0.5, 0.53846157], "woodenDestructible_small_5.png": [0.5, 0.54545456] } }],
  },
  [CRATE_LONG]: { parts: [{ files: ["woodenDestructible_long.png"], x: 0.5, y: 0.5625, z: -0.25, pivot: [0.5, 0.5] }] },
  [CRATE_LARGE]: { parts: [{ files: ["woodenDestructible_large.png"], x: 0.5, y: 1, z: -0.25, pivot: [0.5, 0.48387095] }] },
  [CRATE_TALL]: { parts: [{ files: ["woodenDestructible_tall.png"], x: 0, y: 1, z: -0.25, pivot: [0.5, 0.48387095] }] },

  // OreBoulder.prefab: the boulder, debris lying behind and in front of it
  [COPPER_BOULDER]: {
    parts: [
      { files: ["oreBoulder_backDebris.png"], x: 0.5, y: 0.006, z: 0.4375, pivot: [0.475, 0.47058824], flat: true },
      { files: ["oreBoulder_frontDebris.png"], x: 0.5, y: 0.135, z: -0.3126, pivot: [0.4722222, 0.33333334], flat: true },
      { files: ["oreBoulder.png"], x: 0.5, y: 0.125, z: 0.125, pivot: [0.5, 0.21875] },
    ],
  },
  // GiantMushroom.prefab
  [GIANT_MUSHROOM]: { parts: [{ files: ["giantMushroom.png"], x: 0.5, y: 0.125, z: -0.0625, pivot: [0.5, 0] }] },
};
// the rooms' props [data: see PROPS in config.ts]; their look (sprite variant and flip) is the
// game's, worked out from the object's position [decompiled: RandomSpriteObjectManipulation]
const envPartOf = (id: number, q: NonNullable<(typeof PROPS)[number]["parts"]>[number], dx = 0): EnvPart => ({ unlit: q.unlit && !ELEC_BY_TILE[id], files: q.files,
  x: q.x + dx, y: q.y, z: q.z, pivot: q.pivots[0], pivots: Object.fromEntries(q.files.map((f, i) => [f, q.pivots[i] ?? q.pivots[0]])),
  flat: q.flat, frames: q.frames, anim: q.anim, rect: q.rect, emissive: q.emissive, flipX: q.flipX });
for (const [id, p] of Object.entries(PROPS)) {
  // a melody mural draws itself from its state: its halves move as it opens (see muralParts)
  if (p.mural) { ENV_VIEW[Number(id)] = { parts: [], extra: (tx, ty) => muralParts(Number(id), tx, ty), stage: muralStage }; continue; }
  ENV_VIEW[Number(id)] = {
    look: (tx, ty) => propLook(tx, 1 - ty, p.files.length - 1, !!p.randomVariant, !!p.randomFlip),
    emissive: p.emissive,
    // (a lamp's bulb would shine without power too, so things on the wires stay lit like the rest)
    parts: [p, ...(p.parts ?? [])].map((q: NonNullable<typeof p.parts>[number]) => ({ unlit: q.unlit && !ELEC_BY_TILE[Number(id)], files: q.files, x: q.x, y: q.y, z: q.z, pivot: q.pivots[0], pivots: Object.fromEntries(q.files.map((f, i) => [f, q.pivots[i] ?? q.pivots[0]])),
      flat: q.flat, frames: q.frames, anim: q.anim, rect: q.rect, emissive: q.emissive, flipX: q.flipX })),
  };
}
for (const [t, c] of Object.entries(CROP_ART)) ENV_VIEW[Number(t)] = { parts: cropParts(c, 3, false) };
// a machine's picture at work and at rest; its lights show while it has power, the saw's wood while it cuts
// [decompiled: Extractor.SetActiveState / SetOffState, TableSaw.OnActive]
for (const [t, m] of Object.entries(MACHINE_ART)) {
  const v = ENV_VIEW[Number(t)];
  if (!v) continue;
  const [base, ...rest] = v.parts, wood = rest.find((p) => p.files[0].startsWith("tableSawWood")), lights = rest.filter((p) => p !== wood);
  const working = (k: string) => (m.power ? elecPowered : workingAt).has(k);
  ENV_VIEW[Number(t)] = { parts: [], stage: (tx, ty) => (working(`${tx},${ty}`) ? "on" : elecPowered.has(`${tx},${ty}`) ? "idle" : "off") + faceOf(tx, ty),
    extra: (tx, ty) => {
      const k = `${tx},${ty}`, on = working(k), file = on ? m.on[0] : m.off;
      return [{ ...base, pivots: undefined, files: [TURNS.has(Number(t)) ? faceFile(file, faceOf(tx, ty)) : file], frames: on ? m.on[1] : undefined, anim: on && m.on[1] > 1 ? { fps: m.on[2] } : undefined, emissive: on && !!m.emissive },
        ...(on && wood ? [{ ...wood, anim: { fps: 10 } }] : []), ...(elecPowered.has(k) ? lights.map((p) => ({ ...p, unlit: true })) : [])];
    } };
}
// a galaxite turret's picture for its way, west mirrored, and its glow, which flashes through three more as it shoots
// [data: TurretGalaxiteIdle/Active D, R, U.anim; GalaxiteTurret.prefab SR (0, 0.0625, -0.25)]
for (const [t, dir] of TURRET_TILES) if (STONE_TURRETS.has(t)) {
  const [top, ...base] = PROPS[t].parts!, part = (f: number): EnvPart => ({ files: ["turret.png"], x: top.x, y: top.y, z: top.z, pivot: [0.5, 0.5], rect: [f * 32, [0, 96, 32, 96][dir], 32, 32], flipX: dir === 3 || undefined });
  const under = base.map((b) => ({ ...b, pivot: b.pivots![0] }) as unknown as EnvPart);
  ENV_VIEW[t] = { parts: [part(0), ...under], stage: (tx, ty) => `f${turretFlash.get(`${tx},${ty}`) ?? 0}`, extra: (tx, ty) => [part(turretFlash.get(`${tx},${ty}`) ?? 0), ...under] };
} else {
  const y = [32, 96, 0, 96][dir];
  const part = (file: string, f: number): EnvPart => ({ files: [file], x: 0, y: 0.0625, z: -0.25, pivot: [0.5, 0.5], rect: [f * 32, y, 32, 32], flipX: dir === 3 || undefined });
  ENV_VIEW[t] = { parts: [part("galaxite_turret.png", 0)], stage: (tx, ty) => `f${turretFlash.get(`${tx},${ty}`) ?? 0}`,
    extra: (tx, ty) => [{ ...part("galaxite_turret_emissive.png", turretFlash.get(`${tx},${ty}`) ?? 0), unlit: true }] };
}
// a firework has one of five pictures [data: Firework.prefab RandomObjectEnabler]; a lit one draws itself (see rockets)
const fireworkPart = (t: number, tx: number, ty: number): EnvPart => {
  const p = PROPS[t], pic = FIREWORKS[t].big ? 0 : Math.floor(rnd(tx * 5 + 3, ty * 11 + 7) * 5) % 5, r = p.rect!;
  return { files: [p.files[0]], x: p.x, y: p.y, z: p.z, pivot: [0.5, 0.5], rect: [r[0] + pic * (FIREWORKS[t].big ? 0 : 26), r[1], r[2], r[3]] };
};
for (const t of Object.keys(FIREWORKS).map(Number)) ENV_VIEW[t] = { parts: [], stage: (tx, ty) => (rockets.has(`${tx},${ty}`) ? "lit" : ""),
  // (lit: just its empty corner, so that its tile still has a picture)
  extra: (tx, ty) => { const p = fireworkPart(t, tx, ty); return [rockets.has(`${tx},${ty}`) ? { ...p, rect: [p.rect![0], p.rect![1], 1, 1] } : p]; } };
// a lamp's bulb and the glow of its base show only while it has power [decompiled: Lamp.ManagedLateUpdate]
if (LAMP !== undefined && ENV_VIEW[LAMP]) {
  const [base, bulb, lit] = ENV_VIEW[LAMP].parts;
  ENV_VIEW[LAMP] = { parts: [], stage: (tx, ty) => (elecPowered.has(`${tx},${ty}`) ? "on" : "off"),
    extra: (tx, ty) => (elecPowered.has(`${tx},${ty}`) ? [{ ...base, emissive: true }, bulb, { ...lit, unlit: true }] : [{ ...base, emissive: false }, bulb]) };
}
// a waypoint's stripes shift until it works, then it shines; a portal's lamps come on one by one [data: waypoint.asset idle, 11 frames at 10 a
// second, the first held; WayPoint.prefab, Portal.prefab loadPoints; decompiled: Portal.UpdateVisuals]
for (const [t, name] of Object.entries(WAYPOINTS).map(([k, f]) => [Number(k), f] as const)) {
  const base = ENV_VIEW[t]?.parts[0];
  if (!base) continue;
  ENV_VIEW[t] = { parts: [], stage: (tx, ty) => (gateLook.get(`${tx},${ty}`) === 8 ? "on" : "off"), extra: (tx, ty) => {
    const on = gateLook.get(`${tx},${ty}`) === 8, state = on ? "active" : "idle";
    const part: EnvPart = { ...base, pivots: undefined, files: [`${name}_${state}.png`], frames: on ? undefined : 11, anim: on ? undefined : { fps: 10, hold: [8] } };
    const lit = name === "waypoint" ? `waypoint_${state}_emissive.png` : `waypoint_biome_forge_${state}_emissive.png`;
    return envTex[lit] ? [part, { ...part, files: [lit], unlit: true, alpha: on ? 1 : 0.6 }] : [part];
  } };
}
if (ENV_VIEW[PORTAL]) {
  const [base, lamp] = ENV_VIEW[PORTAL].parts, look = (tx: number, ty: number) => gateLook.get(`${tx},${ty}`) ?? 0;
  const at = [[-0.875, 0.53125], [0.875, 0.53125], [-0.875, 0.90625], [0.875, 0.90625], [-0.875, 1.28125], [0.875, 1.28125], [0, 2.09375]];
  ENV_VIEW[PORTAL] = { parts: [], stage: (tx, ty) => `p${look(tx, ty)}`, extra: (tx, ty) => [base, ...(lamp ? at.slice(0, look(tx, ty)).map(([x, y]) => ({ ...lamp, x: 1 + x, y, z: -0.375, unlit: true })) : [])] };
}
// the lucky cat waves while it has power [decompiled: LuckyCat; data: luckyCat.asset active, 8 frames at 10 a second], and a
// speaker's light is on [decompiled: Speaker]
const CAT = ITEM_TO_TILE[ITEM_FROM_OBJECT.LuckyCat], SPEAKER = ITEM_TO_TILE[ITEM_FROM_OBJECT.Speaker];
for (const t of [CAT, SPEAKER]) {
  const base = t !== undefined && ENV_VIEW[t]?.parts[0];
  if (!base) continue;
  ENV_VIEW[t] = { parts: [], stage: (tx, ty) => (elecPowered.has(`${tx},${ty}`) ? "on" : "off"), extra: (tx, ty) => {
    const on = elecPowered.has(`${tx},${ty}`);
    return [t === SPEAKER ? { ...base, emissive: on } : on ? { ...base, pivots: undefined, files: ["luckyCat_active.png"], frames: 8, anim: { fps: 10 } } : base];
  } };
}
// a closed melody mural shows an unlit orb and a note for each note of its melody, centred in its 8 slots; each note
// sits at height note x 0.0625 + 0.6875 (one more step above note 4); the melody is one of its list, picked by
// Random.CreateFromIndex(PugRandom.GetSeedFromVector(position)).NextInt [decompiled: MelodyListenerMural.InitializeNotes,
// AffectObjectWhenMelodyPlayedSystem; GetSeedFromVector = (uint)x << 16 | (uint)z & 0xFFFF]
// Playing a mural's melody opens it [decompiled: AffectObjectWhenMelodyPlayedSystem; data: AffectObjectWhenMelodyPlayedAuthoring
// hearRange 5, newVariation 1, weakenWhenAffected 1; MelodyListenerMural*Entity DamageReduction 1200, health 3]: while a player
// within 5 tiles plays, each right note lights the next orb and a wrong one starts again; the first note may be played in
// either octave, and the rest follow in that one. The last note opens it: its reduction goes to 0 (so it can be broken), and
// its two halves shake, then slide a tile apart [data: opening_1.anim: SRLeft / SRRight x keys, 3.4167 s].
export const MURAL = { hear: 5, reduction: 1200, openTime: 3.4166667 };
export type MuralState = { progress: number; scale: number; open: number; listen: boolean };
const muralState = new Map<string, MuralState>();
const muralMelody = (m: NonNullable<(typeof PROPS)[number]["mural"]>, tx: number, ty: number) =>
  m.melodies[randomFromIndex((((tx | 0) << 16) | ((1 - ty | 0) & 0xffff)) >>> 0).nextInt(0, m.melodies.length)];
// a played note (0-23) against a mural's melody [decompiled: the lambda job's key / key2 / key3 / flag3]
export function muralHear(st: MuralState, melody: number[], note: number) {
  const p = st.progress, first = (note === melody[p] || note === melody[p] + 12) && p === 0;
  if (first) st.scale = note - melody[0];
  st.progress = note === st.scale + melody[p] || first ? p + 1 : 0;
}
// the halves' sideways shift while opening: a shake, then the slide from 1 s [data: opening_1.anim keys]
const SHAKE: [number, number][] = [[0, 0], [1 / 12, 0.0625], [2 / 12, -0.078], [3 / 12, 0.085], [4 / 12, 0]];
function muralShift(t: number): [number, number] {
  if (t < 0) return [0, 0];
  let shake = 0;
  for (let i = 0; i + 1 < SHAKE.length; i++) if (t >= SHAKE[i][0] && t < SHAKE[i + 1][0]) shake = SHAKE[i][1] + (SHAKE[i + 1][1] - SHAKE[i][1]) * (t - SHAKE[i][0]) / (SHAKE[i + 1][0] - SHAKE[i][0]);
  const u = Math.min(1, Math.max(0, (t - 1) / (MURAL.openTime - 1))), slide = u * u * (3 - 2 * u); // [approximation: the curve's tangents]
  return [shake - slide, shake + slide];
}
function muralStage(tx: number, ty: number) {
  const st = muralState.get(`${tx},${ty}`);
  return st ? `m${st.progress}|${st.open < 0 ? "c" : st.open >= MURAL.openTime ? "o" : Math.floor(st.open * 30)}|${st.listen ? 1 : 0}` : "";
}
// a mural's panels, and an unlit orb and a note for each note of its melody, centred in its 8 slots; each note sits at height
// note x 0.0625 + 0.6875 (one more step above note 4); the melody is one of its list, picked by
// Random.CreateFromIndex(PugRandom.GetSeedFromVector(position)).NextInt [decompiled: MelodyListenerMural.InitializeNotes /
// UpdateProgress / AE_DoneOpening; GetSeedFromVector = (uint)x << 16 | (uint)z & 0xFFFF]. Lit orbs show the progress, and the
// middle light shows while someone near plays; both glow over the dark (MelodyMuralAmplify.mat).
function muralParts(id: number, tx: number, ty: number): EnvPart[] {
  const p = PROPS[id], m = p.mural!, st = muralState.get(`${tx},${ty}`);
  const t = st?.open ?? -1, opening = t >= 0 && t < MURAL.openTime;
  const [dl, dr] = muralShift(Math.min(t, MURAL.openTime));
  const side = (x: number) => (x < 2.5 ? dl : dr);
  const out: EnvPart[] = [p, ...(p.parts ?? [])].map((q) => envPartOf(id, q as NonNullable<typeof p.parts>[number], side(q.x)));
  if (!m.melodies.length || !m.orb || !m.note) return out;
  const melody = muralMelody(m, tx, ty);
  const n = Math.min(melody.length, m.note.at.length), off = Math.floor((m.note.at.length - n) / 2);
  const part = (b: typeof m.orb, k: number, y?: number, unlit?: boolean): EnvPart => ({ files: [b.file], x: b.at[k][0] + side(b.at[k][0]), y: y ?? b.at[k][1],
    z: b.at[k][2] - (unlit ? 0.001 : 0), pivot: b.pivot, pivots: { [b.file]: b.pivot }, rect: b.rect, unlit });
  for (let i = 0; i < n; i++) {
    out.push(part(m.orb, i + off));
    out.push(part(m.note, i + off, melody[i] * 0.0625 + 0.6875 + (melody[i] > 4 ? 0.0625 : 0)));
    if (m.lit && (opening || (t < 0 && i < (st?.progress ?? 0)))) out.push(part(m.lit, i + off, undefined, true));
  }
  if (m.mid && (opening || (t < 0 && st?.listen))) out.push(part(m.mid, 0, undefined, true));
  return out;
}
const envTex: Record<string, Texture> = {};
const PLANT_GRADIENT: Record<string, string> = Object.fromEntries(GEN_CROPS.flatMap((c) => (c.gm ? c.stages.map((p) => [p[0], c.gm!]) : [])));
let slimeFloorTex: Texture | null = null;
// Ground slime pieces from tileset_Dirt_groundSlime.png, autotiled from the art itself: a piece
// "reaches" an edge where its pixels touch that edge, and each slime tile takes a piece reaching
// toward its slime neighbors
let slimeSet: TileSet | null = null;
async function buildEdgeSet(buf: ArrayBuffer): Promise<TileSet> {
  const canvas = await bitmapOf(buf);
  const W = canvas.width, H = canvas.height;
  const data = canvas.getContext("2d")!.getImageData(0, 0, W, H).data;
  const feat = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) feat[i] = data[i * 4 + 3] > 128 ? 1 : 0;
  const tex = sliceSheet(canvas);
  const table: SigTable = new Map();
  const cols = Math.floor(W / 16), rows = Math.floor(H / 16);
  for (let ty = 0; ty < rows; ty++)
    for (let tx = 0; tx < cols; tx++) {
      let n = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) n += feat[(ty * 16 + y) * W + tx * 16 + x];
      if (n < 24) continue; // empty cell
      // skip the sheet's flat gray filler block
      let gray = 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const k = ((ty * 16 + y) * W + tx * 16 + x) * 4;
          if (data[k + 3] > 128 && Math.max(data[k], data[k + 1], data[k + 2]) - Math.min(data[k], data[k + 1], data[k + 2]) < 14) gray++;
        }
      if (gray > n * 0.8) continue;
      const key = tileSignature(feat, tx, ty, W).slice(0, 4) + "0000";
      const list = table.get(key);
      if (list) list.push(ty * cols + tx); else table.set(key, [ty * cols + tx]);
    }
  return { ground: tex, wall: [], gSig: table, wSig: new Map(), cache: new Map() };
}
const flames: Sprite[] = [];
// Big roots in the start room: pieces cut from tileset_Dirt_bigRoot.png, each with the sides
// (north, east, south, west) where the root reaches the tile's edge, so neighbors join up
let bigRootPieces: { tex: Texture; sides: number }[] = [];
let alienSet: TileSet | null = null;
// Wall faces for each biome (dirt, clay, stone): five 16-pixel columns cut from the wall-face
// block of the biome's master template (dirt_tileset.png etc.). That block sits at x 0-80,
// y 224-288 in all three templates and is a seamless strip that darkens where it meets the floor.
let faceTex: Texture[][] = [];
// Floor clutter for each biome, from the same master template: a 5x6 grid of 16x16 cells at
// x 0-80, y 304-400. Columns 0-2 hold pebbles and small stones; columns 3-4 hold grass and leafy
// sprigs (the dirt sheet has all five columns; clay and stone have pebbles only).
let pebbleTex: Texture[][] = [];
let wallGrassTex: Texture[][] = [];
// Ore chunks shown on ore walls, from each biome's master template (x 176-208, y 128-176): copper
// nuggets on the dirt sheet (first column only; the second holds blue crystals), tin and iron
// shards on the clay and stone sheets (both columns). 0 = copper, 1 = tin, 2 = iron.
let oreTex: Texture[][] = [];
async function cutOre(buf: ArrayBuffer, firstColumnOnly: boolean, cols?: number[]): Promise<Texture[]> {
  const canvas = await bitmapOf(buf);
  const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const out: Texture[] = [];
  for (const x0 of cols ?? (firstColumnOnly ? [176] : [176, 192]))
    for (const y0 of [128, 144, 160]) {
      let n = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (data[((y0 + y) * canvas.width + x0 + x) * 4 + 3] > 0) n++;
      if (n >= 6) out.push(new Texture({ source: base.source, frame: new Rectangle(x0, y0, 16, 16) }));
    }
  return out;
}
let greenTex: Texture[][] = [];
// Wall cracks for each biome: the wallCrack layer's three 16x16 cells in the biome's master
// template [data: TilesetLayerDefinitionDataBlock/tileset_main, layer 6 (tile type 128): cells
// (8..10, 14) counted from the bottom = pixel x 128/144/160, y 176 from the top]
let crackTex: Texture[][] = [];
async function cutCracks(buf: ArrayBuffer): Promise<Texture[]> {
  const canvas = await bitmapOf(buf);
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const top = canvas.height - 14 * 16 - 16;
  return [8, 9, 10].map((cx) => new Texture({ source: base.source, frame: new Rectangle(cx * 16, top, 16, 16) }));
}
// crack stage from the wall's remaining health [decompiled: TileCrackSystem.GetCrackLevel]
const crackLevel = (healthNorm: number) => (healthNorm <= 0 ? 0 : healthNorm <= 0.33 ? 3 : healthNorm <= 0.67 ? 2 : healthNorm < 0.999 ? 1 : 0);
// [data: tileset_main.asset allSpriteUVs] the master sheet's clutter cells, rows 304-384: small
// stones (layer smallStones) in columns x=16 and 32, small grass straws (smallGrassStraws) in
// column 48, wall grass (wallGrass, drawn on a wall's front face) in column 64
async function cutClutter(buf: ArrayBuffer): Promise<{ pebbles: Texture[]; greens: Texture[]; wallGrass: Texture[] }> {
  const canvas = await bitmapOf(buf);
  const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const pebbles: Texture[] = [], greens: Texture[] = [], wallGrass: Texture[] = [];
  for (const [x0, list] of [[16, pebbles], [32, pebbles], [48, greens], [64, wallGrass]] as const)
    for (let row = 5; row >= 0; row--) {
      const y0 = 304 + row * 16;
      let n = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (data[((y0 + y) * canvas.width + x0 + x) * 4 + 3] > 0) n++;
      if (n < 4) continue; // empty cell (other biomes' sheets leave some out)
      list.push(new Texture({ source: base.source, frame: new Rectangle(x0, y0, 16, 16) }));
    }
  return { pebbles, greens, wallGrass };
}
async function cutFaces(buf: ArrayBuffer): Promise<Texture[]> {
  const canvas = await bitmapOf(buf);
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const top = 224 + 64 - 4 - FACE_H; // the lower part of the block, just above its darkest rows
  return [0, 1, 2, 3, 4].map((col) => new Texture({ source: base.source, frame: new Rectangle(col * 16, top, 16, FACE_H) }));
}

// Which floor a tile uses: the start room sets its own (dirt, stone or the alien walkway);
// everywhere else uses the biome's floor. rank: higher floors draw their border over lower ones.
// Cut the big-root sheet into 16x16 pieces and note which edges each piece reaches: a side
// counts when the piece has solid pixels in the middle stretch of that edge.
async function cutBigRoots(buf: ArrayBuffer): Promise<{ tex: Texture; sides: number }[]> {
  const canvas = await bitmapOf(buf);
  const W = canvas.width, H = canvas.height;
  const data = canvas.getContext("2d")!.getImageData(0, 0, W, H).data;
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const alpha = (x: number, y: number) => data[(y * W + x) * 4 + 3] > 128;
  const out: { tex: Texture; sides: number }[] = [];
  for (let ty = 0; ty < Math.floor(H / 16); ty++)
    for (let tx = 0; tx < Math.floor(W / 16); tx++) {
      const x0 = tx * 16, y0 = ty * 16;
      let filled = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (alpha(x0 + x, y0 + y)) filled++;
      if (filled < 12) continue; // empty slot in the sheet
      // the sheet also holds a flat gray filler block (not a root piece): skip cells whose pixels
      // are almost all colorless (this was the "gray box on top of some blocks" bug)
      let gray = 0;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const i = ((y0 + y) * W + x0 + x) * 4;
          if (data[i + 3] > 128 && Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) < 14) gray++;
        }
      if (gray > filled * 0.8) continue;
      const edge = (f: (k: number) => boolean) => {
        let n = 0;
        for (let k = 4; k < 12; k++) if (f(k)) n++;
        return n >= 2;
      };
      const sides = (edge((k) => alpha(x0 + k, y0)) ? 1 : 0) | (edge((k) => alpha(x0 + 15, y0 + k)) ? 2 : 0) |
        (edge((k) => alpha(x0 + k, y0 + 15)) ? 4 : 0) | (edge((k) => alpha(x0, y0 + k)) ? 8 : 0);
      out.push({ tex: new Texture({ source: base.source, frame: new Rectangle(x0, y0, 16, 16) }), sides });
    }
  return out;
}

function floorOf(tx: number, ty: number): { set: TileSet; rank: number; tint: number } {
  const sc = startCell(tx, ty);
  if (sc && sc.floor === TILESET_ALIEN) return { set: alienSet ?? tileSets[2], rank: 2, tint: 0xffffff };
  if (sc && sc.floor === TILESET_STONE) return { set: tileSets[2], rank: 1, tint: 0xffffff };
  if (!sc && !START && isPlaza(tx, ty)) return { set: tileSets[2], rank: 1, tint: PLAZA_TINT };
  return { set: tileSets[placedGround.get(`${tx},${ty}`) ?? zoneOf(tx, ty)] ?? tileSets[zoneOf(tx, ty)], rank: 0, tint: FLOOR_TINT };
}

// Pick the big-root piece whose reaching sides best match which neighbors are roots too
function bigRootTexture(tx: number, ty: number): Texture | null {
  const isRoot = (x: number, y: number) => tileAt(x, y) === ROOT;
  // the game's big-root table (4-way): pieces join toward neighboring roots
  if (rootLut && rootSheet) {
    const t = lutTexture(rootLut, tsSheet(rootSheets, genCell(tx, ty)?.ground, rootSheet)!, maskOf((dx, dy) => isRoot(tx + dx, ty + dy)), quadRand(tx, ty));
    if (t) return t;
  }
  if (bigRootPieces.length === 0) return null;
  const want = (isRoot(tx, ty - 1) ? 1 : 0) | (isRoot(tx + 1, ty) ? 2 : 0) | (isRoot(tx, ty + 1) ? 4 : 0) | (isRoot(tx - 1, ty) ? 8 : 0);
  let best: { tex: Texture; sides: number }[] = [];
  let bestD = 99;
  for (const p of bigRootPieces) {
    let d = 0;
    for (let b = 1; b < 16; b <<= 1) if ((p.sides & b) !== (want & b)) d++;
    if (d < bestD) {
      bestD = d;
      best = [p];
    } else if (d === bestD) best.push(p);
  }
  return best[Math.floor(rnd(tx + 41, ty + 7) * best.length) % best.length].tex;
}

// A wall's top, built like the game's mesh [decompiled: PugMapLayer2._BuildMeshSingle, TOP face;
// tileset_main layer "3": skewInTopVertices 1, layerIgnoresVertexOffsets 1]. The top is 1 up, so with
// the 45-degree camera it covers the tile north of the wall. Its corners move 0.4 tile south:
// - the north corners when there's no wall to the north (the top leans back), or at an inner corner
//   (wall north and to that side, but not diagonally)
// - a south corner when that side is open but the walls south and diagonally south carry on (it
//   reaches down to meet the leaned-back top next to it)
// The texture is the game's piece for which of the 8 neighbors are walls, stretched over the quad.
const isWallTile = (t: number) => isSolid(t) && t !== CORE;
const TOP_SKEW = 0.4;
// Tiles whose corners stay straight (see wallShape.ts): man-made walls, floors, bridges, rugs, fences, wires, the alien
// and other built ground, and objects marked so [data: noShiftData.ts; decompiled: ShaderTexturesSystem]
const stillWalls = new Set<number>([WOODWALL]);
for (const [arts, first] of [[NAT_ARTS, NAT_WALL0], [BUILD_WALLS, BUILD_WALL0]] as const)
  arts.forEach(([ts], i) => { if (NO_SHIFT.has(`${GEN_WALLS[ts]?.[2]}Entity`)) stillWalls.add(first + i); });
const stillGround = new Set<number>(Object.entries(GEN_GROUNDS).filter(([, g]) => NO_SHIFT.has(`${g[2]}Entity`)).map(([ts]) => +ts));
function keepsStraight(tx: number, ty: number): boolean {
  const t = tileAt(tx, ty);
  if (isWallTile(t)) return stillWalls.has(t);
  if (t === FENCE || isGlass(t)) return true;
  const k = `${tx},${ty}`;
  if (floors.get(k) || rugs.has(k) || rails.has(k) || wireAt(tx, ty)) return true;
  const entity = tileEntity(t);
  if (entity && NO_SHIFT.has(entity)) return true;
  if (t === ENV_FILL || t === ENV_FILL_SOFT)
    for (let i = 0; i < ENV_MAX[0]; i++)
      for (let j = 0; j < ENV_MAX[1]; j++) {
        const a = tileAt(tx - i, ty + j), s = ENV_SIZE[a];
        if (s && i < s[0] && j < s[1]) return NO_SHIFT.has(tileEntity(a) ?? "");
      }
  const sc = startCell(tx, ty);
  return sc ? sc.floor === TILESET_ALIEN : stillGround.has(groundTileset(tx, ty));
}
function shiftOf(vx: number, vy: number): [number, number] {
  const key = (vx + 32768) * 1048576 + Math.round((vy + 32768) * 10); // (vy is whole or ends in .4)
  let o = cornerCache.get(key);
  if (!o) {
    o = cornerShift(vx, vy, keepsStraight);
    if (cornerCache.size > 50000) cornerCache.clear();
    cornerCache.set(key, o);
  }
  return o;
}
// a flat tile's corners (north-west, north-east, south-east, south-west) in its own pixels
function cellVerts(tx: number, ty: number): Float32Array {
  const a = shiftOf(tx, ty), b = shiftOf(tx + 1, ty), c = shiftOf(tx + 1, ty + 1), d = shiftOf(tx, ty + 1);
  return new Float32Array([a[0], a[1], TILE + b[0], b[1], TILE + c[0], TILE + c[1], d[0], TILE + d[1]]);
}
// a wall's front face: straight up from the wall's south edge, so its top and foot move together
function faceVerts(tx: number, ty: number): Float32Array {
  const [ax, ay] = shiftOf(tx, ty + 1), [bx, by] = shiftOf(tx + 1, ty + 1);
  return new Float32Array([ax, ay, TILE + bx, by, TILE + bx, FACE_H + by, ax, FACE_H + ay]);
}
// a picture on those four corners; it only tells the renderer about its corners when they are set
function quad(texture: Texture, vertices: Float32Array, x: number, y: number): MeshSimple {
  const m = new MeshSimple({ texture, vertices, uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  m.autoUpdate = false;
  m.onRender = null as never;
  m.position.set(x, y);
  return m;
}
// a mesh that sends its corners to the graphics card only when they are set, not every frame
function stillMesh(o: ConstructorParameters<typeof MeshSimple>[0]): MeshSimple {
  const m = new MeshSimple(o);
  m.autoUpdate = false;
  m.onRender = null as never;
  return m;
}
// the corners of a wall's top quad (south-west, north-west, north-east, south-east), with the tile's
// south-west corner at (x0, yS)
function wallTopVerts(tx: number, ty: number, x0: number, yS: number): Float32Array {
  if (tileAt(tx, ty) === GREAT_WALL) {
    // two tiles high, and its edges don't lean [data: tileset_extras layer 37: offset y 1, skewInTopVertices 0]
    const y = yS - TILE, v = new Float32Array([x0, y, x0, y - TILE, x0 + TILE, y - TILE, x0 + TILE, y]);
    for (let i = 0; i < 4; i++) { const [ox, oy] = shiftOf(tx + (i > 1 ? 1 : 0), ty + (i === 0 || i === 3 ? 1 : 0)); v[i * 2] += ox; v[i * 2 + 1] += oy; }
    return v;
  }
  const w = (dx: number, dy: number) => isWallTile(tileAt(tx + dx, ty + dy));
  const N = w(0, -1), S = w(0, 1), W = w(-1, 0), E = w(1, 0);
  const NW = w(-1, -1), NE = w(1, -1), SW = w(-1, 1), SE = w(1, 1);
  const k = TOP_SKEW * TILE;
  const x1 = x0 + TILE, yN = yS - TILE;
  const v = new Float32Array([
    x0, yS + (!W && S && SW ? k : 0), // south-west
    x0, yN + (!N || (N && W && !NW) ? k : 0), // north-west
    x1, yN + (!N || (N && E && !NE) ? k : 0), // north-east
    x1, yS + (!E && S && SE ? k : 0), // south-east
  ]);
  // then each corner is pushed in or out; on the ground it stands one row further south than it shows
  for (let i = 0; i < 4; i++) {
    const [ox, oy] = shiftOf(tx + (i > 1 ? 1 : 0), ty + 1 + (v[i * 2 + 1] - yS) / TILE);
    v[i * 2] += ox; v[i * 2 + 1] += oy;
  }
  return v;
}
function besideOpen(tx: number, ty: number) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = tileAt(tx + dx, ty + dy); if (!isSolid(t) && !isPit(t)) return true; }
  return false;
}
// What a wall's cell shows where nothing covers it. Beside open floor the ground goes on under the wall, as in the game,
// so it shows where a bent edge draws back. The top of the wall to the south must then cover the cell, also when it is
// plain black roof, or the floor would show inside the rock
function layUnderWall(tx: number, ty: number) {
  const id = tileAt(tx, ty);
  if (!wallLut || !isSolid(id) || id === CORE) return;
  const cell = (y: number) => {
    const cx = Math.floor(tx / CHUNK), cy = Math.floor(y / CHUNK), lx = tx - cx * CHUNK, ly = y - cy * CHUNK;
    return { c: chunks.get(`${cx},${cy}`), lx, ly, i: ly * CHUNK + lx };
  };
  const me = cell(ty), sp = me.c?.sprites[me.i];
  if (!sp) return;
  const open = besideOpen(tx, ty), fl = floorOf(tx, ty);
  const under = open && groundLut ? lutTexture(groundLut, fl.set.ground[0], 255, quadRand(tx, ty)) : null;
  sp.texture = under ?? lutTexture(wallLut, tileSets[wallSetOf(id)].wall[0], 255, quadRand(tx, ty)) ?? Texture.EMPTY;
  // it lies in the wall's shadow: a dark line beside the rim in the real game [measured: about 16,3,0 next to floor of
  // 44,21,10]; our light map lights this spot as the wall's top, so it is darkened here [approximation]
  const dark = (c: number) => Math.round(c * 0.15);
  sp.tint = under ? (dark((fl.tint >> 16) & 255) << 16) | (dark((fl.tint >> 8) & 255) << 8) | dark(fl.tint & 255) : 0xffffff;
  const v = cellVerts(tx, ty);
  if (under) {
    // where the ground ends inside the rock it ends with what covers it (the wall's face, or the top of the wall to the
    // south): that bends by its own amount, and the ground would stick out from under it
    const deep = (x: number, y: number) => {
      for (const ax of [x - 1, x]) for (const ay of [y - 1, y]) if (isSolid(tileAt(ax, ay)) && !besideOpen(ax, ay)) return true;
      return false;
    };
    // (a top's corners go south-west, north-west, north-east, south-east)
    let over = faceVerts(tx, ty);
    if (isWallTile(tileAt(tx, ty + 1)) && tileAt(tx, ty + 1) !== GREAT_WALL) { const m = wallTopVerts(tx, ty + 1, 0, TILE); over = new Float32Array([m[2], m[3], m[4], m[5], m[6], m[7], m[0], m[1]]); }
    [[tx, ty], [tx + 1, ty], [tx + 1, ty + 1], [tx, ty + 1]].forEach(([x, y], k) => { if (deep(x, y)) { v[2 * k] = over[2 * k]; v[2 * k + 1] = over[2 * k + 1]; } });
  }
  sp.vertices = v;
  const sid = tileAt(tx, ty + 1), so = cell(ty + 1);
  if (open && so.c?.root && isSolid(sid) && sid !== CORE && !so.c.topMeshes.get(so.i))
    updateWallTop(so.c, tx, ty + 1, so.lx, so.ly, so.i, tileSets[wallSetOf(sid)].wall[0]);
}

// the ground under walls looks two tiles far, one more than refreshCell's neighbours
function layUnderRing(tx: number, ty: number) {
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) layUnderWall(tx + dx, ty + dy);
}

// the Great Wall's front hangs in the same list as the tops, after them
const FRONT = CHUNK * CHUNK;
function dropWallTop(c: Chunk, i: number) {
  for (const k of [i, FRONT + i]) { const m = c.topMeshes.get(k); if (m) { m.destroy(); c.topMeshes.delete(k); } }
}
const greatPieces = new Map<string, Texture>();
function greatPiece(x: number, y: number, w: number, h: number): Texture {
  const k = `${x},${y}`;
  let t = greatPieces.get(k);
  if (!t) greatPieces.set(k, (t = new Texture({ source: wallArt!.source, frame: new Rectangle(x, y, w, h) })));
  return t;
}
const greatMask = (tx: number, ty: number) => maskOf((dx, dy) => tileAt(tx + dx, ty + dy) === GREAT_WALL);
// The Great Wall: its top two tiles up, and a front two tiles high where it ends to the south. Both stand among the things that
// hide what is behind them [data: tileset_extras layers 37, 38]
function updateGreatTop(c: Chunk, tx: number, ty: number, lx: number, ly: number, i: number) {
  if (!wallArt) return;
  const put = (k: number, texture: Texture, vertices: Float32Array, uvs: number[]) => {
    const m = stillMesh({ texture, vertices, uvs: new Float32Array(uvs), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
    m.position.copyFrom(c.root!.position);
    m.zIndex = depthOfTile(ty);
    depthLayer!.addChild(m);
    c.topMeshes.set(k, m);
    return m;
  };
  const [px, py] = topPiece(greatMask(tx, ty));
  put(i, greatPiece(px, py, TILE, TILE), wallTopVerts(tx, ty, lx * TILE, ly * TILE), [0, 1, 0, 0, 1, 0, 1, 1]);
  if (tileAt(tx, ty + 1) === GREAT_WALL) return;
  const [ax, ay] = shiftOf(tx, ty + 1), [bx, by] = shiftOf(tx + 1, ty + 1), x = lx * TILE, y = (ly - 1) * TILE;
  const v = new Float32Array([x + ax, y + ay, x + TILE + bx, y + by, x + TILE + bx, y + GW_FACE.h + by, x + ax, y + GW_FACE.h + ay]);
  const f = put(FRONT + i, greatPiece(GW_FACE.x + (quadRand(tx, ty) % GW_FACE.n) * GW_FACE.w, GW_FACE.y, GW_FACE.w, GW_FACE.h), v, [0, 0, 1, 0, 1, 1, 0, 1]);
  (f as unknown as { stands: Float32Array }).stands = v.slice(); // (see sinkWall)
}

function updateWallTop(c: Chunk, tx: number, ty: number, lx: number, ly: number, i: number, sheet: Texture) {
  dropWallTop(c, i);
  pulses.delete(`${tx},${ty}`);
  if (!c.root || !depthLayer || !wallLut) return;
  if (tileAt(tx, ty) === GREAT_WALL) return updateGreatTop(c, tx, ty, lx, ly, i);
  const w = (dx: number, dy: number) => isWallTile(tileAt(tx + dx, ty + dy));
  const mask = maskOf(w);
  if (mask === 255 && !besideOpen(tx, ty - 1)) return; // inside the roof: plain black, same as the background
  const tex = lutTexture(wallLut, sheet, mask, quadRand(tx, ty));
  if (!tex) return;
  const vertices = wallTopVerts(tx, ty, lx * TILE, ly * TILE);
  const m = stillMesh({ texture: tex, vertices, uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  m.position.copyFrom(c.root.position);
  m.zIndex = depthOfTile(ty); // the wall's own row: behind whatever stands south of it
  depthLayer.addChild(m);
  c.topMeshes.set(i, m);
}

function wantBits(tx: number, ty: number, selfSolid: boolean): number[] {
  // 1 where the neighbor is the opposite kind (floor next to a wall, or wall next to floor)
  const other = (x: number, y: number) => isSolid(tileAt(x, y)) !== selfSolid;
  const n = other(tx, ty - 1), e = other(tx + 1, ty), s = other(tx, ty + 1), w = other(tx - 1, ty);
  const ne = other(tx + 1, ty - 1) && !n && !e;
  const se = other(tx + 1, ty + 1) && !s && !e;
  const sw = other(tx - 1, ty + 1) && !s && !w;
  const nw = other(tx - 1, ty - 1) && !n && !w;
  return [n, e, s, w, ne, se, sw, nw].map((v) => (v ? 1 : 0));
}

// The shadow on the ground under the object on a tile (see shadows.ts): over the floor and whatever lies flat on it,
// under everything that stands
const DEPTH_SHADOW = DEPTH_FLOOR + 6;
function updateShadow(c: Chunk, tx: number, ty: number, i: number, id: number) {
  // mirrored together with its object (same choice as the object's own sprites)
  const env = ENV_VIEW[id], flip = env?.look ? env.look(tx, ty).flip : !!env?.flip && rnd(tx * 7 + 11, ty * 3 + 5) < 0.5;
  const bs = tileBoxes(id);
  if (bs) c.boxes.set(i, bs.map(([x0, z0, x1, z1, top]) => [tx + 0.5 + (flip ? -x1 : x0), ty + 0.5 - z1, tx + 0.5 + (flip ? -x0 : x1), ty + 0.5 - z0, top]));
  else c.boxes.delete(i);
  const old = c.shadows.get(i);
  if (old?.id === id) return;
  if (old) { for (const s of old.sprs) s.destroy(); c.shadows.delete(i); }
  const defs = depthLayer && tileShadows(id, SIDEWAYS[upright(id)] ? faceOf(tx, ty) : 2);
  if (!defs) return;
  const sprs: Sprite[] = [];
  for (const d of defs) {
    const s = shadowSprite(d, DEPTH_SHADOW);
    if (!s) continue;
    placeShadow(s, d, (tx + 0.5) * TILE, (ty + 0.5) * TILE, flip);
    depthLayer!.addChild(s);
    sprs.push(s);
  }
  c.shadows.set(i, { id, sprs });
}
const wallNotCore = (t: number) => isSolid(t) && t !== CORE;
// a glass wall is drawn over what stands behind it, in its own row (see glass.ts)
function updateGlass(c: Chunk, tx: number, ty: number, i: number, id: number) {
  const old = c.glass.get(i);
  if (old) { for (const s of old) s.destroy(); c.glass.delete(i); }
  if (!c.root || !depthLayer || !glassArt || !isGlass(id)) return;
  c.glass.set(i, glassArt.parts(id, tx, ty, (dx, dy) => tileAt(tx + dx, ty + dy), wallNotCore).map((p, k) => {
    const s = new Sprite(p.tex);
    s.position.set(tx * TILE, ty * TILE + p.y);
    s.tint = p.tint;
    s.blendMode = p.blend;
    s.zIndex = depthOfTile(ty) + k * 0.0001;
    depthLayer!.addChild(s);
    return s;
  }));
}
// the stations that are smelting or cooking right now ("x,y")
let workingAt = new Set<string>();
function refreshCell(c: Chunk, tx: number, ty: number) {
  if (!c.root) return;
  const lx = tx - c.cx * CHUNK, ly = ty - c.cy * CHUNK;
  const i = ly * CHUNK + lx;
  const id = c.data[i];
  updateShadow(c, tx, ty, i, id);
  updateGlass(c, tx, ty, i, id);
  updateHung(c, tx, ty, i);
  // walls use the art of what they are made of; floors use the biome's floor
  const set = tileSets[isSolid(id) && id !== CORE ? wallSetOf(id) : zoneOf(tx, ty)];
  const sp = c.sprites[i];
  const cv = cellVerts(tx, ty);
  sp.vertices = cv;
  const h = rnd(tx + 11, ty + 17);

  if (isSolid(id) && id !== CORE && wallLut) {
    // the cell itself shows the wall's face (drawn by redrawFaces) or the top of the wall south of it;
    // underneath goes the plain roof piece or the ground (see layUnderWall)
    layUnderWall(tx, ty);
    updateWallTop(c, tx, ty, lx, ly, i, set.wall[0]);
  } else if (isSolid(id) && id !== CORE) {
    // The tops of walls are the cave roof: black, with a rim where the roof ends. A wall with open
    // floor below it shows its face instead, so the roof ends one tile further up: walls with
    // faces count as an edge for the roof, which puts the rim right above every face.
    const edge = (x: number, y: number) => {
      const t = tileAt(x, y);
      return !isSolid(t) || (t !== CORE && !isSolid(tileAt(x, y + 1)));
    };
    const en = edge(tx, ty - 1), ee = edge(tx + 1, ty), es = edge(tx, ty + 1), ew = edge(tx - 1, ty);
    const wb = [en, ee, es, ew, edge(tx + 1, ty - 1) && !en && !ee, edge(tx + 1, ty + 1) && !es && !ee,
      edge(tx - 1, ty + 1) && !es && !ew, edge(tx - 1, ty - 1) && !en && !ew].map((v) => (v ? 1 : 0));
    const lt = wallLut && lutTexture(wallLut, set.wall[0], maskOf((dx, dy) => !edge(tx + dx, ty + dy)), quadRand(tx, ty));
    // a roof tile touching the edge only at a corner gets no rim piece (it would show as a stray dot)
    sp.texture = lt ?? (wb.slice(0, 4).some((b) => b) ? set.wall[pickTile(set, "wall", wb, h)] : Texture.EMPTY);
    sp.tint = 0xffffff;
  } else {
    dropWallTop(c, i);
    const want = id === CORE ? [0, 0, 0, 0, 0, 0, 0, 0] : wantBits(tx, ty, false);
    const fl = floorOf(tx, ty);
    // a floor gets a border where it meets a wall or a lower kind of floor (the alien walkway
    // over stone over dirt), the same way the floor sheets draw their edges against walls
    if (fl.rank > 0 && id !== CORE) {
      const lower = (x: number, y: number) => !isSolid(tileAt(x, y)) && floorOf(x, y).rank < fl.rank;
      const n = lower(tx, ty - 1), e = lower(tx + 1, ty), s = lower(tx, ty + 1), w = lower(tx - 1, ty);
      const extra = [n, e, s, w, lower(tx + 1, ty - 1) && !n && !e, lower(tx + 1, ty + 1) && !s && !e,
        lower(tx - 1, ty + 1) && !s && !w, lower(tx - 1, ty - 1) && !n && !w];
      for (let k = 0; k < 8; k++) if (extra[k]) want[k] = 1;
      // a corner bit only stands when neither of its sides is set
      for (const [k, a, b] of [[4, 0, 1], [5, 2, 1], [6, 2, 3], [7, 0, 3]]) if (want[a] || want[b]) want[k] = 0;
    }
    // the game's table: bits for neighbors that also show ground. A wall covers the ground under it,
    // so the floor gets its rocky edge against walls as well as water (the dark wavy border at the
    // foot of every wall face and along corridor sides in the real game); the start room's floors
    // also edge against a lower kind of floor
    // (the bed under water is one continuous ground [approximation of the lake bottom])
    const lt = groundLut && lutTexture(groundLut, fl.set.ground[0], id === CORE || id === WATER ? 255 : maskOf((dx, dy) => {
      const x = tx + dx, y = ty + dy, t = tileAt(x, y);
      return !isPit(t) && (!isSolid(t) || t === CORE) && (fl.rank === 0 || floorOf(x, y).rank >= fl.rank);
    }), quadRand(tx, ty));
    // a dug-out hole has no ground: the dark background shows, with the cliff edge below
    sp.texture = id === HOLE ? Texture.EMPTY : lt ?? fl.set.ground[pickTile(fl.set, "ground", want, h)];
    sp.tint = fl.tint;
  }

  // ground slime lies on top of the floor (the water's surface is built for the whole chunk at once, see buildWater)
  const isWater = id === WATER;
  if (isWater || c.waterBox?.children.length) c.waterDirty = true;
  const wantSlime = !isWater && !isSolid(id) && slimeFloorTex !== null && hasGroundSlime(tx, ty);
  if (wantSlime && !c.overlays.get(i)) {
    const o = quad(slimeFloorTex as Texture, cv, lx * TILE, ly * TILE);
    c.root.addChild(o);
    c.overlays.set(i, o);
  }
  // the ground's cliff into the water: tileset_main layer 9 (ground, extruded downward, front faces)
  // picks one of six 16x64 strips from the master sheet; on a water tile with ground to its north its
  // top shows under the translucent water [data: layer 9 front face from height offset.y -3 up to
  // -3 + 1 + heightStretch 2 = 0 (decompiled PugMapLayer2._BuildMeshSingle), so 3 tiles deep; on screen
  // it runs from the water tile's north edge down 3 tiles, fading into the water's colour]
  const ck = i + 2 * CHUNK * CHUNK;
  const cliff = c.overlays.get(ck);
  let down = 0;
  if (isWater) while (down < 3 && tileAt(tx, ty - 1 - down) === WATER) down++;
  const zoneN = zoneOf(tx, ty - 1 - down);
  const cliffWanted = down < 3 && isPit(id) && cliffLut !== null && masterTex[zoneN] && !isPit(tileAt(tx, ty - 1 - down));
  if (cliffWanted) {
    const t = cliffTexture(masterTex[zoneN]!, quadRand(tx, ty - down), down);
    if (t) {
      const s = cliff ?? quad(t, cv, lx * TILE, ly * TILE);
      s.texture = t;
      if (!cliff) { (c.under ?? c.root).addChild(s); c.overlays.set(ck, s); }
    }
  } else if (cliff) { cliff.destroy(); c.overlays.delete(ck); }

  for (let k = 0; k < 12; k++) { const o = c.overlays.get(i + k * CHUNK * CHUNK); if (o) o.vertices = cv; }
  // slime pieces join up with neighboring slime
  const so = c.overlays.get(i);
  if (so && slimeSet) {
    const sl = (x: number, y: number) => (hasGroundSlime(x, y) && !isSolid(tileAt(x, y)) ? 1 : 0);
    so.texture = (slimeLut && lutTexture(slimeLut, slimeSet.ground[0], maskOf((dx, dy) => sl(tx + dx, ty + dy) === 1), quadRand(tx, ty))) ||
      slimeSet.ground[pickTile(slimeSet, "ground", [sl(tx, ty - 1), sl(tx + 1, ty), sl(tx, ty + 1), sl(tx - 1, ty), 0, 0, 0, 0], h)];
  } else if (!wantSlime && c.overlays.get(i)) {
    c.overlays.get(i)!.destroy();
    c.overlays.delete(i);
  }
  // dug-up ground, and watered ground over it: adaptive layers joining up with their neighbors
  // [data: tileset_main layers 16 dugUpGround / 17 wateredGround, cells of the master sheet]
  const zn = zoneOf(tx, ty);
  for (const [k, lut, set, sheet] of [[3, dugLut, tilled, dugSheet[zn]], [4, wetLut, watered, wetSheet[zn]]] as const) {
    const ok = i + k * CHUNK * CHUNK;
    const cur = c.overlays.get(ok);
    const key = `${tx},${ty}`;
    const has = (s: { has(k: string): boolean }, x: number, y: number) => s.has(`${x},${y}`) && !isSolid(tileAt(x, y));
    const t = lut && sheet && set.has(key) && !isSolid(id) && id !== WATER
      ? lutTexture(lut, sheet, maskOf((dx, dy) => has(set, tx + dx, ty + dy)), quadRand(tx, ty)) : null;
    if (t) {
      const s = cur ?? quad(t, cv, lx * TILE, ly * TILE);
      s.texture = t;
      if (!cur) { c.root.addChild(s); c.overlays.set(ok, s); }
    } else if (cur) { cur.destroy(); c.overlays.delete(ok); }
  }
  // laid floors and bridges (layers 28 / 29, full-adaptive, joining with the same kind next door) and
  // the fence's shadow on the ground (layer 48)
  {
    const fk = floors.get(`${tx},${ty}`) ?? 0;
    const rk = rugs.get(`${tx},${ty}`) ?? -1;
    const fs = fenceSetAt(tx, ty);
    const cov = isSolid(id) || isPit(id) ? null : coverAt(tx, ty);
    const layers: [number, LayerLut | null, Texture | null, (x: number, y: number) => boolean][] = [
      [5, isBridge(fk) ? bridgeLut : floorLut, floorSheets.get(fk) ?? null,
        (x, y) => fk !== 0 && (floors.get(`${x},${y}`) ?? 0) === fk],
      [6, fenceShadowLut, fenceShadowSheets.get(fs) ?? fenceShadowSheet, (x, y) => tileAt(x, y) === FENCE && fenceSetAt(x, y) === fs],
      // a rug lies just above the floor [data: layer 32 TOP face, offset y -1, padding 0.012, so height
      // 0.012 over the floor's 0.009; it joins with the same rug on all 8 sides, ignoreDiagonalQuads 0]
      // (loose flooring: layer 45, single tiles that don't join)
      [7, LOOSE_SHEETS[rk] ? looseLut : rugLut, rugSheets.get(rk) ?? null, (x, y) => rk >= 0 && rugs.get(`${x},${y}`) === rk],
      // the chrysalis cover [data: layer 21 ignoreDiagonalQuads 0: joins on all 8 sides]
      [8, chrysLut, chrysSheet, (x, y) => hasChrysalis(x, y) && !isSolid(tileAt(x, y))],
      // wires [data: tileset_extras layer 33 ignoreDiagonalQuads 1: joins on its 4 sides]
      [9, wireLut, wireSheet, (x, y) => wireAt(x, y)],
      // the later territories' chrysalis and ground slime, in their own tileset's sheet (see territoryCover)
      [10, chrysLut, cov?.type === 134 ? coverSheets.get(`c${cov.ts}`) ?? null : null, (x, y) => { const o = coverAt(x, y); return !!o && !!cov && o.type === 134 && o.ts === cov.ts; }],
      [11, slimeLut, cov?.type === 132 ? coverSheets.get(`s${cov.ts}`) ?? null : null, (x, y) => { const o = coverAt(x, y); return !!o && !!cov && o.type === 132 && o.ts === cov.ts; }],
    ];
    for (const [k, lut, sheet, same] of layers) {
      const ok = i + k * CHUNK * CHUNK;
      const cur = c.overlays.get(ok);
      const on = k === 5 ? fk !== 0 && !isSolid(id) : k === 7 ? rk >= 0 && !isSolid(id) : k === 8 ? !isSolid(id) && !isPit(id) && hasChrysalis(tx, ty) : k === 9 ? !isSolid(id) && wireAt(tx, ty) : k === 10 ? cov?.type === 134 : k === 11 ? cov?.type === 132 : id === FENCE;
      // [data: layer 28/29 ignoreDiagonalQuads: 1] floors only look at their 4 side neighbors
      // (and the fence shadow, layer 48 ignoreDiagonalQuads 1)
      const m = maskOf((dx, dy) => same(tx + dx, ty + dy)) & (k === 5 || k === 6 || k === 9 ? 0x55 : 0xff);
      const t = on && lut && sheet ? lutTexture(lut, sheet, m, quadRand(tx, ty)) : null;
      if (t) {
        const s = cur ?? quad(t, cv, lx * TILE, ly * TILE);
        s.texture = t;
        // painted glass floors are the clear one's art in the colour [data: each Glass tileset's tint]
        if (k === 5) { const gc = fk >= 1000 ? GLASS_COLORS.find((o) => o.set === (fk - 1000) >> 1) : undefined; s.tint = gc ? gc.tint : 0xffffff; }
        // a wire glows while it carries power [approximation of the emissive wire]
        if (k === 9) s.tint = elecPowered.has(`${tx},${ty}`) ? 0xffffff : 0x9a9a9a;
        if (!cur) { c.root.addChild(s); c.overlays.set(ok, s); }
      } else if (cur) { cur.destroy(); c.overlays.delete(ok); }
    }
    {
      const ok = i + 12 * CHUNK * CHUNK, cur = c.overlays.get(ok), on = rails.has(`${tx},${ty}`) && !isSolid(id);
      if (on) {
        const t = railTexture(railMask(tx, ty)), s = cur ?? quad(t, cv, lx * TILE, ly * TILE);
        s.texture = t;
        if (!cur) { c.root.addChild(s); c.overlays.set(ok, s); }
      } else if (cur) { cur.destroy(); c.overlays.delete(ok); }
    }
  }

  const t = c.torches.get(i);
  if (id === TORCH && !t) {
    const base = new Sprite(torchBaseTex);
    base.anchor.set(0.5);
    base.position.set(c.root.x + lx * TILE + 8, c.root.y + ly * TILE + 8);
    const flame = new Sprite(flameTex[0]);
    flame.anchor.set(0.5);
    flame.position.set(c.root.x + lx * TILE + 8, c.root.y + ly * TILE + 3);
    base.zIndex = depthOfTile(ty);
    flame.zIndex = base.zIndex + 0.01;
    (depthLayer ?? c.root).addChild(base, flame);
    flames.push(flame);
    c.torches.set(i, { base, flame });
  } else if (id !== TORCH && t) {
    flames.splice(flames.indexOf(t.flame), 1);
    t.base.destroy();
    t.flame.destroy();
    c.torches.delete(i);
  }

  // a growing crop shows its stage: seed "stage1", then the plant's stage1/2 as "stage2"/"stage3"
  // [decompiled: Plant.UpdateVisuals plays m_stageAnimations[currentStage + 1]]
  const crop = crops.get(`${tx},${ty}`);
  // A seed is its own object [data: every *SeedEntity uses Seed.prefab: SpriteObject at (0, 0.0625, -0.0625) with
  // the seed's SpriteAsset(Skin) seedHeartBerry / seedGlowTulip / ...]; on watered ground it shows its "watered" variant [decompiled: Seed.cs].
  const art = CROP_ART[id], seedPic = art && crop && crop.stage < 0 ? art.seedArt[watered.has(`${tx},${ty}`) ? 1 : 0] : undefined;
  const env: EnvView | undefined = !art ? ENV_VIEW[id] : seedPic ? { parts: [{ files: [seedPic[0]], x: 0, y: 0.0625, z: -0.0625, pivot: [seedPic[1], seedPic[2]] }] }
    : { parts: cropParts(art, crop ? Math.min(3, crop.stage + 1) : 3, goldPlants.has(`${tx},${ty}`)) };
  // the glass smelter's fire shows only while it works [decompiled: Furnace.SetOffState / SetActiveState]
  const unlit = FIRE_STATIONS.has(id) && !workingAt.has(`${tx},${ty}`);
  const paint = paints.size && PAINT_TILES.has(id) ? paints.get(`${tx},${ty}`) ?? 0 : 0;
  const face = TURN_ART[id] ? faceOf(tx, ty) : 2;
  const painted = (face === 2 ? "" : `>${face}`) + (paint ? `/${paint}${[...(env?.parts ?? []), ...(env?.extra?.(tx, ty) ?? [])].map((p) => (p.files.some((f) => paintedTex(f, paint)) ? 1 : 0)).join("")}` : "");
  const stageKey = (art ? env!.parts[0].files[0] : unlit ? "unlit" : env?.stage?.(tx, ty) ?? "") + painted;
  const old = c.props.get(i);
  if (old && (old as EnvSprite).envId !== undefined && ((old as EnvSprite).envId !== id || ((old as EnvSprite).envStage ?? "") !== stageKey)) {
    // a different environment object (or none) now stands here
    (old as EnvSprite).outlines?.forEach((o) => o.destroy());
    old.destroy();
    c.props.delete(i);
  }
  const envParts = env ? [...(unlit || face !== 2 ? env.parts.filter((p) => !p.unlit) : env.parts), ...(env.extra?.(tx, ty) ?? [])] : [];
  if (env && !c.props.get(i) && envParts.every((p) => p.tex ?? envTex[p.files[0]])) {
    // [data: graphical prefab] each part sits at its local position from the object's south-west
    // tile center (x east, z north, y up; one tile of height shows as one tile up the screen),
    // placed by its sprite's pivot
    const lk = env.look?.(tx, ty);
    const flipAll = lk ? lk.flip : !!env.flip && rnd(tx * 7 + 11, ty * 3 + 5) < 0.5;
    const made: Sprite[] = [], emis: Sprite[] = [];
    for (const p of envParts) {
      const file0 = lk ? p.files[lk.variant] ?? p.files[0] : p.files[Math.floor(rnd(tx + 31, ty + 17) * p.files.length) % p.files.length];
      const turnedTo = face === 2 || p.tex || p.rect || p.frames ? null : sideArt(id, file0, face), ta = turnedTo && envTex[turnedTo.file] ? turnedTo : null;
      const flip = ta ? ta.flip : flipAll !== !!p.flipX, file = ta?.file ?? file0;
      const base = p.tex ?? (paint ? paintedTex(file, paint) : undefined) ?? envTex[file];
      // a strip of animation frames shows its first; an atlas sprite its rectangle (y counted from the bottom)
      const fw = p.rect ? p.rect[2] : p.frameW ?? (p.frames ? Math.floor(base.width / p.frames) : base.width), fh = p.rect ? p.rect[3] : base.height;
      const tex = p.rect ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x + p.rect[0], base.frame.y + base.height - p.rect[1] - p.rect[3], fw, fh) })
        : fw !== base.width ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x, base.frame.y, fw, fh) }) : base;
      const s = new Sprite(tex);
      const pv = ta?.pivot ?? p.pivots?.[file] ?? p.pivot;
      const cxp = c.root.x + lx * TILE + 8 + p.x * TILE, cyp = c.root.y + ly * TILE + 8 - (p.y + p.z) * TILE;
      // whole pixels, as the game's pixel-snapped sprites; a flipped sprite mirrors about its pivot
      const left = Math.round(flip ? cxp - (1 - pv[0]) * fw : cxp - pv[0] * fw), top = Math.round(cyp - (1 - pv[1]) * fh);
      if (flip) s.scale.x = -1;
      if (p.alpha) s.alpha = p.alpha;
      s.position.set(flip ? left + fw : left, top);
      // its pivot in its own pixels, for animations that turn it about that point
      (s as EnvSprite).pv = [pv[0] * fw, (1 - pv[1]) * fh];
      s.zIndex = p.flat ? DEPTH_FLOOR + 5 : depthOfTile(ty) + made.length * 0.001;
      (p.unlit ? propEmisLayer : depthLayer ?? c.root).addChild(s); // unlit: over the light map, like the emissive layers
      made.push(s);
      const strip = !p.rect && p.frames && p.frames > 1 && !p.frameW ? p.frames : 0, at = p.anim?.rnd ? rnd(tx * 3 + 17, ty * 5 + 29) * 64 : 0;
      const playIt = (spr: Sprite, b: Texture) => {
        const pics = stripOf(b, strip, fw);
        propPlays.add({ spr, fps: p.anim!.fps, at, frames: pics.flatMap((t, i) => Array<Texture>(1 + (p.anim!.hold?.[i] ?? 0)).fill(t)) });
      };
      if (strip && p.anim && !BELT_TILES.has(id)) playIt(s, base); // (belts turn in step with the world, see updateAutomation)
      const et = (p.emissive ?? env.emissive) ? envTex[emissiveOf(file)] : undefined;
      if (et) {
        // emissiveColor (1, 1, 1): the emissive sprite added as it is (a strip's picture by picture, like the sprite's)
        const e = new Sprite(strip ? stripOf(et, strip, fw)[0] : et);
        if (strip && p.anim) playIt(e, et);
        e.scale.x = s.scale.x;
        e.position.copyFrom(s.position);
        e.blendMode = "add";
        if (p.glow) { const top = Math.max(1, ...p.glow); e.tint = p.glow.reduce((v, x) => v * 256 + Math.round((255 * x) / top), 0); }
        propEmisLayer.addChild(e);
        emis.push(e);
      }
    }
    // a plant's shadow is its own sprite again, black at 0.61 opacity, flat on the ground a pixel lower, at every stage
    // [data: Plant.prefab SpriteObject (Shadow) at (0, 0.02, -0.375), the plant at (0, 0.015625, -0.3125)]
    // (a seed's the same at 0.40 [data: Seed.prefab, its shadow at y + z = -0.0688])
    if (PLANTS.has(id)) {
      c.shadows.get(i)?.sprs.forEach((o) => o.destroy());
      const s: ShadowSprite = new Sprite(made[0].texture);
      s.kind = seedPic ? 2 : 0; // [data: Seed.prefab's is a Short one, Plant.prefab's an Object one]
      s.scale.x = made[0].scale.x;
      s.position.set(made[0].x, made[0].y + 1);
      s.tint = 0x000000;
      s.alpha = seedPic ? 0.4039216 : 0.6117647;
      s.zIndex = DEPTH_SHADOW;
      (depthLayer ?? c.root).addChild(s);
      c.shadows.set(i, { id, sprs: [s] });
    }
    const main = made.find((_, k) => !envParts[k].flat) ?? made[0];
    made.push(...emis);
    (main as EnvSprite).envId = id;
    (main as EnvSprite).envStage = stageKey;
    (main as EnvSprite).outlines = made.filter((m) => m !== main);
    c.props.set(i, main);
  }
  if (env) return;
  // A fence [data: tileset_base_building layers 31 (top, tileFaces none) and 49 (front face), master
  // sheet, padding -0.375: a post in the middle of the tile that joins toward neighboring fences].
  // Heights [decompiled PugMapLayer2._BuildMeshSingle: top = offset.y + 1 + heightStretch + padding
  // for the TOP face, so 0.625; the FRONT face spans 0..1 at z moved back by -padding, 0.375]. On
  // screen a point rises by (z + height) tiles, so the front quad's top edge is 0.875 tile above the
  // tile centre (y - 6) and the top quad's is 1.125 (y - 10).
  const oldFence = c.props.get(i) as (Sprite & { fence?: boolean; outlines?: Sprite[] }) | undefined;
  if (oldFence?.fence) { oldFence.outlines?.forEach((o) => o.destroy()); oldFence.destroy(); c.props.delete(i); }
  if (id === FENCE) {
    // [data: layers 31 / 49 onlyAdaptToOwnTileset 1] a fence joins only fences of its own set
    const fs = fenceSetAt(tx, ty);
    const fm = maskOf((dx, dy) => tileAt(tx + dx, ty + dy) === FENCE && fenceSetAt(tx + dx, ty + dy) === fs);
    const sheet = fenceMaster.get(fs) ?? masterTex[3];
    const front = fenceFrontLut && sheet ? lutTexture(fenceFrontLut, sheet, fm, quadRand(tx, ty)) : null;
    const top = fenceLut && sheet ? lutTexture(fenceLut, sheet, fm, quadRand(tx, ty)) : null;
    const into = depthLayer ?? c.root;
    const mk = (tex: Texture, y: number, dz: number) => {
      const s = new Sprite(tex);
      s.position.set(c.root!.x + lx * TILE, c.root!.y + y);
      s.zIndex = depthOfTile(ty) + dz;
      into.addChild(s);
      return s;
    };
    // the front face stands on the post's south side (0.625 tile down the tile, from the padding)
    const main = (front ? mk(front, ly * TILE - 6, 0) : top ? mk(top, ly * TILE - 10, 0) : null) as (Sprite & { fence?: boolean; outlines?: Sprite[] }) | null;
    if (main) {
      main.fence = true;
      main.outlines = front && top ? [mk(top, ly * TILE - 10, 0.001)] : [];
      c.props.set(i, main);
    }
    return;
  }
  const prop = c.props.get(i);
  const isProp = (id === MUSHROOM && mushroomTex.length > 0) || (id === CHEST && chestTex !== null) || !!propTex[id];
  // roots in the start room are drawn as big roots that join up with their neighbors
  const bigRoot = id === ROOT ? bigRootTexture(tx, ty) : null;
  if (prop && bigRoot) prop.texture = bigRoot;
  // (one picture: painted, turned or both)
  const bedAt = upright(id) === BED ? BED_LIE[faceOf(tx, ty)] : null;
  const to = bedAt ? { file: `bed${bedAt.pic}.png`, flip: bedAt.flip < 0 } : ONE_PIC[id] ? sideArt(id, ONE_PIC[id], faceOf(tx, ty)) : null, oneFile = to?.file ?? PAINT_ONE[id];
  const dyed = (PAINT_ONE[id] ? paintedTex(oneFile, paints.get(`${tx},${ty}`) ?? 0) : undefined) ?? (to ? envTex[to.file] : undefined);
  const pillow = bedAt ? paintedTex(`bedPillow${bedAt.pic}.png`, paints.get(`${tx},${ty}`) ?? 0) ?? envTex[`bedPillow${bedAt.pic}.png`] : undefined, head = (prop as { outlines?: Sprite[] } | undefined)?.outlines?.[0];
  if (pillow && head) head.texture = pillow;
  if (prop && (PAINT_ONE[id] || ONE_PIC[id]) && propTex[id]) { prop.texture = dyed ?? propTex[id]; prop.scale.x = to?.flip ? -1 : 1; }
  if (isProp && !prop) {
    const tex = bigRoot
      ? bigRoot
      : id === CHEST
      ? (chestTex as Texture)
      : id === MUSHROOM
      ? mushroomTex[Math.floor(rnd(tx + 5, ty + 9) * mushroomTex.length) % mushroomTex.length]
      : id === DIGSPOT
      ? digSpotTex[Math.min(2, zoneOf(tx, ty))] ?? propTex[id]
      : dyed ?? propTex[id];
    const m = new Sprite(tex);
    if (to?.flip) m.scale.x = -1;
    m.anchor.set(0.5, 1);
    // objects wider than a tile are centred on their footprint (it runs east of the anchor)
    const wide = (ENV_SIZE[id]?.[0] ?? 1) * TILE;
    m.position.set(c.root.x + lx * TILE + wide / 2, c.root.y + ly * TILE + (id === MUSHROOM ? 14 : bedAt ? bedAt.y[0] : 16));
    m.zIndex = depthOfTile(ty);
    const into = depthLayer ?? c.root;
    // [data: SlimeBossChestEntity graphical prefab is a BossChest (a Chest), so it gets the same
    // black outline as the other chests]
    if (id === CHEST || id === GLURCH_CHEST) {
      // [data: Chest.prefab SpriteObject outlineColor (0, 0, 0, 1); PugRP DeferredOutlines] a pixel
      // next to a nearer outlined sprite takes its outline color: a 1-pixel black line around the
      // chest's left, right and top (its bottom rests on the floor at the same depth)
      const outs = ([[-1, 0], [1, 0], [0, -1]] as const).map(([dx, dy]) => {
        const o = new Sprite(tex);
        o.anchor.set(0.5, 1);
        o.position.set(m.x + dx, m.y + dy);
        o.tint = 0x000000;
        o.zIndex = m.zIndex - 0.01;
        into.addChild(o);
        return o;
      });
      (m as Sprite & { outlines?: Sprite[] }).outlines = outs;
    }
    into.addChild(m);
    if (pillow) {
      // a bed is two pictures: its head, pillow and sheet lie flat on the floor, its blanket and foot stand over whoever sleeps in it
      // [data: Bed.prefab SpriteObjectbedPillow (0, 0.14, -0.666) flat, SpriteObjectbed (0, 0.006, -0.434)]
      const h = new Sprite(pillow);
      h.anchor.set(0.5, 1);
      h.position.set(m.x, m.y + bedAt!.y[1] - bedAt!.y[0]);
      h.scale.x = m.scale.x;
      h.zIndex = DEPTH_FLOOR + 5;
      into.addChild(h);
      (m as Sprite & { outlines?: Sprite[] }).outlines = [h];
    }
    c.props.set(i, m);
  } else if (!isProp && prop) {
    (prop as Sprite & { outlines?: Sprite[] }).outlines?.forEach((o) => o.destroy());
    prop.destroy();
    c.props.delete(i);
  }
}

// Ore lies on its wall's top and, beside open floor, on its front face [data: tileset_main layers 13 and 19 (TOP) and 14
// and 20 (the faces), both on the wall's own quads; the top picks from three pictures, the face from the lower two]
function redrawOre(c: Chunk) {
  if (!c.ore || !c.root) return;
  const g = c.ore;
  for (const o of g.removeChildren()) o.destroy();
  for (const m of c.oreTops.values()) m.destroy();
  c.oreTops.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const i = y * CHUNK + x, id = c.data[i];
      if (!isSolid(id)) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      // the later ores sit in the biome's own walls (see natOreAt)
      const later = FLECK[id] ? -1 : natOreAt(tx, ty);
      const list = FLECK[id] ? oreTex[wallSetOf(id)] : later >= 0 ? laterOreTex.get(later) : undefined;
      if (!list?.length) continue;
      const pick = (l: Texture[]) => l[Math.floor(rnd(tx * 3 + 7, ty * 5 + 1) * l.length) % l.length];
      if (depthLayer) {
        const m = stillMesh({ texture: pick(list), vertices: wallTopVerts(tx, ty, x * TILE, y * TILE), uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
        m.position.copyFrom(c.root.position);
        m.zIndex = depthOfTile(ty) + 0.005; // on the wall's top (see updateWallTop)
        depthLayer.addChild(m);
        c.oreTops.set(i, m);
      }
      if (isSolid(tileAt(tx, ty + 1))) continue;
      const low = list.filter((t) => t.frame.y >= 144);
      g.addChild(quad(pick(low.length ? low : list), faceVerts(tx, ty), x * TILE, y * TILE));
    }
}

// Wall faces: where a wall meets open floor to its south, draw a tall rocky front face
// (an approximation built from the sheet's own colors, with vertical cracks).
// Light map settings: samples per tile, brightness boost (a light at full strength turns the
// floor under it fully bright), and the light in unlit places (0 = pitch black, as in the game)
const LIGHT_SUB = 2;
// [data: PugRP.asset lightFalloffCurve] two keys, (0.0025, 1, slope -2.085631) and (1, 0, slope
// -0.031021466), unweighted: a cubic Hermite from full light to none across the light's range
function lightFalloff(t: number): number {
  const t0 = 0.0025014356;
  if (t <= t0) return 1;
  if (t >= 1) return 0;
  const dt = 1 - t0, s = (t - t0) / dt, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) + (s3 - 2 * s2 + s) * (-2.085631 * dt) + (s3 - s2) * (-0.031021466 * dt);
}
// [data: Torch.prefab] a placed torch's light sits 0.75 above the torch's base
// [data: Player.prefab > ConditionEffects > GlowLightOptimizer] the held-torch light sits 1.0 up
// [data: TheCore.prefab / *BossStatue.prefab] the Core's light is 1.952 up, a statue's 0.75 up
const LIGHT_HEIGHT = 0.75;
const HELD_LIGHT_HEIGHT = 1;
// [measured: fitted to a real screenshot] PugRP adds an indirect-light pass (radiance cascades, 2 bounces, boost 0.5 in
// Global Objects (Main Manager).prefab) that isn't ported. Measured against a real screenshot,
// the lit floor is about twice the direct light at every distance, so direct light is doubled.
const INDIRECT_GAIN = 2;
const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const linearToSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
// [PugRP ColorResolve shader, FILMIC_TONEMAPPING variant, disassembled; camera settings from
// Global Objects (Main Manager).prefab: tonemapMode Filmic, weight 0.75, gamma 1, brightness 1,
// outputExposure 1] ACES fitted curve, blended back toward the untouched color in dark areas:
// out = aces(x) + (x - aces(x)) * exp(-luminance(x) * (1 / (1 - weight) - 1))
const acesFit = (x: number) => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
function filmic(x: number, lum: number): number {
  const a = acesFit(x);
  return a + (x - a) * Math.exp(-lum * 3);
}
// Our light map multiplies the already-drawn (sRGB) scene, so it can't run the tonemap per pixel.
// Instead each light value is tonemapped as if it lit the cave's dirt floor [measured: dirt
// floor's average color (209, 152, 126): max channel 210, linear luminance 0.375], and the map
// stores the resulting ratio.
const REF_ALBEDO = srgbToLinear(210 / 255);
const REF_SRGB = 210 / 255;
const REF_LUM = 0.375;
function lightToMap(l: number, lum: number): number {
  const lit = filmic(REF_ALBEDO * l, REF_LUM * lum);
  return Math.min(1, linearToSrgb(lit) / REF_SRGB);
}
const LIGHT_AMBIENT = 0;
const FACE_H = 16; // wall faces fill the whole wall tile, as in the game
function redrawFaces(c: Chunk) {
  if (!c.faces) return;
  const g = c.faces;
  for (const o of g.removeChildren()) o.destroy();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      if (!isSolid(id) || id === CORE) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      if (faceSkip.has(`${tx},${ty}`)) continue; // drawn as a wobbling mesh for now
      const fp = faceParts(tx, ty);
      if (!fp.length) continue;
      const v = faceVerts(tx, ty);
      for (const tex of fp) g.addChild(quad(tex, v, x * TILE, y * TILE));
    }
}
// The textures on a wall's front face (the face, then any wall grass); none when the wall has no open floor south of it
const faceSkip = new Set<string>();
// the walls on screen that touch a hive wall, with how far their four corners are raised now (see hivePulse)
const pulses = new Map<string, string>();
function faceParts(tx: number, ty: number): Texture[] {
  const id = tileAt(tx, ty);
  if (!isSolid(id) || id === CORE || id === GREAT_WALL || isSolid(tileAt(tx, ty + 1))) return []; // (the Great Wall's: updateGreatTop)
  const out: Texture[] = [];
  const zone = wallSetOf(id); // the face matches what the wall is made of
  const faces = faceTex[zone];
  // the game's wall face layer (layer 4): a 16x16 piece from the master sheet, with end pieces
  // where the wall row stops to the east or west
  // wood walls use the base-building table's face layer on their own master sheet
  const fLut = zone === 3 || zone === 4 || BUILD_WALLS[zone - BUILD_ART0]?.[3] ? bbFaceLut ?? faceLut : faceLut;
  const ft = fLut && masterTex[zone] &&
    lutTexture(fLut, masterTex[zone], maskOf((dx, dy) => dy === 0 && isSolid(tileAt(tx + dx, ty)) && tileAt(tx + dx, ty) !== CORE), quadRand(tx, ty));
  if (ft) out.push(ft);
  // neighboring walls take neighboring columns, so the cobbles run on across a wall
  else if (faces && faces.length) out.push(faces[((tx % 5) + 5) % 5]);
  // wall grass hangs on the front face [data: tileset_main layer wallGrass, tileFaces FRONT,
  // its 6 sprites picked per tile]; the game's environment rules put it on dirt walls
  const wg = wallGrassTex[zone];
  if (wg && wg.length && wallGrassAt(tx, ty)) out.push(wg[quadRand(tx, ty) % wg.length]);
  return out;
}

// Pebbles, dirt specks and moss scattered on the open floor (purely cosmetic, same every time)
function redrawDecor(c: Chunk) {
  if (!c.decor) return;
  const g = c.decor;
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      if (id !== AIR) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      if (isPlaza(tx, ty) || tilled.has(`${tx},${ty}`)) continue; // digging up the ground clears its stones and grass
      const h = rnd(tx * 7 + 1, ty * 5 + 3);
      const zone = zoneOf(tx, ty);
      const peb = pebbleTex[zone], grn = greenTex[zone];
      if (peb && peb.length) {
        // the game's environment spawn odds [data: environmentSpawnObjects initial rules]:
        // SmallStones on 5% of floor tiles, 50% next to a wall; SmallGrass in clusters from 2% of
        // tiles, and always next to water
        const pick = (list: Texture[]) => list[Math.floor(rnd(tx + 61, ty + 13) * list.length) % list.length];
        const nb = [[0, -1], [1, 0], [0, 1], [-1, 0]];
        const nextToWall = nb.some(([dx, dy]) => isSolid(tileAt(tx + dx, ty + dy)));
        const nextToWater = nb.some(([dx, dy]) => tileAt(tx + dx, ty + dy) === WATER);
        let cluster = false;
        for (let dy = -1; dy <= 1 && !cluster; dy++) for (let dx = -1; dx <= 1; dx++) if (rnd((tx + dx) * 5 + 3, (ty + dy) * 7 + 1) < 0.02) { cluster = true; break; }
        if (grn && grn.length && (nextToWater || (cluster && h < 0.6))) g.texture(pick(grn), 0xffffff, x * TILE, y * TILE, TILE, TILE);
        else if (h < (nextToWall ? 0.5 : 0.05)) g.texture(pick(peb), 0xffffff, x * TILE, y * TILE, TILE, TILE);
      }
    }
}

function buildChunkView(c: Chunk, layer: Container) {
  const root = new Container();
  root.position.set(c.cx * CHUNK_PX, c.cy * CHUNK_PX);
  // its own render group: otherwise anything that changes on screen (the torch glow does, every frame) makes Pixi pack
  // all its tiles again. Measured with 9 chunks, best frame: 22.9 ms without, 6.6 ms with
  root.isRenderGroup = true;
  c.root = root;
  c.sprites = [];
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const sp = quad(Texture.EMPTY, new Float32Array([0, 0, TILE, 0, TILE, TILE, 0, TILE]), x * TILE, y * TILE);
      root.addChild(sp);
      c.sprites.push(sp);
    }
  c.decor = new Graphics();
  c.faces = new Container();
  c.ore = new Container();
  c.under = new Container();
  c.waterBox = new Container();
  root.addChild(c.decor, c.faces, c.ore, c.under, c.waterBox);
  layer.addChild(root);
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) refreshCell(c, c.cx * CHUNK + x, c.cy * CHUNK + y);
  redrawDecor(c);
  redrawFaces(c);
  redrawOre(c);
  onChunkBuilt?.(c);
}
// The water's surface (see water.ts): a mesh for each kind of water in a chunk. The shoreline foam comes from the water
// layer (layer 10) of the tileset's own water sheet, chosen by the game's table from which neighbours are water
let water: Water | null = null;
const laterOreTex = new Map<number, Texture[]>();
const stillShadows: ShadowSprite[] = []; // the boss statues' ground shadows, which never go away
function buildWater(c: Chunk) {
  c.waterDirty = false;
  if (!c.root || !c.waterBox || !water) return;
  for (const m of c.waterBox.removeChildren()) m.destroy();
  const kinds = new Map<number, number[]>();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      if (c.data[y * CHUNK + x] !== WATER) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y, ts = waterTsAt(tx, ty);
      const sheet = tsSheet(waterSheets, ts, waterSheet);
      const ft = waterLut && sheet ? lutTexture(waterLut, sheet, maskOf((dx, dy) => tileAt(tx + dx, ty + dy) === WATER), quadRand(tx, ty)) : null;
      const sx = ft ? ft.frame.x : -1, sy = ft ? ft.frame.y : -1;
      // how many tiles of water lie to the north, where the bank shows under the surface
      let d = 0;
      while (d < 3 && isPit(tileAt(tx, ty - 1 - d))) d++;
      const v = cellVerts(tx, ty), px = x * TILE, py = y * TILE, wx = tx * TILE, wy = ty * TILE, d1 = Math.min(3, d + 1);
      let k = kinds.get(ts);
      if (!k) kinds.set(ts, (k = []));
      k.push(px + v[0], py + v[1], wx, wy, 0, 0, sx, sy, d, px + v[2], py + v[3], wx + TILE, wy, TILE, 0, sx, sy, d,
        px + v[4], py + v[5], wx + TILE, wy + TILE, TILE, TILE, sx, sy, d1, px + v[6], py + v[7], wx, wy + TILE, 0, TILE, sx, sy, d1);
    }
  // lava glows: its meshes go over the darkness, with the emissive sprites (so does the glow of sea foam and crystal water)
  const key = `${c.cx},${c.cy}`;
  let lava = lavaBoxes.get(key);
  if (lava) for (const m of lava.removeChildren()) m.destroy();
  for (const [ts, k] of kinds) {
    let m = water.mesh(matOf(ts), tsSheet(waterSheets, ts, waterSheet) ?? Texture.WHITE, k) as Mesh;
    if (!WATER_MATS[matOf(ts)].lava) {
      c.waterBox.addChild(m);
      if (!glows(ts)) continue;
      m = water.mesh(matOf(ts), tsSheet(waterSheets, ts, waterSheet) ?? Texture.WHITE, k, true) as Mesh;
    }
    if (!lava) { lava = new Container(); lavaBoxes.set(key, lava); propEmisLayer.addChild(lava); }
    lava.position.set(c.root.x, c.root.y);
    lava.addChild(m);
  }
}
const lavaBoxes = new Map<string, Container>();
const jellies = new Map<string, { spr: Sprite; start: number; from: number; to: number; t: number; dur: number }>();
// the glow and the bright dot of each firefly [data: Firefly.prefab fireFlyColors, 3500 to 3504]
const FLY_COLORS = [[0xe5a739, 0xffd27a], [0x55e5d1, 0xa8f5ec], [0x81e992, 0xc0f5ca], [0xe55558, 0xf7a9ab], [0x6721ff, 0xb290ff]];
const shoalBob = new Map<string, number>(); // when each fish shoal next stirs its water
let waterAt = "", waterScan = 0;
function animateWater(dt: number, time: number, tx: number, ty: number) {
  if (!water) return;
  for (const c of chunks.values()) if (c.waterDirty && c.root) { buildWater(c); waterScan = 0; }
  // which of the tiles around you the waves run on (looked at again when you move or the water changes)
  if (waterAt !== `${tx},${ty}` || --waterScan < 0) {
    waterAt = `${tx},${ty}`;
    waterScan = 60;
    water.sim.window(tx - SIM_W / 2, ty - SIM_H / 2, (x, y) => peekTile(x, y) === WATER);
  }
  water.update(dt, time, prefs.water);
}
// a splash or ripple at a place in world pixels (size in tiles)
const ripple = (x: number, y: number, radius: number, amplitude: number) => water?.sim.impulse(x / TILE, y / TILE, radius, amplitude);
// called once a chunk's view has been built (used to place the chunk's enemies)
let onChunkBuilt: ((c: Chunk) => void) | null = null;
function destroyChunkView(c: Chunk) {
  // torches, props and wall tops live in the shared depth layer, so they go one by one
  for (const t of c.torches.values()) {
    const k = flames.indexOf(t.flame);
    if (k >= 0) flames.splice(k, 1);
    t.base.destroy();
    t.flame.destroy();
  }
  c.torches.clear();
  for (const p of c.props.values()) {
    (p as Sprite & { outlines?: Sprite[] }).outlines?.forEach((o) => o.destroy());
    p.destroy();
  }
  c.props.clear();
  for (const i of [...(hungViews.get(c)?.keys() ?? [])]) dropHungView(c, i);
  c.overlays.clear();
  for (const m of c.topMeshes.values()) m.destroy();
  c.topMeshes.clear();
  for (const m of c.oreTops.values()) m.destroy();
  c.oreTops.clear();
  for (const g of c.glass.values()) for (const s of g) s.destroy();
  c.glass.clear();
  for (const o of c.shadows.values()) for (const s of o.sprs) s.destroy();
  c.shadows.clear();
  c.boxes.clear();
  c.root?.destroy({ children: true });
  c.root = null;
  lavaBoxes.get(`${c.cx},${c.cy}`)?.destroy({ children: true });
  lavaBoxes.delete(`${c.cx},${c.cy}`);
  c.under = c.waterBox = null; // (these went with the root)
  c.sprites = [];
  c.ore = null;
  c.decor = null;
  c.faces = null;
}

function setTile(tx: number, ty: number, v: number) {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = getChunk(cx, cy), at = (ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK), was = ENV_SIZE[c.data[at]] ?? [1, 1], now = ENV_SIZE[v] ?? [1, 1];
  // what hangs there stays when something is put under it, and is the tile again when that is gone
  const hk = `${tx},${ty}`, hangs = hungOver.get(hk);
  if (hangs === undefined && isHung(c.data[at]) && v !== AIR && !isHung(v) && !isWallLike(v)) hungOver.set(hk, c.data[at]);
  else if (hangs !== undefined && v === AIR) { hungOver.delete(hk); v = hangs; }
  c.data[at] = v;
  cornerCache.clear();
  edited.add(c.key);
  // a wall closes the ceiling over it for good [decompiled: UpdateSubMapCommon.EnvironmentalDecorationUpdates]
  if (isWallLike(v) && v !== CORE && roofOpen(tx, ty)) roofEdits.set(`${tx},${ty}`, 0);
  // a room's stone or brown fence that is taken down is gone; a fence built there later is wood
  if (v !== FENCE) fenceSets.delete(`${tx},${ty}`);
  if (!TURNS.has(v)) faces.delete(`${tx},${ty}`);
  // The tile and its 8 neighbors may need a different sprite now
  // (two rows up: a wall's roof rim depends on whether the wall below it shows a face)
  for (let dy = -2; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      const nc = chunks.get(`${Math.floor(nx / CHUNK)},${Math.floor(ny / CHUNK)}`);
      if (nc) refreshCell(nc, nx, ny);
    }
  // the water up to 3 tiles south shows this tile's bank
  for (const ny of [ty + 2, ty + 3]) if (peekTile(tx, ny) === WATER) {
    const nc = chunks.get(`${cx},${Math.floor(ny / CHUNK)}`);
    if (nc) refreshCell(nc, tx, ny);
  }
  redrawDecor(c);
  layUnderRing(tx, ty);
  redrawFacesNear(tx, ty);
  // an object of several tiles runs east and north of its own: the ground's corners around all of it may move (see keepsStraight)
  const w = Math.max(was[0], now[0]), h = Math.max(was[1], now[1]);
  if (w * h > 1) {
    for (let y = ty - h; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + w; x++) {
      if (x <= tx + 1 && y >= ty - 2) continue; // (done above)
      const nc = chunks.get(`${Math.floor(x / CHUNK)},${Math.floor(y / CHUNK)}`);
      if (nc) refreshCell(nc, x, y);
    }
    redrawFacesNear(tx + w - 1, ty - h + 1);
  }
}

// The wall above a changed tile may gain or lose its face, and the corners around the tile may move: redraw the faces
// and ore of every chunk the tile and its neighbours lie in
function redrawFacesNear(tx: number, ty: number) {
  const near = new Set<Chunk>();
  for (const x of [tx - 1, tx + 1]) for (const y of [ty - 1, ty + 1]) {
    const n = chunks.get(`${Math.floor(x / CHUNK)},${Math.floor(y / CHUNK)}`);
    if (n) near.add(n);
  }
  for (const n of near) { redrawFaces(n); redrawOre(n); }
}

// redraw a tile and its neighbors (for layers that join up, like dug-up ground)
function refreshNear(tx: number, ty: number) {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      const nc = chunks.get(`${Math.floor(nx / CHUNK)},${Math.floor(ny / CHUNK)}`);
      if (nc) refreshCell(nc, nx, ny);
    }
  layUnderRing(tx, ty);
  redrawFacesNear(tx, ty);
}
const refreshKey = (k: string) => { const [x, y] = k.split(",").map(Number); refreshNear(x, y); };

// ---------- Player ----------
// You start (and respawn) standing on the round platform just below the Core
const SPAWN = { x: 2, y: 18 };
const P = { x: SPAWN.x, y: SPAWN.y, w: 12, h: 12, kbx: 0, kby: 0, hurtT: 0, sinceHit: 99 };
// ---------- Inventory ----------
// Like the game, everything you carry is a real item in a real slot: 10 hotbar slots, then 40 bag
// slots, then 3 equipment slots (helm, chest, pants). Materials stack; tools, weapons and armor
// don't. `inv` below is only a quick way to ask "how many X do I have" and to add or take items;
// it reads and changes the slots themselves.
// d: durability left, for items that have it (missing = full)
// l: the level it was upgraded to (missing = as it was made)
type Stack = { id: string; n: number; d?: number; l?: number; k?: 1 }; // k: locked (see bagClick)
const maxDur = (id: string) => DURABILITY[id] ?? 0;
const durOf = (s: Stack) => s.d ?? maxDur(s.id);
const isBroken = (s: Stack | null | undefined) => !!s && maxDur(s.id) > 0 && durOf(s) <= 0;
// A reinforced thing (more durability than its normal most) gives 15% more: a weapon its damage, everything else each of its
// effects, at least 1 [decompiled: DurabilityCD.IsReinforced, WeaponDamageCD.GetDamage, SummarizeConditionsSystem 369-390]
const isReinforced = (s: Stack | null | undefined) => !!s && maxDur(s.id) > 0 && durOf(s) > maxDur(s.id);
const withBonus = (v: number, on: boolean) => (!on || !v ? v : v + (v < 0 ? Math.round(Math.min(-1, v * 0.15)) : Math.round(Math.max(1, v * 0.15))));
const bonusDamage = (v: number, on: boolean) => (on ? roundEven(v * 1.15) : v);
// slots 0-9 hotbar, 10-29 bag (2 rows, like the game's starting inventory), 50-52 helm/chest/pants.
// Slots 30-49 are kept empty so older saves (which had 4 bag rows) keep the same layout; anything
// found there on load is moved into free slots or dropped at your feet.
// Equipment slots 50-59, in the character window's order: helm, chest, pants, necklace, ring,
// ring, offhand, lantern, bag, pet
const BAG_SLOTS = 30, EQUIP_FIRST = 50, EQUIP_COUNT = 10;
// Then the 4 pouch slots (60-63) and 10 slots for what is in each (64-103), of which a pouch opens as many as its size
// [decompiled: PlayerController pouch inventories]
const POUCH_FIRST = 60, POUCH_IN = 64, POUCH_STEP = 10;
const slots: (Stack | null)[] = Array(POUCH_IN + 4 * POUCH_STEP).fill(null);
const pouchAt = (p: number) => POUCHES[slots[POUCH_FIRST + p]?.id ?? ""];
const pouchTakes = (i: number, id: string) => {
  const at = i - POUCH_IN, p = pouchAt(Math.floor(at / POUCH_STEP));
  return !!p && at % POUCH_STEP < p.size && p.items.has(id);
};
// the pouch slots an item may go in
const pouchSlots = (id: string) => {
  const out: number[] = [];
  for (let p = 0; p < 4; p++) { const d = pouchAt(p); if (d?.items.has(id)) for (let j = 0; j < d.size; j++) out.push(POUCH_IN + p * POUCH_STEP + j); }
  return out;
};
const invSlots = slots; // (another name for use where a local list is also called slots)
const UNSTACKABLE = new Set(["woodpick", "pickaxe", "tinpickaxe", "sword", "tinsword", "slimesword", "woodsword", "woodhoe", "copperhoe", "watercan",
  "tinhoe", "bugnet", ...Object.keys(POUCHES), ...Object.keys(SHOVELS), ...Object.keys(ARMOR).filter((id) => !isBait(id)), ...Object.keys(WEAPONS).filter((id) => maxDur(id) || !GEN_ITEM_INFO[id]?.stack), ...Object.keys(RODS)]); // (snowballs stack)
const STACK_MAX = 9999;
const maxStack = (id: string) => (UNSTACKABLE.has(id) || GEN_ITEM_INFO[id]?.stack === false ? 1 : STACK_MAX);
const countOf = (id: string) => slots.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0);
const BAG_IDX = Array.from({ length: BAG_SLOTS }, (_, i) => i);
// room left for an item in the hotbar, the bag and the pouches
const roomFor = (id: string) => {
  let r = 0;
  for (const i of [...BAG_IDX, ...pouchSlots(id)]) {
    const s = slots[i];
    if (!s) r += maxStack(id);
    else if (s.id === id) r += maxStack(id) - s.n;
  }
  return r;
};
// add items: first onto stacks you already have, then into the first empty slot (hotbar first,
// like the game; a pouch for it comes before that). Returns how many didn't fit.
function addItem(id: string, n: number): number {
  const inPouch = pouchSlots(id);
  for (const i of [...BAG_IDX, ...inPouch]) {
    const s = slots[i];
    if (n <= 0) break;
    if (s && s.id === id && s.n < maxStack(id)) {
      const k = Math.min(n, maxStack(id) - s.n);
      s.n += k;
      n -= k;
    }
  }
  for (const i of [...inPouch, ...BAG_IDX])
    if (!slots[i] && n > 0) {
      const k = Math.min(n, maxStack(id));
      slots[i] = { id, n: k };
      n -= k;
    }
  return n;
}
// put a stack in your bags; a worn item goes into a free slot as worn as it is. Returns how many didn't fit.
function addStack(st: Stack): number {
  if (st.d === undefined) return addItem(st.id, st.n);
  const free = slots.findIndex((v, i) => !v && i < BAG_SLOTS);
  if (free < 0) return st.n;
  slots[free] = { ...st };
  return 0;
}
// take items, from the held slot first, then from the end of the bag
function removeItem(id: string, n: number): number {
  const hs = hotbarStart + selected;
  const order = [hs, ...Array.from({ length: slots.length }, (_, i) => slots.length - 1 - i).filter((i) => i !== hs)];
  for (const i of order) {
    const s = slots[i];
    if (!s || s.id !== id || n <= 0) continue;
    const k = Math.min(n, s.n);
    s.n -= k;
    n -= k;
    if (s.n <= 0) slots[i] = null;
  }
  return n;
}
const inv: Record<string, number> = new Proxy({} as Record<string, number>, {
  get: (_t, k) => (typeof k === "string" ? countOf(k) : undefined),
  set: (_t, k, v) => {
    if (typeof k !== "string") return false;
    const d = Math.round(Number(v) || 0) - countOf(k);
    if (d > 0) {
      const left = addItem(k, d);
      if (left > 0) pendingDrops.push({ id: k, n: left }); // no room: it falls on the ground
    } else if (d < 0) removeItem(k, -d);
    return true;
  },
  ownKeys: () => Object.keys(ITEM_LABEL),
  getOwnPropertyDescriptor: (_t, k) => ({ enumerable: true, configurable: true, value: typeof k === "string" ? countOf(k) : 0 }),
});
// items that didn't fit in your bags; the game loop drops them at your feet
const pendingDrops: Stack[] = [];
// Items on the ground, saved with the world. They pop out with a little hop, then lie there until you walk close; then
// they are pulled in. z is the height of the hop; wait is how long before it can be picked up.
type Pickup = { item: string; x: number; y: number; vx: number; vy: number; t: number; z: number; vz: number; wait: number; d?: number; l?: number; n?: number; way?: [string, number];
  fresh?: boolean; held?: boolean; pull?: boolean; fly?: number }; // fresh: just dropped; held: you threw it, so not until you've been away; pull: comes from any distance; fly: how long it has been on its way to you // d: wear left; n: how many lie there as one stack; way: the splitter it is on and the way it goes
const pickups: Pickup[] = [];
// the same items at the same spot are saved as one entry; what is about to fall at your feet counts too
function groundItems(): [string, number, number, number, number?][] {
  const m = new Map<string, [string, number, number, number, number?]>();
  const add = (id: string, n: number, x: number, y: number, d?: number) => {
    const k = `${id},${x},${y},${d}`, o = m.get(k);
    if (o) o[1] += n; else m.set(k, d === undefined ? [id, n, x, y] : [id, n, x, y, d]);
  };
  for (const p of pickups) add(p.item, p.n ?? 1, Math.round(p.x), Math.round(p.y), p.d);
  for (const p of pendingDrops) add(p.id, p.n, Math.round(P.x + P.w / 2), Math.round(P.y + P.h / 2 + 4), p.d);
  return [...m.values()];
}
// Gravestones: when you die, everything you carried stays behind in one at the spot where you
// fell. Break it to get your items back.
const graves: { tx: number; ty: number; items: Stack[] }[] = [];
const graveAt = (tx: number, ty: number) => graves.find((g) => g.tx === tx && g.ty === ty) ?? null;
// What placed objects hold (chests, the salvage station's slots), by "tx,ty". Like the game's
// InventoryHandler on each entity, the contents stay put when you walk away and are saved with
// the world.
const containers = new Map<string, (Stack | null)[]>();
const containerAt = (tx: number, ty: number, size: number) => {
  const k = `${tx},${ty}`;
  let c = containers.get(k);
  if (!c) { c = Array(size).fill(null); containers.set(k, c); }
  while (c.length < size) c.push(null);
  return c;
};
// items this character has ever had (for the "New item" notice), and the notices on screen
const seenItems = new Set<string>();
const signs = new Map<string, string>(), catching = new Map<string, number>(); // (see db.ts)
let writing: string | null = null; // the sign being written on
const notices: { text: string; t: number; fade?: number }[] = [];
const coreRootsGone: number[] = []; // which of the Core's 4 root sprites have been broken off
let selected = 0;
const stats = { hp: BASE_MAX_HP, hunger: START_FOOD, regenRate: 0, regenT: 0, walked: 0 };
// armor only counts while worn in an equipment slot, like the game
// broken gear gives no stats
const worn = () => { const out: Stack[] = []; for (let j = 0; j < EQUIP_COUNT; j++) { const s = slots[EQUIP_FIRST + j]; if (s && !isBroken(s)) out.push(s); } for (const id of setsOn(out.map((s) => s.id))) out.push({ id, n: 1 }); return out; }; // (set bonuses count as worn)
const gearOf = (id: string, l?: number): Gear | undefined => gearAt(id, l) ?? SET_GEAR[id];
const wornIds = () => { const out: string[] = []; for (let j = 0; j < EQUIP_COUNT; j++) { const s = slots[EQUIP_FIRST + j]; if (s && !isBroken(s)) out.push(s.id); } return out; };
// Timed conditions from food and potions (a new one of the same kind replaces the old one)
const buffs = new Map<CondKind, { value: number; t: number; tint?: string }>();
const lasting: Record<string, number> = {}; // foods that raised your max health for good, by their condition
const buffOf = (k: CondKind) => buffs.get(k)?.value ?? 0;
// The pets' cards, by the number their item carries (its d). A pet without one gets it when first looked at
const petCards = new Map<number, PetCard>();
const cardOf = (s: Stack): PetCard => {
  let c = s.d ? petCards.get(s.d) : undefined;
  if (!c) { petCards.set((s.d = 1 + Math.floor(Math.random() * 2 ** 40)), (c = newCard(PET_OF[s.id]))); }
  return c;
};
const cardsOf = (list: (Stack | null | undefined)[]) => list.flatMap((s): [number, PetCard][] => (s && s.d && PET_OF[s.id] && petCards.has(s.d) ? [[s.d, petCards.get(s.d)!]] : []));
// what a bird or a moth does for you
let buffPet = "", buffSums: Record<number, number> = {};
const petBuffs = () => {
  const s = slots[EQUIP_FIRST + PET_SLOT], name = s && PET_OF[s.id];
  if (!s || !name || PETS[name].kind !== "buff") return null;
  const c = cardOf(s), key = `${s.d},${c.on}`;
  if (key !== buffPet) { buffPet = key; buffSums = petSums(name, c); }
  const more = tal(239); // the Pet Rock makes them count for more
  if (!more || !buffSums) return buffSums;
  return Object.fromEntries(Object.entries(buffSums).map(([k, v]) => [k, v * (1 + more / 100)])) as typeof buffSums;
};
// Skill talents [data: SkillTalentsTable; decompiled: SkillTalentUIElement, SaveManager.GetAvailableTalentPoints]: points per
// talent (up to 5), one to spend every 5 levels and 5 more at level 100. tal(n) is what the points give for the game's condition n
const talents: Record<string, number[]> = {};
let talSums: Record<number, number> = {}, anyOwn = false, anyTalent = false; // anyTalent: a talent, or something worn, held or eaten that does the same
let gearSums: Record<number, number> = {};
// the same conditions from what you wear, hold and have eaten
const sumGear = () => {
  gearSums = {};
  const add = (s: Stack | null | undefined, l?: [number, number][]) => { if (l) for (const [c, v] of l) gearSums[c] = (gearSums[c] ?? 0) + withBonus(v, isReinforced(s!)); };
  const hand = slots[hotbarStart + selected];
  if (hand && !isBroken(hand)) add(hand, heldGearAt(hand.id, hand.l)?.more);
  for (const s of worn()) add(s, gearOf(s.id, s.l)?.more);
  for (const [k, b] of buffs) if (k[0] === "x") { const c = Number(k.slice(1)); gearSums[c] = (gearSums[c] ?? 0) + b.value; }
  anyTalent = anyOwn;
  for (const _ in gearSums) { anyTalent = true; break; }
};
const sumTalents = () => {
  talSums = {}; anyOwn = false;
  for (const [k, l] of Object.entries(SKILL_TALENTS)) l.forEach((t, i) => { const p = talents[k]?.[i] ?? 0; if (p) { anyOwn = true; talSums[t.cond] = (talSums[t.cond] ?? 0) + p * t.value; } });
  sumGear();
};
const tal = (cond: number) => (talSums[cond] ?? 0) + (gearSums[cond] ?? 0);
const talentPoints = (k: SkillName) => { const n = Math.floor(skillLevelOf(k) / 5); return (n >= 20 ? n + 5 : n) - (talents[k] ?? []).reduce((a, b) => a + b, 0); };
// the ones above a talent, one of which must be full first [data: SkillTalentTreeUI's left and right links]
const TALENT_ABOVE = [[], [0], [0], [1], [1, 2], [2], [3, 4], [4, 5]];
const talentOpen = (k: SkillName, i: number) => !TALENT_ABOVE[i].length || TALENT_ABOVE[i].some((j) => (talents[k]?.[j] ?? 0) >= 5);
let burning: { dmg: number; t: number; next: number } | null = null; // you, on fire
// the talent whose effect isn't in: shorter snares and stuns (nothing here snares or stuns you)
const talentIn = (_k: string, cond: number) => cond !== 69;
// what the ground slime under you does [decompiled: EnvironmentalConditionsSystem, Walk.UpdateState]: poison lasts 15 s and
// quarters healing; acid hurts after 0.5 s and then every second; on slippery slime you keep sliding
let poisonT = 0, acidT = -1, slideX = 0, slideY = 0;
const healed = (h: number) => (poisonT > 0 && h > 0 ? h * 0.25 : h);
let minions: Minion[] = []; // the ones you've called, oldest first (see minions.ts)
// what talents switch on for a while
const talBoosts = new Map<string, { value: number; t: number }>();
const boostOf = (k: string) => talBoosts.get(k)?.value ?? 0;
const setBoost = (k: string, value: number, t: number) => { if (value) talBoosts.set(k, { value, t }); };
let stillT = 0; // how long you've stood still
let idleT = 0, dozeT = 0; // without a mouse button or E held; asleep on your feet
// how long you've run without stopping for more than 0.75 s, and what's left of that [decompiled: HungerAndRunningSystem]
let runT = 0, runDmgT = 0, runLose = 0, runXp = 0;
// a talent that slows every enemy within 5 tiles, per mille [decompiled: AuraConditionsSystem]
const auraSlow = (x: number, y: number) => (tal(77) && Math.hypot(x - P.x - P.w / 2, y - P.y - P.h / 2) <= 5 * TILE ? tal(77) : 0);
// damage per mille: at full health, under 30% health, and the cooking aura [decompiled: ModifyMaxHealthConditionsSystem]
const talDamage = () => (soulOn("pyrdra") ? 100 : 0) + (nearWater ? tal(380) : 0) + (stats.hp >= maxHp() ? tal(109) : 0) + (stats.hp < maxHp() * 0.3 ? tal(111) : 0) + tal(144) + tal(162) + boostOf("ran") + boostOf("dug");
// attack speed from sets: for a while after a dodge, and 0.2% for each percent of health you miss [decompiled: AttackPlayerSystem,
// ModifyMaxHealthConditionsSystem]
const setSpeed = () => boostOf("dodgeSpd") + (tal(171) > 0 ? Math.round(tal(171) * Math.max(0, 1 - stats.hp / maxHp()) * 200) : 0);
let nearWater = false, waterT = 0; // water within two tiles [decompiled: EnvironmentalConditionsSystem]
const talGear = (k: GearStat): number => {
  switch (k) {
    case "miningPct": return tal(49);
    case "mineSpd": return tal(50);
    case "meleeSpd": return tal(51) + boostOf("swift") + boostOf("cooked") + setSpeed();
    // each minion out gives a bit too [decompiled: ConditionsFromMinionSystem]
    case "rangeSpd": return tal(52) + tal(275) * minions.length * 10 + setSpeed();
    case "barrier": return tal(280) * minions.length;
    case "minionSpd": return tal(277) + Math.round((maxHp() / 10) * tal(285)); // [decompiled: MinionExtensions.GetMinionAttackSpeed]
    case "minionCrit": return tal(287);
    case "reserve": return tal(257);
    case "critDmg": return tal(148) + tal(149);
    case "dodge": return tal(15) + (stillT > 3 ? tal(70) : 0);
    case "crit": return tal(12) + tal(89) + boostOf("shotCrit") + boostOf("venom") + boostOf("kills") + (stillT > 3 ? tal(153) : 0);
    case "bites": return tal(133);
    case "moreFish": return tal(131);
    case "keepBait": return tal(254);
    case "thorns": return tal(21);
    case "speed": return boostOf("mined") + boostOf("dodged") + (runT > 3 ? tal(72) : 0);
    case "melee": return talDamage() + boostOf("hits") + boostOf("same") + boostOf("shotMelee") + boostOf("boom");
    case "range": return talDamage() + boostOf("shots") + boostOf("meleeRange") + (stillT >= 3 ? tal(100) : 0);
    case "magic": return talDamage() + boostOf("critMagic") + (nearWater ? tal(315) : 0) + tal(278) * minions.length * 10;
    default: return 0;
  }
};
// A stat from everything worn plus the timed conditions
type GearStat = "crit" | "dodge" | "melee" | "range" | "magic" | "rangeSpd" | "critDmg" | "speed" | "mining" | "miningPct" | "meleeSpd" | "mineSpd" |
  "maxMana" | "manaRegen" | "fishing" | "bites" | "moreFish" | "moreLoot" | "doubleFish" | "keepBait" | "thorns" | "barrier" |
    "minionDmg" | "minions" | "minionSpd" | "minionCrit" | "reserve";
const gearStat = (k: GearStat) => {
  const hand = slots[hotbarStart + selected];
  let v = withBonus((hand && !isBroken(hand) && heldGearAt(hand.id, hand.l)?.[k]) || 0, isReinforced(hand)); // what you hold
  for (const s of worn()) v += withBonus((gearOf(s.id, s.l)?.[k] as number | undefined) ?? 0, isReinforced(s));
  v += buffs.get(k === "manaRegen" ? "mana" : (k as CondKind))?.value ?? 0;
  if (k === "melee" || k === "range" || k === "magic") v += buffOf("allDmg");
  const by = petBuffs();
  if (by) v += (by[PC[k as "speed"]] ?? 0) + (k === "melee" || k === "range" || k === "magic" ? by[PC.allDmg] ?? 0 : 0);
  if (k === "meleeSpd" || k === "rangeSpd") v += buffOf("atkSpd");
  return anyTalent ? v + talGear(k) : v;
};
// Mana [decompiled: ManaSystem, GetMaxMana]: 100 + what you wear, filling by 10 a second (half that for 1 s after a cast)
let mana = MANA.base, manaCastT = 0;
const maxMana = () => MANA.base + gearStat("maxMana");
// what your minions keep back, and what is left for you to fill
const manaKept = () => (minions.length ? heldBack(minions.map((m) => minionCost(m.level)), gearStat("reserve")) : 0);
const manaCap = () => Math.max(0, maxMana() - manaKept());
// The magic barrier takes hits before your health does; 6 s after the last hit it fills again, a tenth a second [decompiled:
// MagicBarrierSystem, PlayerDamageAbsorbed; ManaSystem: a talent adds part of the mana you have over 100]
let barrier = 0, barrierT = 0;
const maxBarrier = () => gearStat("barrier") + Math.round((tal(373) / 100) * Math.max(0, maxMana() - 100));
// Farming state (saved with the world): dug-up ground, watered ground (seconds of water left) and
// growing crops (kind = the plant tile it becomes; stage -1 is the seed, then the plant's stages
// 0-1; at the plant's highest stage it is an ordinary ripe plant and leaves this map)
const tilled = new Set<string>();
const watered = new Map<string, number>();
type Crop = { kind: number; stage: number; t: number };
const crops = new Map<string, Crop>();
const canFill: Record<string, number> = { watercan: WATER_CAN_MAX, [LARGE_CAN]: 0 }; // the water cans' fullness (saved with the character)
// Max health: base + worn armor, +5% while well fed [wiki]
const maxHp = () => {
  let m = BASE_MAX_HP + buffOf("maxhp") + skillLevelOf("vitality");
  for (const k in lasting) m += lasting[k];
  if (tal(115)) m += Math.round((Object.keys(skills).reduce((n, k) => n + skillLevelOf(k as SkillName), 0) * tal(115)) / 100);
  for (const s of worn()) m += withBonus(gearAt(s.id, s.l)?.hp ?? 0, isReinforced(s));
  m *= 1 + (tal(304) + (soulOn("druidra") ? 10 : 0)) / 100;
  return Math.round(m * foodMultiplier());
};
// (talents: part of your speed increase as armor, and more armor under 30% health [decompiled: CharacterStatsWindow, ModifyMaxHealthConditionsSystem])
const armorTotal = () => {
  let a = worn().reduce((n, s) => n + withBonus(gearAt(s.id, s.l)?.armor ?? 0, isReinforced(s)), buffOf("armor"));
  if (tal(68)) a += Math.round(a * (tal(68) / 1000) * Math.max(0, (gearStat("speed") + skillBonus("running")) / 1000));
  a += tal(371) * skillLevelOf("gardening") + tal(376) * skillLevelOf("cooking"); // (the moss and the chef's set)
  return Math.round(a * (1 + (tal(48) + (soulOn("crydra") ? 100 : 0) + skillBonus("crafting") + (tal(124) && stats.hp < maxHp() * 0.3 ? tal(124) : 0) + (nearWater ? tal(185) : 0)) / 1000));
};
// Armor blocks 75% of its value from each hit, at most 75% of the hit [decompiled]
const afterArmor = (dmg: number) => armorReduce(dmg, armorTotal());
// Starving (food under 25) lowers damage and max health 1% per point; well fed (75+) adds 5% [wiki]
const foodMultiplier = () =>
  stats.hunger >= WELL_FED_AT - tal(139) ? 1 + Math.round(5 * (1 + tal(140) / 100)) / 100 : stats.hunger < STARVING_BELOW ? 1 - (STARVING_BELOW - stats.hunger) / 100 : 1;
// The hotbar is a row of 10 slots of the inventory: the first row, or another one picked with the
// hotbar arrows [decompiled: ItemSlotsBarUI hotbarStartIndex]
let hotbarStart = 0;
const hotbarRows = () => Math.ceil(BAG_SLOTS / 10);
const hotbar = { get length() { return 10; } } as unknown as (string | null)[];
for (let i = 0; i < 10; i++) Object.defineProperty(hotbar, i, { get: () => slots[hotbarStart + i]?.id ?? null });
const heldSlot = () => hotbarStart + selected;
const held = () => slots[heldSlot()]?.id ?? null;
// the held item as far as using it goes: a broken tool or weapon works like an empty hand
const heldLevel = () => slots[heldSlot()]?.l;
const heldWeap = () => { const id = heldUse(); return id ? weaponAt(id, heldLevel()) : undefined; }; // its numbers at its level
const heldUse = () => { const s = slots[heldSlot()]; return s && !isBroken(s) ? s.id : null; };
function syncHotbar() {}
// Skills grow as you use them: mining speeds up digging, melee adds damage
// (nothing raises running and crafting yet: what gives their points isn't in the decompiled code; a background can start with them)
const skills = { mining: 0, melee: 0, fishing: 0, range: 0, magic: 0, vitality: 0, gardening: 0, cooking: 0, running: 0, crafting: 0, summoning: 0, explosives: 0 }; // experience points
type SkillName = keyof typeof skills;
let bossDefeated = false;
// the other bosses (see bosses.ts) and what the save says about them
let bossList: Boss[] = [], bossSaves: Record<string, BossSave> = {};
// skill level from XP, with the game's own curve [decompiled: SkillExtensions]
const skillLevelOf = (k: SkillName) => skillLevelFromXp(k, skills[k]);
// what a level gives, in thousandths [decompiled: SkillExtensions.GetConditionDataForSkill]; the other skills give 1 a level
const SKILL_PER_LEVEL: Partial<Record<SkillName, number>> = { melee: 0.2, range: 0.2, magic: 0.2, crafting: 0.2, gardening: 0.25, cooking: 0.5, summoning: 0.2, explosives: 2 };
const skillBonus = (k: SkillName) => Math.ceil(skillLevelOf(k) / (SKILL_PER_LEVEL[k] ?? 1) - 1e-9);

// The player's body is a circle of radius 0.2 tiles at its position [data: PlayerGhostEntity.prefab
// PhysicsShape sphere r 0.2, colliding with categories 4/5]; walls are 1x1 tile boxes [decompiled:
// CreateMapPhysicsSystem BoxGeometry size (1, 2, 1)]. P's box is centered on that position.
const PLAYER_R = 0.2 * TILE;
// Move the player's circle and push it out of walls along the contact normal, so it slides along
// walls and rounds corners the way a sphere does in Unity Physics
function movePlayer(dx: number, dy: number, blocks = blocksPlayer) {
  if (godMode && blocks === blocksPlayer) { P.x += dx; P.y += dy; return; } // no collisions [decompiled: DisablePhysicsSystem]
  let cx = P.x + P.w / 2 + dx, cy = P.y + P.h / 2 + dy;
  // out of one box, in pixels; whether it touched
  const pushOut = (bx0: number, by0: number, bx1: number, by1: number) => {
    const nx = Math.max(bx0, Math.min(cx, bx1)), ny = Math.max(by0, Math.min(cy, by1));
    let ex = cx - nx, ey = cy - ny;
    const d = Math.hypot(ex, ey);
    if (d >= PLAYER_R) return false;
    if (d < 1e-6) {
      // center inside the box: push out the shortest way
      const l = cx - bx0, r = bx1 - cx, u = cy - by0, b = by1 - cy, m = Math.min(l, r, u, b);
      if (m === l) cx = bx0 - PLAYER_R; else if (m === r) cx = bx1 + PLAYER_R;
      else if (m === u) cy = by0 - PLAYER_R; else cy = by1 + PLAYER_R;
    } else {
      ex /= d; ey /= d;
      cx = nx + ex * PLAYER_R;
      cy = ny + ey * PLAYER_R;
    }
    return true;
  };
  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    for (const b of solids) if (pushOut(b[0] * TILE, b[1] * TILE, b[2] * TILE, b[3] * TILE)) moved = true;
    const x0 = Math.floor((cx - PLAYER_R) / TILE), x1 = Math.floor((cx + PLAYER_R) / TILE);
    const y0 = Math.floor((cy - PLAYER_R) / TILE), y1 = Math.floor((cy + PLAYER_R) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        if (blocks(tx, ty) && pushOut(tx * TILE, ty * TILE, (tx + 1) * TILE, (ty + 1) * TILE)) moved = true;
      }
    if (!moved) break;
  }
  // the pushes above can shove the circle through a corner where two walls meet; never end up inside
  // a wall: keep the old spot, or if that is inside one too (a wall placed or grown on you), step out
  // to the nearest open tile [our own: Unity Physics never lets the sphere through]
  const inWall = (x: number, y: number) => blocks(Math.floor(x / TILE), Math.floor(y / TILE)) || hitsSolid(x / TILE, y / TILE, x / TILE, y / TILE);
  if (inWall(cx, cy)) {
    const ox = P.x + P.w / 2, oy = P.y + P.h / 2;
    if (!inWall(ox, oy)) { cx = ox; cy = oy; }
    else {
      const tx0 = Math.floor(ox / TILE), ty0 = Math.floor(oy / TILE);
      let best: [number, number] | null = null, bd = Infinity;
      for (let r = 1; r <= 6 && !best; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || blocks(tx0 + dx, ty0 + dy) || solidOn(tx0 + dx, ty0 + dy)) continue;
            const d = Math.hypot((tx0 + dx + 0.5) * TILE - ox, (ty0 + dy + 0.5) * TILE - oy);
            if (d < bd) { bd = d; best = [tx0 + dx, ty0 + dy]; }
          }
      if (best) { cx = (best[0] + 0.5) * TILE; cy = (best[1] + 0.5) * TILE; }
    }
  }
  P.x = cx - P.w / 2;
  P.y = cy - P.h / 2;
}
function overlapsPlayer(tx: number, ty: number): boolean {
  // the player's circle against the tile's box
  const cx = P.x + P.w / 2, cy = P.y + P.h / 2;
  const nx = Math.max(tx * TILE, Math.min(cx, (tx + 1) * TILE)), ny = Math.max(ty * TILE, Math.min(cy, (ty + 1) * TILE));
  return (cx - nx) ** 2 + (cy - ny) ** 2 < PLAYER_R * PLAYER_R;
}

// Saving is split like the game: the character (inventory, skills, health, food) is saved on its
// own and goes with you into any world; the world (dug tiles, gravestones, the boss, where each
// character stands) is saved with the world, and your map of it on its own (files: see saves.ts).
async function loadSave() {
  let ch = false, s: SaveData | undefined;
  try {
    const got = await readGame();
    const c = got.character;
    s = got.data;
    for (const e of got.map ?? []) explored.add(e);
    for (const [k, v] of [...(s?.pets ?? []), ...(c.pets ?? [])]) petCards.set(k, v);
    if (c.inventory) {
      ch = true;
      const all = [...Array.from({ length: EQUIP_FIRST }, (_, i) => c.inventory![i] ?? null), ...Array.from({ length: EQUIP_COUNT }, (_, i) => c.equipment?.[i] ?? null), ...(c.pouches ?? [])];
      all.forEach((v, i) => { if (i < slots.length) slots[i] = v && v.n > 0 ? { id: v.id, n: v.n, ...(typeof v.d === "number" ? { d: v.d } : {}), ...(typeof v.l === "number" ? { l: v.l } : {}), ...(v.k ? { k: 1 as const } : {}) } : null; });
      Object.assign(skills, c.skills);
      Object.assign(talents, c.talents);
      for (const k of Object.keys(talents)) if (talentPoints(k as SkillName) < 0) delete talents[k]; // more spent than earned: all back, as in the game
      sumTalents();
      stats.hp = c.stats.hp;
      stats.hunger = c.stats.hunger;
      for (const id of c.seen ?? []) seenItems.add(id);
      if (typeof c.stats.water === "number") canFill.watercan = c.stats.water;
      if (typeof c.stats.water2 === "number") canFill[LARGE_CAN] = c.stats.water2;
      Object.assign(lasting, c.stats.lasting);
      for (const s of c.stats.souls ?? []) souls.add(s);
      ended = !!c.stats.ended;
      for (const s of c.stats.soulsOff ?? []) soulsOff.add(s);
      for (const [k, value, t, tint] of c.stats.conds ?? []) buffs.set(k as CondKind, { value, t, tint }); // [decompiled: CharacterData.conditionsList]
    }
  } catch (err) {
    console.warn("Could not load character:", err);
  }
  try {
    if (!s) return;
    const pos = s.positions?.[CHAR_ID] ?? (s.positions ? null : s.player);
    if (pos) { P.x = pos.x; P.y = pos.y; }
    if (!ch) {
      // a world saved before characters existed: its inventory and skills become this character's
      if (typeof s.player.hp === "number") stats.hp = s.player.hp;
      if (typeof s.player.hunger === "number") stats.hunger = s.player.hunger;
      if (s.slots) s.slots.forEach((v, i) => { if (i < slots.length) slots[i] = v && v.n > 0 ? { id: v.id, n: v.n, ...(typeof v.d === "number" ? { d: v.d } : {}), ...(typeof v.l === "number" ? { l: v.l } : {}), ...(v.k ? { k: 1 as const } : {}) } : null; });
      else if (s.inv) {
        for (const id of (s.hotbar ?? []).filter((x): x is string => !!x)) if (s.inv[id] > 0) { addItem(id, s.inv[id]); s.inv[id] = 0; }
        for (const k of Object.keys(s.inv)) if (s.inv[k] > 0) addItem(k, s.inv[k]);
      }
      if (s.skills) Object.assign(skills, s.skills);
    }
    savedChunks = s.chunks ?? {};
    // every changed chunk goes into the next save, also the ones that never load this time
    for (const k of Object.keys(savedChunks)) edited.add(k);
    bossDefeated = !!s.bossDefeated;
    bossSaves = { ...s.bosses };
    if (s.graves) graves.push(...s.graves);
    if (s.coreRootsGone) coreRootsGone.push(...s.coreRootsGone);
    for (const k of s.tilled ?? []) tilled.add(k);
    for (const [k, v] of s.watered ?? []) watered.set(k, v);
    for (const [k, v] of s.crops ?? []) crops.set(k, { ...v });
    for (const k of s.gold ?? []) goldPlants.add(k);
    for (const [k, v] of s.roots ?? []) rootSpread.set(k, v);
    for (const [k, v] of s.faces ?? []) faces.set(k, v);
    for (const [k, v] of s.signs ?? []) signs.set(k, v);
  for (const [k, v] of s.paints ?? []) paints.set(k, v);
    for (const [k, v] of s.catching ?? []) catching.set(k, v);
    for (const [k, v] of s.containers ?? []) containers.set(k, v.map((x) => (x && x.n > 0 ? { id: x.id, n: x.n, ...(typeof x.d === "number" ? { d: x.d } : {}), ...(typeof x.l === "number" ? { l: x.l } : {}) } : null)));
    for (const [k, v] of s.floors ?? []) floors.set(k, v);
    for (const k of s.groundSeeded ?? []) groundSeeded.add(k);
    for (const [k, v] of s.rugs ?? []) rugs.set(k, v);
    for (const [k, v] of s.hung ?? []) hungOver.set(k, v);
    for (const k of s.rails ?? []) rails.add(k);
    for (const v of s.vehicles ?? []) if (VEHICLES[v.id]) vehicles.push({ ...v, vx: 0, vy: 0, v: 0, roll: 0 });
    // you were sitting in one when you left
    if (pos) riding = vehicles.find((v) => Math.hypot(v.x - P.x - P.w / 2, v.y - P.y - P.h / 2) < 1) ?? null;
    for (const [k, v] of s.fenceSets ?? []) fenceSets.set(k, v);
    for (const [k, v] of s.placedGround ?? []) placedGround.set(k, v);
  for (const [k, v] of s.placedWater ?? []) placedWater.set(k, v);
    for (const k of s.doorOpen ?? []) doorOpen.add(k);
    for (const [k, v] of s.enemyStash ?? []) enemyStash.set(k, v.filter((e) => e.kind !== "ShamanBoss").map((e) => ({ ...e, kind: e.kind as EnemyKind })));
    for (const k of s.enemyPopulated ?? []) enemyPopulated.add(k);
    for (const [k, v] of s.areaLastNear ?? []) areaLastNear.set(k, v);
    for (const [k, v] of s.areaPending ?? []) areaPending.set(k, v);
    worldTime = s.worldTime ?? 0;
    for (const [k, v] of s.slimeEdits ?? []) slimeEdits.set(k, v);
    for (const k of s.chrysBroken ?? []) chrysBroken.add(k);
    for (const [k, v] of s.roofEdits ?? []) roofEdits.set(k, v);
    for (const k of s.leverOn ?? []) leverOn.add(k);
    for (const k of s.terminals ?? []) terminalsDone.add(k);
    muralState.clear();
    for (const k of s.muralsOpen ?? []) muralState.set(k, { progress: 0, scale: 0, open: MURAL.openTime, listen: false });
    for (const [k, v] of s.wireEdits ?? []) wireEdits.set(k, v);
    for (const c of s.statueCrystals ?? []) statueCrystals.add(c);
    merchantSaves = s.merchants ?? [];
    for (const [k, v] of s.machines ?? []) machT.set(k, v);
    nets.push(...(s.nets ?? []));
    for (const [x, y] of s.dummies ?? []) dummies.set(`${x},${y}`, newDummy(x, y));
    coreTalk = s.coreTalk ?? 0;
    wallIsDown = !!s.wallDown;
    setWallDown(wallIsDown);
    for (const m of s.mapMarks ?? []) mapMarks.add(m);
    gateSaves = s.gates ?? [];
    orbSaves = s.orbs ?? [];
    for (const j of s.smelting ?? []) smelting.push({ ...j });
    for (const [item, n, x, y, d] of s.ground ?? []) pickups.push({ item, x, y, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0, d, n: n > 1 ? n : undefined });
    Object.assign(beds, s.beds ?? {});
    worldPositions = s.positions ?? {};
  } catch (err) {
    console.warn("Could not load save:", err);
  }
}
let worldPositions: Record<string, { x: number; y: number }> = {};
// Older saves had 4 bag rows: move anything in the removed rows into free slots, or onto the floor
function compactOldBag() {
  for (let i = BAG_SLOTS; i < EQUIP_FIRST; i++) {
    const st = slots[i];
    if (!st) continue;
    slots[i] = null;
    const left = addStack(st);
    if (left > 0) pendingDrops.push({ ...st, n: left });
  }
  // a pouch used to go in the bag slot
  const bag = slots[EQUIP_FIRST + 8];
  if (bag && POUCHES[bag.id]) {
    const p = [0, 1, 2, 3].find((j) => !slots[POUCH_FIRST + j]);
    if (p !== undefined) { slots[POUCH_FIRST + p] = bag; slots[EQUIP_FIRST + 8] = null; }
  }
}
// the stash plus the enemies alive right now, each under its chunk
function stashWithLive(): [string, StashedEnemy[]][] {
  const m = new Map<string, StashedEnemy[]>();
  for (const [k, v] of enemyStash) m.set(k, [...v]);
  for (const e of liveEnemies()) {
    const k = `${Math.floor(e.x / CHUNK_PX)},${Math.floor(e.y / CHUNK_PX)}`;
    m.set(k, [...(m.get(k) ?? []), e]);
  }
  return [...m];
}
// now: the page is closing, so hand the save over at once
async function writeSave(now = false) {
  const out: Record<string, Uint8Array | Uint16Array> = {};
  for (const key of edited) {
    const c = chunks.get(key);
    out[key] = c ? new Uint16Array(c.data) : savedChunks[key];
  }
  worldPositions[CHAR_ID] = { x: P.x, y: P.y };
  const data: SaveData = {
    player: { x: P.x, y: P.y },
    positions: { ...worldPositions },
    inv: {},
    coreRootsGone: [...coreRootsGone],
    graves: graves.map((g) => ({ ...g, items: g.items.map((v) => ({ ...v })) })),
    chunks: out,
    bossDefeated,
    bosses: { ...bossSaves, ...Object.fromEntries(bossList.map((b) => [b.id, b.save()])) },
    tilled: [...tilled],
    watered: [...watered],
    crops: [...crops].map(([k, v]) => [k, { ...v }]),
    gold: [...goldPlants],
    roots: [...rootSpread],
    faces: [...faces],
    signs: [...signs], paints: [...paints],
    catching: [...catching],
    // (empty ones aren't kept)
    containers: [...containers].filter(([k, v]) => v.some((x) => x) || (!CREATIVE && usingGameGenerator() && sceneLootAt(...(k.split(",").map(Number) as [number, number])) !== undefined)).map(([k, v]) => [k, v.map((x) => (x ? { ...x } : null))]),
    floors: [...floors],
    groundSeeded: [...groundSeeded],
    rugs: [...rugs],
    hung: [...hungOver],
    rails: [...rails],
    vehicles: vehicles.map(({ id, x, y, dir, kart, ang }) => ({ id, x, y, dir, ang: kart?.ang ?? ang })),
    fenceSets: [...fenceSets],
    placedGround: [...placedGround],
    placedWater: [...placedWater],
    doorOpen: [...doorOpen],
    enemyStash: stashWithLive(),
    enemyPopulated: [...enemyPopulated],
    areaLastNear: [...areaLastNear],
    areaPending: [...areaPending],
    worldTime,
    beds: { ...beds },
    slimeEdits: [...slimeEdits],
    chrysBroken: [...chrysBroken],
    roofEdits: [...roofEdits],
    leverOn: [...leverOn], terminals: [...terminalsDone],
    muralsOpen: [...muralState].filter(([, s]) => s.open >= 0).map(([k]) => k),
    wireEdits: [...wireEdits],
    statueCrystals: [...statueCrystals],
    merchants: merchants.map((m) => m.save()), machines: [...machT], nets: nets.map((n) => ({ ...n })), dummies: [...dummies.values()].map((d) => [d.x, d.y] as [number, number]),
    coreTalk, wallDown: wallIsDown, mapMarks: [...mapMarks], gates: gateSaves, orbs: orbSaves,
    smelting: smelting.map((j) => ({ ...j })),
    ground: groundItems(),
  };
  data.pets = cardsOf([...(data.containers ?? []).flatMap(([, v]) => v), ...graves.flatMap((g) => g.items as Stack[]), ...(data.ground ?? []).map(([id, n, , , d]) => ({ id, n, d }))]);
  try {
    await writeGame({ pets: cardsOf(slots), slots: slots.map((v) => (v ? { ...v } : null)), skills, talents, hp: stats.hp, maxHealth: maxHp(), hunger: stats.hunger, seen: [...seenItems], water: canFill.watercan, water2: canFill[LARGE_CAN], lasting: { ...lasting }, souls: [...souls], soulsOff: [...soulsOff], ended, conds: [...buffs].map(([k, b]) => (b.tint ? [k, b.value, b.t, b.tint] : [k, b.value, b.t])), data, map: [...explored] }, now);
  } catch (err) {
    console.warn("Could not save:", err);
  }
}

// ---------- Crafting ----------

// Crafting takes from what you carry first, then from the chests by the station, nearest first (by you when it's by hand)
// [decompiled: CraftingHandler.GetNearbyChests, InventoryUtility.Craft; within 10 tiles, at most 20 chests]
type NearChest = { tile: number; c: (Stack | null)[] };
let craftChests: (st: Station) => NearChest[] = () => [];
const inChest = (c: (Stack | null)[], id: string) => c.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0);
const haveFor = (st: Station, id: string) => countOf(id) + craftChests(st).reduce((n, q) => n + inChest(q.c, id), 0);
function takeFor(st: Station, id: string, n: number) {
  n = removeItem(id, n);
  for (const { c } of craftChests(st)) for (let i = 0; i < c.length && n > 0; i++) {
    const s = c[i];
    if (s?.id !== id) continue;
    const m = Math.min(n, s.n);
    n -= m;
    if ((s.n -= m) <= 0) c[i] = null;
  }
}
function canCraft(r: Recipe, times = 1): boolean {
  if (r.any && r.any.items.reduce((n, i) => n + haveFor(r.station, i), 0) < times) return false;
  return Object.entries(costOf(r)).every(([item, n]) => haveFor(r.station, item) >= n * times);
}
// what a recipe takes: less at an anvil with the blacksmith talent [decompiled: InventoryUtility.GetAnyMaterialCostMultiplier]
const cheaper = (n: number) => (tal(123) ? Math.max(1, roundEven(n * (1 - tal(123) / 100))) : n);
function costOf(r: Recipe): Record<string, number> {
  if (!tal(123) || !/anvil/i.test(r.station)) return r.cost;
  return Object.fromEntries(Object.entries(r.cost).map(([item, n]) => [item, cheaper(n)]));
}


// ---------- HUD drawing helpers ----------
// Item icons cut from the player's own loot sprite sheets (positions in ITEM_ICONS come from the
// game's data). Tool and weapon icons point at a 40x40 animation frame where the tool fills only
// part of it, so those are trimmed to the tool itself.
const itemIcons: Record<string, Texture> = {};
// the pictures for the ground and the hand, at their own size and place (see SMALL_ICONS)
const smallIcons: Record<string, Texture> = {};
// A dish's picture takes the colours of what's in it: each of the eight colours it has for them is swapped for the ingredients' own
// [decompiled: ColorReplacer.UpdateColorReplacerFromObjectData]. Made the first time a dish is shown.
const dishSheets: Record<string, HTMLCanvasElement> = {};
const dishPics = (id: string, d: { dish: string; a: string; b: string }) => {
  const key = `dish_${d.dish}`, from = DISH_COLORS[DISHES[d.dish].object], to = [d.a, d.b].flatMap((x) => FOOD_COLORS[ITEM_OBJECT[x] ?? x] ?? []);
  if (!from || to.length !== 8) return;
  const paint = (rect?: [string, number, number, number, number]) => {
    const sheet = rect && dishSheets[rect[0]];
    if (!rect || !sheet) return;
    const [, x, y, w, h] = rect, c = document.createElement("canvas"), g = c.getContext("2d")!;
    c.width = w; c.height = h;
    g.drawImage(sheet, x, y, w, h, 0, 0, w, h);
    const img = g.getImageData(0, 0, w, h), p = img.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      // (within 2 of 255, as the game's numbers are rounded)
      const k = from.findIndex((f) => Math.abs((f >> 16) - p[i]) <= 2 && Math.abs(((f >> 8) & 255) - p[i + 1]) <= 2 && Math.abs((f & 255) - p[i + 2]) <= 2);
      if (k >= 0) { p[i] = to[k] >> 16; p[i + 1] = (to[k] >> 8) & 255; p[i + 2] = to[k] & 255; }
    }
    g.putImageData(img, 0, 0);
    const t = Texture.from(c);
    t.source.scaleMode = "nearest";
    return t;
  };
  const big = paint(ITEM_ICONS[key]), small = paint(SMALL_ICONS[key]);
  if (big) itemIcons[id] = big;
  if (small ?? big) smallIcons[id] = (small ?? big)!;
};
const iconKeyOf = (id: string) => {
  const d = dishOf(id);
  if (!d) return plainKeyOf(id);
  if (!itemIcons[id]) dishPics(id, d);
  return itemIcons[id] ? id : plainKeyOf(id);
};
const smallPic = (id: string): Texture | undefined => smallIcons[iconKeyOf(id)] ?? itemIcons[iconKeyOf(id)];
// the game's pixel fonts (see FONTS in config.ts), loaded once the player's files are read
const fonts: Record<string, BitFont | null> = {};
async function buildItemIcons(assets: Record<string, ArrayBuffer>) {
  const sheets = new Map<string, { canvas: HTMLCanvasElement; tex: Texture } | null>();
  const sheetOf = async (sheet: string) => {
    if (!sheets.has(sheet)) {
      const buf = assets[sheet];
      if (!buf) {
        sheets.set(sheet, null);
      } else {
        const canvas = await bitmapOf(buf);
        const tex = Texture.from(canvas);
        tex.source.scaleMode = "nearest";
        sheets.set(sheet, { canvas, tex });
      }
    }
    return sheets.get(sheet);
  };
  for (const [item, [sheet, x, y, w, h]] of Object.entries(ITEM_ICONS)) {
    const [ss, sx, sy, sw, sH] = SMALL_ICONS[item] ?? [sheet, x, y, w, h], small = await sheetOf(ss);
    if (item.startsWith("dish_")) for (const f of [ss, sheet]) { const o = await sheetOf(f); if (o) dishSheets[f] = o.canvas; }
    if (small) smallIcons[item] = new Texture({ source: small.tex.source, frame: new Rectangle(sx, sy, sw, sH) });
    const sh = await sheetOf(sheet);
    if (!sh) continue;
    let fx = x, fy = y, fw = w, fh = h;
    if (w > 16 || h > 16) {
      const d = sh.canvas.getContext("2d")!.getImageData(x, y, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          if (d[(j * w + i) * 4 + 3] > 0) {
            x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j);
          }
      if (x1 >= 0) {
        fx = x + x0; fy = y + y0; fw = x1 - x0 + 1; fh = y1 - y0 + 1;
      }
    }
    itemIcons[item] = new Texture({ source: sh.tex.source, frame: new Rectangle(fx, fy, fw, fh) });
  }
}
// UI pieces from the player's files, drawn as stretchable frames: corners keep their size, edges
// stretch along one direction and the middle stretches both ways (the sprite data gives the borders)
type Nine = { parts: (Texture | null)[]; l: number; t: number; r: number; b: number; w: number; h: number };
const ui: Record<string, Nine> = {};
async function buildUi(assets: Record<string, ArrayBuffer>) {
  const sources = new Map<string, Texture>();
  for (const [key, [sheet, x, y, w, h, l, t, r, b]] of Object.entries(UI_SPRITES)) {
    if (!assets[sheet]) continue;
    let base = sources.get(sheet);
    if (!base) {
      base = Texture.from(await bitmapOf(assets[sheet]));
      base.source.scaleMode = "nearest";
      sources.set(sheet, base);
    }
    const xs = [x, x + l, x + w - r, x + w], ys = [y, y + t, y + h - b, y + h];
    const parts: (Texture | null)[] = [];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        const pw = xs[i + 1] - xs[i], ph = ys[j + 1] - ys[j];
        parts.push(pw > 0 && ph > 0 ? new Texture({ source: base.source, frame: new Rectangle(xs[i], ys[j], pw, ph) }) : null);
      }
    ui[key] = { parts, l, t, r, b, w, h };
  }
}
// draw a UI piece stretched to w x h at pixel scale s; returns false if the piece is missing
function drawNine(g: Graphics, key: string, x: number, y: number, w: number, h: number, s: number, tint = 0xffffff, alpha = 1): boolean {
  const n = ui[key];
  if (!n) return false;
  let l = n.l * s, r = n.r * s, t = n.t * s, b = n.b * s;
  if (l + r > w) { const k = w / (l + r); l = Math.floor(l * k); r = w - l; }
  if (t + b > h) { const k = h / (t + b); t = Math.floor(t * k); b = h - t; }
  const dx = [x, x + l, x + w - r, x + w], dy = [y, y + t, y + h - b, y + h];
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) {
      const p = n.parts[j * 3 + i];
      const pw = dx[i + 1] - dx[i], ph = dy[j + 1] - dy[j];
      if (p && pw > 0 && ph > 0) texA(g, p, tint, alpha, dx[i], dy[j], pw, ph);
    }
  return true;
}
// draw an item's icon centered in a box of size s (pixel-perfect: whole-number scaling)
function drawItemIcon(g: Graphics, item: string, x: number, y: number, s: number): boolean {
  const t = itemIcons[iconKeyOf(item)];
  if (!t) return false;
  const k = Math.max(1, Math.floor((s * 0.8) / Math.max(t.width, t.height)));
  const w = t.width * k, h = t.height * k;
  g.texture(t, 0xffffff, Math.round(x + (s - w) / 2), Math.round(y + (s - h) / 2), w, h);
  return true;
}


// Minimap: shows the parts of the world you have been near (one cell = 4x4 tiles)
const explored = new Set<string>();
const MINI_W = 210, MINI_H = 120, MINI_PX = 2, MINI_TILES = 4; // (a tile of the small map is one of the game's pixels [decompiled: MapUI MINI_MAP_ZOOM 1])
  // a tile's colour: the topmost of what lies there that has one, dirt's where its own ground has none [decompiled: MapUpdateSystem, TileTypeColorLookupSystem]
  const mapColor = (tx: number, ty: number): number => {
    const C = (set: number, type: number) => MAP_COLORS[set]?.[type] ?? MAP_COLORS[0][type] ?? 0;
    const t = tileAt(tx, ty), c = genCell(tx, ty);
    if (t === GREAT_WALL) return C(4, 74);
    if (isWallLike(t)) {
      const built = t >= BUILD_WALL0 && t < BUILD_WALL0 + BUILD_WALLS.length ? BUILD_WALLS[t - BUILD_WALL0][0] : -1;
      if (built >= 0) return C(built, 35);
      if (c && c.wall >= 0 && c.ore >= 0) return C(c.ore, 129);
      return C(t >= NAT_WALL0 && t < NAT_WALL0 + NAT_ARTS.length ? NAT_ARTS[t - NAT_WALL0][0] : c && c.wall >= 0 ? c.wall : 0, 35);
    }
    const k = `${tx},${ty}`, rug = rugs.get(k), fl = floors.get(k), sf = sceneGround(tx, ty)?.floor, ground = groundTileset(tx, ty);
    if (t === ROOT) return C(ground, 131);
    if (rug !== undefined) return C(rug, 67);
    if (fl !== undefined) return C(fl >= 1000 ? (fl - 1000) >> 1 : 5, isBridge(fl) ? 65 : 64);
    if (sf) return C(sf.set, sf.bridge ? 65 : 64);
    if (t === WATER) return C(waterTsAt(tx, ty), 126);
    if (t === HOLE) return C(0, 33);
    const slime = slimeSetAt(tx, ty);
    if (slime >= 0) return C(slime, 132);
    if (hasChrysalis(tx, ty)) return C(ground, 134);
    return C(ground, 46);
  };
  const worldMap = new WorldMap(mapColor), miniView = new MiniView(MINI_W / MINI_PX, MINI_H / MINI_PX);
  let mapRow = 0, mapFilled = false;

type LightState = {
  ctx: CanvasRenderingContext2D;
  img: ImageData;
  tex: Texture;
  gctx: CanvasRenderingContext2D;
  gimg: ImageData;
  gtex: Texture;
  cols: number;
  rows: number;
};

// set by the world's mode and the character's type (see modes.ts)
// Creative options [decompiled: CreativeModeOptionsUI]; what god mode does is the game's own list [text:
// I2Languages godModeOptionDesc]: walk through objects, break them in one hit with no drops, place faster,
// nothing used up; also no damage taken and no wear
let godMode = false, worldPaused = false;
let bossMax = BOSS_HP, bossLeap = BOSS_LEAP_DAMAGE, bossLootAmount = 1, charType: CharacterType = "standard";

// how presents open and the seasonal merchant arrives and calls out [decompiled: EffectEventExtensions ChristmasEffect ... LunarEffect,
// SpawnNPC; SeasonalMerchant.interactSFX]
const PRESENT_FX: Record<string, { puffs: [string, number][]; sfx: string }> = {
  HalloweenGoodieBag: { puffs: [["HalloweenConfetti", 40], ["HalloweenConfetti2", 40]], sfx: "goodieBag" },
  ChristmasPresent: { puffs: [["ChristmasConfetti", 20], ["ChristmasConfetti2", 30], ["Snowflakes", 30], ["SnowLinger", 60]], sfx: "christmasPresent" },
  ChristmasLuxuryPresent: { puffs: [["LuxaryConfetti", 20], ["LuxaryConfetti2", 30], ["Snowflakes", 30], ["SnowLinger", 60]], sfx: "christmasPresentLuxary" },
  ValentinePresent: { puffs: [["ValentineConfetti", 20], ["ValentineConfetti2", 30], ["Hearts", 15]], sfx: "valentinePresent" },
  RedEnvelope: { puffs: [["LunarPoof", 20]], sfx: "lunarRedEnvelopeOpen" },
};
const SEASON_ARRIVE: Record<number, { puffs: [string, number?][]; sfx: string }> = {
  1: { puffs: [["LeafDebris", 20], ["Confetti"], ["Confetti2"]], sfx: "merchantComes" }, 2: { puffs: [["HalloweenConfetti", 20], ["HalloweenConfetti2", 20]], sfx: "merchantComes" },
  3: { puffs: [["Snowflakes", 30], ["SnowLinger", 60], ["SnowItemDust", 30]], sfx: "christmasPresent" }, 4: { puffs: [["Hearts", 50]], sfx: "valentinePresent" },
};
const SEASON_HAIL: Record<number, string> = { 2: "halloweenMerchant", 3: "santaHohoho", 4: "valentineMerchant", 5: "anniversaryMerchant", 7: "lunarMerchant" };
// object numbers of what isn't kept by one here, for what it drops in a season
const SEASON_OID: Record<string, number> = { slime: 3000, larva: 3001, redslime: 3008, shrooman: 3009 };

let loading: WorldLoading | null = null;
async function main() {
  startPad();
  const assets = await ensureAssets();
  // snow on the dirt, the wooden roots and the stone at Christmas
  if (seasonNow() === 3) for (const [plain, snow] of Object.entries(SNOW_TILES)) if (assets[snow]) assets[plain] = assets[snow];
  // the pictures the season puts in place of the usual ones [decompiled: SpriteSkinFromEntityAndSeason]
  const DRESS = Object.fromEntries(Object.entries(SEASON_SKINS[seasonNow()] ?? {}).filter(([, v]) => assets[v[0]]));
  const dressed = (file: string) => DRESS[file]?.[0] ?? file;
  initSound(assets);
  // the title tune, from your first click or key (browsers allow no sound before it)
  let titleOn = false;
  const titleTune = () => { if (titleOn) return; titleOn = true; musicDeck.play(ROSTERS.title.tracks[0], true); };
  for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, titleTune);
  const picked = await showMenu(assets);
  for (const ev of ["pointerdown", "keydown"]) window.removeEventListener(ev, titleTune);
  if (titleOn) {
    musicDeck.fade(1);
    const t = setInterval(() => { musicVolume(); if (musicNow().volume <= 0.002) { clearInterval(t); musicDeck.stop(); } }, 50);
  }
  const chosen = picked.world, who = picked.character;
  // a new character's first world begins with the story, then you wake up from the Core [decompiled: SaveSlotPlayOption.StartGame,
  // IsFirstTimePlayingOnAnyServer; SceneHandler: the waking plays after the Intro scene]
  const firstTime = who.visits === 0 && chosen.worldGenerationType !== "Creative" && !new URLSearchParams(location.search).has("nointro");
  if (firstTime) await playIntro(assets);
  loading = worldLoading(assets[HOURGLASS.file]);
  onBitmap.f = loading.step;
  who.visits = (who.visits ?? 1) + 1;
  openSaves(picked.character, chosen);
  CHAR_ID = picked.character.guid;
  setSeed(chosen.seed);
  const params = await loadParams(chosen.index), levels = PARAM_NAMES.map((n) => params[n] ?? 2);
  charType = picked.character.type;
  setCreative(chosen.worldGenerationType === "Creative");
  setBundlesOff(chosen.bundlesOff);
  // god mode is remembered, off at first [decompiled: PrefsData.godeMode]
  try { godMode = CREATIVE && localStorage.getItem("cavekit-godmode") === "1"; } catch { /* storage blocked */ }
  applyWorldMode(chosen.worldMode);
  const scale = modeScale(chosen.worldMode);
  bossMax = roundEven(BOSS_HP * scale.hp);
  bossLeap = roundEven(BOSS_LEAP_DAMAGE * scale.damage);
  bossLootAmount = scale.bossLoot;
  // the start room comes from the game's own StartScene data in the player's files
  const text = (n: string) => (assets[n] ? new TextDecoder().decode(assets[n]) : undefined);
  const sceneText = text("StartScene.asset");
  const scene = sceneText && !CREATIVE ? parseStartScene(sceneText) : null;
  { const t = text("I2Languages.asset"); if (t) readWords(t); } // the game's words for the hover window
  if (!scene && !CREATIVE) console.warn("StartScene.asset not found or not readable; using the simple start area.");
  setStartScene(scene, text("MushroomEntity.asset"));
  // loot tables and the object list they use, from the player's own files
  loadObjectIds(text("ObjectID.json"));
  loadLootTables(text("LootTableBank.asset"));
  if (!lootLoaded()) console.warn("LootTableBank.asset not found; drops use simple fallbacks.");
  setupWorld();
  // the game's own world generator (its compute shader, run with WebGL2) and tile rules
  if (!CREATIVE) setWorldGenData(text("CoreKeeper World Default Parameters.asset"), text("TileTypeMapping.asset"), levels);
  setEnvTable(text("EnvironmentSpawnObjectsTable.asset"), levels);
  // the game's rooms, placed through the world with its own rules (see scenes.ts)
  if (!CREATIVE) setScenes(SCENE_FILES.map(text), Object.fromEntries([...Object.keys(SCENE_OBJECT_TILES), ...Object.keys(SCENE_SPAWNS)].map((n) => [n, text(`${n}.asset`)])), text);
  console.log(`Rooms: ${SCENES.length} of ${SCENE_FILES.length} room files read; dungeons: ${dungeonCount()}`);
  console.log(usingGameGenerator() ? "World: using the game's generator" : "World: using the simple generator");
  const tsText = text("tileset_main.asset");
  if (tsText) {
    const layers = parseTilesetLayers(tsText);
    // [data: tileset_main layers] 8 = ground (tile 46), 3 = wall top (tile 35), 18 = ground slime (tile 132)
    groundLut = layers.get(8) ?? null;
    wallLut = layers.get(3) ?? null;
    slimeLut = layers.get(18) ?? null;
    chrysLut = layers.get(21) ?? null;
    faceLut = layers.get(4) ?? null; // wall front faces (extruded from the wall, master sheet)
    waterLut = layers.get(10) ?? null; // water surface foam (tile 126)
    rootLut = layers.get(15) ?? null; // big roots (tile 131)
    cliffLut = layers.get(9) ?? null; // ground cliff edge (extruded ground, master sheet)
    dugLut = layers.get(16) ?? null; // LayerName.dugUpGround
    wetLut = layers.get(17) ?? null; // LayerName.wateredGround
  } else console.warn("tileset_main.asset not found; tiles are matched from their art instead.");
  const exText = text("tileset_extras.asset");
  if (exText) wireLut = parseTilesetLayers(exText).get(33) ?? null;
  const bbText = text("tileset_base_building.asset");
  if (bbText) {
    const layers = parseTilesetLayers(bbText);
    floorLut = layers.get(28) ?? null; // LayerName.floor
    rugLut = layers.get(32) ?? null; // LayerName.rug
    looseLut = simpleLayer(layers.get(45)); // LayerName.looseFlooring
    bridgeLut = layers.get(29) ?? null; // LayerName.bridge
    bbFaceLut = layers.get(4) ?? null; // wall front faces of BaseBuilding walls
    fenceLut = layers.get(31) ?? null; // LayerName.fence
    fenceFrontLut = layers.get(49) ?? null; // LayerName.fenceFront
    fenceShadowLut = layers.get(48) ?? null; // LayerName.fenceShadow
  }
  await loadSave();
  compactOldBag();
  // anything already carried counts as seen (older saves didn't record it)
  for (const st of slots) if (st) seenItems.add(st.id);
  syncHotbar();

  const app = new Application();
  await app.init({ resizeTo: window, background: "#050404", roundPixels: true });
  document.body.style.margin = "0";
  document.body.style.overflow = "hidden";
  app.canvas.style.display = "block";
  document.body.appendChild(app.canvas);
  app.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Turn the player's files into textures
  tileSets = [await buildTileSet(assets, "Dirt"), await buildTileSet(assets, "Clay"), await buildTileSet(assets, "Stone")];
  if (assets["tileset_Alien_ground.png"] && assets["tileset_Alien_wall.png"]) alienSet = await buildTileSet(assets, "Alien");
  if (assets["tileset_Dirt_bigRoot.png"]) bigRootPieces = await cutBigRoots(assets["tileset_Dirt_bigRoot.png"]);
  for (const [file, set] of [["tileset_Dirt_water.png", (t: Texture) => (waterSheet = t)], ["tileset_Dirt_bigRoot.png", (t: Texture) => (rootSheet = t)]] as const)
    if (assets[file]) {
      const t = Texture.from(await bitmapOf(assets[file]));
      t.source.scaleMode = "nearest";
      set(t);
    }
  await buildItemIcons(assets);
  await buildUi(assets);
  for (const [face, [file, sheet]] of Object.entries(FONTS)) fonts[face] = await loadFont(assets, file, sheet);
  // Characters a font lacks are looked up in the button font first (PugFont glyph lookup:
  // GetFont(FontFace.button) before the face's other fonts), so button glyphs work in any text.
  const btnFont = await loadFont(assets, "buttonfont_new.asset", "buttonfont_new.png");
  if (btnFont) for (const f of Object.values(fonts)) if (f)
    for (const [ch, g] of btnFont.glyphs) if (!f.glyphs.has(ch)) f.glyphs.set(ch, { ...g, src: btnFont.sheet });
  oreTex = [];
  for (const [file, firstOnly] of [["dirt_tileset.png", true], ["clay_tileset.png", false], ["stone_tileset.png", false]] as const)
    oreTex.push(assets[file] ? await cutOre(assets[file], firstOnly) : []);
  faceTex = [];
  masterTex.length = 0;
  pebbleTex = [];
  greenTex = [];
  wallGrassTex = [];
  crackTex = [];
  for (const file of ["dirt_tileset.png", "clay_tileset.png", "stone_tileset.png"]) {
    faceTex.push(assets[file] ? await cutFaces(assets[file]) : []);
    if (assets[file]) {
      const mt = Texture.from(await bitmapOf(assets[file]));
      mt.source.scaleMode = "nearest";
      masterTex.push(mt);
    } else masterTex.push(null);
    crackTex.push(assets[file] ? await cutCracks(assets[file]) : []);
    const cl = assets[file] ? await cutClutter(assets[file]) : { pebbles: [], greens: [], wallGrass: [] };
    pebbleTex.push(cl.pebbles);
    greenTex.push(cl.greens);
    wallGrassTex.push(cl.wallGrass);
  }
  const coreCanvas = await bitmapOf(assets[dressed("coreBase.png")]);
  const coreTex = Texture.from(coreCanvas);
  coreTex.source.scaleMode = "nearest";
  const torchCanvas = await bitmapOf(assets["Torch.png"]);
  torchBaseTex = Texture.from(torchCanvas);
  torchBaseTex.source.scaleMode = "nearest";
  const flameCanvas = await bitmapOf(assets["TorchFire_idle.png"]);
  const flameBase = Texture.from(flameCanvas);
  flameBase.source.scaleMode = "nearest";
  flameTex = [];
  for (let i = 0; i < Math.floor(flameCanvas.width / 32); i++)
    flameTex.push(new Texture({ source: flameBase.source, frame: new Rectangle(i * 32, 0, 32, 32) }));
  const nearestTex = async (file: string) => {
    const t = Texture.from(await bitmapOf(assets[dressed(file)]));
    t.source.scaleMode = "nearest";
    return t;
  };
  mushroomTex = [await nearestTex("mushroom_.png"), await nearestTex("mushroom_2.png"), await nearestTex("mushroom_3.png")];
  chestTex = await nearestTex("chestCopper.png");
  propTex[WORKBENCH] = await nearestTex("workbenchWood_down.png");
  propTex[FURNACE] = await nearestTex("furnace.png");
  propTex[ANVIL] = await nearestTex("anvilCopper.png");
  propTex[TINBENCH] = await nearestTex("workbenchTin_down.png");
  if (assets["workbenchCopper_down.png"]) propTex[COPPERBENCH] = await nearestTex("workbenchCopper_down.png");
  if (assets["cookingPot.png"]) propTex[COOKINGPOT] = await nearestTex("cookingPot.png");
  if (assets["alchemistTable_down.png"]) propTex[ALCHEMY] = await nearestTex("alchemistTable_down.png");
  if (assets["repairStation_down.png"]) propTex[SALVAGE] = await nearestTex("repairStation_down.png");
  // the plain chest's sprite is set by a reskin data block that isn't readable here; chestGreen is
  // the world sprite matching its item icon (lootsprites_3) pixel for pixel
  if (assets["chestGreen.png"]) propTex[STORAGE] = await nearestTex("chestGreen.png");
  if (assets["bossChestGlurch.png"]) propTex[GLURCH_CHEST] = await nearestTex("bossChestGlurch.png");
  if (assets["anvilTin_down.png"]) propTex[TINANVIL] = await nearestTex("anvilTin_down.png");
  // building: wood walls (their own wall sheet and master sheet), floors, bridges, fences
  if (assets["tileset_BaseBuildingWood_wall.png"]) {
    const wc = await bitmapOf(assets["tileset_BaseBuildingWood_wall.png"]);
    tileSets[3] = { ...tileSets[0], wall: sliceSheet(wc), cache: new Map() };
  } else tileSets[3] = tileSets[0];
  masterTex[3] = assets["decoration.png"] ? await nearestTex("decoration.png") : null;
  {
    const gt = text("tileset_glass.asset"), f = ["tileset_Glass_wall.png", "tileset_Glass_wall_normals.png", "decoration_glass.png", "decoration_glass_normal.png"];
    if (gt && f.every((n) => assets[n])) {
      const [a, b, d, e] = await Promise.all(f.map((n) => bitmapOf(assets[n])));
      glassArt = makeGlassArt(parseTilesetLayers(gt), [a, b], [d, e]);
    }
  }
  // the rooms' stone-brick walls: BaseBuildingStone's wall sheet and master sheet (decoration2.png)
  if (assets["tileset_BaseBuildingStone_wall.png"]) {
    const wc = await bitmapOf(assets["tileset_BaseBuildingStone_wall.png"]);
    tileSets[4] = { ...tileSets[2], wall: sliceSheet(wc), cache: new Map() };
  } else tileSets[4] = tileSets[2];
  masterTex[4] = assets["decoration2.png"] ? await nearestTex("decoration2.png") : null;
  // the other biomes' own wall and ground sheets (see NAT_ARTS)
  // (built in the background once the game runs: they take most of a minute, and those biomes start
  // 400 tiles out; the stone set stands in until each is ready, then cells using it are redrawn)
  for (let i = 0; i < NAT_ARTS.length; i++) tileSets[NAT_ART0 + i] = tileSets[2];
  for (let i = 0; i < BUILD_WALLS.length; i++) tileSets[BUILD_ART0 + i] = tileSets[2];
  // redraw what uses a wall and ground set that has just been read
  const redrawArt = (art: number) => {
    for (const c of chunks.values()) {
      if (!c.root) continue;
      redrawDecor(c);
      redrawFaces(c);
      redrawOre(c);
      for (let y = 0; y < CHUNK; y++)
        for (let x = 0; x < CHUNK; x++) {
          const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y, id = c.data[y * CHUNK + x];
          if ((isSolid(id) ? wallSetOf(id) : zoneOf(tx, ty)) === art) refreshCell(c, tx, ty);
        }
    }
  };
  void (async () => {
    for (const [i, [, name, master]] of BUILD_WALLS.entries()) {
      const art = BUILD_ART0 + i, wall = assets[`tileset_${name}_wall.png`];
      // the Great Wall is drawn straight from its master sheet (see updateGreatTop)
      if (name === "Extras" && assets[master] && wallLut) {
        wallArt = await nearestTex(master);
        tileSets[art] = { ...tileSets[2], cache: new Map() };
        redrawArt(art);
        continue;
      }
      if (!wall) continue;
      if (assets[master]) masterTex[art] = await nearestTex(master);
      tileSets[art] = { ...tileSets[2], wall: sliceSheet(await bitmapOf(wall)), cache: new Map() };
      redrawArt(art);
      await new Promise((r) => setTimeout(r, 0));
    }
    for (const [ts, o] of Object.entries(LATER_ORE))
      if (assets[o.master]) laterOreTex.set(Number(ts), await cutOre(assets[o.master], false, [o.col]));
    for (const [i, [, name]] of NAT_ARTS.entries()) {
      if (!assets[`tileset_${name}_ground.png`] || !assets[`tileset_${name}_wall.png`]) continue;
      const art = NAT_ART0 + i;
      const mf = NAT_MASTER[name];
      if (mf && assets[mf]) {
        masterTex[art] = await nearestTex(mf);
        crackTex[art] = await cutCracks(assets[mf]);
        const cl = await cutClutter(assets[mf]);
        pebbleTex[art] = cl.pebbles;
        greenTex[art] = cl.greens;
      }
      tileSets[art] = await buildTileSet(assets, name);
      redrawArt(art);
      await new Promise((r) => setTimeout(r, 0));
    }
  })();
  if (assets["tileset_BaseBuildingWood_floor.png"]) floorSheet = await nearestTex("tileset_BaseBuildingWood_floor.png");
  // every building tileset's floor and bridge sheet, by floor kind
  for (const [set, name] of Object.entries(BUILD_SET_NAMES))
    for (const bridge of [false, true]) {
      const f = `tileset_${name}_${bridge ? "bridge" : "floor"}.png`;
      if (assets[f]) floorSheets.set(floorKind(Number(set), bridge), await nearestTex(f));
    }
  for (const bridge of [false, true]) { const t = floorSheets.get(floorKind(34, bridge)); if (t) for (const { set } of GLASS_COLORS) floorSheets.set(floorKind(set, bridge), t); }
  for (const [set, name] of Object.entries(BUILD_SET_NAMES))
    if (assets[`tileset_${name}_rug.png`]) rugSheets.set(Number(set), await nearestTex(`tileset_${name}_rug.png`));
  if (assets["tileset_BaseBuildingWood_fenceShadow.png"]) fenceShadowSheet = await nearestTex("tileset_BaseBuildingWood_fenceShadow.png");
  for (const [set, f] of Object.entries(LOOSE_SHEETS)) if (assets[f]) rugSheets.set(Number(set), await nearestTex(f));
  for (const [set, master, name] of FENCE_SETS) {
    if (assets[master]) fenceMaster.set(set, await nearestTex(master));
    const sh = `tileset_${name}_fenceShadow.png`;
    if (assets[sh]) fenceShadowSheets.set(set, await nearestTex(sh));
  }
  for (const f of ["woodDoor_horizontal_closed.png", "woodDoor_horizontal_open.png", "woodDoor_vertical_closed.png", "woodDoor_vertical_open_top.png"])
    if (assets[f]) doorTex[f] = await nearestTex(f);
  if (doorTex["woodDoor_horizontal_closed.png"]) propTex[WOODDOOR] = doorTex["woodDoor_horizontal_closed.png"];
  if (assets["wood_spike_Trap_base.png"]) propTex[WOODSPIKES] = await nearestTex("wood_spike_Trap_base.png");
  if (assets["spikeTrapBase.png"]) propTex[SPIKES] = await nearestTex("spikeTrapBase.png");
  for (const f of ["spikeTrapWood_attack.png", "spikeTrapSpike_attack.png", "spikeTrapWood_idle.png", "spikeTrapSpike_idle.png"])
    if (assets[f]) fxTex[f] = await nearestTex(f);
  if (assets["bed.png"]) propTex[BED] = propTex[SIDEWAYS[BED]] = await nearestTex("bed.png");
  // digging spots: cells of the environment atlas [data: Sprite digging_spot_0 / _clay_0 / _stone_0]
  {
    const env = "sactx-0-512x512-Uncompressed-environment";
    if (assets[env]) {
      const et = await nearestTex(env);
      for (const [x, y] of [[98, 73], [82, 28], [253, 406]]) digSpotTex.push(new Texture({ source: et.source, frame: new Rectangle(x, y, 16, 16) }));
      propTex[DIGSPOT] = digSpotTex[0]!;
    }
  }
  // bombs, projectiles and the explosion decal
  for (const f of ["bomb.png", "dynamitePack.png", "scatterGrenade_pulse.png", "stunGrenade_spin.png", "fireBig_idle.png", ...SHOT_SHEETS, ...LATER_SHEETS, "largeBomb.png", "explodeDecal 1_0.png", "puffs_dust.png"])
    if (assets[f]) fxTex[f] = await nearestTex(f);
  for (const f of [...VEHICLE_FILES, ...KART_FILES, ...NET_FILES, ...DUMMY.files, ...BELT_FILES, ...DRILL_FILES, ...ARM_FILES]) if (assets[f]) fxTex[f] = await nearestTex(f);
  // the particle effects' textures (see particles.ts)
  for (const f of PARTICLE_TEXTURES) if (assets[f] && !fxTex[f]) fxTex[f] = await nearestTex(f);
  if (assets["tileset_Dirt_chrysalis.png"]) chrysSheet = await nearestTex("tileset_Dirt_chrysalis.png");
  if (assets["hartcore_special_tileset.png"]) wireSheet = await nearestTex("hartcore_special_tileset.png");
  {
    const wrapped = async (f: string) => {
      if (!assets[f]) return Texture.WHITE;
      const t = await nearestTex(f);
      t.source.addressMode = "repeat"; t.source.scaleMode = "linear";
      return t;
    };
    let map: { data: Float32Array; w: number; h: number } | undefined;
    if (assets["WaterHeightmap.png"]) {
      const b = await bitmapOf(assets["WaterHeightmap.png"]), cv = document.createElement("canvas");
      cv.width = b.width; cv.height = b.height;
      const g = cv.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(b, 0, 0);
      const d = g.getImageData(0, 0, b.width, b.height).data;
      map = { w: b.width, h: b.height, data: Float32Array.from({ length: b.width * b.height }, (_, i) => d[i * 4] / 255) };
    }
    if (assets["caustics_1.png"]) water = makeWater(gpuWaves(app.renderer, map), await wrapped("caustics_1.png"), await wrapped("FlowMap.png"), await wrapped("OffsetMap.png"));
    if (assets[SINKER_SHEET]) fxTex[SINKER_SHEET] = await nearestTex(SINKER_SHEET);
  }
  for (const [ts, name] of COVER_TILESETS) {
    if (assets[`tileset_${name}_water.png`]) waterSheets.set(ts, await nearestTex(`tileset_${name}_water.png`));
    if (assets[`tileset_${name}_bigRoot.png`]) rootSheets.set(ts, await nearestTex(`tileset_${name}_bigRoot.png`));
  }
  for (const [ts, name] of COVER_TILESETS) {
    if (assets[`tileset_${name}_chrysalis.png`]) coverSheets.set(`c${ts}`, await nearestTex(`tileset_${name}_chrysalis.png`));
    if (assets[`tileset_${name}_groundSlime.png`]) coverSheets.set(`s${ts}`, await nearestTex(`tileset_${name}_groundSlime.png`));
  }
  for (const [z, b] of ["Dirt", "Clay", "Stone"].entries()) {
    dugSheet[z] = assets[`tileset_${b}_dugUpGround.png`] ? await nearestTex(`tileset_${b}_dugUpGround.png`) : null;
    wetSheet[z] = assets[`tileset_${b}_wateredGround.png`] ? await nearestTex(`tileset_${b}_wateredGround.png`) : null;
  }
  await loadShadows(assets);
  // (many small files: read together, the recoloured plants one by one below)
  await Promise.all(PROP_FILES.map(async (f) => { if (f.endsWith(".png") && assets[f] && !PLANT_GRADIENT[f] && !envTex[f]) envTex[f] = await nearestTex(f); }));
  // [data: GradientMapDataBlock] a gradient-mapped sprite is drawn in grays; the gray picks one of
  // the map's N colors (N gray steps of 256/N), so the same plant art becomes each crop
  const gradTex = async (f: string, gm: string) => {
    const cols = [...gm.matchAll(/rgba: (\d+)/g)].map((m) => Number(m[1]));
    const cv = await bitmapOf(assets[f]);
    const ctx = cv.getContext("2d")!;
    const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
    for (let k = 0; k < d.length; k += 4) {
      if (!d[k + 3]) continue;
      const v = cols[Math.min(cols.length - 1, Math.floor((d[k] * cols.length) / 256))]; // Color32 packed r | g<<8 | b<<16
      d[k] = v & 255; d[k + 1] = (v >>> 8) & 255; d[k + 2] = (v >>> 16) & 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = Texture.from(cv);
    t.source.scaleMode = "nearest";
    return t;
  };
  await Promise.all([...TURN_FILES, ...GATE_FILES].map(async (f) => { if (assets[f] && !envTex[f]) envTex[f] = await nearestTex(f); }));
  for (const f of [...ENV_FILES, ...PROP_FILES, ...TERMINAL_FILES, ...KART_FILES, ...LATE_PROP_FILES]) {
    if (!f.endsWith(".png") || !assets[f] || envTex[f]) continue;
    const gm = PLANT_GRADIENT[f] && text(PLANT_GRADIENT[f]);
    envTex[f] = gm ? await gradTex(f, gm) : await nearestTex(f);
  }
  readPaint = async (f, paint, key) => {
    const [kind, list] = PAINTED_ART[f], pic = list[paint];
    if (kind) { const gm = text(pic); if (gm && assets[f]) envTex[key] = await gradTex(f, gm); }
    else if (assets[pic]) envTex[key] = await nearestTex(pic);
  };
  // the golden plants: the same pictures through their golden maps
  for (const c of GEN_CROPS) {
    const gm = c.gold && text(c.gold);
    if (gm) for (const p of c.stages) if (assets[p[0]]) {
      envTex[`gold/${p[0]}`] = await gradTex(p[0], gm);
      if (p[5] && envTex[p[5]]) envTex[emissiveOf(`gold/${p[0]}`)] = envTex[p[5]];
    }
  }
  // The mouse pointer: cursor_inv from the UI atlas in the picked skin's colours, and the crosshair (see cursors.ts)
  const pointerPic = assets["sactx-0-256x128-Uncompressed-ui"] ? await bitmapOf(assets["sactx-0-256x128-Uncompressed-ui"]) : null;
  const aimPics = AIM_FILES.every((f) => assets[f]) ? await Promise.all(AIM_FILES.map((f) => bitmapOf(assets[f]))) : null;
  const skinTex = new Map<string, Texture>();
  const skinned = (key: string, make: () => HTMLCanvasElement) => {
    let t = skinTex.get(key);
    if (!t) { t = Texture.from(make()); t.source.scaleMode = "nearest"; skinTex.set(key, t); }
    return t;
  };
  const pointerNow = () => (pointerPic ? skinned(`p${prefs.cursor}`, () => recolour(pointerPic, 147, 94, 8, 8, cursorRamp(prefs.cursor))) : null);
  const aimNow = () => (aimPics ? skinned(`a${prefs.aim},${prefs.aimOutline}`, () => recolour(aimPics[prefs.aimOutline], 0, 0, 9, 9, aimRamp(prefs.aim, !!prefs.aimOutline))) : null);
  pointerTex = pointerNow();
  {
    const r = await nearestTex("plant_root_ripe.png"); // 8 frames of 19x14; the first one is used
    propTex[ROOT] = new Texture({ source: r.source, frame: new Rectangle(0, 0, 19, 14) });
    const gs = await nearestTex("tileset_Dirt_groundSlime.png"); // a plain slime tile from the sheet
    slimeFloorTex = new Texture({ source: gs.source, frame: new Rectangle(32, 0, 16, 16) });
    slimeSet = await buildEdgeSet(assets["tileset_Dirt_groundSlime.png"]);
  }
  // Larva: three 4-frame strips of 16x16 (facing down, side (right), up)
  const strip = async (file: string) => {
    const t = await nearestTex(file);
    return [0, 1, 2, 3].map((i) => new Texture({ source: t.source, frame: new Rectangle(i * 16, 0, 16, 16) }));
  };
  const larvaDown = await strip("larva_move.png");
  const larvaSide = await strip("larva_move_side.png");
  const larvaUp = await strip("larva_move_up.png");
  // the bite's strips (optional files: without them the walk frames stand in)
  const larvaAtk = { down: assets["larva_attack.png"] ? await strip("larva_attack.png") : larvaDown, side: assets["larva_attack_side.png"] ? await strip("larva_attack_side.png") : larvaSide, up: assets["larva_attack_up.png"] ? await strip("larva_attack_up.png") : larvaUp };
  // Orange slime: one 10-frame strip of 16x13
  const slimeSheet = await nearestTex("slimeBlob_orange_move.png");
  const slimeFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: slimeSheet.source, frame: new Rectangle(i * 16, 0, 16, 13) }));
  // Red slime: 10 frames of 23x18; shrooman: 9 frames of 19x17 (one strip, flipped for left)
  const redSheet = await nearestTex("slimeBlob_red_move.png");
  const redFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: redSheet.source, frame: new Rectangle(i * 23, 0, 23, 18) }));
  const shroomSheet = await nearestTex("shrooman_move.png");
  const shroomW = Math.floor(shroomSheet.width / 9); // (wider and taller with its Christmas hat on)
  const shroomFrames = Array.from({ length: 9 }, (_, i) =>
    new Texture({ source: shroomSheet.source, frame: new Rectangle(i * shroomW, 0, shroomW, shroomSheet.height) }));
  // The read creatures (see creaturesData.ts): each animation's down / side / up strip, cut into its
  // frame count [data: sprite asset srcFrameCount, fps, loop, pivot]
  type CStrip = { frames: Texture[]; pivot: [number, number] };
  // remap: the source frame shown on each tick (a frame holds 1 + holdFrames ticks); exit: what plays when a non-looping
  // one ends; trans: the animation played first when going from this one to another [decompiled: PugSprite FrameAnimation]
  type CAnim = { fps: number; loop: boolean; remap: number[]; ev?: Record<number, string[]>; exit?: string; trans?: Record<string, string>; down?: CStrip; side?: CStrip; up?: CStrip };
  // [data: GradientMapDataBlock] a gray sprite's gray picks one of its gradient map's N colors
  const gradientTex = async (file: string, gm: string) => {
    const cols = [...gm.matchAll(/rgba: (\d+)/g)].map((m) => Number(m[1]));
    const cv = await bitmapOf(assets[dressed(file)]);
    const ctx = cv.getContext("2d")!;
    const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
    for (let k = 0; k < d.length; k += 4) {
      if (!d[k + 3] || (DRESS[file] && (d[k] !== d[k + 1] || d[k] !== d[k + 2]))) continue; // (a costume's own colours stay)
      const v = cols[Math.min(cols.length - 1, Math.floor((d[k] * cols.length) / 256))];
      d[k] = v & 255; d[k + 1] = (v >>> 8) & 255; d[k + 2] = (v >>> 16) & 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = Texture.from(cv);
    t.source.scaleMode = "nearest";
    return t;
  };
  const creatureStrip = async (s: CreatureStrip | undefined, n: number, gm?: string): Promise<CStrip | undefined> => {
    if (!s || !assets[s.file]) return undefined;
    const cut = DRESS[s.file], gmText = gm && (!cut || /^bigLarva/.test(s.file)) && text(gm); // costumes come in colour, but for the big larva's
    const t = gmText ? await gradientTex(s.file, gmText) : await nearestTex(s.file);
    const fw = Math.floor(t.width / n);
    return { frames: Array.from({ length: n }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(t.frame.x + i * fw, t.frame.y, fw, t.height) })), pivot: cut?.[3] !== undefined ? [cut[3], cut[4]!] : s.pivot };
  };
  const creatureAnim = async (a: CreatureAnim, gm?: string): Promise<CAnim> =>
    ({ fps: a.fps, loop: a.loop, ev: a.ev, remap: Array.from({ length: a.frames }, (_, i) => Array(1 + (a.hold?.[i] ?? 0)).fill(i)).flat(), exit: a.exit, trans: a.trans, down: await creatureStrip(a.down, a.frames, gm), side: await creatureStrip(a.side, a.frames, gm), up: await creatureStrip(a.up, a.frames, gm) });
  const creatureAnims: Record<string, Record<string, CAnim>> = {};
  const creatureShot: Record<string, CAnim> = {};
  // the extra parts (an animal's head, a goat's horns): per part, its animations and depth
  const creatureParts: Record<string, { anims: Record<string, CAnim>; z: number; sprite: string; defs: CreatureAnim[] }[]> = {};
  for (const [kind, spec] of Object.entries(ENEMY)) {
    if (!spec.gen) continue;
    const m: Record<string, CAnim> = {};
    for (const a of spec.gen.anims) { const ca = await creatureAnim(a, spec.gen.gm); if (ca.down || ca.side || ca.up) m[a.name] = ca; }
    if (Object.keys(m).length) creatureAnims[kind] = m;
    for (const p of spec.gen.parts ?? []) {
      const pm: Record<string, CAnim> = {};
      for (const a of p.anims) { const ca = await creatureAnim(a, p.gm); if (ca.down || ca.side || ca.up) pm[a.name] = ca; }
      if (Object.keys(pm).length) (creatureParts[kind] ??= []).push({ anims: pm, z: p.z, sprite: p.sprite, defs: p.anims });
    }
    if (spec.gen.ranged?.sprite) creatureShot[kind] = await creatureAnim(spec.gen.ranged.sprite, spec.gen.ranged.gm);
  }
  // a minion's pictures, read the first time one is called
  const minionAnims: Record<string, Record<string, CAnim>> = {};
  const minionLook = (name: string): Record<string, CAnim> | undefined => {
    const def = MINION_DEFS[name];
    if (minionAnims[name] || petLoading.has(name) || !def) return minionAnims[name];
    petLoading.add(name);
    void (async () => {
      const m: Record<string, CAnim> = {};
      for (const a of def.anims) { const ca = await creatureAnim(a, def.gm); if (ca.down || ca.side || ca.up) m[a.name] ??= ca; }
      if (def.ranged?.sprite) petShot[name] ??= await creatureAnim(def.ranged.sprite, def.ranged.gm);
      minionAnims[name] = m;
    })();
    return undefined;
  };
  // a pet's pictures in one of its colours, made the first time that one is out
  const petAnims: Record<string, Record<string, CAnim>> = {}, petShot: Record<string, CAnim> = {}, petLoading = new Set<string>();
  const petLook = (name: string, skin: number): Record<string, CAnim> | undefined => {
    const key = `${name},${skin}`, def = PET_DEFS[name];
    if (petAnims[key] || petLoading.has(key) || !def) return petAnims[key];
    petLoading.add(key);
    void (async () => {
      const m: Record<string, CAnim> = {};
      for (const a of def.anims) if (/^(idle|move|attack|rangedAttack|jump|happy)$/.test(a.name)) { const ca = await creatureAnim(a, PET_POOLS[name].skins[skin] ?? def.gm); if (ca.down || ca.side || ca.up) m[a.name] ??= ca; }
      if (def.ranged?.sprite) petShot[name] ??= await creatureAnim(def.ranged.sprite, def.ranged.gm);
      petAnims[key] = m;
    })();
    return undefined;
  };
  // The worms' heads, bodies and tails, a picture for every 18 degrees [data: starGrub / nilipede Head, Body, Tail; see worm.ts]
  type WormPic = { t: Texture; px: number; py: number };
  const wormTex: Record<string, (WormPic | undefined)[][]> = {};
  for (const [kind, name] of [["ClayWormSegment", "starGrub"], ["WormSegment", "nilipede"]])
    wormTex[kind] = await Promise.all(["Head", "Body", "Tail"].map((p) => Promise.all((NILIPEDE[name + p] ?? []).map(async ([f, , , px, py]) => (assets[f] ? { t: await nearestTex(f), px, py } : undefined)))));

  // the other bosses' sheets
  const bossTex: Record<string, Texture> = {};
  for (const f of [...GHORM_FILES, ...HIVE_FILES, ...MALUGAZ_FILES, ...KING_FILES, ...SLIME_FILES, ...OMOROTH_FILES, ...RAAKAR_FILES, ...NIMRUZA_FILES, ...COMMANDER_FILES, ...SAHABAR_FILES, ...HYDRA_FILES, ...WORM_FILES, ...SOUL_FILES, ...RIG_FILES.filter((f) => f.endsWith(".png")), ...AZEOS_FILES, ...MERCHANT_FILES]) if (assets[f]) { const gm = BOSS_GM[f] && text(BOSS_GM[f]); bossTex[f] = gm ? await gradientTex(f, gm) : await nearestTex(f); }
  // Giant slime boss: 4 columns x 5 rows of 100x95 frames
  const bossSheet = await nearestTex("boss_slime.png");
  const bf = (c: number, r: number) => new Texture({ source: bossSheet.source, frame: new Rectangle(c * 100, r * 95, 100, 95) });
  const bossIdle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bf(i % 4, Math.floor(i / 4)));
  const bossSquash = [0, 1, 2, 3].map((i) => bf(i, 2));
  const bossAir = bf(2, 3);
  const bossLand = [bf(0, 4), bf(1, 4), bf(2, 4), bf(3, 3)];

  const minerCanvas = await buildCharacter(assets, picked.character.icon);
  let minerBase = Texture.from(minerCanvas), clothesGlow: Texture | null = null;
  minerBase.source.scaleMode = "nearest";
  // The character sheet is a grid of 26x26 cells; which cell each animation shows comes from the
  // game's clips (PLAYER_ANIM in config.ts)
  const mframes = new Map<string, Texture>();
  const mframe = (col: number, row: number) => {
    const k = `${col},${row}`;
    let t = mframes.get(k);
    if (!t) { t = new Texture({ source: minerBase.source, frame: new Rectangle(col * 26, row * 26, 26, 26) }); mframes.set(k, t); }
    return t;
  };
  const standDown = mframe(0, 0);
  // what you wear shows on you; a broken piece doesn't [decompiled: PlayerController 4735-4770, RefreshCustomization]
  // (a dresser's slot shows its own piece instead, or nothing)
  const vanity = (picked.character.vanity ??= [null, null, null]);
  const lookOf = (s: Stack | null | undefined) => (s && !isBroken(s) ? WORN_LOOKS[ITEM_OBJECT[s.id] ?? ""] : undefined);
  const glowFrames = new Map<string, Texture>();
  let dressedIn = ",,", dressing = false; // what you wear, and whether your eyes glow
  const dress = async () => {
    const worn = [0, 1, 2].map((i) => (vanity[i] && vanity[i]!.n < 0 ? undefined : lookOf(vanity[i] ?? slots[EQUIP_FIRST + i]))), red = tal(189) > 0, key = worn.map((l) => l?.file ?? "").join(",") + (red ? " red" : "");
    if (key === dressedIn || dressing) return;
    dressing = true;
    try {
      const [sheet, glow] = await Promise.all([buildCharacter(assets, picked.character.icon, worn), buildClothesGlow(assets, worn, red ? picked.character.icon : undefined)]);
      const old = [minerBase, clothesGlow, ...mframes.values(), ...glowFrames.values()];
      minerBase = Texture.from(sheet); minerBase.source.scaleMode = "nearest";
      clothesGlow = glow && Texture.from(glow);
      if (clothesGlow) clothesGlow.source.scaleMode = "nearest";
      mframes.clear(); glowFrames.clear();
      playerSpr.texture = mframe(0, 0);
      for (const t of old) if (t && t !== standDown && t.source !== standDown.source) t.destroy(t === old[0] || t === old[1]);
      dressedIn = key;
    } finally { dressing = false; }
  };
  // the shining part of a cell of it
  const glowFrame = (col: number, row: number) => {
    const k = `${col},${row}`;
    let t = glowFrames.get(k);
    if (!t && clothesGlow) { t = new Texture({ source: clothesGlow.source, frame: new Rectangle(col * 26, row * 26, 26, 26) }); glowFrames.set(k, t); }
    return t;
  };

  // camera zoom: the game shows about 30 tiles across the screen (its UI is laid out 30 units
  // wide), drawn at a whole-number pixel scale
  const zoomFor = () => (import.meta.env.DEV && (window as any).__zoom) || Math.max(2, Math.round(app.screen.width / 30 / TILE));
  let zoom = zoomFor();
  const world = new Container();
  world.scale.set(zoom);
  const chunkLayer = new Container();
  depthLayer = new Container();
  depthLayer.sortableChildren = true;
  // the Core room's objects stand in the depth layer too (each gets its depth where it's placed)
  const decor = depthLayer;
  const overlay = new Graphics();
  // (wall cracks now live in the depth layer, lit like the wall top they lie on; this layer is kept empty)
  const crackLayer = new Container();
  const playerSpr = new Sprite(standDown);
  playerSpr.anchor.set(0.5, 0.5); // the body sprite's pivot is its center [data: Miner_* sprites]
  const playerGlowSpr = new Sprite(Texture.EMPTY);
  playerGlowSpr.anchor.set(0.5, 0.5);
  playerGlowSpr.blendMode = "add";
  // The Core room. Every sprite comes from the player's own files; the offsets and anchor points
  // below are numbers read from the game's own data for the Core object (TheCore prefab and the
  // core / coreBase / coreRoot sprite assets). Those offsets are in tiles from the Core's center,
  // with x to the right, z to the north and y as height above the floor. On screen, north and
  // height both point up, so a point lands at (x, -(z + y)) tiles from the center.
  // The Core's center is the middle of its 5x5 tiles: pixel (8, -40).
  const CORE_CX = 8, CORE_CY = -40;
  // place a sprite so its anchor point (ax, ay: 0..1, measured from the image's bottom-left like
  // the game's data) sits at offset (x, y, z) from the Core's center
  const placeOnCore = (spr: Sprite, x: number, y: number, z: number, ax: number, ay: number) => {
    spr.anchor.set(ax, 1 - ay);
    spr.position.set(CORE_CX + x * TILE, CORE_CY - (z + y) * TILE);
  };
  // "Platform": the square base, anchored at its middle, flush with the floor
  const coreSpr = new Sprite(coreTex);
  placeOnCore(coreSpr, 0, 0.0625, 0, 0.5, 0.5);
  // Emission isn't lit, so emissive layers are drawn over the light map. [decompiled
  // TheCore.SetGlow] glow strength = statues done / 3, which is 0 in a new world: the platform's
  // emissive color is then platformEmissiveMinColor (0, 0.0002, 0.012: effectively off), the Core's
  // is coreEmissiveMinColor (0.657, 0.719, 1.498), and both glow sprites are fully clear.
  const coreGlowSpr = new Sprite(await nearestTex("coreBase_emissive.png"));
  placeOnCore(coreGlowSpr, 0, 0.0625, 0, 0.5, 0.5);
  coreGlowSpr.blendMode = "add";
  coreGlowSpr.visible = false;
  // "Main": the Core itself, standing on its bottom-center point a little south of the middle.
  // Until it awakens it shows its idle picture [TheCore AwakeState.Idle]
  const coreTopSpr = new Sprite(await nearestTex("core_idle.png"));
  placeOnCore(coreTopSpr, 0, 0.25, -1.625, 0.5, 0);
  let coreEmisTex = await nearestTex("core_idle_emissive.png");
  // awake it shows its active picture [TheCore UpdateCoreSprite]
  const coreActiveTex = assets["core_active.png"] ? await nearestTex("core_active.png") : null, coreActiveEmis = assets["core_active_emissive.png"] ? await nearestTex("core_active_emissive.png") : null;
  const coreBaseEmis = coreGlowSpr.texture;
  // an emissive colour as a tint, through the same tonemap
  const emisTint = (em: number[]) => {
    const lum = 0.2126 * em[0] + 0.7152 * em[1] + 0.0722 * em[2];
    const ch = em.map((c) => Math.round(Math.min(1, linearToSrgb(filmic(c, lum))) * 255));
    return (ch[0] << 16) | (ch[1] << 8) | ch[2];
  };
  const coreEmisSpr = new Sprite();
  coreEmisSpr.blendMode = "add";
  {
    // HDR emission through the same Filmic tonemap, as a tint (an emissive color over 1 can't be a
    // sprite tint directly) [approximation: the game tonemaps emission + lit color together]
    const em = [0.6571499, 0.7187092, 1.4980394];
    const lum = 0.2126 * em[0] + 0.7152 * em[1] + 0.0722 * em[2];
    const ch = em.map((c) => Math.round(Math.min(1, linearToSrgb(filmic(c, lum))) * 255));
    coreEmisSpr.tint = (ch[0] << 16) | (ch[1] << 8) | ch[2];
  }
  // The game's Core object also has a "Plaza" sprite, but it is switched off there; the stone
  // platform you start on is part of the start room's floor. Until that floor is built from the
  // start room data, corePlaza stands in for it, centered just below the base.
  const plazaSpr = new Sprite(await nearestTex("corePlaza.png"));
  plazaSpr.position.set(8 - 24, 0);
  plazaSpr.visible = !START && !CREATIVE; // with the real start room loaded, its alien floor is the platform
  // The four roots: which picture each uses follows from its anchor point in the coreRoot data
  // (each anchor sits on the side of the picture that touches the base). [file, x, y, z, ax, ay]
  const ROOTS_HEIGHT = 0.2; // the roots' group sits this high above the floor
  const ROOT_PLACES: [string, number, number, number, number, number][] = [
    ["coreRoot_4.png", -1, 0.125, 2.9375, 0.33333334, 0.9736842], // top, hanging down over the base
    ["coreRoot_.png", -2.9375, 0.126, -0.875, 0, 0.16666667], // left, reaching right
    ["coreRoot_2.png", 2.0625, 0.126, -2.875, 0.88235295, 0.01754386], // bottom, growing up
    ["coreRoot_3.png", 2.8125, 0.125, 0.875, 0.9736842, 0.31428573], // right, reaching left
  ];
  // the plaza and platform lie flat on the floor; the Core stands on its 5x5 tiles, so anything north
  // of it is behind it and anything south in front
  plazaSpr.zIndex = DEPTH_FLOOR;
  coreSpr.zIndex = DEPTH_FLOOR + 2;
  coreTopSpr.zIndex = CORE_CY;
  decor.addChild(plazaSpr, coreSpr, coreTopSpr);
  // the roots grow over the Core (in the game they hang across its dome and climb its side)
  const coreRootSprs: Sprite[] = [];
  for (const [file, x, y, z, ax, ay] of ROOT_PLACES) {
    const r = new Sprite(await nearestTex(file)), cut = DRESS[file];
    placeOnCore(r, x, ROOTS_HEIGHT + y, z, cut?.[3] ?? ax, cut?.[4] !== undefined ? 1 - cut[4] : ay);
    r.zIndex = CORE_CY + 0.01; // over the Core's dome
    decor.addChild(r);
    coreRootSprs.push(r);
  }
  // the Core's emission, with the roots in front of it cut out (they cover its glowing lines)
  const rebuildCoreEmission = () => {
    const w = coreEmisTex.width, h = coreEmisTex.height;
    const fx = coreTopSpr.x - coreTopSpr.anchor.x * w, fy = coreTopSpr.y - coreTopSpr.anchor.y * h;
    const c = new Container();
    const e = new Sprite(coreEmisTex);
    e.position.set(fx, fy);
    c.addChild(e);
    for (const r of coreRootSprs) {
      if (!r.visible) continue;
      const cut = new Sprite(r.texture);
      cut.anchor.copyFrom(r.anchor);
      cut.position.copyFrom(r.position);
      cut.rotation = r.rotation;
      cut.blendMode = "erase";
      c.addChild(cut);
    }
    const old = coreEmisSpr.texture;
    coreEmisSpr.texture = app.renderer.generateTexture({ target: c, frame: new Rectangle(fx, fy, w, h) });
    coreEmisSpr.texture.source.scaleMode = "nearest";
    coreEmisSpr.position.set(fx, fy);
    if (old && old !== Texture.EMPTY) old.destroy(true);
    c.destroy({ children: true });
    // the base's glow lies on the floor: the Core and its roots stand over it
    const bw = coreBaseEmis.width, bh = coreBaseEmis.height, bx = coreSpr.x - coreSpr.anchor.x * bw, by = coreSpr.y - coreSpr.anchor.y * bh, b = new Container();
    const be = new Sprite(coreBaseEmis);
    be.position.set(bx, by);
    b.addChild(be);
    for (const s of [coreTopSpr, ...coreRootSprs]) {
      if (!s.visible) continue;
      const cut = new Sprite(s.texture);
      cut.anchor.copyFrom(s.anchor); cut.position.copyFrom(s.position); cut.rotation = s.rotation; cut.blendMode = "erase";
      b.addChild(cut);
    }
    const oldB = coreGlowSpr.texture;
    coreGlowSpr.texture = app.renderer.generateTexture({ target: b, frame: new Rectangle(bx, by, bw, bh) });
    coreGlowSpr.texture.source.scaleMode = "nearest";
    coreGlowSpr.anchor.set(0);
    coreGlowSpr.position.set(bx, by);
    if (oldB !== coreBaseEmis) oldB.destroy(true);
    b.destroy({ children: true });
  };
  let coreShown = false, coreGlowNow = 0;
  const coreIdleTex = coreTopSpr.texture, coreIdleEmis = coreEmisTex;
  // the Core at a strength of 0-1 [data: TheCore platformEmissiveMinColor / Color, coreEmissiveMinColor / Color; decompiled: SetGlow,
  // colours by strength ^ 3.5; GlowChange_Coroutine 3 s]
  const showCore = (strength: number, awake: boolean, dt: number) => {
    coreGlowNow += Math.max(-dt / 3, Math.min(dt / 3, strength - coreGlowNow));
    if (awake !== coreShown && coreActiveTex && coreActiveEmis) {
      coreShown = awake;
      coreTopSpr.texture = awake ? coreActiveTex : coreIdleTex;
      coreEmisTex = awake ? coreActiveEmis : coreIdleEmis;
      rebuildCoreEmission();
    }
    const k = Math.pow(coreGlowNow, 3.5), mix = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * k);
    coreGlowSpr.visible = !CREATIVE && coreGlowNow > 0.01;
    coreGlowSpr.tint = emisTint(mix([0, 0.00024, 0.0118], [0.5815, 1.2825, 3.7358]));
    coreEmisSpr.tint = emisTint(mix([0.6571, 0.7187, 1.498], [1.7547, 1.9191, 4]));
  };
  const statueLights: { x: number; y: number; statue: StatueObj }[] = [];
  // each statue in the start room: where it stands (tile), what it takes, and its emissive layers
  type StatueObj = { tx: number; ty: number; crystal?: string; station?: Station; glow: number; emis: Sprite[]; body: Sprite[] };
  const statues: StatueObj[] = [];
  const statueEmisLayer = new Container(); // drawn over the light map, next to the Core's emission
  const statueOn = (s: StatueObj) => !!s.crystal && statueCrystals.has(s.crystal);
  // The boss statues around the Core, where StartScene places them. A point (x, height, north) in
  // tiles from an object lands at (x, -(north + height)) on screen, from the object's tile center.
  if (START) {
    // depth: where the object stands (its tile's middle), or flat on the floor
    const place = (spr: Sprite, wx: number, wy: number, o: number[], px: number, py: number, depth = depthOfTile(wy)) => {
      spr.anchor.set(px, 1 - py);
      spr.position.set(Math.round((wx + 0.5) * TILE + o[0] * TILE), Math.round((wy + 0.5) * TILE - (o[2] + o[1]) * TILE));
      spr.zIndex = depth;
      decor.addChild(spr);
    };
    for (const st of STATUES) {
      const addr = assets[st.entity] ? parseAddress(new TextDecoder().decode(assets[st.entity])) : null;
      if (!addr || !assets[st.base]) continue;
      for (const o of START.objects.filter((ob) => ob.address === addr)) {
        place(new Sprite(await nearestTex(st.ground)), o.x, o.y, STATUE_GROUND_OFFSET, 0.53333336, 0, DEPTH_FLOOR + 3);
        for (const d of SHADOWS[st.entity.replace(".asset", "")] ?? []) {
          const s = shadowSprite(d, DEPTH_FLOOR + 4); // over its ground piece
          if (s) { placeShadow(s, d, (o.x + 0.5) * TILE, (o.y + 0.5) * TILE); decor.addChild(s); stillShadows.push(s); }
        }
        const body = [new Sprite(await nearestTex(st.base)), new Sprite(await nearestTex(st.top))];
        place(body[0], o.x, o.y, STATUE_BASE_OFFSET, 0.5, 0.5);
        place(body[1], o.x, o.y, st.topOffset, 0.5, 0, depthOfTile(o.y) + 0.01);
        const so: StatueObj = { tx: o.x, ty: o.y, crystal: "crystal" in st ? st.crystal : undefined, station: "station" in st ? st.station : undefined, glow: 99, emis: [], body };
        // its emissive layers, over the light map like the Core's: added, tinted with the HDR emissive
        // colour through the filmic tonemap [approximation, as for the Core], faded by the glow
        const emFiles = "emissive" in st ? st.emissive : undefined, em = "emissiveColor" in st ? st.emissiveColor : undefined;
        if (emFiles && em && emFiles.every((f) => assets[f])) {
          const lum = 0.2126 * em[0] + 0.7152 * em[1] + 0.0722 * em[2];
          const ch = em.map((c) => Math.round(Math.min(1, linearToSrgb(filmic(c, lum))) * 255));
          const tint = (ch[0] << 16) | (ch[1] << 8) | ch[2];
          const parts: [string, number[], number, number][] = [
            [emFiles[0], STATUE_BASE_OFFSET, 0.5, 0.5], [emFiles[1], st.topOffset, 0.5, 0], [emFiles[2], STATUE_GROUND_OFFSET, 0.53333336, 0]];
          for (const [file, off, px, py] of parts) {
            const e = new Sprite(await nearestTex(file));
            e.anchor.set(px, 1 - py);
            e.position.set(Math.round((o.x + 0.5) * TILE + off[0] * TILE), Math.round((o.y + 0.5) * TILE - (off[2] + off[1]) * TILE));
            e.blendMode = "add";
            e.tint = tint;
            e.alpha = 0;
            statueEmisLayer.addChild(e);
            so.emis.push(e);
          }
        }
        statues.push(so);
        // its body and two feet, with room between them to stand and use it [data: *BossStatueEntity PhysicsShapes: 3 x 2.5 at (0.5, 1.25),
        // 1 x 0.4 at (-0.5, -0.2) and (1.5, -0.2) from the middle of its tile]
        for (const [x, z, w, d] of [[0.5, 1.25, 3, 2.5], [-0.5, -0.2, 1, 0.4], [1.5, -0.2, 1, 0.4]])
          solids.push([o.x + 0.5 + x - w / 2, o.y + 0.5 - z - d / 2, o.x + 0.5 + x + w / 2, o.y + 0.5 - z + d / 2]);
        // each statue's point light [data: PugLight at (0.5, 0.75, 0), color (0.31, 0.87, 1),
        // range 3, intensity flickering 0.6-0.7]
        // (0.75 is its height above the floor, not a step north)
        statueLights.push({ x: o.x + 0.5 + 0.5, y: o.y + 0.5, statue: so });
      }
    }
    // the Core's waypoint lies flat on the floor, its top edge tucked under the Core's base
    const wpAddr = assets[CORE_WAYPOINT.entity] ? parseAddress(new TextDecoder().decode(assets[CORE_WAYPOINT.entity])) : null;
    if (wpAddr && assets[CORE_WAYPOINT.sprite])
      for (const o of START.objects.filter((ob) => ob.address === wpAddr)) {
        const spr = new Sprite(await nearestTex(CORE_WAYPOINT.sprite));
        // flat on the floor, under the Core's platform
        place(spr, o.x, o.y, CORE_WAYPOINT.offset, CORE_WAYPOINT.pivot[0], CORE_WAYPOINT.pivot[1], DEPTH_FLOOR + 1);
        coreWp = { x: o.x, y: o.y, spr };
      }
  }
  (window as any).__coreRoom = { coreTopSpr, plazaSpr, coreGlowSpr, coreRootSprs }; // for tuning from the console
  // When a root touching one of the Core's root sprites is broken, that root comes loose from the
  // Core: it falls away and stays gone (remembered in the save).
  const fallingRoots: { spr: Sprite; t: number }[] = [];
  const rootTouches = (r: Sprite, tx: number, ty: number) => {
    const w = r.texture.width, h = r.texture.height;
    const left = r.x - r.anchor.x * w, top = r.y - r.anchor.y * h;
    const x0 = Math.floor(left / TILE) - 1, x1 = Math.floor((left + w - 1) / TILE) + 1;
    const y0 = Math.floor(top / TILE) - 1, y1 = Math.floor((top + h - 1) / TILE) + 1;
    return tx >= x0 && tx <= x1 && ty >= y0 && ty <= y1;
  };
  function detachCoreRoots(tx: number, ty: number) {
    coreRootSprs.forEach((r, i) => {
      if (!r.visible || coreRootsGone.includes(i) || !rootTouches(r, tx, ty)) return;
      coreRootsGone.push(i);
      fallingRoots.push({ spr: r, t: 0 });
    });
  }
  for (const i of coreRootsGone) if (coreRootSprs[i]) coreRootSprs[i].visible = false;
  if (CREATIVE) for (const s of [coreSpr, coreTopSpr, ...coreRootSprs]) s.visible = false;
  rebuildCoreEmission();
  coreEmisSpr.visible = !CREATIVE;
  const lightSprite = new Sprite();
  lightSprite.visible = false;
  const glowSprite = new Sprite();
  glowSprite.visible = false;
  glowSprite.blendMode = "add";
  // the light map multiplies the scene: unlit places go black and colored light tints what it hits
  lightSprite.blendMode = "multiply";
  // the game's own lighting pipeline (direct + two bounces of indirect light), run in WebGL2; the
  // simple light map above is the fallback when WebGL2 float targets aren't available
  const pug = new PugLighting();
  const pugTex = pug.ok ? Texture.from(pug.canvas) : Texture.EMPTY;
  if (pug.ok) pugTex.source.scaleMode = "linear";
  const pugSprite = new Sprite(pugTex);
  pugSprite.blendMode = "multiply";
  pugSprite.visible = false;
  pugSprite.width = AREA_W * TILE;
  pugSprite.height = AREA_H * TILE;
  const pugTiles = new Uint8Array(TILES_W * TILES_H * 4), pugGlass = new Uint8Array(TILES_W * TILES_H * 4);
  const entityLayer = depthLayer;
  // the game's particle effects ("puffs"): collide with walls one unit tall
  const particles = new Particles(entityLayer, (f) => fxTex[f], TILE, (px, py) => isWallLike(getTile(Math.floor(px / TILE), Math.floor(py / TILE))), propEmisLayer);
  // splash puffs stir the water they land in, unless a bridge is over it [decompiled: EffectsManager.PuffTryAddWaterImpulse]
  const WET_PUFFS = new Set(["SmallWaterSplash", "WaterRipple", "SmallYellowWaterSplash", "YellowWaterRipple", "SmallMoldWaterSplash", "MoldWaterRipple", "WaterImpact"]);
  particles.onPuff = (name, px, py) => {
    if (!WET_PUFFS.has(name)) return;
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    if (peekTile(tx, ty) === WATER && !isBridge(floors.get(`${tx},${ty}`))) ripple(px, py, 0.5, 1);
  };
  void particles.load();
  // dropped items and gravestones: a pool of sprites in the depth layer, reused every frame
  const pickupSprs: Sprite[] = [];
  let pickupUsed = 0;
  const pickupSpr = (tex: Texture, x: number, y: number, w: number, h: number, depth: number) => {
    let s = pickupSprs[pickupUsed];
    if (!s) { s = new Sprite(); depthLayer!.addChild(s); pickupSprs.push(s); }
    pickupUsed++;
    s.texture = tex;
    s.position.set(x, y);
    s.width = w;
    s.height = h;
    s.visible = true;
    s.zIndex = depth;
  };
  // The shadows of what moves: you, the enemies, Glurch and dropped items. They stay on the ground under a jump or a
  // hop. One sprite per owner, made when first needed and dropped once the owner is gone.
  const movingShadows = new Map<object, ShadowSprite | null>();
  // The lights trace the shadows' shapes (pugLighting.ts), so the sprites aren't drawn themselves, unless there are no lights
  const pictureOf = (tx: Texture) => {
    const src = tx.source, image = src?.resource as TexImageSource | undefined, f = tx.frame;
    return image && tx !== Texture.EMPTY && tx !== Texture.WHITE ? { src, image, sw: src.pixelWidth, sh: src.pixelHeight, u: f.x, v: f.y, uw: f.width, vh: f.height } : null;
  };
  // a mesh's corners in tiles, in the order PugQuad wants; top: they start south-west (wall tops) and not north-west
  const meshQuad = (m: MeshSimple, off: { x: number; y: number }, k: number, top = false): PugQuad | null => {
    const p = pictureOf(m.texture), v = m.vertices, order = top ? [1, 2, 0, 3] : [0, 1, 3, 2];
    return p && { ...p, k, c: order.flatMap((i) => [(v[2 * i] + m.x + off.x) / TILE, (v[2 * i + 1] + m.y + off.y) / TILE]) };
  };
  const collectShadows = (traced: boolean, ax: number, ay: number): PugQuad[] => {
    const out: PugQuad[] = [];
    const add = (s: ShadowSprite | null) => {
      if (!s || s.destroyed || s.kind === -1) return;
      s.renderable = !traced;
      if (!traced || !s.visible || s.alpha < 0.25) return;
      const p = pictureOf(s.texture);
      if (!p) return;
      const w = s.texture.width * s.scale.x, h = s.texture.height * s.scale.y;
      const x0 = (s.x - s.anchor.x * w) / TILE, y0 = (s.y - s.anchor.y * h) / TILE, x1 = x0 + w / TILE, y1 = y0 + h / TILE;
      if (Math.max(x0, x1) < ax || Math.min(x0, x1) > ax + AREA_W || y1 < ay || y0 > ay + AREA_H) return;
      out.push({ ...p, k: s.kind ?? 0, c: [x0, y0, x1, y0, x0, y1, x1, y1] });
    };
    const N = CHUNK * CHUNK;
    for (const c of chunks.values()) {
      if (!c.root) continue;
      for (const o of c.shadows.values()) o.sprs.forEach(add);
      // a fence's shadow (overlay 6, see refreshCell) is an Object one too [data: FloorShadowAmplify_Tileset.mat _Type 0]
      for (const [i, m] of c.overlays) if (i >= 6 * N && i < 7 * N) {
        m.renderable = !traced;
        const q = traced && meshQuad(m, c.root, 0);
        if (q) out.push(q);
      }
    }
    stillShadows.forEach(add);
    movingShadows.forEach(add);
    return out;
  };
  const updateMovingShadows = () => {
    const seen = new Set<object>();
    const put = (owner: object, d: (typeof SHADOWS)[string][number] | undefined, x: number, y: number, alpha = 1, visible = true) => {
      if (!d) return;
      seen.add(owner);
      let s = movingShadows.get(owner);
      if (s === undefined) { s = shadowSprite(d, DEPTH_SHADOW); if (s) depthLayer!.addChild(s); movingShadows.set(owner, s); }
      if (!s) return;
      s.visible = visible;
      s.alpha = d.a * alpha;
      placeShadow(s, d, x, y);
    };
    put(P, SHADOWS.Player?.[0], Math.round(P.x + P.w / 2), Math.round(P.y + P.h / 2), 1, deathT <= 0 && !riding?.kart && (!wakeNow || wakeNow.shown));
    for (const l of larvae) put(l, kindShadow(l.kind), Math.round(l.x), Math.round(l.y + LH / 2), l.spr.alpha, l.spr.visible);
    if (boss.active && boss.spr) put(boss, SHADOWS.SlimeBossEntity?.[0], Math.round(boss.x), Math.round(boss.y));
    // the other bosses draw their own: their pictures in black at 0.702
    for (const m of merchants) put(m, SHADOWS.CavelingEntity?.[0], Math.round(m.x * TILE), Math.round(m.y * TILE));
    if (pet) put(pet, SHADOWS[`${pet.name}Entity`]?.[0], Math.round(pet.x * TILE), Math.round(pet.y * TILE) + 3, 1, deathT <= 0);
    for (const b of bossList) for (const o of b.shadows) {
      const s = o.sprite as ShadowSprite;
      if (!movingShadows.has(s)) { if (!depthLayer) continue; s.kind = 0; s.tint = 0; s.alpha = 0.702; s.zIndex = DEPTH_SHADOW; depthLayer.addChild(s); movingShadows.set(s, s); }
      seen.add(s);
      s.position.set(o.x, o.y);
    }
    for (const g of graves) put(g, SHADOWS.GravestoneEntity?.[0], (g.tx + 0.5) * TILE, (g.ty + 0.5) * TILE);
    for (const p of pickups) put(p, SHADOWS.DroppedItem?.[0], Math.round(p.x), Math.round(p.y));
    for (const [o, s] of movingShadows) if (!seen.has(o)) { s?.destroy(); movingShadows.delete(o); }
  };
  // The tool or weapon in your hand, from the item's own 120x120 sheet of 40x40 cells; which cell
  // shows when, and where the item hangs, follow the game's swing clips (PLAYER_ANIM). Blocks and
  // materials are held as their icon (PlaceItemSprite).
  const heldSpr = new Sprite();
  heldSpr.anchor.set(0.5, 0.5);
  heldSpr.visible = false;
  const HELD_SHEETS: Record<string, string> = { woodpick: "pickaxeWood.png", pickaxe: "pickaxe.png", tinpickaxe: "pickaxe_tin.png", sword: "sword_copper.png", tinsword: "sword_tin.png", slimesword: "sword_slime.png",
    woodsword: "sword_wood.png", woodhoe: "hoe_wood.png", copperhoe: "hoe_copper.png", coppersledge: "sledge_copper.png",
    woodshovel: "ShovelWood.png", coppershovel: "shovel_copper.png", tinshovel: "shovel_tin.png", tinhoe: "hoe_tin.png",
    tindagger: "tin_dagger.png", tinaxe: "tin_axe.png" };
  const heldFrames: Record<string, Texture[][]> = {}; // [column][row]
  const readSwing = async (id: string, file: string) => {
    if (!assets[file]) return;
    const base = await nearestTex(file);
    if (base.width < 120 || base.height < 120) return; // (not a 3 x 3 swing sheet)
    heldFrames[id] = [0, 1, 2].map((c) => [0, 1, 2].map((r) => new Texture({ source: base.source, frame: new Rectangle(c * 40, r * 40, 40, 40) })));
  };
  for (const [id, file] of Object.entries(HELD_SHEETS)) await readSwing(id, file);
  // the shields, raised: 4 x 3 frames of 26 px [data: MinerShield* clips]
  const shieldFrames: Record<string, Texture[]> = {};
  const readShield = async (file: string) => {
    if (!assets[file]) return;
    const base = await nearestTex(file);
    shieldFrames[file] = Array.from({ length: 12 }, (_, i) => new Texture({ source: base.source, frame: new Rectangle((i % 4) * 26, Math.floor(i / 4) * 26, 26, 26) }));
  };
  // the many later tools' sheets are read the first time you hold one
  const swingAsked = new Set<string>();
  let swingAnim = 99; // time since the last swing started (counts up; large = idle)
  let swingHeld = false; // the button is being held for another swing
  const popupGfx = new Graphics(); // floating combat text, in world space
  const torchGlowGfx = new Graphics(); // torches' glow sprites, added over the light map
  torchGlowGfx.blendMode = "add";
  // Torch glows are depth-tested like the game's sprites: each glow is drawn into a texture, then the
  // walls standing south of that torch (nearer the camera) are painted black over it, in order from
  // north to south. The texture is then added over the light map.
  const glowScene = new Container();
  const glowPool: Graphics[] = [];
  let glowRT: RenderTexture | null = null;
  const glowRTSpr = new Sprite();
  glowRTSpr.blendMode = "add";
  // Everything lit goes in litLayer. With the WebGL2 pipeline it is drawn through litFilter, the
  // game's final steps per pixel: [PugRP/Deferred screen pass] color = albedo x light, then
  // [ColorResolve, Filmic] the tonemap on that color. Emission and effects are added after.
  const litLayer = new Container();
  const deathSpr = new Sprite();
  deathSpr.anchor.set(0.5);
  deathSpr.visible = false;
  depthLayer.addChild(playerSpr, heldSpr, deathSpr);
  // [data: flash_0_0 and Bloodsplatt_0-3_0 sprites; y from the top of the sheet]
  const deathFrames: Texture[] = [];
  {
    const cut = async (f: string, r?: [number, number, number, number]) => {
      if (assets[f]) fxTex[f] ??= await nearestTex(f);
      const b = fxTex[f];
      if (b) deathFrames.push(r ? new Texture({ source: b.source, frame: new Rectangle(r[0], b.height - r[1] - r[3], r[2], r[3]) }) : b);
    };
    await cut("flash_0.png", [14, 14, 36, 36]);
    for (const [x, y] of [[212, 895], [635, 758], [904, 329], [705, 742]]) await cut("sactx-0-2048x1024-Uncompressed-particles-23508630_0.png", [x, y, 64, 64]);
  }
  const kartTracks = new Graphics();
  litLayer.addChild(chunkLayer, kartTracks, depthLayer);
  pug.rawOut = true;
  const litUniforms = new UniformGroup({ uLightRect: { value: new Float32Array([0, 0, 1, 1]), type: "vec4<f32>" }, uBloom: { value: new Float32Array(4), type: "vec4<f32>" } });
  const litFilter = new Filter({
    glProgram: GlProgram.from({
      name: "pug-lit-composite",
      vertex: `in vec2 aPosition; out vec2 vTextureCoord; out vec2 vScreen;
uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
void main(void){
  vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  vScreen = position;
  position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(position, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`,
      fragment: `in vec2 vTextureCoord; in vec2 vScreen; out vec4 finalColor;
uniform sampler2D uTexture; uniform sampler2D uLight; uniform vec4 uLightRect; uniform highp vec4 uInputSize; uniform vec4 uBloom; // width on the screen
vec3 toLin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
// what is brighter than 1.9 spills over its surroundings [data: threshold 1.9, intensity 0.2; decompiled: UpdateBloom, width 2 x the setting;
// approximation: two rings of 6 samples, and only of what is lit, not of what shines by itself]
vec3 glare(vec2 o){
  vec4 c = texture(uTexture, vTextureCoord + o * uInputSize.zw); if(c.a <= 0.0) return vec3(0.0);
  vec3 e = texture(uLight, (vScreen + o - uLightRect.xy) / uLightRect.zw).rgb;
  return max(toLin(c.rgb / c.a) * e * e * ${LIGHT_RANGE}.0 - 1.9, 0.0);
}
vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 aces(vec3 x){ return x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14); }
void main(void){
  vec4 c = texture(uTexture, vTextureCoord);
  if(c.a <= 0.0){ finalColor = vec4(0.0); return; }
  vec3 alb = toLin(c.rgb / c.a);
  vec2 uv = (vScreen - uLightRect.xy) / uLightRect.zw;
  vec3 enc = (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? vec3(0.0) : texture(uLight, uv).rgb;
  vec3 x = alb * enc * enc * ${LIGHT_RANGE}.0;
  // (light changes slowly, so where there is far too little of it nothing near is bright enough either)
  if(uBloom.x > 0.0 && max(enc.r, max(enc.g, enc.b)) > 0.6){
    vec3 b = glare(vec2(0.0)) * 2.0;
    for(int i = 0; i < 6; i++){ float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)) * uBloom.x; b += glare(d * 0.5) + glare(d) * 0.5; }
    x += 0.2 * b / 11.0;
  }
  float lum = dot(x, vec3(0.2126, 0.7152, 0.0722));
  vec3 a = aces(x);
  vec3 t = clamp(a + (x - a) * exp(-lum * 3.0), 0.0, 1.0);
  finalColor = vec4(toSrgb(t) * c.a, c.a);
}`,
    }),
    resources: { litUniforms, uLight: pugTex.source, uLightSampler: pugTex.source.style },
  });
  // waking up out of the Core: its fire, lightning, swirl and eye, and the beam you come in with [data: TheCore, SpawnEffect prefabs]
  const wakeSprs: Record<string, { s: Sprite; f: Texture[] }> = {};
  const pillarTex = assets["LightPillar_0.png"] ? await nearestTex("LightPillar_0.png") : undefined;
  if (firstTime) {
    const cells = async (file: string, w: number, h: number, bottomRow = false) => {
      const t = await nearestTex(file), out: Texture[] = [];
      for (let y = bottomRow ? t.height - h : 0; y + h <= t.height; y += h) for (let x = 0; x + w <= t.width; x += w) out.push(new Texture({ source: t.source, frame: new Rectangle(x, y, w, h) }));
      return out;
    };
    for (const [k, file, w, h, x, y, z, low] of [["fire", "CoreSpawnFire.png", 80, 80, 0.0625, 0.5, -0.5625, 0], ["eye", "core_eye.png", 16, 16, 0, 0.31, -1.125, 1],
      ["bolt", "CoreSpawnLightning.png", 80, 80, 0.0625, 1, -1, 0], ["swirl", "CoreSpawnSwirl.png", 48, 48, 0, 1, -4.0625, 0]] as const) if (assets[file]) {
      const s = new Sprite();
      placeOnCore(s, x, y, z, 0.5, 0.5);
      wakeSprs[k] = { s, f: await cells(file, w, h, !!low) };
    }
    if (pillarTex) { const f = [pillarTex], s = new Sprite(f[0]); s.anchor.set(0.5); wakeSprs.beam = { s, f }; }
    for (const { s } of Object.values(wakeSprs)) { s.blendMode = "add"; s.visible = false; }
  }
  const litFilters = [litFilter];
  world.addChild(litLayer, glowSprite, lightSprite, pugSprite, coreGlowSpr, coreEmisSpr, ...Object.values(wakeSprs).map((w) => w.s), statueEmisLayer, propEmisLayer, glowRTSpr, torchGlowGfx, crackLayer, overlay, popupGfx);
  // the sun beams under ceiling holes (they need the light texture, so only with the WebGL2 pipeline)
  const sunBeams = pug.ok && masterTex[0] ? makeSunBeams(masterTex[0], pugTex, litUniforms, LIGHT_RANGE, TILE) : null;
  if (sunBeams) world.addChildAt(sunBeams.mesh, world.getChildIndex(litLayer) + 1);
  let beamHoles: Hole[] = [], beamScan = 0;

  // ----- Enemies, pickups -----
  // on slippery slime a creature keeps 98 % of the way it was going, each 60th of a second [decompiled: AffectedBySlipperyMovementSystem];
  // slippery slimes, worms, ghosts and the bosses don't [data: ImmuneToSlipperyMovement (62)], nor what flies or stands on nothing
  const NO_SLIDE = /^(SlipperySlime|Ghost|.*Worm)/;
  const slide = (l: Larva, vx: number, vy: number, dt: number): [number, number] => {
    if (NO_SLIDE.test(l.kind) || l.still || (!((l.slipT ?? 0) > clock) && slimeSetAt(Math.floor(l.x / TILE), Math.floor(l.y / TILE)) !== 10)) { l.slid = undefined; return [vx, vy]; }
    const [ox, oy] = l.slid ?? [vx, vy], keep = Math.pow(0.98, 60 * dt);
    return (l.slid = [vx + (ox - vx) * keep, vy + (oy - vy) * keep]);
  };
  type Larva = {
    slid?: [number, number]; // its speed on slippery slime (see slide)
    slipT?: number; boomT?: number; boom?: number; // until when it slips anywhere; until when it bursts if it dies, and how hard
    kind: EnemyKind;
    made?: boolean; // by a platform: it drops nothing and isn't kept [decompiled: DontDropLootCD, DontSerializeCD]
    aggro: boolean;
    lastHit: number;
    x: number; y: number; hp: number; spr: Sprite; dir: "down" | "up" | "side";
    anim: number; hurtT: number; atkCd: number; wanderT: number; wx: number; wy: number; kbx: number; kby: number;
    // mushroom charge: idle -> wind-up -> charge in a straight line -> stunned after a collision
    charge?: { state: "idle" | "windup" | "charge" | "vuln" | "stun"; t: number; dx: number; dy: number; hit: boolean };
    jump?: { state: "antic" | "air" | "recover"; t: number; dx: number; dy: number };
    tookT?: number;
    seed?: number; // a fixed random number per creature (its chase distance's drift)
    bite?: { state: "antic" | "hit"; t: number; dx: number; dy: number; v: number; done: boolean; bit?: boolean; started?: boolean };
    stunT?: number;
    charmT?: number; foe?: Larva; foeT?: number; // charmed: seconds it is still on your side, whom it is after, until it looks again
  hunts?: boolean; sees?: boolean; lookT?: number; way?: [number, number]; wayT?: number; // after you, sees you, its next look, its path's next tile
  flip?: boolean; bumped?: boolean; cv?: [number, number]; // chasing: the side it circles to, against a wall now, its speed
  burn?: { dmg: number; t: number; next: number; end: number }; // on fire: seconds so far, at the next tick, at the end
    // slowed (movement per mille, seconds left), e.g. by the slime sword
    age?: number; slow?: number; slowT?: number; poisoned?: number; // poisoned: until when (clock)
    cursed?: number; // until when minions hurt it more
    // a read creature: the animation it plays once (attack...) and its time left; ranged cooldown;
    // a trap's cooldown; an acid larva's pre-chase wind-up; fleeing (animals that were hit)
    act?: string; actT?: number; actHit?: boolean; shotCd?: number; trapCd?: number; preT?: number; animName?: string;
    // the sprite player: the animation on screen (may be a transition or exit of animName), the one queued after a
    // transition, and a forced restart (a new attack of the same name)
    playing?: string; queued?: string; playReset?: boolean;
    evAt?: string; flashT?: number; flashFor?: number; bright?: boolean; flashF?: ColorMatrixFilter; // the last frame whose event went off; the white flash before a strike
    combatT?: number; sleepCd?: number; sleep?: { state: "pre" | "asleep" | "waking"; t: number };
    // idle / combat emotes [decompiled: IdleEmoteStateRequest / CombatEmoteSystemRequest]: cooldowns, whether it was in combat
    idleEmoteCd?: number; combatEmoteCd?: number; wasInCombat?: boolean; emote?: { name: string; pre: number; t: number; combat: boolean };
    // the clay worm: where its head has been, and its body / tail sprites
    snake?: Snake; at?: { x: number; y: number }[]; segs?: Sprite[]; /* a worm: how it steers, where its pieces are (in tiles) and their pictures */ parts?: Sprite[];
    // a critter: one someone put down (it never goes away by itself), and how long it has been far from you
    kept?: boolean; farT?: number;
    seat?: number; rideV?: [number, number]; // a mount's: how high its rider sits (px), and which way it's ridden
    wild?: { x: number; y: number; from: Larva | string } | null; wildT?: number; // the nearest ripe plant or critter it could eat
    called?: string; noBreed?: boolean; // the name you gave it, and its breeding switched off
    food?: number; meals?: number; eatT?: number; seekT?: number; goal?: { x: number; y: number; from?: Larva | "hand" | string } | null; // livestock
    // Malugaz (see bosses.ts): standing its ground, and fighting with its staff
    still?: boolean; melee?: boolean;
  };
  const larvae: Larva[] = [];
  const LW = 10, LH = 8; // larva hitbox
  const larvaHits = (x: number, y: number, flies = false) => {
    if (!flies && hitsSolid((x - LW / 2) / TILE, (y - LH / 2) / TILE, (x + LW / 2) / TILE, (y + LH / 2) / TILE)) return true;
    const x0 = Math.floor((x - LW / 2) / TILE), x1 = Math.floor((x + LW / 2 - 0.001) / TILE);
    const y0 = Math.floor((y - LH / 2) / TILE), y1 = Math.floor((y + LH / 2 - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) if ((flies ? isWallLike(peekTile(tx, ty)) : blocksEnemy(tx, ty)) || !chunkLoaded(tx, ty)) return true;
    return false;
  };
  // something was put on top of it: it is pushed out to the nearest open tile beside it [our own: Unity Physics does this]
  const pushedOut = (l: Larva, dt: number) => {
    if (!larvaHits(l.x, l.y)) return false;
    const tx = Math.floor(l.x / TILE), ty = Math.floor(l.y / TILE);
    let to: [number, number] | null = null, bd = Infinity;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const x = (tx + i + 0.5) * TILE, y = (ty + j + 0.5) * TILE, d = Math.hypot(x - l.x, y - l.y);
      if (d < bd && !larvaHits(x, y)) { bd = d; to = [x, y]; }
    }
    if (!to) return false;
    const k = Math.min(1, (6 * TILE * dt) / Math.max(0.01, bd));
    l.x += (to[0] - l.x) * k; l.y += (to[1] - l.y) * k;
    return true;
  };
  const chunkLoaded = (tx: number, ty: number) => chunks.has(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
  // a read creature's animation strip for a facing (falling back to another facing, then idle)
  const creatureFrames = (kind: string, name: string, dir: "down" | "up" | "side") => {
    const m = creatureAnims[kind];
    const a = m?.[name] ?? m?.idle ?? m?.move ?? (m && Object.values(m)[0]);
    if (!a) return null;
    return { a, s: a[dir] ?? a.down ?? a.side ?? a.up! };
  };
  const spawnLarva = (x: number, y: number, kind: EnemyKind = "larva") => {
    if (!ENEMY[kind]) return;
    // a read creature without its sprites in the export isn't spawned
    const cf = ENEMY[kind].gen ? creatureFrames(kind, "idle", "down") : null;
    if (ENEMY[kind].gen && !cf) return;
    const first = cf ? cf.s.frames[0] : kind === "slime" ? slimeFrames[0] : kind === "redslime" ? redFrames[0] : kind === "shrooman" ? shroomFrames[0] : larvaDown[0];
    const spr = new Sprite(first);
    if (cf) spr.anchor.set(cf.s.pivot[0], 1 - cf.s.pivot[1]);
    else if (kind === "shrooman") spr.anchor.set(first.height > 17 ? 0.55 : 0.5, 1 - 3.4 / first.height);
    else spr.anchor.set(0.5, kind === "larva" ? 0.7 : 0.8);
    entityLayer.addChild(spr);
    larvae.push({ kind, aggro: ENEMY[kind].aggressive, lastHit: 0, x, y, hp: ENEMY[kind].hp, spr, dir: "down", anim: Math.random() * 10, hurtT: 0, atkCd: 0.5, wanderT: 0, wx: 0, wy: 0, kbx: 0, kby: 0 });
  };
  // a worm that died bursts from its tail to its head, a piece every 1/20 s [decompiled: WormSegment.OnDeathCoroutine; approximation: its pieces aren't seen in the half second before]
  const wormDeaths: { at: { x: number; y: number }[]; t: number; puffs: string[] }[] = [];
  const stepWormDeaths = (dt: number) => {
    for (const d of [...wormDeaths]) {
      d.t -= dt;
      while (d.t <= 0 && d.at.length) {
        const p = d.at.pop()!;
        d.t += 0.05;
        sfxAt("wormSegmentSplatDeath", p.x * TILE, p.y * TILE);
        for (const f of d.puffs) particles.puff(f, p.x * TILE, p.y * TILE, 8, [0, 0.25, 0]);
      }
      if (!d.at.length) wormDeaths.splice(wormDeaths.indexOf(d), 1);
    }
  };
  // whether something reaches a creature: a worm's whole body counts
  const wormHit = (l: Larva, test: (x: number, y: number) => boolean) => test(l.x, l.y) || !!l.at?.some((p) => test(p.x * TILE, p.y * TILE));
  const removeLarva = (l: Larva) => {
    l.spr.destroy();
    l.segs?.forEach((s) => s.destroy());
    l.parts?.forEach((s) => s.destroy());
    larvae.splice(larvae.indexOf(l), 1);
  };
  // World generation's enemies, placed once per chunk, the first time it loads [decompiled:
  // SlimeTerritorySystem (slime on 5% of a slime territory's floor), LarvaTerritorySystem (per ground
  // tile: a cocoon at 1%, 2% next to a wall, else a larva at 6%), environment spawn data
  // (MushroomEnemy on 1% of Dirt-biome floor)]. Cocoons aren't in this edition, but their roll still
  // comes first so the larva odds match.
  onChunkBuilt = (c: Chunk) => {
    if (!usingGameGenerator()) return;
    // enemies that were here when the chunk unloaded come back
    const back = enemyStash.get(c.key);
    if (back) {
      enemyStash.delete(c.key);
      for (const e of back) {
        spawnLarva(e.x, e.y, e.kind);
        const l = larvae[larvae.length - 1];
        if (!l) continue;
        l.hp = e.hp;
        l.aggro = e.aggro;
        l.kept = e.kept;
        l.food = e.food;
        l.meals = e.meals;
        l.called = e.called;
        l.noBreed = e.noBreed;
      }
    }
    if (enemyPopulated.has(c.key)) return;
    enemyPopulated.add(c.key);
    for (let y = 0; y < CHUNK; y++)
      for (let x = 0; x < CHUNK; x++) {
        const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
        // (a boat lying at a harbour)
        if (c.data[y * CHUNK + x] === WATER && dungeonEnemyAt(tx, ty) === "vehicle:boat") vehicles.push({ id: "boat", x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, dir: "D", vx: 0, vy: 0, v: 0, roll: 0 });
        if (c.data[y * CHUNK + x] !== AIR) continue;
        if (Math.hypot(tx, ty) < NO_SPAWN_NEAR_CORE || inStartRoom(tx, ty)) continue;
        const px = (tx + 0.5) * TILE, py = (ty + 0.5) * TILE;
        // a dungeon's own enemies (see worldgen/dungeons.ts)
        const de = dungeonEnemyAt(tx, ty);
        // an item lying there (caveling skulls)
        if (de?.startsWith("item:")) { pickups.push({ item: de.slice(5), x: px, y: py, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0 }); continue; }
        if (de?.startsWith("seed:")) {
          const k = `${tx},${ty}`, plant = SEED_PLANT[ITEM_FROM_OBJECT[de.slice(5)]];
          if (plant !== undefined && !crops.has(k)) { tilled.add(k); crops.set(k, { kind: plant, stage: -1, t: 0 }); c.data[y * CHUNK + x] = plant; }
          continue;
        }
        if (de?.startsWith("vehicle:")) { vehicles.push({ id: de.slice(8), x: px, y: py, dir: "D", vx: 0, vy: 0, v: 0, roll: 0 }); continue; }
        if (de) { spawnLarva(px, py, de as EnemyKind); continue; }
        // a creature the environment rules put here
        const ec = envCreatureAt(tx, ty);
        if (ec) { spawnLarva(px, py, ec); continue; }
        const kind = territoryKindAt(tx, ty);
        const r = territoryRoll(tx, ty, 10);
        if (kind === "slime" && r < 0.05) spawnLarva(px, py, r < 0.05 * 0.03 ? "redslime" : "slime");
        else if (kind === "larva") {
          const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isSolid(peekTile(tx + dx, ty + dy)));
          if (territoryRoll(tx, ty, 11) < (nearWall ? 0.02 : 0.01)) continue; // a cocoon
          if (r < 0.06) spawnLarva(px, py, "larva");
        } else if (kind === "poisonslime" || kind === "slipperyslime") {
          // [decompiled: SlimeTerritorySystem slimeBlobSpawnChance 0.05, PoisonSlimeBlob / SlipperySlimeBlob]
          if (r < 0.05) spawnLarva(px, py, kind === "poisonslime" ? "PoisonSlimeBlob" : "SlipperySlimeBlob");
        } else if (kind === "caveling") {
          // [decompiled: CavelingTerritorySystem: caveling 0.03, else shaman 0.01, else brute 0.003]
          if (r < 0.03) spawnLarva(px, py, "Caveling");
          else if (territoryRoll(tx, ty, 12) < 0.01) spawnLarva(px, py, "CavelingShaman");
          else if (territoryRoll(tx, ty, 13) < 0.003) spawnLarva(px, py, "CavelingBrute");
        } else if (kind === "cavelingnature") {
          // [decompiled: CavelingNatureTerritorySystem: on Nature ground, gardener 0.01, else hunter 0.01]
          if (genCell(tx, ty)?.ground !== 8) continue;
          if (r < 0.01) spawnLarva(px, py, "CavelingGardener");
          else if (territoryRoll(tx, ty, 12) < 0.01) spawnLarva(px, py, "CavelingHunter");
        } else if (!kind && zoneOf(tx, ty) === 0 && r < 0.01) spawnLarva(px, py, "shrooman");
      }
    // its 16x16 areas start their respawn clock now
    for (const k of areasOfChunk(c.cx, c.cy)) if (!areaLastNear.has(k)) areaLastNear.set(k, worldTime);
  };
  // The 16x16 areas (game coordinates x = tx, z = 1 - ty) that overlap a chunk
  const areasOfChunk = (cx: number, cy: number) => {
    const out: string[] = [];
    const ax0 = Math.floor((cx * CHUNK) / 16), ax1 = Math.floor((cx * CHUNK + CHUNK - 1) / 16);
    const az0 = Math.floor((1 - (cy * CHUNK + CHUNK - 1)) / 16), az1 = Math.floor((1 - cy * CHUNK) / 16);
    for (let az = az0; az <= az1; az++) for (let ax = ax0; ax <= ax1; ax++) out.push(`${ax},${az}`);
    return out;
  };
  // When an area comes up in the game's round [decompiled: SpawnEnvironmentObjectsPeriodicallySystem
  // steps through every submap for one of its 16 parts (part = x + 4y within the 64x64 submap), then
  // the next part, so each area comes up once per 900 s, a part's turn every 900/16 s. Where in that
  // turn a submap falls depends on how many submaps exist; here it is a fixed hash of the submap.]
  const areaPhase = (ax: number, az: number) => {
    const part = (((ax % 4) + 4) % 4) + 4 * (((az % 4) + 4) % 4);
    const h = Math.abs(Math.sin(Math.floor(ax / 4) * 127.1 + Math.floor(az / 4) * 311.7) * 43758.5453) % 1;
    return (part + h) * (900 / 16);
  };
  // how many of an area's turns fall within (t0, t1]
  const turnsBetween = (ax: number, az: number, t0: number, t1: number) => {
    const ph = areaPhase(ax, az);
    return Math.max(0, Math.floor((t1 - ph) / 900) - Math.floor((t0 - ph) / 900));
  };
  // The respawn rules for this edition's enemies [data: EnvironmentSpawnObjectsTable respawnObjects:
  // SlimeBlob chance 0.3, maxSpawnPerTile 0.15, maxSpawnsPerRespawn 1, minTilesRequired 6 on ground slime;
  // AggressiveSlimeBlob 0.01 / 0.05 / 1 / 6 on ground slime; Larva 0.3 / 0.15 / 1 / 6 on chrysalis.
  // MushroomEnemy respawns only on Turf-set chrysalis, which this edition's Dirt biome doesn't have.]
  const RESPAWN_RULES: { kind: EnemyKind; chance: number; perTile: number; max: number; minTiles: number; on: (tx: number, ty: number) => boolean }[] = [
    { kind: "slime", chance: 0.3, perTile: 0.15, max: 1, minTiles: 6, on: hasGroundSlime },
    { kind: "redslime", chance: 0.01, perTile: 0.05, max: 1, minTiles: 6, on: hasGroundSlime },
    { kind: "larva", chance: 0.3, perTile: 0.15, max: 1, minTiles: 6, on: hasChrysalis },
    // [data: environment rule Wingling: chrysalis tiles (134), chance 0.03 (pc), 0.15 a tile, 1 a respawn, 6 tiles]
    { kind: "Wingling", chance: 0.03, perTile: 0.15, max: 1, minTiles: 6, on: hasChrysalis },
  ];
  // every other creature's respawn rule, read from the table [data: EnvironmentSpawnObjectsTable
  // respawnObjects], checked against the game's generated tiles (digging and building aren't seen)
  const HAND_RULES = new Set(["SlimeBlob", "AggressiveSlimeBlob", "Larva", "Wingling"]);
  for (const r of respawnRules()) {
    const kind = CREATURE_BY_ID[r.spawns[0]?.objectID ?? -1];
    if (!kind || HAND_RULES.has(r.name) || !(r.chance > 0)) continue;
    RESPAWN_RULES.push({ kind, chance: r.chance, perTile: r.perTile ?? 0.15, max: r.max ?? 1, minTiles: r.minTiles ?? 6,
      on: (tx, ty) => ruleMatches(r, gameTopAt, gameBiomeAt(tx, 1 - ty), tx, 1 - ty) });
  }
  // One respawn of an area [decompiled: SpawnEnvironmentObjectsSystem with respawn set]: per rule,
  // count the area's matching tiles; skip under minTiles; allowed = ceil(perTile * tiles) minus the
  // same enemies already in the area (one tile of margin), at most max; then roll chance once per
  // tile of the area for the number of tries, shuffle the area's positions and try that many of them,
  // skipping any within 12 tiles of the world origin, within 6 tiles of a player, or not on a matching tile.
  const respawnArea = (ax: number, az: number) => {
    const tiles: [number, number][] = [];
    for (let z = az * 16; z < az * 16 + 16; z++) for (let x = ax * 16; x < ax * 16 + 16; x++) tiles.push([x, 1 - z]);
    const open = (tx: number, ty: number) => peekTile(tx, ty) === AIR && !inStartRoom(tx, ty);
    const pX = (P.x + P.w / 2) / TILE, pY = (P.y + P.h / 2) / TILE;
    // the area's enemies: the stash of its chunks plus any alive
    const inArea = (x: number, y: number) => {
      const gx = Math.round(x / TILE - 0.5), gz = 1 - Math.round(y / TILE - 0.5);
      return gx > ax * 16 - 1 && gx < ax * 16 + 17 && gz > az * 16 - 1 && gz < az * 16 + 17;
    };
    const present = (kind: EnemyKind) => {
      let n = larvae.filter((l) => l.kind === kind && inArea(l.x, l.y)).length;
      for (const v of enemyStash.values()) n += v.filter((e) => e.kind === kind && inArea(e.x, e.y)).length;
      return n;
    };
    for (const rule of RESPAWN_RULES) {
      const n = tiles.filter(([tx, ty]) => open(tx, ty) && rule.on(tx, ty)).length;
      if (n < rule.minTiles) continue;
      let allowed = Math.min(Math.ceil(rule.perTile * n) - present(rule.kind), rule.max);
      if (allowed <= 0) continue;
      let tries = 0;
      for (let k = 0; k < tiles.length; k++) if (Math.random() < rule.chance) tries++;
      const order = [...tiles];
      for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
      for (let k = 0; k < tries && allowed > 0; k++) {
        const [tx, ty] = order[k];
        if (tx * tx + (1 - ty) * (1 - ty) <= 144) continue;
        if ((tx + 0.5 - pX) ** 2 + (ty + 0.5 - pY) ** 2 < 36) continue;
        if (!open(tx, ty) || !rule.on(tx, ty)) continue;
        const px = (tx + 0.5) * TILE, py = (ty + 0.5) * TILE;
        const ck = `${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`;
        if (chunks.get(ck)?.root) spawnLarva(px, py, rule.kind);
        else enemyStash.set(ck, [...(enemyStash.get(ck) ?? []), { kind: rule.kind, x: px, y: py, hp: ENEMY[rule.kind].hp, aggro: ENEMY[rule.kind].aggressive }]);
        allowed--;
      }
    }
  };
  // Once a second: areas the player has come back within 200 tiles of are owed the turns they had
  // while the player was away; owed respawns run once the area's tiles are loaded.
  let respawnCheckT = 0;
  const updateRespawns = (dt: number) => {
    respawnCheckT -= dt;
    if (respawnCheckT > 0 || !usingGameGenerator()) return;
    respawnCheckT = 1;
    const gx = Math.round((P.x + P.w / 2) / TILE - 0.5), gz = 1 - Math.round((P.y + P.h / 2) / TILE - 0.5);
    for (const [k, last] of areaLastNear) {
      const [ax, az] = k.split(",").map(Number);
      if (Math.hypot(ax * 16 - gx, az * 16 - gz) >= 200) continue;
      // (it was away for more than one check, so the turns between then and now were spent away)
      const owed = worldTime - last > 1.5 ? turnsBetween(ax, az, last, worldTime) : 0;
      if (owed > 0) areaPending.set(k, (areaPending.get(k) ?? 0) + owed);
      areaLastNear.set(k, worldTime);
    }
    for (const [k, n] of areaPending) {
      const [ax, az] = k.split(",").map(Number);
      // both chunk rows the area touches must be loaded to read its tiles
      const t0 = [ax * 16, 1 - az * 16], t1 = [ax * 16 + 15, 1 - (az * 16 + 15)];
      if (!chunkLoaded(t0[0], t0[1]) || !chunkLoaded(t1[0], t1[1]) || !chunkLoaded(t0[0], t1[1]) || !chunkLoaded(t1[0], t0[1])) continue;
      for (let i = 0; i < n; i++) respawnArea(ax, az);
      areaPending.delete(k);
    }
  };
  const stashOf = (l: Larva): StashedEnemy => ({ kind: l.kind, x: l.x, y: l.y, hp: l.hp, aggro: l.aggro, ...(l.kept ? { kept: true } : {}), ...(l.food !== undefined ? { food: l.food, meals: l.meals } : {}), ...(l.called ? { called: l.called } : {}), ...(l.noBreed ? { noBreed: true } : {}) });
  // (Malugaz isn't kept: he belongs to his altar, and goes when the fight ends)
  liveEnemies = () => larvae.filter((l) => l.kind !== "ShamanBoss" && !l.made).map(stashOf);
  // ----- Critters (see critters.ts) -----
  let critterT = 1;
  const spawnCritter = () => {
    const px = P.x + P.w / 2, py = P.y + P.h / 2, near = (o: { x: number; y: number }) => Math.hypot(o.x - px, o.y - py) <= CRITTER.range * TILE;
    let n = larvae.filter((l) => !l.kept && isCritter(l.kind) && near(l)).length;
    // the ones waiting in chunks that aren't loaded: count those near, forget those far
    for (const [k, v] of enemyStash) {
      if (!v.some((e) => !e.kept && isCritter(e.kind))) continue;
      const left = v.filter((e) => e.kept || !isCritter(e.kind) || near(e));
      n += left.filter((e) => !e.kept && isCritter(e.kind)).length;
      if (left.length) enemyStash.set(k, left); else enemyStash.delete(k);
    }
    if (n >= CRITTER.max) return;
    const a = Math.random() * Math.PI * 2, d = Math.random() * CRITTER.spawn;
    const tx = Math.floor(px / TILE + Math.cos(a) * d), ty = Math.floor(py / TILE + Math.sin(a) * d), key = `${tx},${ty}`;
    const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
    if (Math.hypot(x - px, y - py) < CRITTER.minDist * TILE) return;
    // only on bare ground (dug up, watered, slime and chrysalis too), with nothing standing there
    if (tileAt(tx, ty) !== AIR || floors.has(key) || rugs.has(key) || rails.has(key) || crops.has(key) || isPlaza(tx, ty) || larvae.some((l) => Math.hypot(l.x - x, l.y - y) < 0.4 * TILE)) return;
    const kind = pickCritter(gameBiomeAt(tx, 1 - ty), groundTileset(tx, ty), Math.random()) as EnemyKind;
    const ck = `${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`;
    if (chunks.get(ck)?.root) spawnLarva(x, y, kind);
    else enemyStash.set(ck, [...(enemyStash.get(ck) ?? []), { kind, x, y, hp: ENEMY[kind].hp, aggro: false }]);
  };
  // trodden on or struck: gone with a splat, and nothing left [decompiled: CritterSquashSystem]
  const squash = (l: Larva) => {
    play(ENEMY[l.kind].death, 0.5, 0.1);
    particles.puff("SlimeFootstep", l.x, l.y, 4);
    removeLarva(l);
  };
  // the bug net: every critter in its box goes into your bag [decompiled: TryCatchAnyCritters]
  const catchCritters = () => {
    const px = P.x + P.w / 2, py = P.y + P.h / 2;
    const fx = facing === "side" ? Math.sign(playerSpr.scale.x) : 0, fy = facing === "down" ? 1 : facing === "up" ? -1 : 0;
    for (const l of [...larvae]) {
      const c = critterOf(l.kind), item = c && ITEM_OF_OID[c.oid];
      if (!item || !inNet((l.x - px) / TILE, (l.y - py) / TILE, fx, fy)) continue;
      if (addItem(item, 1) > 0) drop(item, l.x, l.y);
      if (!seenItems.has(item)) seenItems.add(item);
      notices.push({ text: `Caught: ${labelOf(item)}`, t: 0 });
      play("twitch", 0.3, 0.1, 0.8); // [decompiled: EffectID.PickUpCritter]
      removeLarva(l);
      needsSave = true;
    }
  };
  // what a critter item lets loose
  const critterItem = (item: string | null | undefined) => { const c = item ? CRITTERS.find((o) => ITEM_OF_OID[o.oid] === item) ?? (item === ITEM_OF_OID[9817] ? critterOf("CritterPassageFly") : undefined) : undefined; return c?.kind as EnemyKind | undefined; };

  // ----- Boats and carts (see vehicles.ts) -----
  const blocksBoat = (tx: number, ty: number) => getTile(tx, ty) !== WATER || isBridge(floors.get(`${tx},${ty}`)) || nets.some((n) => netCovers(n, tx, ty));
  const nearVehicle = () => {
    const px = P.x + P.w / 2, py = P.y + P.h / 2;
    let best: Vehicle | null = null, bd = 1.5 * TILE; // [guess: the reach of its Interactable]
    for (const v of vehicles) { const d = Math.hypot(v.x - px, v.y - py); if (d < bd) { bd = d; best = v; } }
    return best;
  };
  const tracks: { x: number; y: number; sx: number; sy: number; t: number; a: number; w: number; on: boolean }[] = [];
  let tracksOn = false;
  let kartWait = false, kartBraking = false, kartHitT = 0, kartT = 0; // (the brake works once Space was let go)
  const enterVehicle = (v: Vehicle) => {
    riding = v;
    kartWait = keys.has(" "); kartBraking = false;
    v.vx = v.vy = v.v = 0;
    P.kbx = P.kby = 0;
    minePushes.length = 0;
    P.x = v.x - P.w / 2; P.y = v.y - P.h / 2;
    play("select", 0.4, 0);
    needsSave = true;
  };
  // a boat is left for the nearest dry tile beside it, a cart (when slow enough) 0.4 tiles to the south
  // [decompiled: BoatRiding / MinecartRiding]
  const leaveVehicle = () => {
    const v = riding!;
    if (VEHICLES[v.id].kart) { // [decompiled: VehicleRiding: not above 8.66 tiles a second, and 0.4 tiles south]
      const k = v.kart ?? newKart(v.ang);
      if (Math.hypot(k.vx, k.vy) * kartPace() / TILE > KART.exit) return;
      v.ang = k.ang;
      v.kart = undefined;
      riding = null;
      movePlayer(0, 0.4 * TILE);
    } else if (VEHICLES[v.id].cart) {
      if (v.v > CART.exit) return;
      riding = null;
      movePlayer(0, 0.4 * TILE);
    } else {
      const tx = Math.floor(v.x / TILE), ty = Math.floor(v.y / TILE);
      const open = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]) => [tx + dx, ty + dy]).filter(([x, y]) => !blocksPlayer(x, y))
        .sort((a, b) => Math.hypot((a[0] + 0.5) * TILE - v.x, (a[1] + 0.5) * TILE - v.y) - Math.hypot((b[0] + 0.5) * TILE - v.x, (b[1] + 0.5) * TILE - v.y));
      if (!open.length) { emote("boatExit", ["I can't get off here"]); return; } // [guess: the words]
      const [x, y] = open[0], r = PLAYER_R + 1;
      riding = null;
      P.x = Math.max(x * TILE + r, Math.min((x + 1) * TILE - r, v.x)) - P.w / 2;
      P.y = Math.max(y * TILE + r, Math.min((y + 1) * TILE - r, v.y)) - P.h / 2;
    }
    v.vx = v.vy = v.v = 0;
    play("select", 0.4, 0);
    needsSave = true;
  };
  let kartSlow = 0, kartSlip = false; // (the slime under you)
  const kartPace = () => BASE_SPEED * (1 + gearStat("speed") / 1000) * (1 - kartSlow);
  // it drives the nearest thing in front of it to pieces [decompiled: PlayerController.TryGoKartAttack]
  const kartHit = (k: Kart) => {
    const l = Math.hypot(k.vx, k.vy), x = (P.x + P.w / 2) / TILE + (k.vx / l) * KART.hitAt, y = (P.y + P.h / 2) / TILE + (k.vy / l) * KART.hitAt;
    let best: [number, number, number] | null = null, bd = KART.hitR;
    for (let ty = Math.floor(y - KART.hitR); ty <= Math.floor(y + KART.hitR); ty++) for (let tx = Math.floor(x - KART.hitR); tx <= Math.floor(x + KART.hitR); tx++) {
      const [ax, ay] = envAnchorOf(tx, ty) ?? [tx, ty], t = getTile(ax, ay);
      if (!SMASHED.has(t)) continue;
      const d = Math.hypot(Math.max(tx - x, 0, x - tx - 1), Math.max(ty - y, 0, y - ty - 1));
      if (d < bd) { bd = d; best = [ax, ay, t]; }
    }
    if (!best) return;
    const [bx, by, bt] = best;
    pulled(true, () => damageTile(bx, by, bt, KART.dmg, false));
    needsSave = true;
  };
  const kartRide = (v: Vehicle, dt: number) => {
    const info = VEHICLES[v.id], was = (v.kart ??= newKart(v.ang));
    if (!keys.has(" ")) kartWait = false;
    const left = keys.has("a") || keys.has("arrowleft"), right = keys.has("d") || keys.has("arrowright");
    const gas = keys.has("w") || keys.has("arrowup") || pad.gas, back = keys.has("s") || keys.has("arrowdown") || pad.back, brake = keys.has(" ") && !kartWait;
    const turn = pad.on && pad.x ? pad.x : +right - +left, still = deathT > 0;
    const k = (v.kart = kartStep(was, still ? { gas: false, back: false, brake: false, turn: 0 } : { gas, back, brake, turn }, info, dt, kartSlip));
    if (brake && !kartBraking && Math.abs(k.speed) > 0.1) sfx("gokartHandBrakeSfx");
    kartBraking = brake && Math.abs(k.speed) > 0.1;
    // (in short steps, so it can't go through a wall)
    const x0 = P.x, y0 = P.y, pace = kartPace() * dt, cx = v.x / TILE, cy = v.y / TILE, bd = BELT_TILES.get(peekTile(Math.floor(cx), Math.floor(cy)));
      // a conveyor belt carries it along as it does you; slime doesn't slow that [decompiled: VehicleRiding: anyVelocityAffectorForce]
      const [beltX, beltY] = bd === undefined ? [0, 0] : beltPush(bd, cx, cy, Math.floor(cx), Math.floor(cy)), carry = (pace / Math.max(0.01, 1 - kartSlow));
      const wantX = k.vx * pace + beltX * carry, wantY = k.vy * pace + beltY * carry, n = Math.max(1, Math.ceil(Math.hypot(wantX, wantY) / (TILE * 0.2)));
    for (let i = 0; i < n; i++) movePlayer(wantX / n, wantY / n);
    const mx = P.x - x0, my = P.y - y0;
    if (Math.abs(mx) < Math.abs(wantX) * 0.1) k.vx = 0;
    if (Math.abs(my) < Math.abs(wantY) * 0.1) k.vy = 0;
    if (dt > 0 && k.speed > 1 && Math.hypot(mx, my) / TILE / dt < 1) k.speed = 0; // it drove into something
    v.x = P.x + P.w / 2; v.y = P.y + P.h / 2;
    v.dir = kartFace(k.ang); v.ang = k.ang;
    kartHitT += dt;
    if (Math.hypot(k.vx, k.vy) > 1) { if (kartHitT >= KART.hitEvery) { kartHitT = 0; kartHit(k); } }
    if (k.speed || k.vx || k.vy) needsSave = true;
    handsFull(pad.on);
  };
  // no fighting or digging at the wheel or on an animal, but you can eat [decompiled: CurrentStateAllowInteractions]
  const handsFull = (all = false) => { if (!uiOpenNow()) { mouse.left = false; if (all || !consumeConds(held() ?? "")) mouse.right = false; } };
  const rideStep = (v: Vehicle, ix: number, iy: number, dt: number) => {
    const info = VEHICLES[v.id];
    if (info.kart) return kartRide(v, dt);
    if (info.cart) {
      const d = v.dir === "R" ? [1, 0] : v.dir === "L" ? [-1, 0] : v.dir === "D" ? [0, 1] : [0, -1];
      const c = cartStep({ x: v.x / TILE, y: v.y / TILE, dx: d[0], dy: d[1], v: v.v }, [ix, iy], dt, info.speed, (x, y) => rails.has(`${x},${y}`));
      v.roll += Math.hypot(c.x * TILE - v.x, c.y * TILE - v.y);
      v.x = c.x * TILE; v.y = c.y * TILE; v.v = c.v;
      v.dir = dirOf(c.dx, c.dy);
      P.x = v.x - P.w / 2; P.y = v.y - P.h / 2;
    } else {
      [v.vx, v.vy] = boatStep([v.vx, v.vy], [ix, iy], dt);
      const sp = BASE_SPEED * (1 + gearStat("speed") / 1000) * (1 + tal(182) / 100) * info.speed * dt, wantX = v.vx * sp, wantY = v.vy * sp;
      movePlayer(wantX, wantY, blocksBoat);
      const nx = P.x + P.w / 2, ny = P.y + P.h / 2;
      // the shore takes the speed into it away
      if (Math.abs(nx - v.x) < Math.abs(wantX) * 0.1) v.vx = 0;
      if (Math.abs(ny - v.y) < Math.abs(wantY) * 0.1) v.vy = 0;
      // a moving boat pushes the water down under it [data: Boat WaterSimAffector: movement 1, 1 tile wide, 0.233 north]
      const gone = Math.hypot(nx - v.x, ny - v.y) / TILE;
      if (gone > 0.001) ripple(nx, ny - 0.233 * TILE, 0.5, gone * WAKE);
      v.x = nx; v.y = ny;
      if (Math.hypot(ix, iy) > 0.1) v.dir = dirOf(ix, iy);
    }
    if (v.vx || v.vy || v.v) needsSave = true;
  };
  const vehTex = new Map<string, Texture>();
  const vehicleFrame = (file: string, x: number, y: number, w: number, h: number) => {
    const k = `${file},${x},${y}`;
    let t = vehTex.get(k);
    if (!t && fxTex[file]) vehTex.set(k, (t = new Texture({ source: fxTex[file].source, frame: new Rectangle(x, y, w, h) })));
    return t ?? Texture.EMPTY;
  };
  // ----- Fishing nets (see nets.ts) -----
  let openNet: NetSave | null = null;
  const netArt = new Map<NetSave, { parts: Sprite[]; baits: Sprite[] }>();
  const netFits = (tx: number, ty: number) => {
    for (let j = -NET.half; j <= NET.half; j++) for (let i = -NET.half; i <= NET.half; i++)
      if (blocksBoat(tx + i, ty + j) || vehicles.some((v) => Math.floor(v.x / TILE) === tx + i && Math.floor(v.y / TILE) === ty + j)) return false;
    return true;
  };
  const netGap = (n: NetSave) => Math.hypot(Math.max(0, Math.abs((P.x + P.w / 2) / TILE - n.x - 0.5) - 1.5), Math.max(0, Math.abs((P.y + P.h / 2) / TILE - n.y - 0.5) - 1.5));
  const nearNet = () => nets.filter((n) => netGap(n) <= 1).sort((a, b) => netGap(a) - netGap(b))[0] ?? null; // [guess: the reach of its Interactable]
  const catchIn = (n: NetSave) => {
    const t = fishingTables(gameBiomeAt(n.x, 1 - n.y), waterTsAt(n.x, n.y));
    for (let k = 0; k < 8 && lootLoaded(); k++) for (const [name] of rollLoot(t.fish)) if (ITEM_FROM_OBJECT[name]) return ITEM_FROM_OBJECT[name];
    return null;
  };
  const netClick = (n: NetSave, k: number) => {
    const s = n.slots[k];
    if (cursorStack && !s) { if (!critterItem(cursorStack.id)) { play("denied", 0.7, 0.05, 1.15); return; } n.slots[k] = { id: cursorStack.id, n: 1 }; if (--cursorStack.n <= 0) cursorStack = null; }
    else if (!cursorStack && s) { cursorStack = { id: s.id, n: 1 }; n.slots[k] = null; }
    else return;
    n.t[k] = 0;
    clickSfx();
    needsSave = true;
  };
  const removeNet = (n: NetSave) => {
    const a = netArt.get(n);
    if (a) for (const s of [...a.parts, ...a.baits]) s.destroy();
    netArt.delete(n);
    nets.splice(nets.indexOf(n), 1);
    if (openNet === n) { openNet = null; invOpen = false; }
  };
  const updateNets = (dt: number) => {
    if (openNet && (!invOpen || netGap(openNet) > 2 || deathT > 0)) { if (netGap(openNet) > 2) invOpen = false; openNet = null; }
    for (const n of nets) {
      if (netStep(n, dt, (id) => !!critterItem(id), () => catchIn(n))) { needsSave = true; sfxAt("fishingNetSplashSfx", (n.x + 0.5) * TILE, (n.y + 0.5) * TILE); ripple((n.x + 0.5) * TILE, (n.y + 0.5) * TILE, 0.5, 1); }
      const cx = (n.x + 0.5) * TILE, cy = (n.y + 0.5) * TILE;
      let a = netArt.get(n);
      if (!a) {
        const add = () => entityLayer.addChild(new Sprite(Texture.EMPTY));
        netArt.set(n, (a = { parts: NET_PARTS.map(add), baits: NET_BAIT.map(add) }));
        a.parts.forEach((s, i) => { const q = NET_PARTS[i]; s.texture = fxTex[q.file] ?? Texture.EMPTY; s.anchor.set(q.ax, q.ay); s.alpha = q.alpha; s.zIndex = q.z < -9 ? -1e5 : cy + q.z * TILE; s.position.set(Math.round(cx + q.x * TILE), Math.round(cy - q.up * TILE)); });
        a.baits.forEach((s, i) => { s.anchor.set(0.5); s.zIndex = -1e5 + 1; s.scale.set(0.6); s.position.set(Math.round(cx + NET_BAIT[i][0] * TILE), Math.round(cy - NET_BAIT[i][1] * TILE)); });
      }
      a.baits.forEach((s, i) => { const id = n.slots[i]?.id; s.texture = (id && itemIcons[iconKeyOf(id)]) || Texture.EMPTY; });
    }
  };
  // ----- Livestock and the training dummy (see livestock.ts) -----
  let leashed: Larva | null = null;
  let mount: Larva | null = null; // the saddled animal under you
  const leashGfx = new Graphics();
  leashGfx.zIndex = 1e6;
  entityLayer.addChild(leashGfx);
  const cattleOid = (kind: EnemyKind) => { const id = ENEMY[kind].gen?.id; return isCattle(id) ? id : undefined; };
  const mountOid = (kind: EnemyKind) => { const id = ENEMY[kind].gen?.id; return id !== undefined && Object.values(MOUNT_OF).includes(id) ? id : undefined; };
  const nearMount = () => {
    let best: Larva | null = null, bd = 1.4 * TILE; // [guess: the reach of its Interactable]
    for (const l of larvae) if (l.hp > 0 && mountOid(l.kind)) { const d = Math.hypot(l.x - P.x - P.w / 2, l.y - P.y - P.h / 2); if (d < bd) { bd = d; best = l; } }
    return best;
  };
  const mountUp = (l: Larva) => { mount = l; l.act = undefined; P.kbx = P.kby = 0; minePushes.length = 0; P.x = l.x - P.w / 2; P.y = l.y - P.h / 2; sfxAt("cowMountOnSfx", l.x, l.y); needsSave = true; };
  // [approximation: the game looks for the nearest free spot; animals don't block you here, so a step to the south does]
  const mountOff = () => { if (mount) mount.rideV = undefined; mount = null; movePlayer(0, 0.4 * TILE); sfxAt("cowMountOffSfx", P.x + P.w / 2, P.y + P.h / 2); needsSave = true; }; // [decompiled: MountRiding]
  const cattleKind = (item: string | null | undefined) => (item ? (Object.keys(ENEMY) as EnemyKind[]).find((k) => { const o = cattleOid(k) ?? mountOid(k); return o !== undefined && ITEM_OF_OID[o] === item; }) : undefined);
  // right click with the leash or the cage in hand
  const useOnAnimal = (item: string, mx: number, my: number) => {
    if (item === LEASH.item && leashed) { leashed = null; return; }
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE;
    const hit = reachAnimal(larvae.filter((l) => l.hp > 0 && cattleOid(l.kind) !== undefined).map((l) => ({ x: l.x / TILE, y: l.y / TILE, l })), px, py, mx / TILE - px, my / TILE - py);
    if (!hit) return;
    if (item === SADDLE) {
      // [decompiled: Casting.SaddleCattle] the animal becomes its mount, and the saddle is used
      const id = MOUNT_OF[cattleOid(hit.l.kind)!], kind = (Object.keys(ENEMY) as EnemyKind[]).find((k) => ENEMY[k].gen?.id === id);
      if (!id || !kind) return;
      const n = larvae.length;
      spawnLarva(hit.l.x, hit.l.y, kind);
      if (larvae.length === n) return;
      larvae[n].kept = true;
      larvae[n].dir = hit.l.dir;
      larvae[n].called = hit.l.called;
      particles.puff("SaddleCattle", hit.l.x, hit.l.y, 15);
      sfxAt("cowMountSaddleOnSfx", hit.l.x, hit.l.y);
      removeLarva(hit.l);
      useUp(item);
      needsSave = true;
      return;
    }
    hit.l.kept = true;
    if (item === LEASH.item) { leashed = hit.l; play("select", 0.4, 0); return; }
    const own = ITEM_OF_OID[cattleOid(hit.l.kind)!];
    if (!own) return;
    drop(own, hit.l.x, hit.l.y);
    removeLarva(hit.l);
    sfxAt("useCattleCage", hit.l.x, hit.l.y);
    useUp(item);
    needsSave = true;
  };
  // what an animal does about food and offspring; null = nothing, so it wanders
  let openCow: Larva | null = null, naming = false; // its window, and typing its name there
  const cowGap = (l: Larva) => Math.hypot(l.x - P.x - P.w / 2, l.y - P.y - P.h / 2) / TILE;
  const nearCow = () => larvae.filter((l) => l.hp > 0 && CATTLE[cattleOid(l.kind) ?? 0] && cowGap(l) < 1.4).sort((a, b) => cowGap(a) - cowGap(b))[0] ?? null; // [guess: its Interactable's reach]
  const plantFood = new Set(PLANT_FOOD.map((o) => ITEM_OF_OID[o])), kelpFood = new Set(KELP_FOOD.map((o) => ITEM_OF_OID[o]));
  const eatsItem = (oid: number, id: string) => (CATTLE[oid].eats === 1 ? plantFood.has(id) : CATTLE[oid].eats === 3 ? kelpFood.has(id) : !!critterItem(id));
  // the feeding tray takes animal food only, the sheet stand sheet music [data: their InventoryAuthoring acceptsObjectsWithTags 30, 31, 33 / 26]
  const chestTakes = (id: string, slot?: number) => {
    const t = openChest ? peekTile(openChest[0], openChest[1]) : AIR;
    if (HOLDER_OF[t]) return holderTakes(HOLDER_OF[t], id, slot);
    return t === SHEET_STAND ? !!SHEETS[id] : PROPS[t]?.oid === 1301 ? plantFood.has(id) || kelpFood.has(id) || !!critterItem(id) : true;
  };
  const cowMake = (l: Larva) => {
    const own = ITEM_OF_OID[CATTLE[cattleOid(l.kind)!].gives!];
    if (!own || (l.food ?? 1) < HERD.cost) { play("denied", 0.7, 0.05, 1.15); return; }
    l.food = (l.food ?? 1) - HERD.cost;
    if (addItem(own, 1) > 0) drop(own, l.x, l.y);
    if (!seenItems.has(own)) seenItems.add(own);
    play("pickup", 0.4, 0.1);
    needsSave = true;
  };
  const herdGoal = (l: Larva, oid: number): Larva["goal"] => {
    const see = HERD.see * TILE, food = l.food ?? 1;
    if (!l.noBreed && readyToBreed(oid, food, l.meals ?? 0)) {
      const mate = larvae.find((m) => m !== l && !m.noBreed && m.kind === l.kind && m.hp > 0 && Math.hypot(m.x - l.x, m.y - l.y) < see && readyToBreed(oid, m.food ?? 1, m.meals ?? 0));
      if (mate) return { x: mate.x, y: mate.y, from: mate };
    }
    if (food >= fullAt(oid)) return null;
    const held = heldUse(), px = P.x + P.w / 2, py = P.y + P.h / 2;
    if (deathT <= 0 && held && eatsItem(oid, held) && Math.hypot(px - l.x, py - l.y) < see) return { x: px, y: py, from: "hand" };
    let best: Larva["goal"] = null, bd = see;
    for (const [key, box] of containers) {
      if (!box.some((s) => s && eatsItem(oid, s.id))) continue;
      const [tx, ty] = key.split(",").map(Number);
      if (PROPS[peekTile(tx, ty)]?.oid !== 1301) continue;
      for (let i = 0; i < 3; i++) { const x = (tx + i + 0.5) * TILE, y = (ty + 0.5) * TILE, d = Math.hypot(x - l.x, y - l.y); if (d < bd) { bd = d; best = { x, y, from: key }; } }
    }
    // ripe plants, and critters, looked for twice a second
    if ((l.wildT ??= 0) <= clock || (l.wild && typeof l.wild.from === "object" && l.wild.from.hp <= 0)) {
      l.wildT = clock + 0.5;
      l.wild = null;
      let wd = see;
      if (CATTLE[oid].eats === 1) {
        const cx = Math.floor(l.x / TILE), cy = Math.floor(l.y / TILE);
        for (let y = cy - HERD.see; y <= cy + HERD.see; y++) for (let x = cx - HERD.see; x <= cx + HERD.see; x++) {
          if (!PLANTS.has(peekTile(x, y)) || crops.has(`${x},${y}`)) continue;
          const px2 = (x + 0.5) * TILE, py2 = (y + 0.5) * TILE, d = Math.hypot(px2 - l.x, py2 - l.y);
          if (d < wd) { wd = d; l.wild = { x: px2, y: py2, from: `plant:${x},${y}` }; }
        }
      } else if (CATTLE[oid].eats === 2) for (const m of larvae) if (m.hp > 0 && isCritter(m.kind)) { const d = Math.hypot(m.x - l.x, m.y - l.y); if (d < wd) { wd = d; l.wild = { x: m.x, y: m.y, from: m }; } }
    }
    if (l.wild) {
      const w = typeof l.wild.from === "object" ? { x: l.wild.from.x, y: l.wild.from.y, from: l.wild.from } : l.wild, d = Math.hypot(w.x - l.x, w.y - l.y);
      if (d < bd) { bd = d; best = w; }
    }
    return best && (looksForFood(oid, food) || bd <= HERD.eat * TILE * 1.2) ? best : null;
  };
  // returns the way it wants to go, "stay" while eating, "gone" when it has grown into another, or null
  const herdTurn = (l: Larva, oid: number, dt: number, act: (n: string) => void): [number, number] | "stay" | "gone" | null => {
    const info = CATTLE[oid];
    if (info.adult && (l.food ?? 0) > 0) { l.seekT = (l.seekT ?? 0) + dt; if (l.seekT > HERD.babyHungry) { l.food = 0; l.seekT = 0; } }
    if (info.adult && (l.meals ?? 0) >= HERD.grow) {
      const kind = (Object.keys(ENEMY) as EnemyKind[]).find((k) => ENEMY[k].gen?.id === info.adult);
      if (kind) { const n = larvae.length; spawnLarva(l.x, l.y, kind); if (larvae.length > n) { larvae[n].kept = true; larvae[n].called = l.called; particles.puff("SmallWhitePuff", l.x, l.y - 6, 10); removeLarva(l); needsSave = true; return "gone"; } }
    }
    const g = (l.goal = herdGoal(l, oid));
    if (!g) { l.eatT = undefined; return null; }
    const gx = g.x - l.x, gy = g.y - l.y, d = Math.max(0.01, Math.hypot(gx, gy));
    if (typeof g.from === "object" && !isCritter(g.from.kind)) {
      if (d >= HERD.breed * TILE) return [gx / d, gy / d];
      const kind = (Object.keys(ENEMY) as EnemyKind[]).find((k) => ENEMY[k].gen?.id === info.baby);
      l.meals = g.from.meals = 0;
      if (kind) { const n = larvae.length; spawnLarva(l.x, l.y + 2, kind); if (larvae.length > n) { larvae[n].kept = true; larvae[n].food = 0; larvae[n].meals = 0; } }
      particles.puff("SmallRedPuff", l.x, l.y - 10, 14); // [approximation: the game shows hearts]
      needsSave = true;
      return "stay";
    }
    // (1 tile from the food's tile or from you; a little more here, as bodies and trays block)
    if (d > HERD.eat * TILE * 1.2) { l.eatT = undefined; return [gx / d, gy / d]; }
    const t0 = l.eatT ?? 0, t1 = (l.eatT = t0 + dt), bite = HERD.before + HERD.bite;
    if (t0 < HERD.before && t1 >= HERD.before) act("eat");
    if (t0 < bite && t1 >= bite) {
      if (g.from === "hand") useUp(heldUse()!);
      else if (typeof g.from === "object") { g.from.hp = 0; removeLarva(g.from); l.wildT = 0; }
      else if (g.from!.startsWith("plant:")) {
        // eaten whole: it leaves nothing [decompiled: EatStateSystem: skipLootDropOnDestroy]
        const k = g.from!.slice(6), [x, y] = k.split(",").map(Number);
        if (!PLANTS.has(peekTile(x, y)) || crops.has(k)) return "stay";
        goldPlants.delete(k); rootSpread.delete(k);
        setTile(x, y, AIR);
        refreshNear(x, y);
        l.wildT = 0;
      }
      else {
        const box = containers.get(g.from!), i = box ? box.findIndex((s) => s && eatsItem(oid, s.id)) : -1;
        if (i >= 0 && --box![i]!.n <= 0) box![i] = null;
      }
      l.food = (l.food ?? 1) + 1;
      l.meals = (l.meals ?? 0) + 1;
      l.kept = true;
      l.seekT = 0;
      l.eatT = -info.post;
      needsSave = true;
    }
    return "stay";
  };
  const updateLeash = () => {
    if (openCow && (!invOpen || !larvae.includes(openCow) || openCow.hp <= 0 || cowGap(openCow) > 3 || deathT > 0)) { if (openCow && cowGap(openCow) > 3) invOpen = false; openCow = null; }
    leashGfx.clear();
    const l = leashed;
    if (!l) return;
    const px = P.x + P.w / 2, py = P.y + P.h / 2 - 5;
    if (!larvae.includes(l) || l.hp <= 0 || deathT > 0 || riding || mount || heldUse() !== LEASH.item || Math.hypot(l.x - px, l.y - py) > LEASH.far * TILE) { leashed = null; return; }
    // it hangs when short and is straight when long [approximation of its two curves]
    const ex = l.x + (l.dir === "side" ? Math.sign(l.spr.scale.x) * 6 : 0), ey = l.y - 9, d = Math.hypot(ex - px, ey - py), sag = Math.max(0, 0.5 - d / (6 * TILE)) * TILE;
    leashGfx.moveTo(px, py).quadraticCurveTo((px + ex) / 2, (py + ey) / 2 + sag * 2, ex, ey).stroke({ width: LEASH.width, color: LEASH.color });
  };
  const dummyArt = new Map<string, Sprite[]>();
  const strikeDummy = (d: Dummy, dmg: number) => {
    dummyHit(d, dmg, clock);
    popup(String(dmg), (d.x + 0.5) * TILE, d.y * TILE - 6, critHit ? 0xffd040 : 0xffffff);
    sfxAt("trainingDummyHitSfx", (d.x + 0.5) * TILE, (d.y + 0.5) * TILE); // [data: TrainingDummy.prefab]
  };
  const removeDummy = (d: Dummy) => {
    const k = `${d.x},${d.y}`;
    for (const s of dummyArt.get(k) ?? []) s.destroy();
    dummyArt.delete(k);
    dummies.delete(k);
    noDrops = godMode;
    drop(DUMMY.item, (d.x + 0.5) * TILE, (d.y + 0.5) * TILE);
    noDrops = false;
    sfxAt("trainingDummyDestroySfx", (d.x + 0.5) * TILE, (d.y + 0.5) * TILE); // [data: TrainingDummy.prefab]
    needsSave = true;
  };
  const updateDummies = (dt: number) => {
    for (const [k, d] of dummies) {
      const cx = (d.x + 0.5) * TILE, cy = (d.y + 0.5) * TILE;
      let a = dummyArt.get(k);
      if (!a) {
        dummyArt.set(k, (a = DUMMY.files.map((f, i) => {
          const s = entityLayer.addChild(new Sprite(fxTex[f] ?? Texture.EMPTY));
          s.anchor.set(0.5, i ? 1 : 0.5);
          s.position.set(cx, Math.round(cy - DUMMY.up[i] * TILE));
          s.zIndex = cy + i * 0.1;
          return s;
        })));
      }
      d.swing += dt;
      a[1].rotation = (-dummySwing(d.swing) * d.sign * Math.PI) / 180;
      const dps = dummyDps(d, clock);
      if (dps !== null) popup(`${dps} DPS`, cx, cy - 20, 0xffffff);
    }
  };
  // Everything standing at or on the water, turned over about its foot, for the water to show [disassembled: CoreKeeper/Water, planar
  // reflection; approximation: sprites only, no walls]
  const mirrorScene = new Container(), mirrorPool: Sprite[] = [];
  let mirrorRT: RenderTexture | null = null;
  const drawMirror = (x0: number, y0: number, w: number, h: number) => {
    if (!water) return;
    let n = 0;
    if (water.sim.count) for (const c of entityLayer.children) {
      const s = c as Sprite, foot = s.zIndex, tx = s.texture;
      if (!tx || !s.anchor || !s.visible || s.alpha <= 0 || foot <= DEPTH_FLOOR + 1000 || foot < y0 - 48 || foot > y0 + h + 16 || s.x < x0 - 48 || s.x > x0 + w + 48 || s.blendMode === "add" || tx === Texture.EMPTY || tx === Texture.WHITE) continue;
      const wx = Math.floor(s.x / TILE);
      if (![4, 16, 32].some((d) => peekTile(wx, Math.floor((foot + d) / TILE)) === WATER)) continue;
      const m = (mirrorPool[n++] ??= mirrorScene.addChild(new Sprite()));
      m.visible = true;
      m.texture = tx; m.anchor.copyFrom(s.anchor); m.tint = s.tint; m.alpha = s.alpha; m.rotation = -s.rotation;
      m.scale.set(s.scale.x, -s.scale.y);
      m.position.set(s.x, 2 * foot - s.y);
      m.zIndex = foot;
    }
    for (let i = n; i < mirrorPool.length; i++) mirrorPool[i].visible = false;
    if (!mirrorRT || mirrorRT.width !== w || mirrorRT.height !== h) { water.setMirror(Texture.EMPTY, 0, 0); mirrorRT?.destroy(true); mirrorRT = RenderTexture.create({ width: w, height: h, scaleMode: "nearest" }); }
    mirrorScene.sortableChildren = true;
    mirrorScene.position.set(-x0, -y0);
    app.renderer.render({ container: mirrorScene, target: mirrorRT, clear: true, clearColor: [0, 0, 0, 0] });
    water.setMirror(mirrorRT, x0, y0);
  };
  const drawVehicles = () => {
    kartT += app.ticker.deltaMS / 1000;
    for (const v of vehicles) {
      if (VEHICLES[v.id].kart) {
        const k = v.kart, ang = k?.ang ?? v.ang ?? Math.PI / 2, [, flip, dark, darkFlip] = kartDir(ang), going = !!k && Math.hypot(k.vx, k.vy) / 3 > 0.01;
        for (const half of ["back", "front"] as const) {
          const s = (v[half] ??= entityLayer.addChild(new Sprite(Texture.EMPTY)));
          s.texture = vehicleFrame(VEHICLES[v.id].back, ...kartFrame(ang, half === "back", riding === v, going, kartT));
          s.anchor.set(0.5);
          s.scale.x = flip ? -1 : 1;
          s.position.set(Math.round(v.x), Math.round(v.y) - 5); // [data: GoKart.prefab: 0.6875 - 0.375 tiles up, both halves]
          s.zIndex = v.y + (half === "back" ? -0.05 : 0.05);
        }
        const s = (v.shade ??= entityLayer.addChild(new Sprite(Texture.EMPTY)));
        s.texture = vehicleFrame(KART_SHADOW, dark * 16, 0, 16, 16);
        s.anchor.set(0.5);
        s.tint = 0; s.alpha = 0.7;
        s.scale.x = darkFlip ? -1 : 1;
        s.position.set(Math.round(v.x), Math.round(v.y) - 3); // [data: PrimitiveGoKartEntity's shadow, 0.1885 up]
        s.zIndex = v.y - 0.06;
        continue;
      }
      const info = VEHICLES[v.id], lift = info.cart ? LIFT.cart : LIFT.boat, d = v.dir === "L" ? "R" : v.dir;
      for (const half of ["back", "front"] as const) {
        const s = (v[half] ??= entityLayer.addChild(new Sprite(Texture.EMPTY)));
        const [x, y, w, h] = info.cart ? [(Math.floor(v.roll / 3) % 5) * 16, d === "R" ? 0 : 16, 16, 16] : BOAT_FRAMES[half][d];
        s.texture = vehicleFrame(info[half], x, y, w, h);
        s.anchor.set(0.5);
        s.scale.x = v.dir === "L" ? -1 : 1;
        s.position.set(Math.round(v.x), Math.round(v.y) - lift[half]);
        s.zIndex = v.y + (half === "back" ? -0.05 : 0.05);
      }
    }
  };
  const removeVehicle = (v: Vehicle) => { v.back?.destroy(); v.front?.destroy(); v.shade?.destroy(); vehicles.splice(vehicles.indexOf(v), 1); if (riding === v) riding = null; };
  // keep an enemy whose chunk is unloading, to put back when it loads
  const stashLarva = (l: Larva) => {
    const k = `${Math.floor(l.x / CHUNK_PX)},${Math.floor(l.y / CHUNK_PX)}`;
    if (l.kind !== "ShamanBoss" && !l.made) enemyStash.set(k, [...(enemyStash.get(k) ?? []), stashOf(l)]);
    removeLarva(l);
  };
  let noDrops = false; // while god mode breaks something
  // what you break or cut down yourself comes to you, however far off; not what a bomb, a machine or a shot breaks
  // [decompiled: pullAnyLootToPlayer]
  let pulling = false;
  const pulled = <T>(yours: boolean, f: () => T): T => { const was = pulling; pulling = yours; try { return f(); } finally { pulling = was; } };
  const legendary = (item: string) => GEN_ITEM_INFO[item]?.rarity === 4;
  // one thing on the ground per stack, up to 0.3 tiles off [decompiled: DropLootSystem, EntityUtility.DropNewEntity]
  const drop = (item: string, x: number, y: number, thrown = false, d?: number, n = 1, l?: number) => {
    if (noDrops) return;
    for (const max = Math.max(1, maxStack(item)); n > 0; n -= max) {
      let px = x, py = y;
      if (!thrown) {
        px += (Math.random() - 0.5) * 0.6 * TILE; py += (Math.random() - 0.5) * 0.6 * TILE;
        if (isWallLike(peekTile(Math.floor(px / TILE), Math.floor(py / TILE)))) { px = x; py = y; }
      }
      pickups.push({ item, x: px, y: py, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0, d, l, n: Math.min(n, max) > 1 ? Math.min(n, max) : undefined, fresh: true, held: thrown || undefined, pull: pulling || undefined });
      if (legendary(item)) sfxVol("spoonget", px, py);
    }
    needsSave = true;
  };
  const sfxVol = (name: string, px: number, py: number) => play(name, 0.4 * Math.max(0, 1 - Math.hypot(P.x + P.w / 2 - px, P.y + P.h / 2 - py) / TILE / 30), 0, 0.9); // [decompiled: LegendaryItemEffects, heard 30 tiles off]

  const pickNums = new Graphics(); // the amounts on what lies about
  pickNums.zIndex = 1e6;
  depthLayer?.addChild(pickNums);
  const legBeams: Sprite[] = [], glints = new Set<string>(), glintKeys = new WeakMap<object, string>();
  let glintNo = 0;
  const PICKUP_RANGE = PICKUP_TILES * TILE; // [decompiled: PickUpItemSystem 1.4 tiles]
  // Roll one of the game's loot tables and drop what it gives (items the web edition doesn't have
  // yet are skipped). Returns false when the loot tables aren't loaded, so callers can fall back.
  const dropLoot = (table: number, x: number, y: number): boolean => {
    if (!lootLoaded()) return false;
    for (const [name, n] of rollLoot(table)) {
      const item = ITEM_FROM_OBJECT[name];
      if (!item) continue;
      drop(item, x, y, false, undefined, n);
    }
    return true;
  };
  // what it drops on top of that in this season, each with its own chance [decompiled: DropSeasonalLootJob]
  const seasonDrops = (oid: number | undefined, x: number, y: number) => {
    for (const [name, n, odds] of (oid !== undefined && SEASON_LOOT[oid]?.[seasonNow()]) || []) {
      const item = ITEM_FROM_OBJECT[name];
      if (item && Math.random() <= odds) drop(item, x, y, false, undefined, n);
    }
  };
  // Breaking a crate, a wild plant or a giant mushroom: what it drops, then its whole footprint
  // is cleared
  // break puffs played by an object's own class rather than its particlesToSpawn: [puff, count, x, y, z]
  // [decompiled: ClayPot.OnDeath, Bush / TallGrass.HandleAnimationTrigger (+ PlayDebrisPuff: LeafDebris),
  // HiveDestructible.OnDeath, NatureBones; positions: each prefab's particleSpawnLocation(s)]
  const PROP_BREAK_PUFFS: Record<number, (string | number)[][]> = {
    [CLAY_POT]: [["BrownPotDebris", 20, 0, 0.3125, 0.0625], ["ClayBlockDebrisBox", 10, 0, 0.3125, 0.0625], ["ClayBlockDust", 6, 0, 0.3125, 0.0625]],
    [BUSH]: [["SmallDirtSmoke", 5, 0, 0, 0], ["LeafDebris", 30, 0, 0, 0]],
    [TALL_GRASS]: [["SmallDirtSmoke", 8, 0, 0, 0], ["LeafDebris", 50, 0, 0, 0]],
    [HIVE_GROWTH]: [["BloodSpurt", 30, 0, 0.125, -0.25]],
    [NATURE_BONES]: [["SmallWhitePuff", 15, 0, 0.14, -0.25]],
  };
  // one of the game's sounds at a place (pixels), and a tile's own hit / break sound; false: it has none here
  // [decompiled: EntityMonoBehaviour.OnDeath, TakeDamage: soundOptions]
  const sfxAt = (name: string, px: number, py: number, mul = 1) => sfx(name, Math.hypot(P.x + P.w / 2 - px, P.y + P.h / 2 - py) / TILE, mul);
  const objSfx = (which: 0 | 1) => (id: number, px: number, py: number) => {
    const s = tileSfx(id);
    if (s && s[which]) sfxAt(s[which], px, py);
    return !!s;
  };
  const hitSfx = objSfx(0), breakSfx = objSfx(1);
  const breakEnvObject = (tx: number, ty: number, id: number) => {
    const over = hungOver.get(`${tx},${ty}`) === id; // it hangs over something else, which stays
    const [sx, sy] = ENV_SIZE[id] ?? [1, 1];
    // the drop point is the middle of the object (its footprint runs east and north of the anchor)
    const cx = (tx + sx / 2) * TILE, cy = (ty + 1 - sy / 2) * TILE;
    // its break puffs, from the anchor tile's centre (the object's root)
    const rx = (tx + 0.5) * TILE, ry = (ty + 0.5) * TILE;
    if (CRATES.has(id)) {
      // [decompiled: WoodenDestructible.HandleAnimationTrigger: WoodDebris, DirtBlockDebris and SmallDirtSmoke
      // per variation, at particleSpawnLocations[variation] (WoodenDestructible.prefab)]
      const v = [CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL].indexOf(id);
      const at = [[0, 0.25, -0.375], [0.5, 0.25, -0.0625], [0.5, 0.25, 0.25], [0, 0.25, 0.3125]][v];
      const n = [[10, 10, 10], [20, 15, 15], [30, 25, 20], [20, 15, 15]][v];
      ["WoodDebris", "DirtBlockDebris", "SmallDirtSmoke"].forEach((p, i) => particles.puff(p, rx, ry, n[i], at));
    } else if (PROP_BREAK_PUFFS[id]) {
      for (const [p, n, ...at] of PROP_BREAK_PUFFS[id]) particles.puff(p as string, rx, ry, n as number, at as number[]);
      // [decompiled: HiveDestructible.OnDeath: BloodImpact at (0, 0.0625, 0), scale 0.5 (small variation)]
      if (id === HIVE_GROWTH) particles.tempSprite("BloodImpact", rx, ry, 0.5, [0, 0.0625, 0]);
    } else if (PROPS[id]?.oid !== undefined) particles.objectPuffs(PROPS[id].oid!, 0, rx, ry);
    if (CRATES.has(id)) {
      // [data: WoodenDestructibleEntity loot table 42, LargeWoodenDestructibleEntity1-3 table 43,
      // plus customLoot: 20% one wood]
      dropLoot(id === CRATE ? 42 : 43, cx, cy);
      if (Math.random() < 0.2) drop("wood", cx, cy);
      if (!breakSfx(id, cx, cy)) play("dirtHit", 0.6, 0.1, 1.4);
    } else if (PLANTS.has(id)) {
      // [data: *PlantEntity objectToDropWhenHarvested (the crop), and a 75% chance of its seed]
      const k = `${tx},${ty}`, [plain, seed] = PLANT_CROP[id], crop = (goldPlants.has(k) && RARE_CROP[id]) || plain;
      goldPlants.delete(k);
      rootSpread.delete(k);
      if (crops.has(k)) {
        // a crop that hasn't ripened gives back just its seed [data: a growing crop is the seed's own
        // entity (HeartBerrySeedEntity objectID 8001, turnsIntoPlantID 8002), so breaking it drops the seed]
        crops.delete(k);
        drop(seed, cx, cy);
      } else {
        drop(crop, cx, cy);
        if (Math.random() < 0.75 + tal(127) / 100) drop(seed, cx, cy); // [decompiled: DropLootSystem]
        if (tal(253)) stats.hunger = Math.min(MAX_HUNGER, stats.hunger + tal(253));
        // [decompiled: PlayerController.OnHarvest; approximation: "extra harvest" is one more of the crop, how it's used isn't in the code]
        if (Math.random() < (skillBonus("gardening") + tal(23)) / 1000) drop(crop, cx, cy);
        gainSkill("gardening", 1);
      }
      if (!breakSfx(id, cx, cy)) play("dirtHit", 0.4, 0.1, 1.6);
    } else if (id === GIANT_MUSHROOM) {
      drop("giantmushroom", cx, cy); // [data: GiantMushroomEntity loot drop 5502 GiantMushroom2, chance 1]
      if (!breakSfx(id, cx, cy)) play("dirtHit", 0.5, 0.1, 1.2);
    } else if (PROPS[id]) {
      // a room's prop: its loot table [data: lootTableID], if it has one
      if (PROPS[id].loot !== undefined) dropLoot(PROPS[id].loot!, cx, cy);
      const own = PROPS[id].self ? ITEM_OF_OID[PROPS[id].oid!] : undefined;
      if (own) drop(own, cx, cy);
      if (!over && (CHEST_KINDS[id] || STATIONS.has(id) || containers.has(`${tx},${ty}`))) { const nd = noDrops; noDrops = false; spillContainer(tx, ty); noDrops = nd; }
      if (!breakSfx(id, cx, cy)) play("dirtHit", 0.5, 0.1, 1.3);
    }
    seasonDrops(CRATES.has(id) ? 5611 : PROPS[id]?.oid ?? (id === CLAY_POT ? 5722 : id === HIVE_GROWTH ? 5609 : undefined), cx, cy);
    if (over) { hungOver.delete(`${tx},${ty}`); refreshNear(tx, ty); needsSave = true; return; }
    for (let i = 0; i < sx; i++) for (let j = 0; j < sy; j++) setTile(tx + i, ty - j, AIR);
  };

  // ----- Boss -----
  const boss = {
    active: false, x: (BOSS_POS.x + 0.5) * TILE, y: (BOSS_POS.y + 0.5) * TILE, hp: bossMax, aggro: false,
    state: "idle" as "idle" | "squash" | "air" | "land" | "rest", t: 0, sx: 0, sy: 0, ex: 0, ey: 0,
    hurtT: 0, touchCd: 0, anim: 0, spr: null as Sprite | null, lastHit: 0,
    enraged: false, restT: 0, airT: 0.4, slow: 0, slowT: 0,
  };
  const bossBar = new Graphics();
  let barFor: { name: string; hp: number; max: number; noBar?: boolean } | null = null;
  // the cast bar (see CAST_BAR): frame + dividers, and the fill drawn whole under a mask that grows from the left
  const castBar = new Graphics(), castFill = new Graphics(), castMask = new Graphics(), castFlash = new Graphics();
  castFill.mask = castMask;
  // the frame turned white (its own pixels, alpha kept) for the full-bar flash [decompiled: Flashable on CastBarBackground]
  const whiten = new ColorMatrixFilter();
  whiten.matrix = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0];
  castFlash.filters = [whiten];
  castBar.visible = castFill.visible = castFlash.visible = false;
  const castCue = { tier: 0, soundT: 0, flashT: -1, flashCd: 0 };
  const bossName = new Text({
    text: "Glurch the Abominous Mass",
    style: { fill: 0xffe0c0, fontSize: 18, fontFamily: "monospace", fontWeight: "bold" },
  });
  bossBar.visible = false;
  bossName.visible = false;
  const startBoss = () => {
    boss.active = true;
    boss.hp = bossMax;
    boss.state = "idle";
    boss.t = 0;
    boss.aggro = false;
    boss.enraged = false;
    boss.restT = 0;
    boss.x = (BOSS_POS.x + 0.5) * TILE;
    boss.y = (BOSS_POS.y + 0.5) * TILE;
    const spr = new Sprite(bossIdle[0]);
    // [data: SlimeBoss.prefab SRPivot (0, 2.125, -1.625), so half a tile up; boss_slime_* 100 x 95, pivot (0.48, 0.3579)]
    spr.anchor.set(0.48, 1 - 0.35789475 + 8 / 95);
    entityLayer.addChild(spr);
    boss.spr = spr;
  };
  const bossChest = (tile: number, chest: string, always: [string, number][], table: number, x: number, y: number) => {
    const loot = [...always];
    if (!table) { /* only what it always has */ }
    else if (lootLoaded()) for (const [name, n] of rollLoot(table, bossLootAmount)) { const it = ITEM_FROM_OBJECT[name]; if (it) loot.push([it, n]); }
    else loot.push(["slime", 9], ["copper", 3], ["tin", 2]);
    const ctx = Math.floor(x / TILE), cty = Math.floor(y / TILE);
    const free = getTile(ctx, cty) === AIR && getTile(ctx + 1, cty) === AIR && !overlapsPlayer(ctx, cty) && !overlapsPlayer(ctx + 1, cty);
    // a chest left in open water stands in it [decompiled: BossChest._canBePlacedOnWater]; ground laid there goes under it
    const wet = !free && getTile(ctx, cty) === WATER && getTile(ctx + 1, cty) === WATER && !hungOver.has(`${ctx},${cty}`);
    if (free || wet) {
      if (wet) { hungOver.set(`${ctx},${cty}`, tile); refreshNear(ctx, cty); }
      else { setTile(ctx, cty, tile); setTile(ctx + 1, cty, ENV_FILL); }
      const c = containerAt(ctx, cty, CHEST_KINDS[tile].slots);
      for (const [item, n] of loot) moveInto({ id: item, n }, c, c.map((_, j) => j));
    } else {
      drop(chest, x, y - 10);
      for (const [item, n] of loot) drop(item, x, y - 10, false, undefined, n);
    }
  };
  const endBoss = (killed: boolean) => {
    boss.active = false;
    boss.spr?.destroy();
    boss.spr = null;
    if (killed) {
      bossDefeated = true;
      gainSkill("vitality", 1000);
      play("bossDeath", 0.8, 0);
      { const s = creatureSfx("boss"); if (s?.[1]) sfxAt(s[1], boss.x, boss.y); } // [data: SlimeBoss deathSfx]
      // [decompiled: SlimeBoss.AE_StartDeathExplosion BossExplosionRed, AE_DeathBurst OrangeSlime + OrangeSlimeSmall
      // (x10 each)] at its particle spawn point [guess: 0.75 tiles up]; both played at once here
      for (const p of ["BossExplosionRed", "OrangeSlime", "OrangeSlimeSmall"]) particles.puff(p, boss.x, boss.y, 10, [0, 0.75, 0]);
      shakeCamera(0.5, 3, 3); // [decompiled: SlimeBoss.AE_DeathBurst]
      // [data: SlimeBossEntity customLoot (chance 1): SlimeBossCrystal "Glurch Eye" and SlimeOil
      // "Slime Oil Idol", then lootTableID 11; BossAuthoring chestToSpawn GlurchChest 171, offset 0]
      // [decompiled: DropLootSystem.DropBossChestJob] the loot goes into a Glurch chest placed where
      // the boss died (rounded to its tile). If something already stands there, the chest drops
      // as an item instead, and so does the loot.
      bossChest(GLURCH_CHEST, "glurchchest", [["glurcheye", 1], ["slimeoil", 1]], BOSS_LOOT, boss.x, boss.y);
      popup("Glurch defeated!", boss.x - 30, boss.y - 50, 0xffd27a);
      needsSave = true;
    }
  };

  // [decompiled: SlimeBossSystem, on FinishLanding] the tiles within 1.5 of where Glurch lands lose
  // their dug-up / watered ground, water and pits fill in with ground, and each gets ground slime
  // again at 70% (rng.NextFloat() > 0.3) or loses it; "immune" tiles (the Core) are skipped
  const bossSlimeTrail = (cx = boss.x, cy = boss.y, set = 0) => {
    const bx = cx / TILE - 0.5, by = cy / TILE - 0.5;
    const btx = Math.round(bx), bty = Math.round(by);
    for (let j = -2; j <= 2; j++)
      for (let i = -2; i <= 2; i++) {
        const tx2 = btx + i, ty2 = bty + j;
        if ((tx2 - bx) ** 2 + (ty2 - by) ** 2 > 2.25) continue;
        const t2 = getTile(tx2, ty2);
        if (t2 === CORE) continue;
        const k = `${tx2},${ty2}`;
        tilled.delete(k);
        watered.delete(k);
        if (isPit(t2)) { setTile(tx2, ty2, AIR); floors.delete(k); }
        slimeEdits.set(k, Math.random() > 0.3 && (set || true));
        refreshNear(tx2, ty2);
      }
    needsSave = true;
  };

  const deathText = new Graphics(); // a hardcore death's line
  // Floating combat text, drawn in the world with the game's own font [decompiled: CombatText]:
  // numbers use the tiny font (other messages the small one), start up to 1/3 tile from the hit,
  // pop in over 1/6 s and rise along the "FloatUp" clip, stay 5/6 s, then fade for 1/8 s.
  // Colors from the CombatText prefab: white, red (you were hurt), green, all at 70% opacity.
  type Popup = { text: string; wx: number; wy: number; age: number; color: number; number: boolean; life?: number; opacity?: number };
  const popups: Popup[] = [];
  const popupLayer = new Container();
  const popup =(text: string, wx: number, wy: number, color: number) => {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.33 * TILE;
    const number = /^-?\d+$/.test(text);
    if (number && !prefs.damage) return; // [decompiled: CombatText.SpawnCombatText; approximation: our worded messages stay]
    // the game's palette for damage numbers [data: CombatText prefab]
    const c = !number ? color : color === 0xff5a4a ? 0xff0000 : color === 0x8fe08f ? 0x00ff00 : 0xffffff;
    popups.push({ text, wx: Math.round(wx + Math.cos(a) * r), wy: Math.round(wy + Math.sin(a) * r), age: 0, color: c, number });
  };
  // The player's emote text [decompiled: Emote.SpawnEmoteText / OnOccupied; data: EmoteText prefab, CombatText.controller]:
  // one of the type's lines, at the player's centre + up to 1/3 tile at random (snapped to 1/16), on the same FloatUp clip as
  // combat text, grey (0.858) at full opacity, shown max(5/6, letters x 5/60) s then faded; the same type again is ignored
  // until that time has passed (0.5 s at least) [approximation: the fade is combat text's 1/8 s]
  let lastEmote = { type: "", until: 0 };
  const emote = (type: string, lines: string[]) => {
    if (lastEmote.type === type && clock < lastEmote.until) return;
    const text = lines[Math.floor(Math.random() * lines.length)];
    const life = Math.max(5 / 6, (text.length * 5) / 60);
    lastEmote = { type, until: clock + Math.max(0.5, life) };
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.33 * TILE;
    const snap = (v: number) => Math.round(v / (TILE / 16)) * (TILE / 16);
    popups.push({ text, wx: snap(P.x + P.w / 2 + Math.cos(a) * r), wy: snap(P.y + P.h / 2 + Math.sin(a) * r), age: 0, color: 0xdbdbdb, number: false, life, opacity: 1 });
  };
  // the FloatUp clip's height (tiles) over time
  const FLOAT_KEYS: [number, number][] = [[0, -0.0625], [1 / 6, 1.0548], [1 / 3, 1.7375], [2 / 3, 1.5375]];
  const floatHeight = (t: number) => {
    for (let i = 1; i < FLOAT_KEYS.length; i++) {
      const [t0, v0] = FLOAT_KEYS[i - 1], [t1, v1] = FLOAT_KEYS[i];
      if (t <= t1) { const k = (t - t0) / (t1 - t0); const s = k * k * (3 - 2 * k); return v0 + (v1 - v0) * s; }
    }
    return FLOAT_KEYS[FLOAT_KEYS.length - 1][1];
  };

  const gainSkill = (k: SkillName, xp: number) => {
    const before = skillLevelOf(k);
    skills[k] += xp;
    const after = skillLevelOf(k);
    if (after > before) {
      // the real game shows "+1 mining" above you when a skill goes up
      popup(`+${after - before} ${k}`, P.x + P.w / 2, P.y - 6, 0xffffff);
      sfx("skillUp");
    }
  };

  // ----- Durability [decompiled: ChangeDurabilitySystem, PlayerController.PlayEquipmentBreakSound,
  // InventoryUtility.TryReplaceBrokenObject] -----
  // what counts as "the same kind" when a broken tool is swapped for another (the game's ObjectType)
  const toolKind = (id: string) => PICKAXES.some((p) => p.id === id) ? "pick" : HOES.has(id) ? "hoe"
    : WEAPONS[id]?.ranged ? "ranged" : MELEE_HITBOX[id]?.kind === "sledge" ? "sledge" : WEAPONS[id] || WEAPON_DAMAGE[id] ? "melee" : id;
  const equipmentBreak = () => {
    play("anvil", 0.5, 0.1, 2);
    play("toolBreak", 1, 0.1);
    // no text in the game: DirtBlockDust x20 + PotDebris x12 at the player + (0, 0.4, -0.25)
    const bx = P.x + P.w / 2, by = P.y + P.h / 2;
    particles.puff("DirtBlockDust", bx, by, 20, [0, 0.4, -0.25]);
    particles.puff("PotDebris", bx, by, 12, [0, 0.4, -0.25]);
  };
  // the held item loses 1 (a pickaxe swing that hits a wall, a weapon swing that hits an enemy,
  // a shot, a hoe dig). At 0 it breaks and the first unbroken item of its kind swaps into its slot.
  function wearHeld() {
    if (godMode) return;
    const i = heldSlot(), s = slots[i];
    if (!s || !maxDur(s.id) || isBroken(s) || Math.random() * 100 < tal(117)) return;
    s.d = durOf(s) - 1;
    needsSave = true;
    if (s.d > 0) return;
    equipmentBreak();
    const k = toolKind(s.id);
    const j = slots.findIndex((o, jj) => jj < BAG_SLOTS && jj !== i && !!o && !isBroken(o) && toolKind(o.id) === k);
    if (j >= 0) [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  // a hit of at least 3% of max health wears each armor piece by max(1, round(hit / max * 5))
  function wearArmor(dmg: number) {
    const mh = maxHp();
    if (dmg < mh * 0.03 || Math.random() * 100 < tal(118)) return;
    const loss = Math.max(1, Math.round(Math.min(1, dmg / mh) * 5));
    let broke = false;
    for (let j = 0; j < 3; j++) {
      const s = slots[EQUIP_FIRST + j];
      if (!s || !maxDur(s.id) || isBroken(s)) continue;
      s.d = Math.max(0, durOf(s) - loss);
      if (s.d === 0) broke = true;
      needsSave = true;
    }
    if (broke) equipmentBreak();
  }

  // Armor blocks a flat amount of each hit (never below 1)
  // creatures whose melee hit landed on you while you have thorns; they're hurt after everything has moved
  const thornHits: (Larva | "boss")[] = [];
  // a hit on the barrier: you flash cyan and it has its own sound, instead of the usual hurt look; the health bar flashes white at any hit
  // [decompiled: PlayerController 7811, OnTakeBarrierDamage, FlashHealthBarWhite: both fade over 0.15 s]
  let soakT = 0, barT = 0;
  const soakTint = new ColorMatrixFilter();
  // the off-hand button: up: seconds the shield has been raised (-1: down); dash: seconds left of one; hook: seconds since it flew out
  const off = { cd: 0, up: -1, dash: 0, dx: 0, dy: 0, hook: -1, time: 0, x: 0, y: 0, ux: 0, uy: 0, pull: 0, hit: false };
  const offStack = () => { const s = slots[EQUIP_FIRST + 6]; return s && !isBroken(s) ? s : null; };
  const offHand = () => { const s = offStack(); return s ? OFFHANDS[ITEM_OBJECT[s.id] ?? s.id] : undefined; };
  // the nearest enemy to a charmed creature, and for the others a charmed one nearer than you [decompiled: UpdateFactionSystem: it is
  // of your faction while charmed; approximation: they look twice a second, a charmed one 8 tiles round]
  let charmAt = -1; // when a charmed creature last had its turn
  const isCharmed = (l: Larva) => (l.charmT ?? 0) > 0;
  const turned = (l: Larva) => isCharmed(l) || !!l.foe; // it isn't after you now
  const charmFoe = (l: Larva, dt: number): Larva | undefined => {
    const mine = isCharmed(l);
    if ((l.foeT = (l.foeT ?? 0) - dt) <= 0 || (l.foe && (!larvae.includes(l.foe) || isCharmed(l.foe) === mine))) {
      l.foeT = 0.5;
      l.foe = undefined;
      let bd = mine ? 8 * TILE : l.aggro ? Math.min(ENEMY[l.kind].aggro * TILE, deathT > 0 || kin(l) ? Infinity : Math.hypot(P.x + P.w / 2 - l.x, P.y + P.h / 2 - l.y)) : 0;
      for (const o of larvae) {
        if (o === l || isCharmed(o) === mine || o === mount || isCritter(o.kind) || cattleOid(o.kind) !== undefined || o.kind === "ShamanBoss") continue;
        const d = Math.hypot(o.x - l.x, o.y - l.y);
        if (d < bd && clearLine(l.x / TILE, l.y / TILE, o.x / TILE, o.y / TILE, (tx, ty) => isWallLike(peekTile(tx, ty)))) { bd = d; l.foe = o; }
      }
    }
    return l.foe;
  };
  // the golem and lava shields [decompiled: AttackPlayerSystem 1716-1730]
  const onBlock = (stopped: number, parry: boolean) => {
    const cx = P.x + P.w / 2, cy = P.y + P.h / 2, side = facing === "side" ? (playerSpr.scale.x < 0 ? Math.PI : 0) : facing === "up" ? -Math.PI / 2 : Math.PI / 2;
    if (stopped > 0 && chance(tal(184) * (parry ? 2 : 1))) for (const a of [30, -30, 0]) fireProjectile(cx, cy, side + (a * Math.PI) / 180, SHOCK_SHOT, stopped, 0, 1);
    const fire = tal(192), r = 1.5 * TILE;
    if (!(fire > 0)) return;
    critHit = false;
    for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && Math.hypot(l.x - cx, l.y - cy) < r + 6) damageEnemy(l, rollSpread(fire), cx, cy);
    if (boss.active && boss.state !== "air" && Math.hypot(boss.x - cx, boss.y - cy) < r + TILE) damageBoss(rollSpread(fire));
    hurtBosses((bx, by, br) => Math.hypot(bx - cx, by - cy) < r + br, () => rollSpread(fire));
    fxRing(cx, cy, r, 0xff7a1a, 0xffc060);
  };
  const hurtPlayer = (dmg: number, byBoss = false, by?: Larva | "boss", burn = 0) => {
    // a charmed creature's hits land on whom it is after
    if (by && by !== "boss" && turned(by)) { if (by.foe && larvae.includes(by.foe)) damageEnemy(by.foe, dmg, by.x, by.y, 0); return; }
    if (godMode || deathT > 0 || spawnSafe > 0 || waking >= 0) return;
    const guard = off.up >= 0 ? offHand() : undefined, parry = !!guard && off.up < SHIELD.parry;
    // dodge chance (whole percent) from gear [decompiled: EntityUtility]
    if (!parry && Math.random() * 100 < gearStat("dodge")) { popup("Dodge", P.x + P.w / 2, P.y - 8, 0xffffff); setBoost("dodged", tal(74), 5); setBoost("dodgeSpd", tal(198), 5); return; }
    let d = afterArmor(Math.max(1, Math.round(dmg * (byBoss ? Math.max(0, 1 - tal(33) / 100) : 1) * (1 + tal(244) / 1000))));
    if (guard) {
      // a raised shield, whichever way you face [decompiled: AttackPlayerSystem.RegisterPlayerHit]: it wears by 1, and keeps fire off you
      const whole = d;
      d = blocked(d, guard.value, parry);
      onBlock(whole - d, parry);
      const s = offStack()!, foe = by && by !== "boss" && by.kind !== "ShamanBoss" ? by : null;
      if (maxDur(s.id)) { s.d = Math.max(0, durOf(s) - 1); if (s.d === 0) equipmentBreak(); needsSave = true; }
      if (by && by !== "boss" && !((by.poisoned ?? 0) > clock) && chance(tal(156))) by.poisoned = clock + 15;
      if (parry && foe) foe.stunT = Math.max(foe.stunT ?? 0, SHIELD.stun);
      const cx = P.x + P.w / 2, cy = P.y + P.h / 2;
      if (parry) { popup("Parry", cx, P.y - 8, 0xffa030); particles.puff("HitStarPoof", cx, cy, 1); particles.puff("Parry", cx, cy, 1); sfxAt("shieldParry", cx, cy); }
      else sfxAt("shieldBlock", cx, cy);
    } else if (burn > 0 && !(tal(159) > 0)) burning = { dmg: burn, t: 0, next: burning ? burning.next - burning.t : BURN.first };
    if (by && gearStat("thorns") > 0) thornHits.push(by);
    if (parry) return;
    wearArmor(d);
    const soaked = Math.min(barrier, d), shielded = barrier > 0;
    barrier -= soaked;
    // part of the rest comes out of your mana [decompiled: PlayerController 7904]
    const paid = Math.min(Math.floor(((d - soaked) * tal(262)) / 100), Math.floor(mana));
    if (paid > 0) { mana -= paid; manaCastT = MANA.castingFor; }
    stats.hp -= d - soaked - paid;
    if (stats.hp <= 0 && Math.random() * 100 < tal(108)) stats.hp = Math.round(maxHp() * 0.2); // cheated death [decompiled: PlayerController]
    if (shielded) soakT = 0.15; else P.hurtT = 0.3;
    barT = 0.15;
    P.sinceHit = 0;
    popup(String(d), P.x + P.w / 2, P.y - 8, 0xff5a4a);
    if (guard) { /* its own sound, above */ } else if (shielded) sfxAt("PlayerTakeBarrierDamage", P.x + P.w / 2, P.y + P.h / 2); else sfx("playerTakeDamage");
    // [decompiled: EntityMonoBehaviour.TakeDamageEffect: HitEffect at the centre, randomly mirrored]
    particles.tempSprite("HitEffect", P.x + P.w / 2, P.y + P.h, Math.random() < 0.5 ? -1 : 1, [0, 0.5, 0]);
  };

  // The off-hand button. ax, ay: which way you're walking (0 or a length of 1); gives how you move instead, in tiles a second,
  // while it has hold of you: not at all behind a shield, as only walking moves you [decompiled: PlayerState.UseOffHand, Walk.ExitState]
  const offRope = new Graphics();
  entityLayer.addChild(offRope);
  const landAt = (tx: number, ty: number) => (solidOn(tx, ty) ? "solid" : blocksPlayer(tx, ty) ? (isPit(getTile(tx, ty)) ? "pit" : "solid") : "open");
  const updateOffHand = (dt: number, ax: number, ay: number): [number, number] | null => {
    const can = deathT <= 0 && !riding && !mount && !sitting && !playingInst && !angler.busy && !casting && waking < 0 && !uiOpenNow() && !paused;
    const o = can ? offHand() : undefined, down = keys.has(" ");
    off.cd = Math.max(0, off.cd - dt);
    const cx = (P.x + P.w / 2) / TILE, cy = (P.y + P.h / 2) / TILE;
    if (off.hook >= 0) {
      const was = off.hook / off.time, now = Math.min(1, (off.hook += dt) / off.time);
      const l = off.hit ? 1 : Math.sin(Math.PI * now); // [approximation: an empty hook goes out and comes back]
      if (off.hit && was < 0.2 && now >= 0.2) sfxAt("hookReel", P.x, P.y);
      if (off.hit && off.pull > 0) {
        const s = (hookCurve(now) - hookCurve(was)) * off.pull * TILE;
        movePlayer(off.ux * s, off.uy * s, (tx, ty) => landAt(tx, ty) === "solid");
      }
      const hx = (off.hit ? off.x : cx + (off.x - cx) * l) * TILE, hy = (off.hit ? off.y : cy + (off.y - cy) * l) * TILE - 8;
      offRope.clear().moveTo(P.x + P.w / 2, P.y + P.h / 2 - 8).lineTo(hx, hy).stroke({ width: 1, color: 0xa07a4a }).rect(hx - 1.5, hy - 1.5, 3, 3).fill(0xb8b8c0);
      offRope.zIndex = P.y + P.h / 2 + 0.02;
      if (now >= 1 || !can || (off.hit && Math.hypot(off.x - cx, off.y - cy) < 0.5)) { off.hook = -1; offRope.clear(); }
      return off.hit ? [0, 0] : null;
    }
    if (off.dash > 0) {
      off.dash = can ? off.dash - dt : 0;
      return [off.dx, off.dy];
    }
    if (off.up >= 0) {
      off.up += dt;
      if (o?.does === "shield" && (down || off.up < SHIELD.min) && !mouse.left) return [0, 0];
      off.up = -1;
      return null;
    }
    if (!o || !down || off.cd > 0) return null;
    // the way you walk, or face if you stand still
    const still = !ax && !ay, fx = !still ? ax : facing === "side" ? Math.sign(playerSpr.scale.x) : 0, fy = !still ? ay : facing === "down" ? 1 : facing === "up" ? -1 : 0;
    if (o.does === "shield") {
      if (mouse.left || swingAnim < PLAYER_ANIM.swing.D.length) return null; // not in the middle of a swing
      off.up = 0;
      sfxAt("shieldUp", P.x, P.y);
      return [0, 0];
    }
    off.cd = o.cd;
    if (o.does === "dash") {
      // as fast as you walk now, times what the feather gives [decompiled: PlayerDashingRoutineSystem]
      const v = (BASE_SPEED / TILE) * o.value * Math.max(1, still ? 1 : 1 + (gearStat("speed") + skillBonus("running")) / 1000);
      off.dash = DASH_TIME * (1 + (tal(205) / 100) * 0.7);
      off.dx = fx * v; off.dy = fy * v;
      sfxAt("dash", P.x, P.y);
      particles.puff("DirtItemDust", P.x + P.w / 2, P.y + P.h, 6);
      return [off.dx, off.dy];
    }
    if (o.does === "teleport") {
      const to = teleportTo(cx, cy, fx, fy, o.value, landAt) ?? [cx, cy];
      sfxAt("blinkAway", P.x, P.y);
      particles.puff("RiftTeleportStart", cx * TILE, cy * TILE, 1);
      P.x = to[0] * TILE - P.w / 2; P.y = to[1] * TILE - P.h / 2;
      movePlayer(0, 0);
      particles.puff("RiftTeleportStart", to[0] * TILE, to[1] * TILE, 1);
      return null;
    }
    if (o.does === "detonate") {
      // every minion goes off for so many times its damage [decompiled: MinionHandlerSystem; data: MinionDetonatorExplosion radius 2]
      for (const m of [...minions]) { sfxAt("MinionDetonationImpending", m.x * TILE, m.y * TILE); particles.puff("PurpleSmoke", m.x * TILE, m.y * TILE, 6); const dmg = Math.floor(minionDmg(m) * o.value); dismiss(m, false); explode(m.x * TILE, m.y * TILE, { damage: dmg, tileDamage: dmg, radius: 2, yours: true }); }
      return null;
    }
    // (toward the cursor)
    const mx = (mouse.x - world.x) / world.scale.x - cx * TILE, my = (mouse.y - world.y) / world.scale.y - cy * TILE, aim = Math.hypot(mx, my), ux = aim ? mx / aim : fx, uy = aim ? my / aim : fy;
    const to = hookTo(cx, cy, ux, uy, o.value, landAt), far = to.hit ?? o.value;
    Object.assign(off, { hook: 0, hit: to.hit !== null, pull: to.pull, time: hookTime(to.hit === null ? o.value : to.pull, o.value), x: cx + ux * far, y: cy + uy * far, ux, uy });
    sfxAt("hookFire", P.x, P.y);
    if (off.hit) { sfxAt("hookHit", off.x * TILE, off.y * TILE); particles.puff("DirtItemDust", off.x * TILE, off.y * TILE, 15); particles.puff("ImpactGrapple", off.x * TILE, off.y * TILE, 1); }
    else sfxAt("hookMiss", off.x * TILE, off.y * TILE);
    return off.hit ? [0, 0] : null;
  };

  // Full map (M)
  // a waypoint's or portal's own mark [data: map_markers_10 and 14 (large), 11 and 15 (small)]
  const gateIcons: Record<string, Texture> = {};
  const gateIcon = (g: Graphics, gate: Gate, x: number, y: number, large: boolean) => {
    const b = envTex["map_markers.png"], p = gate.kind === "portal", px = large ? 10 : 8, k = large ? 2 : 1;
    if (!b) { g.circle(x, y, large ? 7 : 3).fill(p ? 0xa0e6ff : 0x3f8cff); return; }
    const t = (gateIcons[`${p}${large}`] ??= new Texture({ source: b.source, frame: new Rectangle(b.frame.x + (p ? (large ? 60 : 51) : large ? 80 : 70), b.frame.y + (large ? 0 : 11), px, px) }));
    g.texture(t, 0xffffff, Math.round(x - (px * k) / 2), Math.round(y - (px * k) / 2), px * k, px * k);
  };
  // a boss's, a place's or a statue's own mark; false without its picture [statues: data: titanShrineMarker, map_markers_18 and 20]
  const pinIcons: Record<string, Texture> = {};
  const pinIcon = (g: Graphics, id: string, x: number, y: number, large: boolean): boolean => {
    const shrine = id.startsWith("shrine:"), art = MARK_ART[id], b = envTex[shrine ? "map_markers.png" : MARK_FILES[(ECHO_MAPS[id] ? 2 : 0) + (large ? 0 : 1)]];
    if (!b || (!art && !shrine)) return false;
    const px = shrine ? (large ? 10 : 8) : large ? 16 : 10, k = large ? 2 : 1, n = art?.[large ? 0 : 1] ?? 0, cols = large ? 16 : 8;
    const t = (pinIcons[`${shrine ? "shrine" : id}${large}`] ??= new Texture({ source: b.source, frame: new Rectangle(b.frame.x + (shrine ? (large ? 100 : 90) : (n % cols) * px), b.frame.y + (shrine ? (large ? 0 : 11) : Math.floor(n / cols) * px), px, px) }));
    g.texture(t, 0xffffff, Math.round(x - (px * k) / 2), Math.round(y - (px * k) / 2), px * k, px * k);
    return true;
  };
  // picking a stack up and putting it down sound different; the windows and the map open and close with sounds of their own
  // (looked at once a frame, so it holds for every way of opening them) [decompiled: UIMouse, UIManager, MapUI]
  let cursorWas = false, winWas = "", mapWas = false;
  const clickSfx = () => sfx(cursorWas ? "uiPut" : "uiPick");
  const windowSfx = () => {
    const win = !invOpen ? "" : viaStation || openChest || openNet || openCow || openDresser || shop ? "chest" : "inventory";
    if (win && !winWas) sfx(win + "Open"); else if (!win && winWas) sfx(winWas + "Close");
    if (mapOpen !== mapWas) { sfx(mapOpen ? "mapOpen" : "mapClose"); mapView.x = mapView.y = 0; mapDrag = null; mapTimer = 0; }
    cursorWas = !!cursorStack; winWas = win; mapWas = mapOpen;
  };
  let mapOpen = false;
  // the big map is dragged with the left button and the wheel zooms it at the cursor's side: whole steps above 1, halves below [decompiled:
  // MapUI.UpdateZoom, 2 at first, 1/32 to 4]. Opening it puts you back in the middle
  let mapZoom = 2, mapDrag: { x: number; y: number } | null = null;
  const mapView = { x: 0, y: 0 }; // how far it was dragged, in the map's cells
  const mapCell = () => 8 * mapZoom; // a cell of 4 tiles: at zoom 1 a tile is one of the game's pixels, two of ours
  const zoomMap = (out: boolean) => {
    const was = mapCell();
    mapZoom = Math.max(1 / 32, Math.min(4, out ? (mapZoom <= 1 ? mapZoom / 2 : mapZoom - 1) : mapZoom < 1 ? mapZoom * 2 : mapZoom + 1));
    // what is under the cursor stays there
    const dx = mouse.x - app.screen.width / 2, dy = mouse.y - app.screen.height / 2;
    mapView.x += dx / was - dx / mapCell(); mapView.y += dy / was - dy / mapCell();
    mapTimer = 0;
  };
  let mapTimer = 0;
  const bigMap = new Graphics();
  bigMap.visible = false;
  const mapTitle = new Text({
    text: "Map   (drag to move, wheel to zoom, M or Esc to close)",
    style: { fill: 0xe0d6c4, fontSize: 14, fontFamily: "monospace" },
  });
  mapTitle.visible = false;

  // Inventory screen (Tab)
  let invOpen = false;
  const invUI = new Container();
  const invBg = new Graphics();
  const invTitle = new Text({
    text: "Inventory   (Tab or Esc to close)",
    style: { fill: 0xffffff, fontSize: 14, fontFamily: "monospace" },
  });
  const INV_ORDER = [
    "wood", "dirt", "clay", "stone", "copper", "tin", "iron", "copperbar", "tinbar",
    "torch", "mushroom", "meat", "slime", "scrap", "workbench", "furnace", "anvil",
    "woodpick", "pickaxe", "tinpickaxe", "sword", "helm", "chestplate", "pants", "glurcheye",
  ];
  const invTexts = INV_ORDER.map(
    () => new Text({ text: "", style: { fill: 0xe0d6c4, fontSize: 13, fontFamily: "monospace" } })
  );
  invUI.addChild(invBg, invTitle, ...invTexts);
  invUI.visible = false;

  // Dying [decompiled: PlayerState.Death]: the body bursts and the HUD fades at once; 1 s later the screen fades to black
  // over 3 s; you are moved at 5 s, still in the dark; control and picture come back at 6 s, the picture over 1 s.
  let deathT = 0;
  let respawned = false;
  const respawnPlayer = () => {
    spawnSafe = Infinity;
    burning = null;
    // back at your bed if it still stands, else at the Core
    const bed = beds[CHAR_ID];
    if (bed && upright(getTile(bed[0], bed[1])) === BED) {
      P.x = (bed[0] + 0.5) * TILE - P.w / 2;
      P.y = (bed[1] + 1.4) * TILE - P.h / 2;
    } else {
      P.x = SPAWN.x;
      P.y = SPAWN.y;
    }
    P.kbx = P.kby = 0;
    stats.hunger = START_FOOD; // [wiki] respawning resets food to 70
    stats.hp = maxHp();
    needsSave = true;
  };
  let fadeInT = firstTime ? 1 : 0; // seconds left of the picture coming back
  // seconds into waking up from the Core, -1: awake. Keys, clicks and the HUD are off until it is over [decompiled: CutsceneHandler]
  let waking = firstTime ? 0 : -1, wakeNow: ReturnType<typeof wakeAt> | null = firstTime ? wakeAt(0) : null;
  const flashUp = new ColorMatrixFilter();
  const wakeUp = (dt: number) => {
    const from = waking;
    if (from === 0) introOver();
    waking += dt;
    for (const c of WAKE_CUES) if (c.at >= from && c.at < waking) {
      if (c.sound) play(c.sound, c.vol, c.sound === "twitch" ? 0.1 : 0);
      if (c.shake) shakeCamera(c.shake[0], c.shake[1], c.shake[1]);
    }
    const was = wakeNow!, w = (wakeNow = wakeAt(waking)), px = P.x + P.w / 2, py = P.y + P.h / 2;
    for (const k of ["fire", "eye", "bolt", "swirl"] as const) { const o = wakeSprs[k]; if (o && (o.s.visible = w[k] >= 0)) o.s.texture = o.f[w[k]] ?? Texture.EMPTY; }
    if (wakeSprs.swirl) { const c = swirlColor(w.swirlT); wakeSprs.swirl.s.tint = c.slice(0, 3).map((v) => Math.round(linearToSrgb(v) * 255)).reduce((a, v) => a * 256 + v, 0); wakeSprs.swirl.s.alpha = c[3]; }
    if (w.shown && !was.shown) particles.puff("SpawnEffect/Particle Systems", px, py);
    if (wakeSprs.beam) {
      const s = wakeSprs.beam.s;
      // [data: SpawnEffect "Beam": a 4 x 4 picture at 0.608 x 2.11, 0.42 clear, its foot on the ground] all of it shrinks away in a second
      if ((s.visible = w.beam > 0)) { s.width = 4 * 0.6077 * TILE * w.beam; s.height = 4 * 2.1105 * TILE * w.beam; s.position.set(px - TILE / 16, py - 4.25 * TILE * w.beam); s.tint = 0x62e4cd; s.alpha = 0.42; }
    }
    // you come in all white, and your colours come back over a second [decompiled: FlashLinearNoCurve]
    const a = w.flash, b = 1 - a;
    flashUp.matrix = [b, 0, 0, 0, a, 0, b, 0, 0, a, 0, 0, b, 0, a, 0, 0, 0, 1, 0];
    playerSpr.filters = a > 0 ? [flashUp] : [];
    if (w.ask && !was.ask) emote("ask", ["?"]);
    if (waking >= WAKE_LENGTH) { waking = -1; wakeNow = null; playerSpr.filters = []; for (const o of Object.values(wakeSprs)) o.s.visible = false; needsSave = true; }
  };
  // the first hints (see opening.ts), unless the option is off
  const hints = new Hints({ had: (o) => seenItems.has(ITEM_FROM_OBJECT[o] ?? "") || (inv[ITEM_FROM_OBJECT[o] ?? ""] ?? 0) > 0,
    bossBeaten: () => bossDefeated || bossList.some((b) => b.dead && b.id !== "king"), bagOpen: () => invOpen, say: (s) => emote(s, [s]) });
  for (const id of who.hints ?? []) hints.done.add(id);
  // how bright a hint glows: up and down once a second [data: flash.anim, flash_noMovement.anim]
  const hintGlow = (top: number) => { const t = (clock % 1) * 2, k = t < 1 ? t : 2 - t; return top * k * k * (3 - 2 * k); };
  const whites = new Map<Texture, Texture>();
  const whiteOf = (t: Texture) => {
    let w = whites.get(t);
    if (!w) {
      const s = new Sprite(t);
      s.filters = [whiten];
      const c = new Container();
      c.addChild(s);
      w = app.renderer.generateTexture({ target: c, frame: new Rectangle(0, 0, t.width, t.height) });
      w.source.scaleMode = "nearest";
      whites.set(t, w);
    }
    return w;
  };
  let hudAlpha = firstTime ? 0 : 1;
  let deathAt = { x: 0, y: 0 };
  // after a respawn nothing hurts you until you move or use something, and 2 s more; your sprite blinks meanwhile
  // [decompiled: PlayerController.RespawnPlayer, ConditionsFromMovementSystem, UpdateHidePlayer]
  let spawnSafe = 0;
  let deathAge = 0;
  // handy for debugging from the browser console
  (window as any).__cavekit = { gates: () => gates, gateSpots: () => gateSpots, travelFrom: () => travelFrom, coreWp: () => coreWp, setMap: (v: boolean) => { mapOpen = v; mapTimer = 0; }, souls, soulsOff, soulOrbs: () => soulOrbs, soulPowers: () => soulPowers, coreSay: () => coreSay, useCore: () => useCore(), heardLog, waking: () => waking, hints: () => hints, bosses: () => bossList, putIdol: (i: string, x: number, y: number) => putIdol(i, x, y), callSpots: () => callSpots, wallState: () => ({ coreTalk, wallIsDown, lowering, wallDist, awake: coreAwake(), near: nearCore() }), cast: () => casting, mapMarks, nets, dummies, leashed: () => leashed, mount: () => mount, openCow: () => openCow, pet: () => pet, petCard: () => petCard(), petCards, machT, musicNow, music: () => music.now, merchants, shopNow: () => ({ name: shop?.name, sellSlots, total: sellTotal(), cursor: cursorStack }), coinsFor: (i: string, b?: boolean) => coinsFor(i, b), checkBeds: () => checkBeds(), bedRoom: (x: number, y: number) => bedRoom(x, y), uiSlots: () => uiLayout().slots, setWall: (down: boolean) => { wallIsDown = down; setWallDown(down); }, bossSpots, bossSites, bossBarFor: () => barFor, humming: () => humming, rockets, faces, goldPlants, floors, beds, save: writeSave, editedN: () => edited.size, buildDbg: () => ({ floorLut: floorLut && { bits: floorLut.bits, n: floorLut.rects.length }, floorSheet: !!floorSheet, bridgeLut: !!bridgeLut, fenceLut: fenceLut && { bits: fenceLut.bits, n: fenceLut.rects.length }, fenceFrontLut: fenceFrontLut && { bits: fenceFrontLut.bits, n: fenceFrontLut.rects.length }, master3: !!masterTex[3], bbFace: !!bbFaceLut,
    floorLen: floorLut && floorLut.len.slice(0, 256).map((n, m) => n > 0 ? m : -1).filter((m) => m >= 0),
    floorFrame0: floorLut && floorSheet && (() => { const t = lutTexture(floorLut, floorSheet, 0, 0); return t && [t.frame.x, t.frame.y, t.frame.width, t.frame.height, floorSheet.source.width, floorSheet.source.height]; })(),
    floorHere: (() => { const tx = Math.floor(P.x / TILE), ty = Math.floor(P.y / TILE); const c = getChunk(Math.floor(tx / CHUNK), Math.floor(ty / CHUNK)); const i = (ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK); const s = c.overlays.get(i + 5 * CHUNK * CHUNK); return s && c.root ? { vis: s.visible, idx: c.root.getChildIndex(s), n: c.root.children.length, alpha: s.alpha, w: s.width } : null; })() }), crops, tilled, watered, larvae, pickups, P, stats, inv, world, spawnLarva, zoom, sound, setTile, getTile, boss, seed: WORLD_SEED,
    craft: (id: string) => doCraft(RECIPES.find((r) => r.id === id)!), smelting: () => smelting, vehicles, rails, riding: () => riding, spawnCritter, potWork: () => potWork,
    murals: () => muralState, muralsNear: () => muralsNear, placeDir: (d?: number) => (d === undefined ? placeDir : (placeDir = d)), fuses: () => fuses, autoNear: () => autoNear, arms: () => arms, powered: () => elecPowered, playNote: (n: number) => playNote(n), playing: () => playingInst, buffs, gearStat, uiLayout: () => uiLayout(), bossPos: () => BOSS_POS, hotbar,
    crackMeshes: () => crackMeshes, particles, shakeCamera: (d?: number, a?: number) => shakeCamera(d, a, a), wobbleTile: (x: number, y: number, m?: number) => wobbleTile(x, y, m), wobbles: () => wobbles, cam: () => cam,
    enemies: { larvae, enemyStash, enemyPopulated, areaLastNear, areaPending, time: () => worldTime, setTime: (t: number) => { worldTime = t; }, respawnArea, turnsBetween },
    rollLoot, lootLoaded, skills, talents, sumTalents, tal, talBoosts, barrier: () => [barrier, maxBarrier()], off, lasting, burning: () => burning, hurtPlayer: (d: number, boss = false, by?: Larva | "boss", burn = 0) => hurtPlayer(d, boss, by, burn), hurtBosses: (d: number) => hurtBosses(() => true, () => d), getMana: () => mana, skillLevelOf, wg: { roofHoleAt, roofOpen, roofEdits, roofSize: () => roofSize, beamHoles: () => beamHoles, sunBeams, gameTopAt, gameBiomeAt, respawnRules, genCell, territoryKindAt, isGroundSlime, hasChrysalis, missingObjects, wireAt, elecPowered, usingGameGenerator, zoneOf, scenesNear, sceneAt, dungeonEnemyAt, envCreatureAt, envMarkerAt, SCENES: () => SCENES }, wallDamage: () => wallDamage, popups: () => popups, damageTile: (x: number, y: number, dmg: number, explosion = false, drill = false) => damageTile(x, y, getTile(x, y), dmg, explosion, false, drill), mouse: () => mouse,
    // dev: advance the game by n frames of ms each (for testing while the browser tab is hidden)
    step: (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) app.ticker.update(app.ticker.lastTime + ms); },
    // dev: render the current frame to a PNG blob (for testing without a visible browser tab)
    pug,
    give: (id: string, n = 1) => addItem(id, n), take: (id: string, n = 1) => removeItem(id, n),
    groundTs: (tx: number, ty: number) => groundTileset(tx, ty),
    snap: async () => {
      app.renderer.render(app.stage);
      const c = app.renderer.extract.canvas({ target: app.stage, frame: new Rectangle(0, 0, app.screen.width, app.screen.height) }) as HTMLCanvasElement;
      return await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    } };
  let spawnTimer = 2;
  // the camera shake [decompiled: CameraManager.ShakeCameraNow: a new shake replaces the running one]
  const cam = { t: 0, dur: 0, ax: 0, ay: 0 };
  const shakeCamera = (dur = 0.1, ax = 1, ay = 1) => { if (ax > 0 || ay > 0) { Object.assign(cam, { t: 0, dur, ax, ay }); rumble(dur, (ax + ay) / 2); } }; // [decompiled: CameraManager.ShakeCameraNow: the controller too]
  // the real game shows no hint text when a world starts, so neither do we
  const hint = "";
  let hintT = 0;
  let swingT = 0;
  const wallDamage = new Map<string, { dmg: number; last: number }>();
  // the crack quads drawn over damaged walls' tops ("tx,ty" -> mesh)
  const crackMeshes = new Map<string, MeshSimple>();
  const graveHits = new Map<object, number>();
  let attackCd = 0;
  let stepT = 0;
  let lastFootTile = "";
  let eatCd = 0;
  const potionCd = new Map<string, number>();
  let farmCd = 0;
  // what eating or drinking does: food points, instant heals and losses, healing over time
  // (value / 10 a second) and timed conditions
  const applyConds = (list: Cond[]) => {
    for (const k of list) {
      if (k.id === "food") stats.hunger = Math.min(MAX_HUNGER, stats.hunger + k.value);
      else if (k.id === "perm") {
        // once for each such food; more of the same does nothing [data: isPermanent, isUnique]
        if (k.tint && !lasting[k.tint]) { lasting[k.tint] = k.value; needsSave = true; popup(`+${k.value} max health`, P.x + P.w / 2, P.y - 8, 0x5aff6a); }
      }
      else if (k.id === "healPct") {
        const h = Math.max(1, Math.round(healed((maxHp() * k.value) / 100)));
        stats.hp = Math.min(maxHp(), stats.hp + h);
        setBoost("potion", (h * tal(113)) / 100 / 20, 20); // [decompiled: HealOverTimeFromPotion, over 20 s]
        popup(`+${h}`, P.x + P.w / 2, P.y - 8, 0x5aff6a);
      } else if (k.id === "manaPct") {
        mana = Math.min(manaCap(), mana + Math.round((maxMana() * k.value) / 100));
      } else if (k.id === "hurt") {
        stats.hp -= k.value;
        P.hurtT = 0.3;
        popup(String(k.value), P.x + P.w / 2, P.y - 8, 0xff5a4a);
        sfx("playerTakeDamage");
      } else if (k.id === "regen") { stats.regenRate = k.value / 10; stats.regenT = k.dur; }
      else if (k.dur > 0) buffs.set(k.id, { value: k.value, t: k.dur, tint: k.tint });
    }
  };
  // What the talents change about something you eat [decompiled: ConditionUIExtensions.GetConditionsOnConsume]. Plants and fish by
  // their object numbers [data: FlowerAuthoring, FishAuthoring]
  const foodNum = (id: string) => FOOD_ROWS.find((r) => r[0] === (ITEM_OBJECT[id] ?? id))?.[1] ?? 0;
  const talentFood = (id: string, list: Cond[]): Cond[] => {
    if (!anyTalent || POTIONS[id]) return list;
    const d = dishOf(id), nums = (d ? [d.a, d.b] : [id]).map(foodNum), plant = nums.some((n) => n >= 8000 && n < 8200), long = d ? 1 + tal(138) / 100 : 1;
    if (nums.some((n) => n >= 9700 && n < 9800)) setBoost("fish", tal(134), 60 * long);
    if (d) setBoost("cooked", tal(141), 30 * long);
    const more = 1 + ((plant ? tal(129) : 0) + (d ? tal(143) : 0)) / 100;
    return list.map((k) => ({ ...k, value: k.id === "food" ? Math.round(k.value * more) : k.value, dur: k.dur * long }));
  };
  let lowHpWarned = false;
  app.stage.addChild(world);

  // HUD
  let manaShown = false;
  const hud = new Graphics();
  // Pixi draws pictures with the last fill's opacity, so a see-through fill would make every panel after it see-through
  const hudFill = hud.fill.bind(hud) as (...a: unknown[]) => Graphics;
  hud.fill = ((...a: unknown[]) => { hudFill(...a); return hud.setFillStyle({ color: 0xffffff, alpha: 1 }); }) as typeof hud.fill;
  const helpText = new Text({
    text: "WASD: move   Left click: mine / attack / pick up   Right click: place / eat   1-0 or wheel: hotbar   C: crafting   N: music   L: darkness   F9: wipe save   F8: pick files again",
    style: { fill: 0x9a8f80, fontSize: 12, fontFamily: "monospace" },
  });
  helpText.position.set(10, 8);
  helpText.visible = false; // the game shows no controls list; the controls are in ROADMAP.md
  const statsText = new Text({
    text: "",
    style: { fill: 0xe0d6c4, fontSize: 14, fontFamily: "monospace", lineHeight: 20 },
  });
  const slotNums = Array.from({ length: 10 }, (_, i) =>
    new Text({ text: String((i + 1) % 10), style: { fill: 0xcfc2ad, fontSize: 13, fontFamily: "monospace" } })
  );
  const slotCounts = Array.from({ length: 10 }, () =>
    new Text({ text: "", style: { fill: 0xffffff, fontSize: 16, fontFamily: "monospace", fontWeight: "bold" } })
  );
  const mini = new Graphics();
  const slotIcons = Array.from({ length: 10 }, () => {
    const s = new Sprite(torchBaseTex);
    s.anchor.set(0.5);
    s.visible = false;
    return s;
  });
  app.stage.addChild(hud, mini, helpText, statsText, ...slotIcons, ...slotNums, ...slotCounts, bossBar, castBar, castFlash, castFill, castMask, bossName, popupLayer, deathText, invUI, bigMap, mapTitle);
  let miniTimer = 0;

  // ----- Lighting: a tiny canvas (1 pixel per tile) stretched over the screen -----
  let light: LightState | null = null;
  const buildLight = (cols: number, rows: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(cols, rows);
    const tex = Texture.from(canvas);
    tex.source.scaleMode = "linear"; // blend smoothly between light samples instead of showing squares
    const gcanvas = document.createElement("canvas");
    gcanvas.width = cols;
    gcanvas.height = rows;
    const gctx = gcanvas.getContext("2d")!;
    const gimg = gctx.createImageData(cols, rows);
    const gtex = Texture.from(gcanvas);
    if (light) {
      light.tex.destroy(true);
      light.gtex.destroy(true);
    }
    lightSprite.texture = tex;
    lightSprite.width = (cols / LIGHT_SUB) * TILE;
    lightSprite.height = (rows / LIGHT_SUB) * TILE;
    glowSprite.texture = gtex;
    glowSprite.width = cols * TILE;
    glowSprite.height = rows * TILE;
    light = { ctx, img, tex, gctx, gimg, gtex, cols, rows };
  };
  let darkness = true;
  let torchList: { x: number; y: number; t: number }[] = [];
  let propLights: { x: number; y: number; t: number; l: number[] }[] = []; // other things that give light (see PROP_LIGHTS)
  let emitList: PugEmitter[] = []; // the light emitters of the objects around (see PropDef.emit)
  const addGlow = (tx: number, ty: number, em: number[][]) => {
    for (const e of em) emitList.push({ x: tx + 0.5 + e[0], y: ty + 0.5 - e[1], hw: e[2] / 2, hh: e[3] / 2, color: [e[4], e[5], e[6]], cover: e[7] ?? 0 });
  };
  let fireflyList: { x: number; y: number; id: number }[] = [];
  let fireflyScan = 0;
  let torchScan = 0;

  // ----- Game UI layout (inventory, hotbar, crafting) -----
  // Everything is placed in the game's own UI units (UI_LAYOUT): the screen is 30 units wide and
  // (0, 0) is its center. The pixel scale is rounded to a whole number so the pixel art stays crisp.
  const L = UI_LAYOUT;
  const uiK = () => Math.max(1, Math.round(app.screen.width / 30 / 16));
  const uiU = () => 16 * uiK();
  const ux = (x: number) => Math.round(app.screen.width / 2 + x * uiU());
  const uy = (y: number) => Math.round(app.screen.height / 2 - y * uiU());
  type Box = { x: number; y: number; w: number; h: number };
  const ubox = (x: number, y: number, w: number, h: number): Box => {
    const U = uiU();
    return { x: ux(x) - Math.round((w * U) / 2), y: uy(y) - Math.round((h * U) / 2), w: Math.round(w * U), h: Math.round(h * U) };
  };
  const inBox = (r: Box, px: number, py: number) => px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
  // the station whose recipes the crafting window shows: the nearest one in reach, else bare hands
  const STATION_ORDER: Station[] = ["incubator","glurchstatue", "ghormstatue", "hivestatue", "salvage", "alchemy", "cookingpot", "tinanvil", "tinbench", "anvil", "copperbench", "glassbench", "glasssmelter", "furnace", "workbench",
    ...Object.keys(STATION_INFO).filter((s) => STATION_INFO[s].tile !== undefined)];
  // [decompiled: UIManager.OnPlayerInventoryOpen] only a station you opened (E); the bag on its own shows your own recipes
  // What E uses: of the things in reach and within some 70 degrees of where you aim, the one with the most weight, 70% how
  // straight you aim at it and 30% how close it is [disassembled: Interaction.dll FindClosestValidInteractableJob; data: reach 1.3
  // on Furnace and CookingPot, 1 on WoodDoor; approximation: 1.6 and 1.3 here, as wide things have more than one point there]
  const usePick = (want?: (t: number) => boolean): [number, number, number] | null => {
    const cx = (P.x + P.w / 2) / TILE, cy = (P.y + P.h / 2) / TILE, ax = mouse.x - app.screen.width / 2, ay = mouse.y - app.screen.height / 2, al = Math.hypot(ax, ay) || 1;
    let best: [number, number, number] | null = null, bw = -Infinity;
    for (let ty = Math.floor(cy) - 2; ty <= Math.floor(cy) + 9; ty++) for (let tx = Math.floor(cx) - 12; tx <= Math.floor(cx) + 2; tx++) {
      const t = peekTile(tx, ty), door = t === WOODDOOR || !!DOORS[t];
      if (!door && !STATIONS.has(t) && !CHEST_KINDS[t] && !LOCKED_CHESTS[t] && !SPECIAL_USE.has(t)) continue;
      if (want && !want(t)) continue;
      // (a big thing counts from its nearest tile; it reaches right and up from its own)
      const [bw2, bh2] = GEN_PROPS[t - GEN_PROP0]?.size ?? [1, 1];
      const vx = Math.max(tx + 0.5, Math.min(tx + bw2 - 0.5, cx)) - cx, vy = Math.max(ty - bh2 + 1.5, Math.min(ty + 0.5, cy)) - cy, d = Math.hypot(vx, vy);
      if (d >= (door ? 1.3 : 1.6)) continue;
      const cos = d < 0.05 ? 1 : (vx * ax + vy * ay) / (d * al);
      if (cos <= 0.342) continue;
      const w = 0.7 * Math.max(0, 1 - (Math.acos(Math.min(1, cos)) * 180) / Math.PI / 90) + (0.3 * (5 - d)) / 5;
      if (w > bw) { bw = w; best = [tx, ty, t]; }
    }
    return best;
  };
  let stationUse: [number, number] | null = null; // the station whose window is open
  let seasonTalk = false, seasonTab = -1; // the open window is the seasonal merchant's; which season it shows
  const craftStation = (): Station => {
    if (!viaStation) return "hand";
    if (seasonTalk && !stationUse) return nearStation("seasonalmerchant") ? "seasonalmerchant" : "hand";
    if (stationUse) {
      const t = upright(peekTile(stationUse[0], stationUse[1])), st = STATION_ORDER.find((q) => STATION_TILE[q as Exclude<Station, "hand">] === t);
      if (st && nearStation(st)) return st;
    }
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    let best: Station = "hand", bd = Infinity;
    for (const st of STATION_ORDER) {
      if (!nearStation(st)) continue;
      const at = STATUE_STATIONS.has(st) ? { x: nearStatue()!.tx, y: nearStatue()!.ty } : stationAt(st)!;
      const d = (at.x - ptx) ** 2 + (at.y - pty) ** 2;
      if (d < bd) { bd = d; best = st; }
    }
    return best;
  };
  // Where every slot and panel is right now (used both to draw and to work out clicks)
  // slot = which inventory slot it shows (hotbar 0-9, bag 10-49, equipment 50-52)
  type SlotRef = { box: Box; kind: "soul" | "seasonTab" | "hotbar" | "inv" | "equip" | "vanity" | "recipe" | "button" | "trash" | "trashCan" | "hotbarArrow" | "hint" | "salvage" | "upgrade" | "upPreview" | "upButton" | "net" | "cowMake" | "cowName" | "cowBreed" | "petOpen" | "petName" | "petTalent" | "petReset" | "buy" | "sell" | "sellButton" | "salvButton" | "repairToggle" | "smelt" | "charTab" | "skill" | "skillTalent" | "skillReset" | "chest" | "chestButton" | "cItem" | "cCat" | "cSub" | "cArrow" | "cOpt" | "pot" | "pouchButton"; index: number; item: string | null; slot?: number; fill?: number };
  let pouchOpen = false; // the window with the 4 pouch slots
  // ----- The cooking pot [decompiled: CookingCraftingUI]: two slots for the ingredients, one for the dish. It cooks by itself
  // while both are in, and takes one of each when a dish is done -----
  const potAt = () => ((invOpen || craftOpen) && craftStation() === "cookingpot" ? nearestTileOf(COOKINGPOT) : null);
  // The furnace window's two slots, what goes in and what comes out [data: Main Manager > ProcessResourcesCraftingUI]: for a
  // station that only makes timed things out of one material each
  const smeltSlots = (): (Stack | null)[] | null => {
    const st = viaStation && invOpen ? craftStation() : null;
    if (!st || !RECIPES.some((r) => r.station === st) || RECIPES.some((r) => r.station === st && (!r.time || (!r.any && Object.keys(r.cost).length !== 1)))) return null;
    const at = stationAt(st);
    return at ? containerAt(at.x, at.y, 2) : null;
  };
  function smeltClick(k: number, right: boolean, shift: boolean) {
    const c = smeltSlots(), here = c?.[k], at = stationAt(craftStation());
    if (!c || !at) return;
    if (shift && here && !cursorStack) {
      const left = addItem(here.id, here.n);
      if (left > 0) here.n = left; else c[k] = null;
      clickSfx();
      needsSave = true;
      return;
    }
    if (k === 0) { if (!cursorStack || smeltOf(peekTile(at.x, at.y), cursorStack.id)) containerClick(c, k, right); return; }
    if (!here) return; // what's done can only be taken out
    if (!cursorStack) containerClick(c, k, right);
    else if (cursorStack.id === here.id) { cursorStack.n += here.n; c[k] = null; clickSfx(); needsSave = true; }
  }
  const potSlots = () => { const t = potAt(); return t && containerAt(t[0], t[1], 3); };
  const potWork = new Map<string, { t: number; dish: string }>(); // "tx,ty" -> seconds cooked
  const cookPots = (dt: number) => {
    for (const [k, c] of containers) {
      if (c.length !== 3) continue;
      const [x, y] = k.split(",").map(Number), dish = peekTile(x, y) === COOKINGPOT && c[0] && c[1] ? cookDish(c[0].id, c[1].id) : null;
      if (!dish || (c[2] && (c[2].id !== dish || c[2].n >= maxStack(dish)))) { potWork.delete(k); continue; }
      const w = potWork.get(k);
      if (!w || w.dish !== dish) { potWork.set(k, { t: 0, dish }); continue; }
      if ((w.t += dt) < COOK_TIME) continue;
      w.t = 0;
      for (const i of [0, 1]) { c[i]!.n--; if (c[i]!.n <= 0) c[i] = null; }
      if (c[2]) c[2].n++; else c[2] = { id: dish, n: 1 };
      play("pickup", 0.4, 0.05);
      needsSave = true;
    }
    for (const k of [...potWork.keys()]) if (!containers.has(k)) potWork.delete(k);
  };
  // Taking dishes out teaches cooking, 1 each, and each has a chance of one more like it [decompiled:
  // InventorySlotUI.IncreaseCookingSkillAndSpawnExtraFoodIfWeShould]; with the talent it may be a rare one, or an epic one when a
  // golden plant or something legendary is in it
  function potClick(k: number, right: boolean, shift: boolean) {
    const dish = k === 2 ? potSlots()?.[2] : null, id = dish?.id, n = dish?.n ?? 0;
    potMove(k, right, shift);
    const took = id ? n - (potSlots()?.[2]?.n ?? 0) : 0;
    if (!id || took <= 0) return;
    let extra = 0;
    const d = dishOf(id), rows = d ? [d.a, d.b].map((x) => FOOD_ROWS.find((r) => r[0] === (ITEM_OBJECT[x] ?? x))) : [];
    const epic = rows.some((r) => r && ((r[1] >= 8100 && r[1] < 8200) || r[3] === 4));
    const obj = d && DISHES[d.dish].object.replace(/(Rare|Epic)$/, "") + (epic ? "Epic" : "Rare"), better = obj && Object.keys(DISHES).find((k) => DISHES[k].object === obj);
    const rareId = d && better ? `cooked:${better}:${d.a}:${d.b}` : id;
    for (let i = 0; i < took; i++) if (Math.random() < skillBonus("cooking") / 1000) { extra++; drop(Math.random() * 100 < tal(80) ? rareId : id, P.x + P.w / 2, P.y + P.h / 2); }
    gainSkill("cooking", took);
    if (extra) popup(`+${extra} ${labelOf(id)}`, P.x + P.w / 2, P.y - 18, 0x7fe07f);
  }
  function potMove(k: number, right: boolean, shift: boolean) {
    const c = potSlots(), here = c?.[k];
    if (!c) return;
    if (shift && here && !cursorStack) {
      const left = addItem(here.id, here.n);
      if (left > 0) here.n = left; else c[k] = null;
      clickSfx();
      needsSave = true;
      return;
    }
    if (k < 2) { if (!cursorStack || isIngredient(cursorStack.id)) containerClick(c, k, right); return; }
    // the dish can only be taken out
    if (!here) return;
    if (!cursorStack) containerClick(c, k, right);
    else if (cursorStack.id === here.id) { cursorStack.n += here.n; c[k] = null; clickSfx(); needsSave = true; }
  }
  // the stack you are carrying on the mouse cursor while moving items around, like the game
  let cursorStack: Stack | null = null;
  // the trash can's slot is a plain 1-slot inventory: items put in stay there (and can be taken
  // back) until the can under it is clicked, which destroys them [decompiled: TrashCanHandler,
  // TrashCanInventoryUI.TrashItemInSlot, wired to the TrashCanButton's onLeftClick]
  let trashStack: Stack | null = null;
  let trashLidT = 0; // the can's lid-bounce animation timer
  function trashClick() {
    clickSfx();
    if (cursorStack && trashStack && cursorStack.id === trashStack.id) { trashStack.n += cursorStack.n; cursorStack = null; }
    else [cursorStack, trashStack] = [trashStack, cursorStack];
    needsSave = true;
  }
  // The burst out of the trash can and the salvage button: 10 dust puffs and 20 bits, in tiles, y up from its middle
  // [data: Main Manager > TrashCanUI / SalvageButton particles > Dust, Debris; decompiled: TrashCanInventoryUI, SalvageAndRepairUI]
  type UiBit = { from: "trashCan" | "salvButton"; x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; g: number; tint: number; pic: number };
  let uiBits: UiBit[] = [];
  const BIT_COLORS: [number, number, number, number][] = [[0.375, 0.875, 0.443, 0.149], [0.5, 0.851, 0.627, 0.4], [0.625, 0.575, 0.474, 0.377], [0.75, 0.271, 0.157, 0.235], [0.875, 0.4, 0.224, 0.192], [1, 0.525, 0.566, 0.216]];
  const uiBurst = (from: UiBit["from"]) => {
    const R = Math.random;
    for (let i = 0; i < 30; i++) {
      const dust = i < 10, box = dust && from === "salvButton", r = Math.sqrt(R()) * (R() < 0.5 ? -1 : 1);
      // out of a cone 30 degrees wide each way, or straight up from the wide button [approximation: seen flat, from the side]
      const a = box ? 0 : r * (dust ? 30 : 27.29) * (Math.PI / 180), v = dust ? R() * 15 : 4 + R() * 4;
      uiBits.push({ from, x: box ? (R() - 0.5) * 1.5 : r * (dust || from === "salvButton" ? 0.2 : 0.1), y: 0, vx: Math.sin(a) * v, vy: Math.cos(a) * v, t: 0, life: dust ? 1 : 0.4 + R() * 0.2,
        size: dust ? 1 : 0.0625 + R() * 0.1875, g: dust ? 0 : (2 + R()) * 9.81, tint: R(), pic: dust ? Math.floor(R() * 3) : -1 });
    }
  };
  const stepUiBits = (dt: number) => {
    for (const b of uiBits) {
      b.t += dt;
      b.vy -= b.g * dt;
      // the dust is slowed to 1 tile a second [data: limit velocity 1, dampen 0.37; guess: per 1/30 s, as in particles.ts]
      const v = Math.hypot(b.vx, b.vy);
      if (b.pic >= 0 && v > 1) { const k = (1 + (v - 1) * Math.pow(0.63, dt * 30)) / v; b.vx *= k; b.vy *= k; }
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    uiBits = uiBits.filter((b) => b.t < b.life);
  };
  function trashDestroy() {
    trashLidT = 0.25;
    play("metalSmall", 0.7, 0.1, 0.6);
    if (trashStack) {
      uiBurst("trashCan"); play("woodBreak", 0.9, 0.1, 0.9); trashStack = null; needsSave = true; }
  }
  // ----- Salvage and Repair Station [decompiled: SalvageAndRepairUI, InventoryUtility.TrySalvageObject,
  // RepairOrReinforce, GetCraftingMaterialInfosForRecipe, GetScrapPartsValue; UIMouse repair mode] -----
  // the slots of the nearest station (its own stored inventory, kept when you leave)
  let salvageSlots: (Stack | null)[] = Array(6).fill(null);
  const bindSalvage = () => {
    const t = nearestTileOf(SALVAGE);
    if (t) salvageSlots = containerAt(t[0], t[1], 6);
  };
  // ----- The upgrade station: one slot, kept in the station, and a button that takes what is in it a level up (see upgrade.ts) -----
  let upSlot: (Stack | null)[] = [null];
  const bindUpgrade = () => { const t = nearestTileOf(STATION_TILE.upgradeforge); if (t) upSlot = containerAt(t[0], t[1], 1); };
  const upNeeds = (): [string, number][] | null => { const s = upSlot[0]; return s && upgradeCost(ITEM_OBJECT[s.id] ?? s.id, s.l)?.map(([o, n]): [string, number] => [ITEM_FROM_OBJECT[o], n]) || null; };
  const upReady = () => { const c = upNeeds(); return !!c && (CREATIVE || c.every(([id, n]) => haveFor("hand", id) >= n)); };
  function upgradeClick() {
    const s = upSlot[0], c = upNeeds();
    if (!s || !c || !upReady()) { play("denied", 0.7, 0.05, 1.15); return; }
    if (!CREATIVE) for (const [id, n] of c) takeFor("hand", id, n);
    const was = levelOf(ITEM_OBJECT[s.id] ?? s.id, s.l);
    s.l = was + 1;
    uiBurst("salvButton");
    sfxAt(upgradeSound(was), P.x + P.w / 2, P.y);
    needsSave = true;
  }
  const upTakes = (id: string) => canUpgrade(ITEM_OBJECT[id] ?? id); // only what has a level goes in
  function upgradeSlotClick(shift: boolean) {
    if (cursorStack && !upTakes(cursorStack.id)) return;
    clickSfx();
    if (shift && !cursorStack && upSlot[0]) { if (addStack({ ...upSlot[0] }) <= 0) upSlot[0] = null; needsSave = true; return; }
    [cursorStack, upSlot[0]] = [upSlot[0], cursorStack];
    needsSave = true;
  }
  // ----- Chests [decompiled: Chest.Use, ItemSlotsUIContainer, InventoryUtility.QuickStack / Sort /
  // QuickStackToNearbyChests] -----
  let openChest: [number, number] | null = null;
  // the open chest's kind (slot count and columns), from the tile it stands on
  const chestKind = () => (openChest ? CHEST_KINDS[peekTile(openChest[0], openChest[1])] ?? CHEST_KINDS[STORAGE] : CHEST_KINDS[STORAGE]);
  const chestCap = () => (openChest && HOLDER_OF[peekTile(openChest[0], openChest[1])]?.one ? 1 : Infinity);
  const chestSlots = () => (openChest ? containerAt(openChest[0], openChest[1], chestKind().slots) : null);
  // a room's or dungeon's own chest is filled from the loot table it was given, the first time it's looked into or broken
  // [data: CustomScene prefabInventoryOverrides; approximation: the game fills it when the place is made]
  const worldChestLoot = (tx: number, ty: number) => (usingGameGenerator() && !CREATIVE ? sceneLootAt(tx, ty) : undefined);
  function fillWorldChest(tx: number, ty: number) {
    const tile = peekTile(tx, ty), loot = worldChestLoot(tx, ty);
    if (loot === undefined || !CHEST_KINDS[tile] || HOLDER_OF[tile] || !lootLoaded() || containers.has(`${tx},${ty}`) || sceneAt(tx, ty)?.obj !== tile) return;
    const box = containerAt(tx, ty, CHEST_KINDS[tile].slots);
    for (const [name, n] of rollLoot(loot)) {
      const id = ITEM_FROM_OBJECT[name], free = box.indexOf(null);
      if (id && free >= 0) box[free] = { id, n: Math.min(n, maxStack(id)) };
    }
    needsSave = true;
  }
  let prepareIn = 60; // frames until the next piece (see prepareWorld)
  // a spot to dig up with a shovel [data: DiggingSpot*Entity, objectID 5530 - 5536]
  const isDigSpot = (t: number) => t === DIGSPOT || (!!PROPS[t]?.oid && PROPS[t].oid! >= 5531 && PROPS[t].oid! <= 5536);
  function openChestAt(tx: number, ty: number) {
    fillWorldChest(tx, ty);
    openChest = [tx, ty];
    invOpen = true;
    craftOpen = false;
  }
  // A locked chest takes its key and becomes the open one, filled from its loot table [decompiled: the
  // ReinstantiateWhenUsed chests; approximation: the game has you put the key in a slot, here it's taken from your bag]
  function useLocked(tx: number, ty: number) {
    const l = LOCKED_CHESTS[peekTile(tx, ty)];
    if (!l) return false;
    if (!godMode) {
      if (countOf(l.key) < 1) { emote("locked", [`It needs a ${labelOf(l.key)}`]); return true; }
      removeItem(l.key, 1);
    }
    setTile(tx, ty, l.open);
    const box = containerAt(tx, ty, CHEST_KINDS[l.open].slots);
    const loot: [string, number][] = [...l.items, ...(l.loot && lootLoaded() ? rollLoot(l.loot).flatMap(([o, n]) => (ITEM_FROM_OBJECT[o] ? [[ITEM_FROM_OBJECT[o], n] as [string, number]] : [])) : [])];
    for (const [id, n] of loot) {
      const same = box.find((s) => s?.id === id && s.n < maxStack(id)), free = box.indexOf(null);
      if (same) same.n += n;
      else if (free >= 0) box[free] = { id, n: Math.min(n, maxStack(id)) };
    }
    play("chestUnlock", 0.4, 0);
    particles.puff("ShinyPuff", (tx + 0.5) * TILE, (ty + 0.5) * TILE, 10, [0, 0.5, 0]);
    needsSave = true;
    openChestAt(tx, ty);
    return true;
  }
  // put the cursor stack in / take it from a container slot (left: all, right: half or one)
  // (cap: how many a slot takes, 1 on a table)
  function containerClick(c: (Stack | null)[], k: number, right: boolean, cap = Infinity) {
    clickSfx();
    needsSave = true;
    const here = c[k];
    if (cursorStack && cap === 1) {
      if (!here) { c[k] = { ...cursorStack, n: 1 }; if (--cursorStack.n <= 0) cursorStack = null; }
      else if (cursorStack.n === 1) [cursorStack, c[k]] = [here, cursorStack];
      return;
    }
    if (!cursorStack) {
      if (!here) return;
      if (right && here.n > 1) { const n = Math.ceil(here.n / 2); cursorStack = { id: here.id, n }; here.n -= n; }
      else { cursorStack = here; c[k] = null; }
      return;
    }
    if (right) {
      if (!here) { c[k] = { ...cursorStack, n: 1 }; cursorStack.n--; }
      else if (here.id === cursorStack.id && here.n < maxStack(here.id)) { here.n++; cursorStack.n--; }
      if (cursorStack.n <= 0) cursorStack = null;
      return;
    }
    if (here && here.id === cursorStack.id && maxStack(here.id) > 1) {
      const n = Math.min(cursorStack.n, maxStack(here.id) - here.n);
      here.n += n; cursorStack.n -= n;
      if (cursorStack.n <= 0) cursorStack = null;
    } else [cursorStack, c[k]] = [here, cursorStack];
  }
  // move a whole stack into a list of slots: onto matching stacks first, then into empty slots
  const moveInto = (st: Stack, slotsOf: (Stack | null)[], idx: number[], fits: (i: number) => boolean = () => true, cap = Infinity) => {
    if (maxStack(st.id) > 1 && cap > 1)
      for (const i of idx) {
        const t = slotsOf[i];
        if (t && t.id === st.id && t.n < maxStack(st.id)) { const n = Math.min(st.n, maxStack(st.id) - t.n); t.n += n; st.n -= n; }
        if (st.n <= 0) return;
      }
    for (const i of idx) if (!slotsOf[i] && fits(i)) {
      if (st.n > cap) { slotsOf[i] = { ...st, n: cap }; st.n -= cap; continue; }
      slotsOf[i] = { ...st }; st.n = 0; return;
    }
  };
  // shift-click in the chest: the stack goes to your bag (hotbar first, like the game's MoveOrDrop)
  function chestShiftClick(k: number) {
    const c = chestSlots(), st = c?.[k];
    if (!c || !st) return;
    clickSfx();
    moveInto(st, invSlots, Array.from({ length: BAG_SLOTS }, (_, i) => i));
    if (st.n <= 0) c[k] = null;
    needsSave = true;
  }
  // the stackable items you carry that the chest already has go into it
  function quickStackInto(c: (Stack | null)[]) {
    let moved = false;
    for (let i = 0; i < BAG_SLOTS; i++) {
      const st = invSlots[i];
      if (!st || st.k || maxStack(st.id) <= 1 || !c.some((x) => x?.id === st.id)) continue;
      const before = st.n;
      moveInto(st, c, c.map((_, j) => j));
      if (st.n !== before) moved = true;
      if (st.n <= 0) invSlots[i] = null;
    }
    return moved;
  }
  // QuickStackToNearbyChests: everything you carry (unstackable items too) goes into nearby chests
  // that already hold that item [decompiled: InventoryUtility.GetNearbyChestsByDistance(…, 10f, 20):
  // chests within 10 tiles, nearest first, at most 20]
  const chestsNear = (cx: number, cy: number): NearChest[] => {
    const found: (NearChest & { d: number })[] = [];
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 10) continue;
      const tile = peekTile(cx + dx, cy + dy), k = CHEST_KINDS[tile];
      if (k && !HOLDER_OF[tile]) found.push({ d, tile, c: containerAt(cx + dx, cy + dy, k.slots) });
    }
    return found.sort((a, b) => a.d - b.d).slice(0, 20);
  };
  let chestsSeen = { key: "", t: 0, list: [] as NearChest[] };
  craftChests = (st) => {
    const at = st === "hand" ? undefined : stationAt(st);
    const x = at?.x ?? Math.floor((P.x + P.w / 2) / TILE), y = at?.y ?? Math.floor((P.y + P.h / 2) / TILE), key = `${x},${y}`, now = performance.now();
    if (chestsSeen.key !== key || now - chestsSeen.t > 100) chestsSeen = { key, t: now, list: chestsNear(x, y) };
    return chestsSeen.list;
  };
  function quickStackNearby() {
    const near = chestsNear(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h / 2) / TILE)).map((f) => f.c);
    if (!near.length) return false;
    let moved = false;
    for (let i = 0; i < BAG_SLOTS; i++) {
      for (const c of near) {
        const st = invSlots[i];
        if (!st || st.k || !c.some((x) => x?.id === st.id)) continue;
        const before = st.n;
        moveInto(st, c, c.map((_, j) => j));
        if (st.n !== before) moved = true;
        if (st.n <= 0) invSlots[i] = null;
      }
    }
    if (moved) { sfx("inventorySFXSort"); needsSave = true; }
    return true;
  }
  // Sort: merge stacks, then order them like the bag's sort
  function sortContainer(c: (Stack | null)[]) {
    const stackables = new Map<string, number>(), singles: Stack[] = [];
    for (const st of c) if (st) { if (maxStack(st.id) > 1) stackables.set(st.id, (stackables.get(st.id) ?? 0) + st.n); else singles.push(st); }
    const out: Stack[] = [];
    for (const [id, total] of stackables) { let n = total; while (n > 0) { const m = Math.min(n, maxStack(id)); out.push({ id, n: m }); n -= m; } }
    out.push(...singles);
    const rank = (id: string) => { const r = INV_ORDER.indexOf(id); return r < 0 ? 1e6 : r; };
    out.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
    for (let k = 0; k < c.length; k++) c[k] = out[k] ?? null;
    needsSave = true;
  }
  // what a broken container leaves on the floor
  function spillContainer(tx: number, ty: number) {
    fillWorldChest(tx, ty);
    const k = `${tx},${ty}`, c = containers.get(k);
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    // A broken station stops working and gives back what went into everything it hadn't finished [decompiled: ingredients
    // lie in the station's inventory until an item is done (PugAutomationCraftingSystem -> InventoryUtility.Craft), and
    // DropLootSystem.DropContainedEntitiesJob drops that inventory]
    for (const j of smelting.filter((o) => o.at?.x === tx && o.at.y === ty)) {
      smelting.splice(smelting.indexOf(j), 1);
      for (const [id, n] of Object.entries(j.used ?? RECIPES.find((r) => r.id === j.id)?.cost ?? {})) drop(id, cx, cy, false, undefined, n);
    }
    if (!c) return;
    for (const st of c) if (st) {
      if (maxStack(st.id) === 1) { const free = invSlots.findIndex((o, i) => i < BAG_SLOTS && !o); if (free >= 0) { invSlots[free] = st; continue; } }
      drop(st.id, cx, cy, false, st.d, st.n, st.l);
    }
    containers.delete(k);
    if (worldChestLoot(tx, ty) !== undefined) containers.set(k, []); // (emptied: a chest put here later starts empty)
    if (openChest && openChest[0] === tx && openChest[1] === ty) openChest = null;
  }
  let repairMode: "" | "repair" | "reinforce" = "";
  const scrapValue = (id: string, salvaging: boolean) => {
    const g = GEAR_LEVEL[id];
    return g ? Math.max(1, Math.round(g[0] * 2 * g[1] * (salvaging ? 2 : 1))) : 1;
  };
  const recipeOf = (id: string): Record<string, number> => RECIPES.find((r) => r.id === id)?.cost ?? SALVAGE_RECIPES[id] ?? {};
  // what repairing / reinforcing an item costs: scrap scaled by how worn it is; reinforcing also
  // takes one of its recipe materials: copper bars if it needs any [data: PrioritizedRepairMaterialAuthoring is only on copper
  // and Relucite bars], else the first; bronze gear and a few others cost twice as many [data: reinforceCostMultiplier]
  const REINFORCE_TWICE = new Set(["BronzeBreast", "BronzeHelm", "BronzePants", "DrillTool", "DrillToolScarlet", "GhostBlanketHelm", "GingerbreadHoodHelm", "GingerbreadmanHelm", "GolemHelm", "LaserDrillTool", "PumpkinHelm",
    "RoofingTool", "ScholarBreast", "ScholarHelm", "SunglassesHelm", "FrankensteinHelm"].map((o) => ITEM_FROM_OBJECT[o]));
  const repairCost = (s: Stack, reinforce: boolean): [string, number][] | null => {
    const md = maxDur(s.id);
    if (!md || !GEAR_LEVEL[s.id]) return null;
    const amt = durOf(s);
    if (reinforce ? amt >= md * 2 : amt >= md) return null;
    const out: [string, number][] = [];
    const scrap = Math.ceil(cheaper(scrapValue(s.id, false)) * Math.max(0, 1 - amt / md));
    if (scrap > 0) out.push(["scrap", scrap]);
    if (reinforce) {
      const all = Object.entries(recipeOf(s.id)), first = all.find(([id]) => id === ITEM_FROM_OBJECT.CopperBar || id === ITEM_FROM_OBJECT.ReluciteBar) ?? all[0];
      const t2 = Math.max(amt, md) / (md * 2);
      if (first) out.push([first[0], Math.max(1, Math.ceil(cheaper(first[1]) * 0.5 * (1 - t2) * (REINFORCE_TWICE.has(s.id) ? 2 : 1)))]);
    }
    return out;
  };
  function repairSlot(i: number) {
    const s = slots[i];
    if (!s || !repairMode) return false;
    const cost = repairCost(s, repairMode === "reinforce");
    if (!cost) return false;
    // (chests by you count too; approximation: measured from you, not from the station)
    if (cost.some(([id, n]) => haveFor("hand", id) < n)) { play("denied", 0.7, 0.05, 1.15); return true; }
    for (const [id, n] of cost) takeFor("hand", id, n);
    s.d = repairMode === "reinforce" ? Math.round(maxDur(s.id) * 2) : maxDur(s.id);
    play("metalSmall", 0.7, 0.1, 0.6);
    needsSave = true;
    return true;
  }
  function salvageClick(k: number) {
    clickSfx();
    const here = salvageSlots[k];
    if (cursorStack && here && cursorStack.id === here.id && here.n < maxStack(here.id)) { here.n += cursorStack.n; cursorStack = null; }
    else [cursorStack, salvageSlots[k]] = [here, cursorStack];
  }
  const salvageOf = (s: Stack) => {
    const gains: Record<string, number> = { scrap: scrapValue(s.id, true) };
    const t = maxDur(s.id) ? Math.min(1, durOf(s) / maxDur(s.id)) : 1;
    const f = 0.3 + (0.49 - 0.3) * t;
    for (const [id, n] of Object.entries(recipeOf(s.id))) {
      const v = n * f, whole = Math.floor(v) + (Math.random() < v % 1 ? 1 : 0);
      if (whole > 0) gains[id] = (gains[id] ?? 0) + whole;
    }
    return gains;
  };
  // Salvage: every leveled, unstackable item in the slots becomes scrap (level x 4 x repair
  // multiplier) plus 30-49% of its recipe (more the less worn it is; fractions are rolled)
  function salvageAll() {
    let any = false;
    for (let k = 0; k < 6; k++) {
      const s = salvageSlots[k];
      if (!s || !GEAR_LEVEL[s.id]) continue;
      any = true;
      salvageSlots[k] = null;
      const gains = salvageOf(s);
      for (const [id, n] of Object.entries(gains)) {
        const left = addItem(id, n);
        if (left > 0) drop(id, P.x + P.w / 2, P.y + P.h / 2, true, undefined, left);
        popup(`+${n} ${labelOf(id)}`, P.x + P.w / 2, P.y - 8 - Object.keys(gains).indexOf(id) * 8, 0xffffff);
      }
    }
    if (!any) return;
    uiBurst("salvButton");
    play("toolBreak", 1.2, 0.1, 0.75);
    play("woodBreak", 0.9, 0.1, 0.5);
    needsSave = true;
  }
  // leaving the station ends repair mode (what's in its slots stays there, in the station)
  function closeSalvage() {
    repairMode = "";
  }
  const uiOpenNow = () => invOpen || craftOpen;
  // ----- The Creative item browser [decompiled: CraftingSelector*; UIManager.OnPlayerInventoryOpen]: it opens with
  // the inventory in place of the crafting and character windows, unless a station or chest was opened -----
  let viaStation = false;
  const browser = { hidden: false, cat: 0, sub: -1, scroll: [0, 0, 0] }; // scroll: tabs, smaller tabs, items (rows)
  const optionsShown = () => CREATIVE && invOpen && !craftOpen && !openChest && !viaStation;
  const browserShown = () => optionsShown() && !browser.hidden;
  // the character window shows with your bag and at the salvage station, not at the others [decompiled: the same, flag3]
  let petInfoOpen = false, petNaming = false; // the pet window, and typing its name there
  // The skill window, behind the character window's star tab: a frame, icon, level and progress line each, 3 in a row [data: Main
  // Manager > CharacterWindow > SkillsWindow; English words: I2Languages Skills/*]
  let skillsOpen = false, soulsOpen = false; // the character window's other two tabs
  // the souls tab shows once the Core has spoken to you, or you have a soul [decompiled: HasUnlockedSouls]
  const soulsKnown = () => coreTalk > 0 || souls.size > 0;
  const charTabNow = () => (soulsOpen && soulsKnown() ? 2 : skillsOpen ? 1 : 0);
  // The talent window beside it, opened by clicking a skill [data: Main Manager > SkillTalentTreeUI; decompiled: SkillTalentTreeUI]
  let talentTree = -1;
  const TW = { x: 9.6875, h: 9.5625, at: [[0, 3.75], [-0.8125, 2.25], [0.8125, 2.25], [-1.625, 0.75], [0, 0.75], [1.625, 0.75], [-0.8125, -0.75], [0.8125, -0.75]] };
  const TALENT_RESET = 200; // ancient coins [decompiled: resetCost]
  const SKILL_COLOR: Record<SkillName, number> = { mining: 0xffe559, running: 0xfa91c5, melee: 0xff8a35, vitality: 0xff6268, crafting: 0xd1bcc2, range: 0x73f19f, gardening: 0x6fcb4c, fishing: 0x6cd9d9, cooking: 0xd18d69, magic: 0x198de6, summoning: 0xba4ddb, explosives: 0x7e7694 }; // [data: UIManager.skillColors]
  const treeShown = () => skillsOpen && talentTree >= 0 && charShown();
  const talentText = (t: (typeof SKILL_TALENTS)[string][number], points: number) => {
    const v = points * t.value, n = t.dec ? Math.abs(v) / 10 : Math.abs(v);
    return t.text.replace("{0}", (t.nosign || v < 0 ? "" : "+") + n);
  };
  const SKILL_LIST: [SkillName, string, string, number][] = [
    ["mining", "Mining", "Excavating walls increases your mining damage.", 0xffe358],
    ["running", "Running", "Running increases your movement speed.", 0x60bcfa],
    ["melee", "Melee combat", "Fighting in melee increases your strength.", 0xff8934],
    ["vitality", "Vitality", "Defeating enemies makes you tougher and\nincreases your maximum health.", 0xff6168],
    ["crafting", "Crafting", "Crafting items increases your physical durability.", 0xb4b4b4],
    ["range", "Range combat", "Shooting with ranged weapons improves\nyour firepower.", 0x73f19f],
    ["gardening", "Gardening", "Harvesting plants gives you green fingers,\nallowing you to gain extra plants.", 0x6eca4b],
    ["fishing", "Fishing", "Reeling up fish or other treasures from waters\nincreases your fishing skill.", 0x4bbfca],
    ["cooking", "Cooking", "Grabbing cooked food from the cooking pot increases\nthe chance of gaining additional cooked food.", 0xe2a07d],
    ["magic", "Magic", "Attacking with magic weapons improves\nyour magic damage.", 0xe2a07d],
    ["summoning", "Summoning", "Summoned minions that attack improves\nyour minions damage.", 0xba4ddb],
    ["explosives", "Explosions", "Attacking with bombs will increase\nyour explosion damage.", 0x7e7694],
  ];
  const PW = { x: 9.6875, h: 7.1875 };
  const charShown = () => !openChest && !shop && !openNet && !openCow && !openDresser && !browserShown() && ["hand", "salvage"].includes(craftStation());
  let browserList: string[] = [], browserKey = "";
  // (creatures and objects count as items here, as in the game; the 3 ids without a name or icon are left out)
  const browserItems = () => {
    const k = `${browser.cat},${browser.sub}`, subs = CREATIVE_CATS[browser.cat][1];
    if (k !== browserKey) {
      browserKey = k;
      const ids = new Set(browser.sub >= 0 ? subs[browser.sub][1] : subs.flatMap((s) => s[1]));
      browserList = [...ids].map((i) => ITEM_OF_OID[i]).filter((s): s is string => !!s);
    }
    return browserList;
  };
  const browserMax = (col: number) => {
    const C = L.creative;
    return Math.max(0, col === 2 ? Math.ceil(browserItems().length / C.cols) - C.rows : (col ? CREATIVE_CATS[browser.cat][1].length : CREATIVE_CATS.length) - C.tabRows);
  };
  const browserScroll = (col: number, d: number) => { browser.scroll[col] = Math.max(0, Math.min(browserMax(col), browser.scroll[col] + d)); };
  const optionLabels = () => [browser.hidden ? "Show creative UI" : "Hide creative UI", godMode ? "Disable god mode" : "Enable god mode", worldPaused ? "Resume world" : "Pause world"];
  // the options panel: text wraps and the panel grows with it [decompiled: UpdatePositioningOfUIElements; a button is
  // 3/16 larger than its text all round]
  const optionLayout = () => {
    const O = L.creative.options, f = fonts.small ?? fonts.tiny;
    const lh = f ? (f.h + f.lineSpacing) / 16 : 0.5;
    const wrap = (s: string, max: number) => {
      const out = [""];
      for (const w of s.split(" ")) {
        const t = out[out.length - 1] ? `${out[out.length - 1]} ${w}` : w;
        if (!f || textWidth(f, t) / 16 <= max || !out[out.length - 1]) out[out.length - 1] = t; else out.push(w);
      }
      return out;
    };
    const title = wrap("Creative mode options", O.titleMax);
    let y = O.top - O.pad - title.length * lh;
    const buttons = optionLabels().map((s, i) => {
      const lines = wrap(s, O.textMax), th = lines.length * lh;
      const w = Math.max(O.minW, Math.max(...lines.map((l) => (f ? textWidth(f, l) / 16 : 0))) + 0.375);
      const b = { lines, w, h: th + 0.375, y: y - O.gaps[i] - th / 2 };
      y -= O.gaps[i] + th;
      return b;
    });
    return { title, titleY: O.top - O.pad, lh, buttons, h: O.top - y + O.bottom };
  };
  const browserClick = (hit: SlotRef, shift: boolean) => {
    if (hit.kind === "cItem" && hit.item) {
      // 1, or 10 of a stackable item with shift, dropped at your feet and pulled in [decompiled:
      // CraftingSelectorSlot.OnLeftClicked -> CreateAndDropEntity; mod1 = shift is inferred]
      pulled(true, () => drop(hit.item!, P.x + P.w / 2, P.y + P.h / 2, false, undefined, shift && maxStack(hit.item!) > 1 ? 10 : 1));
      clickSfx();
      return;
    }
    play("select", 0.4, 0);
    if (hit.kind === "cCat") { if (hit.index !== browser.cat) { browser.cat = hit.index; browser.sub = -1; browser.scroll[1] = browser.scroll[2] = 0; } }
    else if (hit.kind === "cSub") { browser.sub = browser.sub === hit.index ? -1 : hit.index; browser.scroll[2] = 0; }
    else if (hit.kind === "cArrow") browserScroll(hit.index >> 1, hit.index & 1 ? 1 : -1);
    else if (hit.index === 0) browser.hidden = !browser.hidden;
    else if (hit.index === 1) {
      godMode = !godMode;
      try { localStorage.setItem("cavekit-godmode", godMode ? "1" : "0"); } catch { /* storage blocked */ }
    } else worldPaused = !worldPaused;
  };
  // nothing is used up in god mode
  const useUp = (id: string) => { if (!godMode) removeItem(id, 1); };
  // the tab sprite turned a quarter turn counter-clockwise (the preset tabs are rotated 90 degrees)
  let tabRot: Texture | null = null;
  // a picture turned left to right
  const mirrors = new Map<number, Texture>();
  const mirrored = (t: Texture) => { let m = mirrors.get(t.uid); if (!m) mirrors.set(t.uid, (m = new Texture({ source: t.source, frame: t.frame, orig: t.orig, rotate: 12 }))); return m; };
  const tabRotTex = () => {
    const src = ui.tabT0?.parts[4];
    if (!tabRot && src) {
      const s = new Sprite(src);
      s.anchor.set(0.5);
      s.rotation = -Math.PI / 2;
      const holder = new Container();
      holder.addChild(s);
      tabRot = app.renderer.generateTexture({ target: holder, resolution: 1 });
      tabRot.source.scaleMode = "nearest";
    }
    return tabRot;
  };
  // gear goes in its own slot; a ring fits either ring slot
  const fitsSlot = (slot: number, id: string) => {
    if (slot < EQUIP_FIRST) return true;
    if (slot >= POUCH_IN) return pouchTakes(slot, id);
    if (slot >= POUCH_FIRST) return !!POUCHES[id];
    const g = PET_OF[id] ? PET_SLOT : ARMOR[id]?.slot, j = slot - EQUIP_FIRST;
    return g === j || (g === 4 && j === 5);
  };
  function slotClick(slot: number, right: boolean, shift: boolean) {
    const here = invSlots[slot];
    clickSfx();
    needsSave = true;
    if (shift && here && !cursorStack) {
      // quick move: armor to its equipment slot, equipment back to the bag, hotbar <-> bag
      const eq = PET_OF[here.id] ? PET_SLOT : ARMOR[here.id]?.slot ?? -1;
      // something you can wear goes on even where you wear something already: the two change places; a ring takes the
      // free finger first, and otherwise not the one with the same ring on it [decompiled: UIManager.AttemptToEquipItem]
      if (eq >= 0 && slot < BAG_SLOTS) {
        const a = invSlots[EQUIP_FIRST + eq], b = invSlots[EQUIP_FIRST + 5];
        const at = EQUIP_FIRST + (eq === 4 && a && (!b || (a.id === here.id && b.id !== here.id)) ? 5 : eq), worn = invSlots[at];
        if (worn && fitsSlot(at, here.id)) { invSlots[at] = here; invSlots[slot] = worn; return; }
      }
      let targets: number[];
      if (slot >= EQUIP_FIRST) targets = Array.from({ length: BAG_SLOTS }, (_, i) => i);
      else if (POUCHES[here.id] && [0, 1, 2, 3].some((p) => !invSlots[POUCH_FIRST + p])) targets = [0, 1, 2, 3].map((p) => POUCH_FIRST + p);
      else if (eq >= 0 && !invSlots[EQUIP_FIRST + eq]) targets = [EQUIP_FIRST + eq];
      else if (eq === 4 && !invSlots[EQUIP_FIRST + 5]) targets = [EQUIP_FIRST + 5];
      else if (slot < 10) targets = Array.from({ length: BAG_SLOTS - 10 }, (_, i) => 10 + i);
      else targets = Array.from({ length: 10 }, (_, i) => i);
      for (const t of targets) {
        const ts = invSlots[t];
        if (ts && ts.id === here.id && ts.n < maxStack(here.id)) {
          const k = Math.min(here.n, maxStack(here.id) - ts.n);
          ts.n += k; here.n -= k;
        }
        if (here.n <= 0) break;
      }
      for (const t of targets) if (here.n > 0 && !invSlots[t] && fitsSlot(t, here.id)) { invSlots[t] = { ...here }; here.n = 0; }
      if (here.n <= 0) invSlots[slot] = null;
      return;
    }
    if (!cursorStack) {
      if (!here) return;
      if (right && here.n > 1) {
        const k = Math.ceil(here.n / 2);
        cursorStack = { id: here.id, n: k };
        here.n -= k;
      } else {
        cursorStack = here;
        invSlots[slot] = null;
      }
      return;
    }
    if (!fitsSlot(slot, cursorStack.id)) return;
    if (right) {
      // put down one
      if (!here) invSlots[slot] = { id: cursorStack.id, n: 1 };
      else if (here.id === cursorStack.id && here.n < maxStack(here.id)) here.n++;
      else return;
      cursorStack.n--;
      if (cursorStack.n <= 0) cursorStack = null;
      return;
    }
    if (!here) { invSlots[slot] = cursorStack; cursorStack = null; }
    else if (here.id === cursorStack.id && here.n < maxStack(here.id)) {
      const k = Math.min(cursorStack.n, maxStack(here.id) - here.n);
      here.n += k; cursorStack.n -= k;
      if (cursorStack.n <= 0) cursorStack = null;
    } else { invSlots[slot] = cursorStack; cursorStack = here; }
  }
  // Locking and quick trash: a click on a button beside the bag starts it, another ends it, and so does closing the bag. Then a click
  // on an item locks it or lets it go, or sends it to the bin, where it takes the place of what was there. A lock stays with its item
  // while you carry it; sorting, quick stacking and the quick trash leave it alone, by hand you can still move it
  // [decompiled: UIMouse.ToggleLockingMouseMode, TrySendItemToTrash; InventoryUtility.Sort, QuickStack, UpdateLockedObjects, Swap]
  let bagMode: "" | "lock" | "trash" = "";
  const setBagMode = (m: "lock" | "trash") => {
    const on = bagMode !== m;
    bagMode = on ? m : "";
    sfx(m === "lock" ? (on ? "inventorySFXLockModeOn" : "inventorySFXLockModeOff") : on ? "uiBinToggleOnSfx" : "uiBinToggleOffSfx");
  };
  function bagClick(slot: number) {
    const st = invSlots[slot];
    if (!st) return;
    if (bagMode === "lock") {
      if (slot >= BAG_SLOTS) return;
      if (st.k) delete st.k; else st.k = 1;
      sfx(st.k ? "inventorySFXSlotLock" : "inventorySFXSlotUnlock");
    } else if (st.k) { sfx("uiBinLockedClickSfx"); return; }
    else {
      if (trashStack) trashDestroy(); else sfx("uiBinMoveSfx");
      trashStack = st;
      invSlots[slot] = null;
    }
    needsSave = true;
  }
  // each frame: the mode ends with the bag, and nothing outside it is locked
  const stepBagMode = () => {
    if (bagMode && !invOpen) bagMode = "";
    if (trashStack?.k) delete trashStack.k;
    if (openChest) for (const s of chestSlots() ?? []) if (s?.k) delete s.k;
  };
  // the buttons beside the bag: sort, quick stack, lock, quick trash
  function inventoryButton(i: number) {
    if (i >= 2) { setBagMode(i === 2 ? "lock" : "trash"); return; }
    sfx(i === 0 ? "inventorySFXSort" : "inventorySFXInfoTab");
    if (i === 0) {
      // sort the bag (not the hotbar): merge stacks, then order by item
      // (as in a chest: gear stays as worn as it is)
      const free = Array.from({ length: BAG_SLOTS - 10 }, (_, k) => 10 + k).filter((k) => !invSlots[k]?.k), bag = free.map((k) => invSlots[k]);
      sortContainer(bag);
      free.forEach((k, j) => { invSlots[k] = bag[j]; });
    } else quickStackNearby(); // none nearby: nothing happens [decompiled: InventoryUpdateSystem QuickStackToNearbyChests returns false]
  }
  // drop a stack on the ground in front of you, where it can be picked up again
  function throwStack(st: Stack) {
    const ang = Math.atan2(mouse.y - app.screen.height / 2, mouse.x - app.screen.width / 2);
    const x = P.x + P.w / 2 + Math.cos(ang) * 14, y = P.y + P.h / 2 + Math.sin(ang) * 14;
    drop(st.id, x, y, true, st.d, st.n, st.l);
    play("denied", 0.7, 0.05, 1.15);
    needsSave = true;
  }
  // Hotbar rows [decompiled: ItemSlotsBarUI.MoveToNextHotBar / MoveToPreviousHotBar]: the up
  // arrow goes to the row before (wrapping), the down arrow to the next one
  const swapHotbar = (d: number) => {
    const rows = hotbarRows();
    hotbarStart = ((Math.floor(hotbarStart / 10) + d + rows) % rows) * 10;
    sfx("inventorySFXHotbarEquip");
  };
  // What a right click does with the held item, as the right-click hint shows it
  // [decompiled: RightClickActionButton.GetSpriteForEquipmentSlotType]
  let roofSize = 1; // tiles across [the size the game starts with isn't read: guess]
  const roofArea = () => {
    const at = (m: number, o: number) => roofCorner((m - o) / (TILE * world.scale.x), roofSize);
    return [at(mouse.x, world.x), at(mouse.y, world.y)] as const;
  };
  // a tool that works on a square of tiles: how many across, and the square under the mouse
  const toolSize: Record<string, number> = {};
  const areaOf = (id: string) => {
    const n = Math.min(toolSize[AREA_TOOLS[id].kind] ?? AREA_TOOLS[id].max, AREA_TOOLS[id].max);
    const at = (m: number, o: number) => roofCorner((m - o) / (TILE * world.scale.x), n), x0 = at(mouse.x, world.x), y0 = at(mouse.y, world.y);
    const tiles: [number, number][] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) tiles.push([x0 + x, y0 + y]);
    return { n, x0, y0, tiles };
  };
  // whether a seed can go into a tile: dug-up ground with nothing on it [data: seed canBePlacedOnObjects]
  const canSeed = (x: number, y: number) => { const k = `${x},${y}`; return getTile(x, y) === AIR && tilled.has(k) && !crops.has(k) && !graveAt(x, y); };
  const plantSeed = (x: number, y: number, seed: string) => {
    const k = `${x},${y}`, t = SEED_PLANT[seed];
    crops.set(k, { kind: t, stage: -1, t: 0 });
    // [when the game rolls for a golden plant isn't readable: guess, on planting]
    if (RARE_CROP[t] && Math.random() < RARE_PLANT_CHANCE + tal(126) / 100) goldPlants.add(k); else goldPlants.delete(k);
    setTile(x, y, t);
    needsSave = true;
  };
  // One more root beside a root plant or the roots it is joined to, within 5 tiles, never where it would touch two roots
  // [decompiled: RootPlantGrowSystem]. [approximation: only free ground that isn't dug up; the coral and gleam plants, whose
  // roots are other kinds, don't spread yet]
  const growRoot = (px: number, py: number) => {
    const seen = new Set([`${px},${py}`]), next: [number, number][] = DIRS.map(([a, b]) => [px + a, py + b]), free: [number, number][] = [];
    for (let q = next.shift(); q; q = next.shift()) {
      const [x, y] = q, k = `${x},${y}`;
      if ((x - px) ** 2 + (y - py) ** 2 > 25 || seen.has(k)) continue;
      seen.add(k);
      if (peekTile(x, y) === ROOT) { for (const [a, b] of DIRS) next.push([x + a, y + b]); continue; }
      const inWay = Math.abs(P.x + P.w / 2 - (x + 0.5) * TILE) < TILE && Math.abs(P.y + P.h / 2 - (y + 0.5) * TILE) < TILE;
      if (DIRS.filter(([a, b]) => peekTile(x + a, y + b) === ROOT).length <= 1 && peekTile(x, y) === AIR && !floors.has(k) && !tilled.has(k) && !isPlaza(x, y) && !inWay) free.push([x, y]);
    }
    if (!free.length) return;
    const [x, y] = free[Math.floor(Math.random() * free.length)];
    setTile(x, y, ROOT);
    refreshNear(x, y);
    particles.puff("DirtBlockDust", (x + 0.5) * TILE, (y + 0.5) * TILE, 4);
  };
  // the tiles an area tool would do something to
  const areaWork = (id: string) => areaOf(id).tiles.filter(([x, y]) => AREA_TOOLS[id].kind === "seed" ? canSeed(x, y)
    : (peekTile(x, y) === WATER && canFill[id] < CANS[id]) || (tilled.has(`${x},${y}`) && !isSolid(peekTile(x, y)) && canFill[id] > 0));
  // where a bucket works: an empty one on water, a full one on water, a hole or dug-up ground [decompiled: BucketSlot.PlaceItem]
  const bucketOk = (id: string, x: number, y: number) => {
    const t = peekTile(x, y), k = `${x},${y}`;
    if (floors.has(k)) return false;
    return id === BUCKET ? t === WATER : isPit(t) || (t === AIR && tilled.has(k) && !watered.has(k) && BUCKET_WATER[id] !== 2);
  };
  const roofChange = () => toggleRoof(...roofArea(), roofSize, (x, y) => { const t = peekTile(x, y); return isSolid(t) && t !== CORE; }, roofOpen);
  // a tile an object can be put on: free, or with something hanging over it
  const openUnder = (x: number, y: number) => { const t = getTile(x, y); return t === AIR || isHung(t); };
  // doors and walls don't go under it [data: blocksHangingWallObjects: the doors and what hangs itself]
  const noneUnder = (tile: number) => isWallLike(tile) || tile === WOODDOOR || !!DOORS[tile] || isHung(tile);
  // a held object bigger than a tile: the tiles it would cover, and whether they're free
  const bigPlace = (item: string | null | undefined) => {
    const flat = item ? ITEM_TO_TILE[item] : undefined, tile = flat !== undefined && placeDir % 2 ? SIDEWAYS[flat] ?? flat : flat, size = tile === undefined ? undefined : PROPS[tile]?.size;
    if (tile === undefined || !size) return null;
    const at = placeAnchor((mouse.x - world.x) / (TILE * world.scale.x), (mouse.y - world.y) / (TILE * world.scale.y), size);
    const tiles = footprint(...at, size);
    const ok = tiles.every(([x, y]) => openUnder(x, y) && !graveAt(x, y) && !(PROPS[tile].blocking && overlapsPlayer(x, y)));
    return { tile, size, tiles, ok };
  };
  // which way a door or gate faces at a tile: 0 between walls (or its fences) east and west, 1 north and south, -1 neither
  const doorWay = (item: string, x: number, y: number, cur: number) => {
    const f = DOOR_ITEMS[item].fence;
    const on = (a: number, b: number) => { const t = getTile(a, b); return f === undefined ? isWallLike(t) && t !== CORE : t === FENCE && fenceSetAt(a, b) === f; };
    return doorFacing(cur, on(x - 1, y) && on(x + 1, y), on(x, y - 1) && on(x, y + 1));
  };
  // after a wall or fence changes, the doors beside it turn, or come off when nothing holds them [decompiled: AdaptiveEntitySystem]
  const checkDoors = (x: number, y: number) => SIDES.forEach(([dx, dy]) => {
    const a = x + dx, b = y + dy, t = getTile(a, b), d = DOORS[t];
    if (!d) return;
    const w = doorWay(d.item, a, b, d.v >> 1);
    if (w < 0) breakEnvObject(a, b, t);
    else if (w !== d.v >> 1) setTile(a, b, DOOR_ITEMS[d.item].tiles[w * 2 + (d.v & 1)]);
  });
  // where a held painting, torch... would hang when the mouse is on a wall: the open side nearest you, and whether its tile
  // is free; null when the mouse isn't on a wall or the item doesn't hang
  const hangSpot = (item: string | null | undefined, x: number, y: number) => {
    const on = item ? HANG_TILES[item] : undefined, t = getTile(x, y);
    const holds = (v: number) => isSolid(v) || glassOf(v)?.thin === false;
    if (!on || !holds(t) || t === CORE) return null;
    const side = wallSide(x, y, (P.x + P.w / 2) / TILE - 0.5, (P.y + P.h / 2) / TILE - 0.5, (a, b) => holds(getTile(a, b)));
    if (side < 0 || on[side] === undefined) return null;
    const hx = x + SIDES[side][0], hy = y + SIDES[side][1];
    // (nor over what can't be broken: statues, boulders [decompiled: CheckEntityIsBlockingPlacement])
    const under = getTile(hx, hy);
    return { x: hx, y: hy, tile: on[side], ok: !noneUnder(under) && !hungOver.has(`${hx},${hy}`) && !DRILL_ONLY.has(under) && !(PROPS[under] && PROPS[under].hp === undefined) && !graveAt(hx, hy) };
  };
  // whether a held floor, bridge or rug can be laid on a tile; null for other items
  const canLay = (item: string | null | undefined, x: number, y: number): boolean | null => {
    if (item === "electricalwire") { const t = getTile(x, y); return !isWallLike(t) && (!isPit(t) || isBridge(floors.get(`${x},${y}`))) && !wireAt(x, y); }
    if (item === "rail") { const k = `${x},${y}`, t = getTile(x, y); return (t === AIR || (isPit(t) && isBridge(floors.get(k)))) && !rails.has(k); }
    const lay = item ? BUILD_ITEMS[item] : undefined;
    if (!lay || lay.kind === "fence") return null;
    const k = `${x},${y}`, t = getTile(x, y);
    if (lay.kind === "bridge") return isPit(t) && !floors.has(k);
    if (isWallLike(t)) return false;
    return lay.kind === "rug" ? (!isPit(t) || isBridge(floors.get(k))) && !rugs.has(k) : !isPit(t) && !floors.has(k);
  };
  // whether a paint brush does anything to a tile: what stands there first, else the floor
  const paintable = (x: number, y: number) => {
    const t = getTile(x, y), fl = floors.get(`${x},${y}`);
    return PAINT_TILES.has(t) || isGlass(t) || paintedWall(t, 0) !== null || (!isSolid(t) && fl !== undefined && fl >= 1000 && paintedSet((fl - 1000) >> 1, 0) !== null);
  };
  const rightClickHint = (): string | null => {
    if (canLay(held(), 0, 0) !== null || HANG_TILES[held() ?? ""]) return "hintPlace";
    const id = held();
    if (!id) return null;
    if (consumeConds(id)) return "hintEat";
    if (CANS[id]) return canFill[id] < CANS[id] ? "hintPickUp" : "hintPlace";
    if (id === BUCKET) return "hintPickUp";
    if (BUCKET_WATER[id] !== undefined || AREA_TOOLS[id]) return "hintPlace";
    if (HOES.has(id) || PAINT_BRUSH[id] !== undefined) return "hintPlace";
    if (id === "roofingtool") return "hintPickUp"; // [decompiled: the place hand only over dug-up ground]
    if (RODS[id] !== undefined) return "hintPickUp";
    if (VEHICLES[id] || id === NET.item || id === DUMMY.item || cattleKind(id) || critterItem(id)) return "hintPlace";
    if (ITEM_TO_TILE[id] !== undefined || SEED_PLANT[id] !== undefined || (BOMBS[id] && !BOMBS[id].thrown)) return "hintPlace";
    return null;
  };
  // something to interact with in reach (a crafting station or a chest)
  const interactable = () => {
    if (riding || mount || nearVehicle() || nearNet() || nearCow() || nearMount() || nearPet()) return true;
    if (usePick() || aimsCoreGate() || nearMerchant() || nearCore() || (canLower() && wallDist <= LOWER.reach)) return true;
    const s = nearStatue();
    return !!s && !!s.crystal;
  };
  // The key hints [decompiled: InGameButtonHintsUI and its buttons]: top row bag (Tab) and map (M);
  // bottom row interact (dimmed when there's nothing to use), close (Esc) while a window or the map
  // is open, and the held item's right-click action. Visible buttons line up from the right.
  type Hint = { index: number; icon: string; text: string; alpha: number; box: Box; cx: number; cy: number };
  const keyHints = (): Hint[] => {
    if (!prefs.keyHints) return [];
    const H = L.hints, U = uiU();
    const right = app.screen.width / 2 / U; // the screen's right edge in UI units
    const windows = invOpen || craftOpen || mapOpen;
    const rows: { x: number; y: number; items: { index: number; icon: string; text: string; alpha: number }[] }[] = [
      { x: right - (15 - H.topX), y: H.topY, items: [{ index: 0, icon: "hintBag", text: pad.on ? padSign("x") : keyName("ToggleInventory"), alpha: 1 }, { index: 1, icon: "hintMap", text: pad.on ? padSign("y") : keyName("ToggleMap"), alpha: 1 }] },
      { x: right - (15 - H.bottomX), y: H.bottomY, items: [] },
    ];
    if (deathT > 0) rows[0].items = [];
    if (!windows && deathT <= 0) {
      // 10% alpha in the game's linear colour space shows as about 30% on screen
      const on = interactable();
      rows[1].items.push({ index: 2, icon: "hintInteract", text: on ? (pad.on ? padSign("a") : keyName("ObjectInteract")) : "", alpha: on ? 1 : 0.3 });
    }
    if (windows) rows[1].items.push({ index: 3, icon: "hintClose", text: pad.on ? padSign("b") : "Esc", alpha: 1 });
    const rc = !windows && deathT <= 0 ? rightClickHint() : null;
    // its text is the button-font glyph ◗ (right mouse button) [data: RightClickAction buttonText,
    // GameSecondInteract, PC keyboard text "◗"]
    if (rc) rows[1].items.push({ index: 4, icon: rc, text: pad.on ? padSign("lt") : "◗", alpha: 1 });
    const out: Hint[] = [];
    for (const r of rows)
      r.items.forEach((it, n) => {
        const x = r.x + n * H.step;
        out.push({ ...it, box: ubox(x, r.y, H.size, H.size), cx: x, cy: r.y });
      });
    return out;
  };
  const hintClick = (index: number) => {
    if (index === 0) { invOpen = !invOpen; viaStation = false; }
    else if (index === 1) { mapOpen = !mapOpen; mapTimer = 0; }
    else if (index === 3) { invOpen = false; craftOpen = false; mapOpen = false; }
  };
  function uiLayout() {
    const open = invOpen || craftOpen;
    // each worn pouch adds a row under the bag [decompiled: InventoryUI.UpdatePlayerInventoryBackground, PouchInventoryUI]; when
    // they'd run off the screen the whole bag moves up [approximation]
    const worn = [0, 1, 2, 3].filter((p) => pouchAt(p)), rowY = (n: number) => L.inventory.firstRowDy - (1 + n) * L.slotStep - 0.125 * n;
    const low = worn.length ? L.inventory.y + rowY(worn.length) - 0.9 : 0, bottom = -app.screen.height / 2 / uiU();
    const I = open && low < bottom ? { ...L.inventory, y: L.inventory.y + bottom - low } : L.inventory;
    const slots: SlotRef[] = [];
    const panels: { key: string; box: Box }[] = [];
    // the hotbar sits at the bottom of the screen, and moves into the inventory's top row when it opens
    const hotY = open ? I.y : L.hotbarY;
    // (with the inventory open its top row is always the first 10 slots; closed, the bar shows the
    // row picked with the arrows)
    const hs = open ? 0 : hotbarStart;
    for (let i = 0; i < 10; i++) slots.push({ box: ubox((i - 4.5) * L.slotStep, hotY, L.slotSize, L.slotSize), kind: "hotbar", index: i, item: invSlots[hs + i]?.id ?? null, slot: hs + i });
    if (!open && prefs.arrows) {
      // the row arrows left of the bar
      const S = L.hotbarSwap;
      slots.push({ box: ubox(S.x, S.upMarkY, S.markW, S.markH), kind: "hotbarArrow", index: 0, item: null });
      slots.push({ box: ubox(S.x, S.downMarkY, S.markW, S.markH), kind: "hotbarArrow", index: 1, item: null });
    }
    // the key hints in the bottom-right corner (clickable like the game's)
    for (const h of keyHints()) slots.push({ box: h.box, kind: "hint", index: h.index, item: null });
    let craftPanel: Box | null = null, craftTitleBox: Box | null = null;
    const craftWins: { panel: Box; title: Box; text: string }[] = [];
    if (open) {
      panels.push({ key: "invPanel", box: ubox(0, I.y, I.w, I.topRowH) });
      const grow = worn.length * (L.slotStep + 0.125);
      panels.push({ key: "invPanel", box: ubox(0, I.y + I.bodyDy - grow / 2, I.w, I.bodyH + grow) });
      worn.forEach((p, n) => {
        const d = pouchAt(p)!;
        for (let j = 0; j < d.size; j++) {
          const slot = POUCH_IN + p * POUCH_STEP + j;
          // laid out on the bag's 10 columns, so a short pouch starts at the left
          // [decompiled: InventoryUI.GetSideStartPosition(visibleColumns), the pouch handler's sizeX is the player's 10]
          slots.push({ box: ubox((j - 4.5) * L.slotStep,I.y + rowY(n + 1), L.slotSize, L.slotSize), kind: "inv", index: slot, item: invSlots[slot]?.id ?? null, slot, fill: d.fill });
        }
      });
      if (charShown()) {
        // the pouch button beside the bag slot, and its window [data: Main Manager > PouchSlots]
        if (charTabNow() === 0) slots.push({ box: ubox(6.5625, 2.5, 1, 1), kind: "pouchButton", index: 0, item: null });
        if (pouchOpen) {
          panels.push({ key: "invPanel", box: ubox(10, 2.5, 5.75, 1.625) });
          for (let p = 0; p < 4; p++) slots.push({ box: ubox(7.9375 + p * 1.375, 2.5, L.slotSize, L.slotSize), kind: "inv", index: POUCH_FIRST + p, item: invSlots[POUCH_FIRST + p]?.id ?? null, slot: POUCH_FIRST + p });
        }
      }
      for (let n = 0; n < I.rows * 10; n++) {
        const y = I.y + I.firstRowDy - Math.floor(n / 10) * L.slotStep;
        slots.push({ box: ubox(((n % 10) - 4.5) * L.slotStep, y, L.slotSize, L.slotSize), kind: "inv", index: n, item: (invSlots[10 + n]?.id) ?? null, slot: 10 + n });
      }
      // the character window's equipment slots: helm, chest, pants, necklace, two rings, offhand,
      // lantern, bag and pet
      // (an open chest hides the character window and the crafting window [decompiled:
      // UIManager.OnPlayerInventoryOpen])
      const C = L.character;
      if (charShown()) {
        C.tabs.forEach((t, j) => { if (j < 2 || soulsKnown()) slots.push({ box: ubox(t.x, 6.5, 1, 1), kind: "charTab", index: j, item: null }); });
        if (charTabNow() === 2) SOULS.forEach((s, j) => slots.push({ box: ubox(s.x, s.y, s.slot[2] / 16, s.slot[2] / 16), kind: "soul", index: j, item: null }));
        if (skillsOpen) SKILL_LIST.forEach((_, j) => slots.push({ box: ubox(4.25 + ((j % 3) - 1) * 1.6875, 5.3125 - Math.floor(j / 3) * 1.1875, 1.5, 1.125), kind: "skill", index: j, item: null }));
      }
      if (charShown() && charTabNow() === 0) C.slots.forEach((s, j) => slots.push({ box: ubox(s.x, s.y, L.slotSize, L.slotSize), kind: "equip", index: j,
        item: invSlots[EQUIP_FIRST + j]?.id ?? null, slot: EQUIP_FIRST + j }));
      if (treeShown()) {
        panels.push({ key: "panel", box: ubox(TW.x, 6.1875 - TW.h / 2, 5.25, TW.h) });
        TW.at.forEach(([x, y], j) => slots.push({ box: ubox(TW.x + x, y, 1.125, 1.125), kind: "skillTalent", index: j, item: null }));
        slots.push({ box: ubox(TW.x, -2.6875, 2.5, 0.875), kind: "skillReset", index: 0, item: null });
      }
      // the pet window beside it [data: Main Manager PetTalentsWindow at (9.6875, 3); decompiled: PositionUIElements]
      if (charShown() && charTabNow() === 0) {
        slots.push({ box: ubox(6.5938, 1.125, 0.4375, 1.25), kind: "petOpen", index: 0, item: null });
        if (petInfoOpen && petStack()) {
          panels.push({ key: "panel", box: ubox(PW.x, 6.1875 - PW.h / 2, 5.25, PW.h) }, { key: "panel", box: ubox(PW.x, 6.3795, 2.75, 0.75) });
          slots.push({ box: ubox(PW.x, 5.4375, 4.5, 1), kind: "petName", index: 0, item: null });
          for (let j = 0; j < 9; j++) slots.push({ box: ubox(PW.x + ((j % 3) - 1) * 1.375, 3.75 - Math.floor(j / 3) * 1.375, 1.125, 1.125), kind: "petTalent", index: j, item: null });
          slots.push({ box: ubox(PW.x, -0.25, 2.625, 0.875), kind: "petReset", index: 0, item: null });
        }
      }
      slots.push({ box: ubox(L.trash.bg.x, L.trash.slotY, L.slotSize, L.slotSize), kind: "trash", index: 0, item: trashStack?.id ?? null });
      // the can itself (16x16 px) is the button that destroys what's in the slot
      slots.push({ box: ubox(L.trash.bg.x, L.trash.iconY, 1, 1), kind: "trashCan", index: 0, item: null });
      for (let j = 0; j < 4; j++) slots.push({ box: ubox(I.buttonsX, I.y + I.buttonsDy - j * I.buttonStep, 1, 1), kind: "button", index: j, item: null });
    }
    const cs = open ? chestSlots() : null;
    if (cs) {
      // ChestInventoryUI at (0, 2.5): the chest's sizeX x sizeY slots 1.375 apart centred on it
      // (6x3 for a chest, 12x3 for the Glurch chest), the panel sized to the grid plus padding
      // (0.25, 0.375), Sort and Quick stack buttons right of the grid
      // [data: Main Manager ChestInventoryUI; decompiled: InventoryUI.UpdateContainerSize]
      const kind = chestKind();
      const sp = 1.375, cols = kind.cols, rows = Math.ceil(kind.slots / cols), cy = 2.5;
      panels.push({ key: "panel", box: ubox(0, cy, cols * sp + 0.25, rows * sp + 0.375) });
      for (let k = 0; k < kind.slots; k++) {
        const x = ((k % cols) - (cols - 1) / 2) * sp, y = cy + ((rows - 1) / 2 - Math.floor(k / cols)) * sp;
        slots.push({ box: ubox(x, y, L.slotSize, L.slotSize), kind: "chest", index: k, item: cs[k]?.id ?? null });
      }
      const bx = ((cols - 1) / 2) * sp + 1.5;
      if (openChest && HOLDER_OF[peekTile(openChest[0], openChest[1])]) return { open, slots, panels, craftPanel, craftTitleBox, craftWins }; // [guess: nothing to sort on a table]
      slots.push({ box: ubox(bx, cy - 0.0625, 1, 1), kind: "chestButton", index: 0, item: null });
      slots.push({ box: ubox(bx, cy - 1.3125, 1, 1), kind: "chestButton", index: 1, item: null });
      return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
    }
    if (open && openDresser) {
      // [data: VanityUI 3 x 1; approximation: where its window sits, and that it has no picture of you]
      panels.push({ key: "panel", box: ubox(0, 2.5, 4.375, 1.75) });
      for (let j = 0; j < 3; j++) slots.push({ box: ubox((j - 1) * 1.375, 2.5, L.slotSize, L.slotSize), kind: "vanity", index: j, item: vanity[j]?.id || null });
      return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
    }
    if (open && openCow) {
      // [data: Main Manager CattleUI at (0, 2.25); approximation: where the slot for what it gives sits]
      const info = CATTLE[cattleOid(openCow.kind)!];
      panels.push({ key: "cBg", box: ubox(0, 2.375, 5.75, 4.375) }, { key: "cowTop", box: ubox(0, 3.8125, 5.75, 1.5) }, { key: "cowTitle", box: ubox(0, 4.7545, 2.75, 0.875) });
      slots.push({ box: ubox(0, 3.75, 4.875, 1), kind: "cowName", index: 0, item: null });
      if (info.baby) slots.push({ box: ubox(3.625, 3.8125, 1.125, 1.125), kind: "cowBreed", index: 0, item: null });
      if (info.gives) slots.push({ box: ubox(3.75, 2.25, L.slotSize, L.slotSize), kind: "cowMake", index: 0, item: ITEM_OF_OID[info.gives] ?? null });
      return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
    }
    if (open && openNet) {
      const f = fontFor(5), text = "Fishing Net"; // [approximation: the window's own size]
      craftWins.push({ panel: ubox(0, 2.5, 3.3, 3.3), text, title: ubox(0, 4.35, f ? (textWidth(f, text) + 8) / 16 : 4, 0.75) });
      craftPanel = craftWins[0].panel; craftTitleBox = craftWins[0].title;
      for (let k = 0; k < NET.slots; k++) slots.push({ box: ubox(((k % 2) - 0.5) * 1.375, 2.5 + (0.5 - Math.floor(k / 2)) * 1.375, L.slotSize, L.slotSize), kind: "net", index: k, item: openNet.slots[k]?.id ?? null });
      return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
    }
    if (open && shop) {
      // [data: Main Manager SellUI / BuyUI: backgrounds 4.59375 x 4.625, titles 2.5 above, slots 1.375 apart; decompiled: BuyInventoryUI 3 x 3,
      // SellInventoryUI 3 x 2]
      const f = fontFor(5);
      for (const [text, x, tx] of [["Buy", -2.53125, -2.5], ["Sell", 2.46875, 2.503]] as const)
        craftWins.push({ panel: ubox(x, 2.5, 4.59375, 4.625), text, title: ubox(tx, 5, f ? (textWidth(f, text) + 8) / 16 : 2.994, 0.75) });
      craftPanel = craftWins[0].panel; craftTitleBox = craftWins[0].title;
      for (let k = 0; k < 9; k++) slots.push({ box: ubox(-2.5 + ((k % 3) - 1) * 1.375, 2.5 + (1 - Math.floor(k / 3)) * 1.375, L.slotSize, L.slotSize), kind: "buy", index: k, item: shop.stock[k]?.id ?? null });
      for (let k = 0; k < 6; k++) slots.push({ box: ubox(2.5 + ((k % 3) - 1) * 1.375, 3.1875 + (0.5 - Math.floor(k / 3)) * 1.375, L.slotSize, L.slotSize), kind: "sell", index: k, item: sellSlots[k]?.id ?? null });
      slots.push({ box: ubox(2.4375, 1.125, 2.625, 1), kind: "sellButton", index: 0, item: null });
      return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
    }
    if (optionsShown()) {
      const C = L.creative, O = C.options, ol = optionLayout();
      panels.push({ key: "cOptions", box: ubox(O.x, O.top - ol.h / 2, O.w, ol.h) });
      ol.buttons.forEach((b, i) => slots.push({ box: ubox(O.x, b.y, b.w, b.h), kind: "cOpt", index: i, item: null }));
      if (!browser.hidden) {
        panels.push({ key: "cBg", box: ubox(C.bg.x, C.bg.y, C.bg.w, C.bg.h) }, { key: "cSubBg", box: ubox(C.sub.x, C.sub.y, C.sub.w, C.sub.h) }, { key: "cCatBg", box: ubox(C.cat.x, C.cat.y, C.cat.w, C.cat.h) });
        for (let col = 0; col < 2; col++) {
          const n = col ? CREATIVE_CATS[browser.cat][1].length : CREATIVE_CATS.length;
          for (let r = 0; r < C.tabRows && r + browser.scroll[col] < n; r++)
            slots.push({ box: ubox(C.tabX[col], C.tabY - r * C.tabStep, 1, 1), kind: col ? "cSub" : "cCat", index: r + browser.scroll[col], item: null });
        }
        const list = browserItems(), first = browser.scroll[2] * C.cols;
        for (let k = 0; k < C.cols * C.rows && first + k < list.length; k++)
          slots.push({ box: ubox(C.itemX + ((k % C.cols) - (C.cols - 1) / 2) * C.step, C.itemY - Math.floor(k / C.cols) * C.step, L.slotSize, L.slotSize), kind: "cItem", index: first + k, item: list[first + k] });
        C.arrows.forEach((a, col) => slots.push({ box: ubox(a.x, a.up, 0.6, 0.4), kind: "cArrow", index: col * 2, item: null }, { box: ubox(a.x, a.down, 0.6, 0.4), kind: "cArrow", index: col * 2 + 1, item: null }));
        return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
      }
    }
    if (craftOpen || invOpen) {
      // Like the game, the crafting window opens with the inventory and lists only what the current station makes (the bare-hand
      // list when no station is near): a 3-wide grid at the left above the bag, its "Crafting"
      // title tab on top (placement from the real game's footage).
      // (the cooking pot lists only the meals you have the ingredients for)
      const st = craftStation();
      if (st === "upgradeforge") {
        const S = UPGRADE_UI, it = upSlot[0]?.id ?? null;
        for (const b of [S.panel, S.title]) panels.push({ key: b === S.panel ? "upPanel" : "salvPanel", box: ubox(b.x, b.y, b.w, b.h) });
        slots.push({ box: ubox(S.slot.x, S.slot.y, L.slotSize, L.slotSize), kind: "upgrade", index: 0, item: it });
        if (upNeeds()) slots.push({ box: ubox(S.preview.x, S.preview.y, S.preview.s, S.preview.s), kind: "upPreview", index: 0, item: it });
        slots.push({ box: ubox(S.button.x, S.button.y, S.button.w, S.button.h), kind: "upButton", index: 0, item: null });
        return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
      }
      if (st === "salvage") {
        // the station's own window instead of a recipe list
        const S = SALVAGE_UI;
        panels.push({ key: "salvPanel", box: ubox(S.panel.x, S.panel.y, S.panel.w, S.panel.h) });
        panels.push({ key: "salvPanel", box: ubox(S.title.x, S.title.y, S.title.w, S.title.h) });
        panels.push({ key: "salvPanel", box: ubox(S.repairPanel.x, S.repairPanel.y, S.repairPanel.w, S.repairPanel.h) });
        panels.push({ key: "salvPanel", box: ubox(S.repairTitle.x, S.repairTitle.y, S.repairTitle.w, S.repairTitle.h) });
        for (let k = 0; k < 6; k++) {
          const x = S.rootX + ((k % 3) - 1) * S.spread, y = S.rootY + S.spread / 2 - Math.floor(k / 3) * S.spread;
          slots.push({ box: ubox(x, y, L.slotSize, L.slotSize), kind: "salvage", index: k, item: salvageSlots[k]?.id ?? null });
        }
        slots.push({ box: ubox(S.button.x, S.button.y, S.button.w, S.button.h), kind: "salvButton", index: 0, item: null });
        slots.push({ box: ubox(S.repairToggle.x, S.repairToggle.y, 1, 1), kind: "repairToggle", index: 0, item: null });
        slots.push({ box: ubox(S.reinforceToggle.x, S.reinforceToggle.y, 1, 1), kind: "repairToggle", index: 1, item: null });
        return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
      }
      if (st === "cookingpot") {
        // [data: CookingCraftingUI at y 2, its title 2.0045 above, the dish at x 1.125; approximation: the two ingredients one above
        // the other at the left, 1.4825 apart (spread)]
        const pot = potSlots(), f = fontFor(5);
        const title = ubox(0, 4.0045, f ? (textWidth(f, "Cooking") + 8) / 16 : 2.994, 0.75);
        craftWins.push({ panel: ubox(-0.03125, 2, 4.6875, 3.25), title, text: "Cooking" });
        craftPanel = craftWins[0].panel; craftTitleBox = title;
        ([[-1.125, 2.74], [-1.125, 1.26], [1.125, 2.0625]] as const).forEach(([x, y], k) => slots.push({ box: ubox(x, y, L.slotSize, L.slotSize), kind: "pot", index: k, item: pot?.[k]?.id ?? null }));
        return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
      }
      const tab = st === "seasonalmerchant" ? SEASON_TABS[Math.max(0, seasonTab)] : null;
      const list = RECIPES.map((r, i) => [r, i] as const).filter(([r]) => r.station === st && (!tab || (r.slot! >= tab.from && r.slot! <= tab.to)))
        .map(([r, i], n) => [r, i, (r.slot ?? n) - (tab?.from ?? 0)] as const);
      // [decompiled: SimpleCraftingUIContainer.ShowCraftingUI / UpdatePosition, RecipesUI.ShowContainerUI; data: Main
      // Manager > SimpleCraftingUIContainer]: one window per 6 recipes (3 x 2 slots, 1.42 apart, laid out from the
      // top left), windows 5 apart and centred on the container, which sits 4.625 left while the character window
      // shows. The title box fits its text plus 8 pixels [data: paddingPixels; decompiled: SmallTitleUIBackground]. Each window's background is 4.6875 x 3.25 with its title 1.817 above.
      const C = L.craft;
      const rootX = charShown() ? C.rootX : 0;
      const nWin = Math.max(1, Math.ceil((Math.max(-1, ...list.map(([, , n]) => n)) + 1) / 6));
      if (smeltSlots()) {
        // recipes in one row above, the two slots and the arrow below, wider with more than three recipes [data: as smeltSlots;
        // decompiled: ProcessResourcesCraftingUI.ShowCraftingUI; approximation: the row's spread is the crafting window's]
        // the incubator shows no recipes, only the slots, 0.625 higher [data: EggIncubator.prefab hideRecipes]
        const c = smeltSlots()!, bare = st === "incubator", w = C.bgW + (bare ? 0 : Math.max(0, list.length - 3) * C.spread), x0 = charShown() ? Math.min(rootX, -0.35 - w / 2) : rootX, text = STATION_TITLES[st]?.[0] ?? "Smelting", f = fontFor(5);
        craftWins.push({ panel: ubox(x0 + C.bgDx, C.y, w, C.bgH), text, title: ubox(x0 + C.titleDx, C.y + C.titleDy, f ? (textWidth(f, text) + 8) / 16 : C.titleW, C.titleH) });
        craftPanel = craftWins[0].panel; craftTitleBox = craftWins[0].title;
        if (!bare) list.forEach(([rec, i], n) => slots.push({ box: ubox(x0 + (n - (list.length - 1) / 2) * C.spread, C.y + 0.75, L.slotSize, L.slotSize), kind: "recipe", index: i, item: rec.id }));
        [-1.0625, 1.0625].forEach((x, k) => slots.push({ box: ubox(x0 + x, C.y - (bare ? 0 : 0.625), L.slotSize, L.slotSize), kind: "smelt", index: k, item: c[k]?.id ?? null }));
        return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
      }
      for (let wi = 0; wi < nWin; wi++) {
        const wx = rootX + (nWin - 1) * -2.5 + wi * C.windowSpacing;
        const text = STATION_TITLES[st]?.[wi] ?? "Crafting", f = fontFor(5);
        craftWins.push({ panel: ubox(wx + C.bgDx, C.y, C.bgW, C.bgH), text, title: ubox(wx + C.titleDx, C.y + C.titleDy, f ? (textWidth(f, text) + 8) / 16 : C.titleW, C.titleH) });
      }
      craftPanel = craftWins[0].panel; craftTitleBox = craftWins[0].title;
      // the switch between the seasons at the left: its picture, up for the next one and down for the last [data: CraftingCategoryNavigationUI, 1.75 up]
      if (tab) { const nx = rootX - 0.3125 - 2.5 * nWin; [[1.8125, 2], [2.75, 0], [0.9375, 1]].forEach(([y, k]) => slots.push({ box: k === 2 ? ubox(nx, y, 0.875, 0.875) : ubox(nx, y, 1, 1), kind: "seasonTab", index: k, item: null })); }
      list.forEach(([rec, i, n]) => {
        const wi = Math.floor(n / 6), k = n % 6;
        const wx = rootX + (nWin - 1) * -2.5 + wi * C.windowSpacing;
        const x = wx + (k % 3 - 1) * C.spread;
        const y = C.y + C.spread / 2 - Math.floor(k / 3) * C.spread;
        slots.push({ box: ubox(x, y, L.slotSize, L.slotSize), kind: "recipe", index: i, item: rec.id });
      });
    }
    return { open, slots, panels, craftPanel, craftTitleBox, craftWins };
  }
  const uiOverMouse = () => {
    const lay = uiLayout();
    if (lay.slots.some((sl) => (sl.kind === "hint" || sl.kind === "hotbarArrow") && inBox(sl.box, mouse.x, mouse.y))) return true;
    if (!lay.open) return false;
    return lay.panels.some((p) => inBox(p.box, mouse.x, mouse.y)) || lay.craftWins.some((cw) => inBox(cw.panel, mouse.x, mouse.y) || inBox(cw.title, mouse.x, mouse.y)) || lay.slots.some((sl) => inBox(sl.box, mouse.x, mouse.y));
  };
  // Text drawn over the UI: stack counts, hotkey numbers, the crafting title and hover tooltips
  // All of it uses the game's pixel fonts at the UI's whole-number pixel scale. The size argument
  // (in UI pixels) picks the face: up to 5 is the tiny font the game uses for stack counts
  // (thinTiny), 6 is the small one, bigger is bold.
  const uiTextGfx = new Graphics();
  let countUsed = 0;
  const fontFor = (sizePx: number) => (sizePx <= 5 ? fonts.tiny : sizePx <= 6 ? fonts.small : fonts.boldSmall) ?? fonts.small ?? fonts.tiny;
  const uiText = (str: string, x: number, y: number, size: number, anchorX = 1, anchorY = 0.5, color = 0xffffff) => {
    const K = uiK();
    const f = fontFor(Math.round(size / K));
    if (f) drawText(uiTextGfx, f, str, x, y, K, color, anchorX, anchorY);
    countUsed++;
  };
  // the old hand-made panels are no longer shown; kept only so nothing else breaks
  const craftUI = new Container();
  craftUI.visible = false;
  app.stage.addChild(uiTextGfx);
  // what fades when you die, and the black over everything
  const hudParts: Container[] = [hud, mini, statsText, ...slotIcons, ...slotNums, ...slotCounts, castBar, castFlash, castFill, uiTextGfx];
  const fadeSpr = new Sprite(Texture.WHITE);
  fadeSpr.tint = 0x000000;
  fadeSpr.visible = false;
  app.stage.addChild(fadeSpr);
  // the game's own mouse pointer replaces the system one over the game; its tip is at the mouse
  // and it dims while a mouse button is held [decompiled: UIMouse mouseDownColor = white x 0.7]
  const pointerSpr = new Sprite();
  pointerSpr.visible = false;
  app.stage.addChild(pointerSpr);
  if (pointerTex) {
    pointerSpr.texture = pointerTex;
    // (Pixi sets the canvas cursor itself, so its default style is changed too)
    app.renderer.events.cursorStyles.default = "none";
    app.renderer.events.cursorStyles.pointer = "none";
    app.canvas.style.cursor = "none";
  }

  // ----- State -----

  let craftOpen = false;
  let cooldown = 0;
  let saveTimer = 0;
  let needsSave = false;
  let clock = 0;
  let walkClock = 0;
  let facing: "down" | "up" | "side" = "down";
  let prevFaceKey = "", wasMoving = false, reorientT = 1;
  const WALK_REORIENT_DELAY = 1 / 15;

  // Stations: recipes that need one only work while you stand within a few tiles of it
  const STATION_TILE: Record<Station, number> = { hand: AIR, workbench: WORKBENCH, copperbench: COPPERBENCH, anvil: ANVIL, furnace: FURNACE, tinbench: TINBENCH,
    cookingpot: COOKINGPOT, alchemy: ALCHEMY, salvage: SALVAGE, tinanvil: TINANVIL, glurchstatue: AIR, ghormstatue: AIR, hivestatue: AIR, glasssmelter: GLASS_SMELTER, glassbench: GLASS_BENCH };
  for (const [st, o] of Object.entries(STATION_INFO)) if (o.tile !== undefined) STATION_TILE[st] = o.tile;
  const STATION_NAME: Record<Station, string> = { hand: "", workbench: "Basic workbench", copperbench: "Copper workbench", anvil: "Copper anvil", furnace: "Furnace", tinbench: "Tin workbench",
    cookingpot: "Cooking pot", alchemy: "Alchemy table", salvage: "Salvage and Repair Station", tinanvil: "Tin Anvil", glurchstatue: "Glurch Statue", ghormstatue: "Ghorm Statue", hivestatue: "Hive Mother Statue", glasssmelter: "Glass Smelter", glassbench: "Glass Workbench" };
  for (const [st, o] of Object.entries(STATION_INFO)) STATION_NAME[st] ??= o.name;
  // each window's title [data: CraftingBuilding defaultUISettings / buildingSpecificUISettings titles; English text]
  const STATION_TITLES: Partial<Record<Station, string[]>> = { workbench: ["Gear", "Crafting", "Base"], copperbench: ["Gear", "Crafting", "Base"], tinbench: ["Gear", "Crafting", "Base"],
    anvil: ["Equipment", "Weapons"], tinanvil: ["Equipment", "Weapons"], alchemy: ["Potions", "Explosions", "Grenades"], glassbench: ["Base", "Base", "Base"],
    furnace: ["Smelting"], glasssmelter: ["Smelting"], cookingpot: Array(8).fill("Cooking"), glurchstatue: ["Glurch Statue"], ghormstatue: ["Ghorm Statue"], hivestatue: ["Hive Mother Statue"] };
  for (const [st, o] of Object.entries(STATION_INFO)) STATION_TITLES[st] ??= o.titles;
  // the nearest tile of a kind within the station range (3 tiles each way), or null
  const nearestTileOf = (tile: number): [number, number] | null => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (upright(peekTile(ptx + dx, pty + dy)) === tile && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = [ptx + dx, pty + dy]; }
    return best;
  };
  // the start room statue you stand by (within the station range), if any
  const nearStatue = (): StatueObj | null => {
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE;
    let best: StatueObj | null = null, bd = 3.5;
    for (const s of statues) { const d = Math.hypot(px - (s.tx + 1), py - (s.ty + 0.5)); if (d < bd) { bd = d; best = s; } }
    return best;
  };
  // the nearest tile of a station you can reach (the same 3 tiles each way as nearStation)
  const stationAt = (st: Station) => {
    if (st === "seasonalmerchant") { const m = merchants.find((q) => q.seasonal); return m && { x: Math.floor(m.x), y: Math.floor(m.y) }; }
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    let best: { x: number; y: number } | undefined, bd = Infinity;
    if (viaStation && stationUse && upright(peekTile(stationUse[0], stationUse[1])) === STATION_TILE[st as Exclude<Station, "hand">] && Math.max(Math.abs(stationUse[0] - ptx), Math.abs(stationUse[1] - pty)) <= 3) return { x: stationUse[0], y: stationUse[1] };
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d < bd && upright(peekTile(ptx + dx, pty + dy)) === STATION_TILE[st]) { bd = d; best = { x: ptx + dx, y: pty + dy }; }
      }
    return best;
  };
  const nearStation = (st: Station) => {
    if (st === "hand") return true;
    // a statue crafts only with its crystal in [decompiled: BossStatueRecipeSlotUI]
    if (STATUE_STATIONS.has(st)) { const s = nearStatue(); return !!s && s.station === st && statueOn(s); }
    if (st === "seasonalmerchant") return merchants.some((m) => m.seasonal && Math.hypot(m.x - (P.x + P.w / 2) / TILE, m.y - (P.y + P.h / 2) / TILE) <= TALK_REACH + 1);
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (upright(peekTile(ptx + dx, pty + dy)) === STATION_TILE[st]) return true;
    return false;
  };
  // ===== The Core, once all three crystals are in [decompiled: TheCore] =====
  // It wakes as the third statue finishes loading up. E by it goes through what it has to say; after that it can give a
  // hint, and you may lower the Great Wall. Until then it only needs energy.
  const coreSay = { text: "", t: 0 };
  const hintsSaid: Record<string, number> = {};
  const titanBeaten = (id: string) => souls.has(id) || !!bossList.find((b) => b.id === id)?.dead;
  // the statue rooms the Core has shown you
  const SHRINE_NAMES: Record<string, string> = { NatureStatueRoom: "Azeos Statue", SeaStatueRoom: "Omoroth Statue", DesertStatueRoom: "Ra-Akar Statue", CrystalStatueRoom: "Hydra Statue" };
  const mapPins = () => [...bossList.filter((b) => mapMarks.has(b.id)).map((b) => ({ id: b.id, x: b.x, y: b.y, name: MARK_ART[b.id]?.[2] ?? b.name, color: 0xff4a3a })),
    ...Object.entries(ECHO_MAPS).flatMap(([id, e]) => (mapMarks.has(id) ? bossSites().filter((s) => s.key === e.site).map((s) => ({ id, x: s.x, y: s.y, name: e.name, color: 0xc9a0ff })) : [])),
    ...(Object.keys(SHRINE_NAMES).some((k) => mapMarks.has(`shrine:${k}`)) ? bossSites().filter((s) => mapMarks.has(`shrine:${s.key}`)).map((s) => ({ id: `shrine:${s.key}`, x: s.x, y: s.y, name: SHRINE_NAMES[s.key] ?? "Statue", color: 0x7fd8ff })) : [])];
  const statuesDone = () => statues.filter((s) => statueOn(s) && s.glow >= 0.5 + STATUE_GLOW_SECONDS).length;
  const coreAwake = () => statuesDone() >= 3;
  const nearCore = () => !CREATIVE && Math.hypot((P.x + P.w / 2) / TILE - 0.5, (P.y + P.h / 2) / TILE + 2) < 4;
  // With all the souls it tells you, once, what they are for, then where the Core Commander's meteor lies, which goes on your map;
  // with the Commander dead it sends you home [decompiled: TheCore; its words: I2Languages, ours without it]
  const FINAL_WORDS = ["You did what could not be done.", "Only many hearts as one can hold such power.", "Now we can mend what was broken.", "Come to where we first took root.", "This device has done its work."];
  const lastTalk = () => {
    if (!wallIsDown || !SOULS.every((s) => souls.has(s.id))) return "";
    if (bossList.find((b) => b.id === "commander")?.dead ?? !!bossSaves.commander?.dead) { if (ended) return afterwards(); void goHome(); return ""; }
    const n = coreTalk - CORE_WAKES.length;
    if (n < FINAL_WORDS.length) { coreTalk++; return wrapText(say(`TheCore/CoreCoreBossSentence${n + 1}`, FINAL_WORDS[n]).replace(/\*/g, "")); }
    const to = bossSites().find((s) => s.key === "CrystalMeteorScene"), k = hintsSaid.commander ?? 0;
    hintsSaid.commander = k + 1;
    wakeLate("commander"); mapMarks.add("commander");
    return wrapText(k % 2 ? say("TheCore/CoreCoreBossDesertHint2", "...find us where this world began...") : say("TheCore/CoreCoreBossDesertHint1", "...come to us, far to the {0}...", to ? wayTo(to.x, to.y + 2) : "south"));
  };
  // after the ending it talks of the queen in the Passage, then of the machine [data: TheCore giantCicadaStrings, robotBossStrings], a line at a time
  const afterwards = () => {
    for (const [id, term, count, ours] of [["nimruza", "GiantCicadaHint", 5, "Something still stirs below the sands. A queen."], ["sahabar", "RobotBossHint", 4, "One machine still waits for its orders."]] as const) {
      if (bossList.find((q) => q.id === id)?.dead ?? !!bossSaves[id]?.dead) continue;
      const k = hintsSaid[id] ?? 0; hintsSaid[id] = k + 1;
      return wrapText(say(`TheCore/${term}${(k % count) + 1}`, ours).replace(/\*/g, "")); // (a star is a pause)
    }
    return "";
  };
  let leaving = false;
  const goHome = async () => {
    if (leaving) return;
    leaving = paused = ended = true; // (the game stands still behind the pictures)
    mouse.left = mouse.right = false; keys.clear();
    await writeSave();
    if (await playEnding(assets)) quitToMenu();
    else { leaving = paused = false; emote("CoreEnding", ["The Core hums. (The ending's pictures are missing: pick your game folder again)"]); ended = false; await writeSave(); }
  };
  const useCore = () => {
    if (!coreAwake()) { emote("ObjectNeedsEnergy", ["It needs energy"]); play("playerInteractWithInactiveCore", 0.6); return; }
    // (E while it's still talking finishes the line first)
    if (coreSay.text && coreSay.t * 30 < coreSay.text.length) { coreSay.t = coreSay.text.length / 30; return; }
    const said = coreTalk;
    if (said < CORE_WAKES.length) { coreTalk++; coreSay.text = wrapText(CORE_WAKES[said]); }
    else {
      // about the next titan; its statue goes on your map
      const a = coreAdvice(wallIsDown, (id) => titanBeaten(id), (id) => souls.has(id));
      if (!a) coreSay.text = lastTalk();
      else {
        const n = hintsSaid[a.key] ?? 0, sites = bossSites(), to = sites.find((s) => s.key === a.toward);
        hintsSaid[a.key] = n + 1;
        coreSay.text = wrapText(a.lines[n % a.lines.length].replace("{0}", to ? wayTo(to.x, to.y + 2) : "far"));
        if (a.where && sites.some((s) => s.key === a.where)) mapMarks.add(`shrine:${a.where}`);
      }
    }
    coreSay.t = 0;
    needsSave = true;
  };
  // ----- the Great Wall -----
  let lowering = -1, wallNearT = 0, wallHinted = false, wallDist = Infinity;
  const canLower = () => !wallIsDown && lowering < 0 && coreTalk >= CORE_WAKES.length;
  const useWall = () => {
    if (!canLower() || wallDist > LOWER.reach) return false;
    lowering = 0;
    play("greatWallFalls", 1);
    return true;
  };
  // as it goes down, the tops slide down and the fronts are cut off at the foot, as if they went into the ground
  const sinkWall = (left: number) => {
    const s = GW_FACE.h * (1 - left);
    for (const c of chunks.values()) {
      if (!c.root) continue;
      for (const [i, m] of c.topMeshes) {
        if (m.destroyed) continue;
        const v = (m as unknown as { stands?: Float32Array }).stands;
        if (!v) { if (c.data[i] === GREAT_WALL) m.position.y = c.root.position.y + s; continue; }
        m.vertices = new Float32Array([v[0], v[1] + s, v[2], v[3] + s, v[4], v[5], v[6], v[7]]);
        m.geometry.uvs = new Float32Array([0, 0, 1, 0, 1, left, 0, left]);
      }
    }
  };
  const wallGlow = new Container();
  propEmisLayer.addChild(wallGlow);
  let wallShakeT = 0;
  const wallGlowSprs: MeshSimple[] = [];
  const updateGreatWall = (dt: number) => {
    if (coreSay.text) { coreSay.t += dt; if (coreSay.t > coreSay.text.length / 30 + 6 || !nearCore()) coreSay.text = ""; }
    if (wallIsDown) return;
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE, bx = Math.floor(px), by = Math.floor(py);
    wallDist = Infinity;
    if (canLower()) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (peekTile(bx + i, by + j) === GREAT_WALL) wallDist = Math.min(wallDist, Math.hypot(bx + i + 0.5 - px, by + j + 0.5 - py));
    // after 2.5 s beside it you wonder about touching it [decompiled: Emote PlaceHandOnWall]
    if (wallDist < LOWER.near) { wallNearT += dt; if (wallNearT > LOWER.hintAfter && !wallHinted && wallDist < LOWER.hintWithin) { wallHinted = true; emote("PlaceHandOnWall", ["I should put my hand on it (E)"]); } }
    else { wallNearT = 0; wallHinted = false; }
    if (lowering >= 0) {
      lowering += dt;
      const sh = lowerShake(lowering);
      if (sh > 0 && (wallShakeT -= dt) <= 0) { wallShakeT = 0.2; shakeCamera(0.2, sh, sh); }
      if (lowering > LOWER.shakeFrom) sinkWall(lowerLeft(lowering));
    }
    // its rim lights up as you come close, and more as it goes down
    const glow = lowering >= 0 ? lowerGlow(lowering) : nearGlow(wallDist), sunk = lowering >= 0 ? GW_FACE.h * (1 - lowerLeft(lowering)) : 0, dust = lowering >= 0 ? lowerSmoke(lowering) : 0;
    let n = 0;
    if (glow > 0.01 || dust > 0) {
      const hw = Math.ceil(app.screen.width / (TILE * world.scale.x) / 2) + 1, hh = Math.ceil(app.screen.height / (TILE * world.scale.y) / 2) + 1;
      for (let j = -hh; j <= hh; j++) for (let i = -hw; i <= hw; i++) {
        const tx = bx + i, ty = by + j;
        if (peekTile(tx, ty) !== GREAT_WALL) continue;
        const mask = maskOf((dx, dy) => peekTile(tx + dx, ty + dy) === GREAT_WALL);
        // (its rim runs along the edges only; the top is two tiles up)
        if ((mask & 85) !== 85 && wallArt) {
          const [gx, gy] = topPiece(mask), texture = greatPiece(gx + GLOW_AT[0], gy + GLOW_AT[1], TILE, TILE), at = wallTopVerts(tx, ty, tx * TILE, ty * TILE); // (bent like the top)
          const s = wallGlowSprs[n] ?? wallGlow.addChild(wallGlowSprs[n] = stillMesh({ texture, vertices: at, uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }));
          n++;
          s.texture = texture;
          s.vertices = at;
          s.visible = true; s.blendMode = "add"; s.tint = 0x4a9dff; s.alpha = Math.min(1, glow);
          s.position.y = sunk;
        }
        if (Math.random() < dt * dust) particles.puff("Smoke_Medium", (tx + 0.5) * TILE, (ty + 0.8) * TILE, 1);
      }
    }
    for (let i = n; i < wallGlowSprs.length; i++) wallGlowSprs[i].visible = false;
    if (lowering < LOWER.time) return;
    // it's gone, all the way round
    lowering = -1;
    wallIsDown = true;
    setWallDown(true);
    const gone: [number, number][] = [];
    for (const c of chunks.values())
      c.data.forEach((t, i) => {
        if (t !== GREAT_WALL) return;
        const tx = c.cx * CHUNK + (i % CHUNK), ty = c.cy * CHUNK + Math.floor(i / CHUNK);
        c.data[i] = generate(tx, ty);
        gone.push([tx, ty]);
      });
    for (const [tx, ty] of gone) refreshNear(tx, ty);
    for (const s of wallGlowSprs) s.visible = false;
    needsSave = true;
  };
  // ----- Waypoints and portals (see portals.ts) -----
  const gates = new Map<string, Gate>();
  for (const [x, y, kind, amount] of gateSaves) gates.set(`${x},${y}`, newGate(x, y, kind, amount));
  const coreAt = coreWp as { x: number; y: number; spr: Sprite } | null;
  if (coreAt && !gates.has(`${coreAt.x},${coreAt.y}`)) gates.set(`${coreAt.x},${coreAt.y}`, newGate(coreAt.x, coreAt.y, "core", 1));
  let gateScan = 0, travelFrom: Gate | null = null, gateHover: Gate | null = null;
  let gateSpots: { g: Gate; x: number; y: number }[] = []; // where they are on the map now
  const gateShine = new Map<string, { spr: Sprite; frames: Texture[]; g: Gate }>();
  let coreLit: Sprite | null = null; // its lines' own light
  const glow2 = (g: Gate) => 2 * gateGlow(g);
  const gateNear = (g: Gate, tiles: number) => { const m = middle(g); return Math.hypot(m.x - (P.x + P.w / 2) / TILE, m.y - (P.y + P.h / 2) / TILE) <= tiles; };
  const coreGate = () => (coreAt ? gates.get(`${coreAt.x},${coreAt.y}`) : undefined);
  // E at the Core's waypoint: on it, and not aiming at the Core above it
  const aimsCoreGate = () => { const g = coreGate(); return !!g && gateNear(g, 1.9) && (mouse.y - world.y) / world.scale.y / TILE >= g.y - 2; };
  const useGate = (g: Gate) => {
    play("select", 0.4, 0);
    const what = useAnswer([...gates.values()], g);
    if (what === "alone") emote("NoOtherPortals", ["There's nowhere else to go yet"]);
    else if (what === "charging") emote("NotFullyCharged", [`Still charging up, at ${Math.floor(charge(g) * 100)}%`]);
    else { travelFrom = g; mapOpen = true; invOpen = craftOpen = false; mapTimer = 0; }
  };
  const updateGates = (dt: number) => {
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE;
    if ((gateScan -= dt) <= 0) {
      gateScan = 0.5;
      const cx = Math.floor(px), cy = Math.floor(py);
      for (let ty = cy - 20; ty <= cy + 20; ty++) for (let tx = cx - 28; tx <= cx + 28; tx++) {
        const t = peekTile(tx, ty), k = `${tx},${ty}`, was = gates.get(k);
        if (GATES.has(t)) {
          // the ones the world came with are all but charged, one you put down starts empty [data: initialAmount 358 and 1]
          if (!was) { gates.set(k, newGate(tx, ty, t === PORTAL ? "portal" : "waypoint", generate(tx, ty) === t ? WAITS : 1)); needsSave = true; }
        } else if (was && was.kind !== "core") { gates.delete(k); gateLook.delete(k); needsSave = true; }
      }
      gateSaves = [...gates.values()].map(saveGate);
    }
    for (const g of stepGates([...gates.values()], dt, px, py)) {
      needsSave = true;
      const m = middle(g);
      if (g.kind === "waypoint") { emote("WaypointActivated", ["The waypoint is awake"]); sfxAt("waypointStartup", m.x * TILE, m.y * TILE); }
    }
    for (const [k, g] of gates) {
      const look = isOn(g) ? 8 : Math.floor(charge(g) * 7);
      if (g.kind !== "core" && gateLook.get(k) !== look) { gateLook.set(k, look); refreshAt(g.x, g.y); }
      const m = middle(g), close = Math.hypot(m.x - px, m.y - py) < 30;
      if (isOn(g) && g.kind !== "portal" && g.t >= RISE && g.t - dt < RISE) {
        particles.puff("AncientSparks", m.x * TILE, m.y * TILE, 30);
        particles.puff("EnergyPillarFlash", m.x * TILE, m.y * TILE, 1);
        if (g.kind !== "core") particles.puff("EnergyRipple", m.x * TILE, m.y * TILE, 1);
        sfxAt("waypointActivate", m.x * TILE, m.y * TILE);
      }
      let s = gateShine.get(k);
      const b = envTex[g.kind === "portal" ? "portal_effect.png" : "waypoint_glow.png"];
      if (isOn(g) && close && !s && b) {
        const frames = g.kind !== "portal" ? [b] : Array.from({ length: 9 }, (_, i) => new Texture({ source: b.source, frame: new Rectangle(b.frame.x + (i % 5) * 16, b.frame.y + (i < 5 ? 0 : 25), 16, 25) }));
        const spr = propEmisLayer.addChild(new Sprite(frames[0]));
        spr.anchor.set(0.5);
        if (g.kind === "portal") { spr.tint = 0xa0e6ff; spr.position.set(Math.round(m.x * TILE), Math.round((m.y - 0.59375) * TILE)); }
        else { spr.tint = 0x0041d1; spr.blendMode = "add"; spr.width = spr.height = 5 * TILE; spr.position.set(Math.round(m.x * TILE), Math.round(m.y * TILE)); }
        gateShine.set(k, (s = { spr, frames, g }));
      }
      if (s) {
        // frames 0 to 3 as it opens, then the other five round and round [data: PortalStart 18 a second, PortalLoop 12 a second]
        if (g.kind === "portal") s.spr.texture = s.frames[g.t < 4 / 18 ? Math.floor(g.t * 18) : 4 + (Math.floor(clock * 12) % 5)];
        else { s.spr.alpha = gateGlow(g); if (Math.random() < Math.min(20, 40 * gateGlow(g)) * dt) particles.puff("WayPoint/RisingParticles", (m.x + (Math.random() - 0.5) * 2) * TILE, (m.y + (Math.random() - 0.5) * 2) * TILE, 1); }
      }
      if (g.kind === "core" && coreAt && isOn(g)) {
        const on = envTex["waypoint_core_active.png"], lit = envTex["waypoint_core_active_emissive.png"];
        if (on && coreAt.spr.texture !== on) coreAt.spr.texture = on;
        if (!coreLit && lit) { coreLit = propEmisLayer.addChild(new Sprite(lit)); coreLit.anchor.copyFrom(coreAt.spr.anchor); coreLit.position.copyFrom(coreAt.spr.position); }
        if (coreLit) coreLit.alpha = Math.min(1, glow2(g));
      }
    }
    for (const [k, s] of gateShine) if (gates.get(k) !== s.g || !isOn(s.g) || !gateNear(s.g, 32)) { s.spr.destroy(); gateShine.delete(k); }
    // walking off, or closing the map, ends it [decompiled: Portal.OnLeavePortal]
    if (travelFrom && !mapOpen) travelFrom = null;
    else if (travelFrom && !gateNear(travelFrom, 4)) { travelFrom = null; mapOpen = false; }
  };
  const gateAt = (x: number, y: number) => gateSpots.map((s) => ({ s, d: Math.hypot(s.x - x, s.y - y) })).filter((q) => q.d < 16).sort((a, b) => a.d - b.d)[0]?.s.g ?? null;
  const gateHint = (g: Gate) => (travelFrom === g ? "You are here" : travelFrom ? "Click to go there" : "Use a waypoint or portal to go there");
  // a click on the map: true if it was on one of them
  const travelClick = (x: number, y: number) => {
    const to = gateAt(x, y);
    if (!to) return false;
    if (!travelFrom || travelFrom === to || deathT > 0) { play("denied", 0.7, 0.05, 1.15); return true; }
    const e = exitOf(to), cx = P.x + P.w / 2, cy = P.y + P.h / 2;
    sfxAt("blinkAway", cx, cy); // [guess: no sound of its own is in the data]
    particles.puff("RiftTeleportStart", cx, cy, 1);
    // (walled in on that side: any free tile beside it)
    const spot = [e, ...[[0, -1.5], [0, 1.5], [-2, 0], [2, 0]].map(([dx, dy]) => ({ x: middle(to).x + dx, y: middle(to).y + dy }))].find((q) => !blocksPlayer(Math.floor(q.x), Math.floor(q.y))) ?? e;
    P.x = spot.x * TILE - P.w / 2; P.y = spot.y * TILE - P.h / 2;
    P.kbx = P.kby = 0;
    movePlayer(0, 0);
    particles.puff("RiftTeleportStart", spot.x * TILE, spot.y * TILE, 1);
    travelFrom = null; mapOpen = false; needsSave = true;
    return true;
  };
  // ----- holding up a scanner or the recall idol -----
  let casting: { item: string; t: number; x: number; y: number } | null = null;
  const updateCast = (dt: number) => {
    if (!casting) return;
    const c = CASTS[casting.item];
    // [approximation: letting go of the item or walking off breaks it off]
    if (held() !== casting.item || deathT > 0 || Math.hypot(P.x - casting.x, P.y - casting.y) > 4) { casting = null; return; }
    casting.t += dt;
    if (Math.random() < dt * 20) particles.puff("FireFloaters", P.x + P.w / 2, P.y + P.h / 2, 1, [0, 0.5, 0]);
    if (casting.t < c.time) return;
    if (c.loot !== undefined) {
      // [decompiled: CastingOpenItemResultEvaluationSystem] what is in it falls where you stand
      const x = P.x + P.w / 2, y = P.y + P.h / 2, fx = PRESENT_FX[c.what!];
      if (dropLoot(c.loot, x, y)) {
        useUp(casting.item);
        for (const [p, n] of fx.puffs) particles.puff(p, x, y, n);
        sfxAt(fx.sfx, x, y);
        needsSave = true;
      }
      casting = null;
      return;
    }
    if (c.summon) {
      // [decompiled: Casting.SummonEntity, PugScanServerSystem.SummonEntityJob] only in the Passage, and only while there is none
      wakeLate(c.summon);
      const u = bossList.find((q) => q.id === c.summon) as Urschleim | undefined, at = { x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE };
      if (u && gameBiomeAt(Math.floor(at.x), 1 - Math.floor(at.y)) !== 10) popup("It does nothing here", P.x + P.w / 2, P.y - 12, 0xffffff);
      else if (u && !u.dead) popup(`${u.name} is already out there`, P.x + P.w / 2, P.y - 12, 0xffffff);
      else if (u) { u.call(at); mapMarks.add(u.id); useUp(casting.item); }
    } else if (mapMarks.has(c.scan ?? c.echo ?? "") && !bossList.some((q) => q.id === c.scan && q.dead)) popup("It is already on your map", P.x + P.w / 2, P.y - 12, 0xffffff); // and isn't used up [decompiled: PugScanServerSystem AlreadyExists]
    else if (c.echo) {
      if (bossSites().some((s) => s.key === ECHO_MAPS[c.echo!].site)) { mapMarks.add(c.echo); useUp(casting.item); popup(`${ECHO_MAPS[c.echo].name} is on your map`, P.x + P.w / 2, P.y - 12, 0xffffff); }
      else popup("Nothing answers", P.x + P.w / 2, P.y - 12, 0xffffff);
    } else if (c.scan) {
      wakeLate(c.scan);
      const b = bossList.find((q) => q.id === c.scan);
      if (b instanceof Hydra || b instanceof Worm) b.place();
      if (b) { mapMarks.add(b.id); useUp(casting.item); popup(`${b.name} is on your map`, P.x + P.w / 2, P.y - 12, 0xffffff); }
    } else if (c.combine) {
      if ((inv[casting.item] ?? 0) < COMBINE) popup(`It takes ${COMBINE} of them`, P.x + P.w / 2, P.y - 12, 0xffffff);
      else {
        removeItem(casting.item, COMBINE);
        if (addStack({ id: c.combine, n: 1 }) > 0) throwStack({ id: c.combine, n: 1 });
        popup(`+1 ${labelOf(c.combine)}`, P.x - 10, P.y - 10, 0xffd27a);
      }
    } else if (c.hatch) {
      useUp(casting.item);
      const left = addStack({ id: c.hatch, n: 1 });
      if (left > 0) throwStack({ id: c.hatch, n: 1 });
      particles.puff("SmallWhitePuff", P.x + P.w / 2, P.y + P.h / 2, 12);
      popup(`+1 ${labelOf(c.hatch)}`, P.x - 10, P.y - 10, 0xffd27a);
    } else { P.x = 0.5 * TILE - P.w / 2; P.y = 2.5 * TILE - P.h / 2; play("darkgleam", 1, 0); } // [decompiled: EffectID.TeleportExplosion]
    casting = null;
    needsSave = true;
  };
  // ----- furniture that shows what is in it (see holdersData.ts) -----
  const CHEST_KINDS_IDX = (t: number) => Array.from({ length: CHEST_KINDS[t].slots }, (_, j) => j);
  // a piece of armour as it looks worn: the first cells of its sheet are from the front, the side and behind
  const wornCells = new Map<string, Texture | null>();
  const wornCell = (id: string, col = 0): Texture | undefined => {
    const f = WORN_LOOKS[ITEM_OBJECT[id] ?? ""]?.file, key = `${f}:${col}`;
    if (!f || !assets[f]) return;
    if (!wornCells.has(key)) {
      wornCells.set(key, null);
      void bitmapOf(assets[f]).then((b) => { const t = Texture.from(b); t.source.scaleMode = "nearest"; wornCells.set(key, new Texture({ source: t.source, frame: new Rectangle(col * 26, 0, 26, 26) })); });
    }
    return wornCells.get(key) ?? undefined;
  };
  // the tables' and pedestals' things lie at their spots, a pedestal's helmet slot and a mannequin show armour as worn, and a pot has
  // the ripe plant standing in it [decompiled: Table, Pedestal, Mannequin, Pot]. What lives in a tank or on a pet bed is in updateHolders
  const holderParts = (t: number, tx: number, ty: number): EnvPart[] => {
    const h = HOLDER_OF[t], c = containers.get(`${tx},${ty}`), out: EnvPart[] = [], face = h.show === "clothes" ? faceOf(tx, ty) : 2; // [decompiled: Mannequin.SetDirection]
    if (!c || !h.at) return out;
    c.forEach((s, k) => {
      if (!s) return;
      const head = h.show === "item" && !!h.takes && k === 0, at = head ? h.at![1] : h.at![h.takes && h.show === "item" ? 0 : k];
      if (!at) return;
      const p = { x: at[0], y: at[1], z: at[2], pivot: [0.5, 0.5] as [number, number] };
      if (h.show === "clothes" || head) { const w = wornCell(s.id, face === 2 ? 0 : face === 0 ? 2 : 1); if (w) out.push({ ...p, files: [""], tex: w, flipX: face === 3 }); }
      else if (h.show === "item") { const pic = itemIcons[PET_OF[s.id] ? petIcon(s) : iconKeyOf(s.id)]; if (pic) out.push({ ...p, files: [""], tex: pic }); }
      else if (h.show === "plant") {
        const o = ITEM_OBJECT[s.id] ?? "", art = Object.values(CROP_ART).find((a) => a.oid === POT_PLANT[o]);
        if (art) out.push(...cropParts(art, 3, o.endsWith("Rare")).filter((q) => envTex[q.files[0]]).map((q) => ({ ...q, x: q.x + at[0], y: q.y + at[1], z: q.z + at[2] })));
      }
    });
    if (h.show === "clothes") out.reverse(); // trousers, chest piece, helmet
    return out;
  };
  const holderStage = (t: number, tx: number, ty: number) => {
    const c = containers.get(`${tx},${ty}`);
    return c?.some(Boolean) ? `${c.map((s) => s?.id ?? "").join(",")}:${holderParts(t, tx, ty).length}` : "";
  };
  for (const t of Object.keys(HOLDER_OF).map(Number)) if (ENV_VIEW[t] && HOLDER_OF[t].at && !/fish|critter/.test(HOLDER_OF[t].show ?? ""))
    Object.assign(ENV_VIEW[t], { stage: (tx: number, ty: number) => holderStage(t, tx, ty), extra: (tx: number, ty: number) => holderParts(t, tx, ty) });
  // a sign shows its written picture once something is on it [decompiled: SignText.UpdateSprite]
  if (ENV_VIEW[SIGN]) {
    const [blank, done] = ENV_VIEW[SIGN].parts;
    if (blank && done) ENV_VIEW[SIGN] = { ...ENV_VIEW[SIGN], parts: [], stage: (tx, ty) => (signs.get(`${tx},${ty}`) ? "on" : ""), extra: (tx, ty) => [signs.get(`${tx},${ty}`) ? done : blank] };
  }
  const nearTile = (want: (t: number) => boolean): [number, number] | null => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy < bd && want(peekTile(ptx + dx, pty + dy))) { bd = dx * dx + dy * dy; best = [ptx + dx, pty + dy]; }
    return best;
  };
  // Sitting: you are kept on the seat, may still eat, drink, play music and use what is near, and get up by walking or with E
  // [decompiled: PlayerState.Sitting, PlayerController.CurrentStateAllowInteractions]
  let sitting: { x: number; y: number; tile: number; t: number; go: number } | null = null, seatCheck = true;
  const seatPos = (s: { x: number; y: number; tile: number }): [number, number] => upright(s.tile) === BED ? BED_LIE[faceOf(s.x, s.y)].at.map((v, i) => ((i ? s.y : s.x) + v) * TILE) as [number, number] : [(s.x + 0.5 + SEATS[s.tile][0]) * TILE, (s.y + 0.25) * TILE];
  let bedPush = 0; // seconds you've been walking into a bed (-1: not again until you go another way)
  const seatBlocks = (t: number) => upright(t) === BED || !!PROPS[t]?.blocking;
  const sitDown = (tx: number, ty: number) => {
    if (sitting) return;
    // a bed: it becomes yours, you come back there when you die, and you lie down in it, unless an enemy is within 15 tiles
    // [decompiled: ClaimBedSystem, PlayerState.Sleep] [approximation: also with E or a right click; in the game you only walk into it]
    if (upright(peekTile(tx, ty)) === BED) {
      const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2, R = 15 * TILE;
      if (larvae.some((l) => !isCritter(l.kind) && !cattleOid(l.kind) && !/Mount$/.test(l.kind) && Math.hypot(l.x - pcx, l.y - pcy) <= R)
        || (boss.active && boss.hp > 0 && Math.hypot(boss.x - pcx, boss.y - pcy) <= R)
        || bossList.some((b) => !b.dead && Math.hypot(b.x * TILE - pcx, b.y * TILE - pcy) <= R)) { emote("CannotSleepWhenNearbyEnemies", ["I can't sleep when enemies are nearby"]); return; }
      beds[CHAR_ID] = [tx, ty];
    }
    sitting = { x: tx, y: ty, tile: peekTile(tx, ty), t: 0, go: 0 };
    play("select", 0.4, 0); // [approximation: its sound wasn't found]
    needsSave = true;
  };
  // off it on the side you face [data: leavePosition*]; from one that blocks its whole tile here, to the nearest free tile that way [approximation]
  const standUp = () => {
    const s = sitting!, side = facing === "side" ? playerSpr.scale.x : 0, fy = facing === "down" ? 1 : facing === "up" ? -1 : 0;
    let x = (s.x + 0.5 + SEATS[s.tile][0]) * TILE + side * 3, y = (s.y + 0.5) * TILE + (facing === "up" ? 0 : 5);
    if (seatBlocks(s.tile)) {
      const sx = Math.floor(x / TILE), r = PLAYER_R + 1;
      const free = ([[side, fy], [0, 1], [1, 0], [-1, 0], [0, -1]] as const).map(([dx, dy]) => [sx + dx, s.y + dy]).find(([a, b]) => (a !== sx || b !== s.y) && !blocksPlayer(a, b));
      if (!free) return;
      x = Math.max(free[0] * TILE + r, Math.min((free[0] + 1) * TILE - r, x));
      y = Math.max(free[1] * TILE + r, Math.min((free[1] + 1) * TILE - r, y));
    }
    sitting = null;
    P.x = x - P.w / 2; P.y = y - P.h / 2;
    needsSave = true;
  };
  // E or a right click on a sign writes on it, on a cartography table shows the map [decompiled: SignText.Interact, CartographyTable.Use]
  const useSpecial = (tx: number, ty: number) => {
    const t = peekTile(tx, ty);
    if (t === SIGN) { writing = `${tx},${ty}`; invOpen = craftOpen = mapOpen = false; play("select", 0.4, 0); return true; }
    if (SEATS[t]) { sitDown(tx, ty); return true; }
    // a kart left at the old race tracks: from now on it's one you can drive
    if (t === RUIN_KART) {
      if (riding || mount) return true;
      setTile(tx, ty, AIR);
      const v: Vehicle = { id: "primitivegokart", x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, dir: "D", vx: 0, vy: 0, v: 0, roll: 0 };
      vehicles.push(v);
      enterVehicle(v);
      return true;
    }
    if (t === VENDING) { openVending(tx, ty); return true; }
    if (t === LOCKED_DOOR) {
      const key = ITEM_FROM_OBJECT.PuzzleDoorKey;
      if (!godMode) {
        if (countOf(key) < 1) { emote("locked", [`It needs a ${labelOf(key)}`]); return true; }
        removeItem(key, 1);
      }
      setTile(tx, ty, OPENED_DOOR);
      play("chestUnlock", 0.4, 0); // [decompiled: NonPaintableLockDoor is a LockedChest: EffectID.OpenChest]
      particles.puff("ShinyPuff", (tx + 0.5) * TILE, (ty + 0.5) * TILE, 1, [0, 0.5, 0]);
      needsSave = true;
      return true;
    }
    // switched off for good: the ground can be dug at once, and the emitter goes [decompiled: DisableImmuneZoneSystem, ImmuneZoneEmitter]
    if (EMITTERS[t]) {
      const z = guardZones.get(`${tx},${ty}`);
      if (z && z.off < 0) { z.off = 0; sfxAt("coreBossOrbPowerDown", (tx + 0.5) * TILE, (ty + 0.5) * TILE); }
      return true;
    }
    // it takes a Profane Override and keeps it [data: RobotBossActivatorConsoleEntity; approximation: a window with one slot in the game]
    if (TERMINAL_TILES[t]) { const q = terminalAt(tx, ty, TERMINAL_TILES[t]); if (!q.use()) play("denied", 0.7, 0.05, 1.15); return true; }
    if (t === CRYSTAL_METEOR) { wakeLate("commander"); if (!commander?.touch()) { play("denied", 0.7, 0.05, 1.15); if (!commander?.meteor || commander.state === "none") emote("ObjectNeedsEnergy", ["It needs energy"]); } return true; } // [approximation: the words; the game shows nothing]
    if (t === ROBOT_CONSOLE) {
      const id = ITEM_FROM_OBJECT.RobotBossSummoningItem;
      wakeLate("sahabar");
      if (!robot?.sitting || countOf(id) < 1) { popup(robot?.sitting ? `It needs a ${ITEM_LABEL[id]}` : "Nothing happens", (tx + 0.5) * TILE, (ty - 0.5) * TILE, 0xffffff); play("select", 0.4, 0); return true; }
      useUp(id); setTile(tx, ty, AIR); robot.wake({ x: tx + 0.5, y: ty + 0.5 }); needsSave = true;
      return true;
    }
    if (GATES.has(t)) { const g = gates.get(`${tx},${ty}`); if (g) useGate(g); return !!g; }
    if (t === MAP_TABLE) { mapOpen = !mapOpen; mapTimer = 0; return true; }
    if (upright(t) === DRESSER) { openDresser = [tx, ty]; invOpen = true; craftOpen = viaStation = false; return true; }
    if (t === MIRROR) {
      mirrorOpen = true;
      play("select", 0.4, 0);
      void showMenu(assets, picked.character).then(() => { mirrorOpen = false; dressedIn = "?"; needsSave = true; });
      return true;
    }
    return false;
  };
  // the dresser's three slots: a piece of the right kind, or, empty, a click to show nothing there [decompiled: InventorySlotUI.
  // ToggleVisibilityOfVanitySlot]
  let openDresser: [number, number] | null = null, mirrorOpen = false;
  const vanityClick = (j: number) => {
    const here = vanity[j];
    if (cursorStack ? !fitsSlot(EQUIP_FIRST + j, cursorStack.id) : false) { play("denied", 0.7, 0.05, 1.15); return; }
    if (cursorStack) { const was = here && here.n > 0 ? here : null; vanity[j] = cursorStack; cursorStack = was; }
    else if (!here) vanity[j] = { id: "", n: -1 };
    else { cursorStack = here.n > 0 ? here : null; vanity[j] = null; }
    clickSfx();
    needsSave = true;
  };
  // each plant in a catcher waits for its own critter, one that lives there [decompiled: InventoryUtility.CatchCritter]
  const updateCatcher = (k: string, c: (Stack | null)[], x: number, y: number, dt: number) => c.forEach((s, j) => {
    const key = `${k}:${j}`;
    if (!s || critterItem(s.id)) { catching.delete(key); return; }
    const left = (catching.get(key) ?? CATCH_TIME[0] + Math.random() * (CATCH_TIME[1] - CATCH_TIME[0])) - dt;
    catching.set(key, left);
    if (left > 0) return;
    catching.delete(key);
    const it = ITEM_OF_OID[critterOf(pickCritter(gameBiomeAt(x, 1 - y), groundTileset(x, y), Math.random()))?.oid ?? 0];
    if (!it) return;
    c[j] = { id: it, n: 1 };
    sfxAt("diggingSpotDeath", (x + 1) * TILE, y * TILE);
    particles.puff("LeafDebris", (x + 1) * TILE, y * TILE, 4);
    needsSave = true;
  });
  // a tank's glass is in front of what is in it, the nearest part last [data: Terrarium.prefab, its glass at 0.702]
  for (const t of Object.keys(HOLDER_OF).map(Number)) if (ENV_VIEW[t] && /^(Aquarium|Terrarium)/.test(PROPS[t].name))
    ENV_VIEW[t] = { ...ENV_VIEW[t], parts: [...ENV_VIEW[t].parts.filter((q) => q.flat), ...ENV_VIEW[t].parts.filter((q) => !q.flat).sort((a, b) => b.z - a.z)].map((q) => (/^(terrarium|aquarium)Glass/.test(q.files[0]) ? { ...q, alpha: 0.702 } : q)) };
  const holderShown = new Map<string, string>();
  type Dweller = { id: string; spr: Sprite; x: number; y: number; tx: number; ty: number; wait: number; t: number; left: boolean };
  const dwellers = new Map<string, Dweller>();
  let holderT = 0, holderNear: [string, number, number, number][] = [];
  let holderLights: { x: number; y: number; h: number; r: number; c: number[] }[] = [];
  const updateHolders = (dt: number) => {
    if (openDresser) {
      const far = Math.hypot(openDresser[0] + 0.5 - P.x / TILE, openDresser[1] + 0.5 - P.y / TILE) > 4;
      if (far) invOpen = false;
      if (!invOpen || upright(peekTile(openDresser[0], openDresser[1])) !== DRESSER) openDresser = null;
    }
    holderT -= dt;
    if (holderT <= 0) {
      holderT = 0.2;
      holderNear = []; holderLights = [];
      for (const k of paints.keys()) { const [x, y] = k.split(",").map(Number); if (chunkLoaded(x, y) && !PAINT_TILES.has(peekTile(x, y))) paints.delete(k); }
      for (const k of signs.keys()) { const [x, y] = k.split(",").map(Number); if (chunkLoaded(x, y) && peekTile(x, y) !== SIGN) { signs.delete(k); if (writing === k) writing = null; } }
      if (writing && Math.hypot(Number(writing.split(",")[0]) + 0.5 - P.x / TILE, Number(writing.split(",")[1]) + 0.5 - P.y / TILE) > 4) writing = null;
      for (const k of holderShown.keys()) if (!containers.has(k)) holderShown.delete(k);
      for (const [k, c] of containers) {
        const [x, y] = k.split(",").map(Number);
        if (Math.abs(x - P.x / TILE) > 26 || Math.abs(y - P.y / TILE) > 20) continue;
        const t = peekTile(x, y), h = HOLDER_OF[t];
        if (!h) continue;
        if (t === CATCHER) updateCatcher(k, c, x, y, 0.2);
        if (/fish|critter|pet/.test(h.show ?? "")) { holderNear.push([k, t, x, y]); continue; }
        const now = holderStage(t, x, y);
        if ((holderShown.get(k) ?? "") !== now) { holderShown.set(k, now); refreshKey(k); }
        // what shines in your hand or on you shines here too [decompiled: Table.UpdateGlowingObject]
        if (h.show === "item") c.forEach((s, j) => {
          const at = h.at?.[j], r = s?.id === "torch" ? 6 : s ? ARMOR[s.id]?.glow : 0;
          if (at && r) holderLights.push({ x: x + 0.5 + at[0], y: y + 0.5 - at[2], h: at[1], r, c: s!.id === "torch" ? [255, 237, 204] : [255, 185, 105] });
        });
      }
    }
    const seen = new Set<string>();
    for (const [k, t, x, y] of holderNear) {
      const h = HOLDER_OF[t], c = containers.get(k);
      if (!h || !c || peekTile(x, y) !== t) continue;
      c.forEach((s, j) => {
        if (!s) return;
        const key = `${k}:${j}`, at = h.at?.[j] ?? [0, 0.25, 0];
        let d = dwellers.get(key);
        if (d && d.id !== s.id) { d.spr.destroy(); dwellers.delete(key); d = undefined; }
        if (!d) { d = { id: s.id, spr: entityLayer.addChild(new Sprite(Texture.EMPTY)), x: at[0], y: 0, tx: at[0], ty: 0, wait: j, t: 0, left: false }; dwellers.set(key, d); }
        seen.add(key);
        d.t += dt;
        // [approximation: how they move about; the game's simulation of tanks isn't in the decompiled code]
        const fish = h.show === "fish", kind = h.show === "critter" ? critterItem(s.id) : undefined, moving = h.show !== "pet" && (d.wait -= dt) <= 0;
        if (moving) {
          const gx = d.tx - d.x, gy = d.ty - d.y, far = Math.hypot(gx, gy), v = (fish ? 0.35 : 0.5) * dt;
          if (far <= v) { d.x = d.tx; d.y = d.ty; d.wait = 0.5 + Math.random() * 2.5; d.tx = -0.05 + Math.random() * 1.1; d.ty = fish ? (Math.random() - 0.5) * 0.3 : critterOf(kind ?? "")?.fly ? Math.random() * 0.6 : 0; }
          else { d.x += (gx / far) * v; d.y += (gy / far) * v; if (gx) d.left = gx < 0; }
        }
        const bait = t === CATCHER && !kind, pic = fish || bait ? smallPic(s.id) : undefined; // (bait lies in its corner) [approximation: where]
        if (bait) { d.x = 0.2 + (j % 2) * 0.6; d.y = 0.7 - Math.floor(j / 2) * 0.5; }
        let a: CAnim | undefined, st: { frames: Texture[]; pivot: [number, number] | number[] } | undefined;
        if (kind) { const f = creatureFrames(kind, moving ? "move" : "idle", "side") ?? creatureFrames(kind, "idle", "side") ?? creatureFrames(kind, "idle", "down"); a = f?.a; st = f?.s; }
        else if (h.show === "pet" && PET_OF[s.id]) { const an = petLook(PET_OF[s.id], cardOf(s).skin); a = an?.idle ?? an?.move; st = a?.down ?? a?.side; }
        if (pic) { d.spr.texture = pic; d.spr.anchor.set(0.5); }
        else if (a && st) { d.spr.texture = st.frames[Math.min(st.frames.length - 1, a.remap[Math.floor(d.t * a.fps) % a.remap.length] ?? 0)]; d.spr.anchor.set(st.pivot[0], 1 - st.pivot[1]); }
        d.spr.scale.x = d.left ? -1 : 1;
        d.spr.position.set(Math.round((x + 0.5 + d.x) * TILE), Math.round((y + 0.5 - at[1] - at[2] - d.y - (h.show === "critter" && t !== CATCHER ? 0.4 : 0)) * TILE));
        d.spr.zIndex = depthOfTile(y) + (h.show === "pet" || t === CATCHER ? 0.05 : -0.01) + j * 0.001;
      });
    }
    for (const [key, d] of dwellers) if (!seen.has(key)) { d.spr.destroy(); dwellers.delete(key); }
  };
  // ----- the pet in your pet slot (see pets.ts) -----
  let pet: Pet | null = null, petSpr: Sprite | null = null, petT = 0;
  const nearPet = () => !!pet && !pet.busy && Math.hypot(pet.x * TILE - P.x - P.w / 2, pet.y * TILE - P.y - P.h / 2) < 1.5 * TILE; // [guess: how near]
  // a pet's item picture is a grey mask that takes its colours, like the pet itself [decompiled: InventorySlotUI 411-416].
  // Returns the name of the coloured picture, and makes it the first time it is asked for
  const petIcon = (s: { id: string; d?: number }, small = false): string => {
    const name = PET_OF[s.id], c = name && s.d ? petCards.get(s.d) : undefined, skin = c?.skin ?? 0;
    if (!name) return s.id;
    const key = `${s.id},${skin}${small ? ",small" : ""}`, rect = (small && SMALL_ICONS[s.id]) || ITEM_ICONS[s.id], gm = text(PET_POOLS[name].skins[skin]);
    if (itemIcons[key]) return key;
    if (rect && gm && assets[rect[0]] && !petLoading.has(key)) {
      petLoading.add(key);
      void gradientTex(rect[0], gm).then((t) => { itemIcons[key] = new Texture({ source: t.source, frame: new Rectangle(rect[1], rect[2], rect[3], rect[4]) }); });
    }
    return s.id;
  };
  // an item's small picture, a pet's in its own colours
  const smallOf = (s: { id: string; d?: number }): Texture | undefined => {
    const k = PET_OF[s.id] ? petIcon(s, true) : s.id;
    return k !== s.id ? itemIcons[k] : smallPic(s.id);
  };
  const petStack = () => { const s = slots[EQUIP_FIRST + PET_SLOT]; return s && PET_OF[s.id] ? s : null; };
  const petCard = () => { const s = petStack(); return s && cardOf(s); };
  function petGain(xp: number) {
    const s = petStack(), c = s && cardOf(s);
    if (!s || !c || !pet || petLevel(c.xp) >= PET_MAX) return;
    const was = petLevel(c.xp), now = petLevel((c.xp += xp));
    needsSave = true;
    if (now === was) return;
    popup(`Level ${now}`, pet.x * TILE, pet.y * TILE - 28, 0xffd27a);
    particles.puff("GainTalentEffect", pet.x * TILE, pet.y * TILE, 10, [0, 0.5, 0]);
    play("successTone", 0.25, 0.1); // [decompiled: PetBase]
  }
  // what you or it do to an enemy makes it better [decompiled: AttackSystem, GetExperienceFromDamage]
  function petLearns(dmg: number) { if (pet && dmg > 0) petGain(petXpFrom(dmg)); }
  let petHas: Record<number, number> = {}; // what it has from its kind and its talents
  const petMana = () => { if (Math.random() * 100 < (petHas[PC.mana] ?? 0)) mana = Math.min(manaCap(), mana + 10); }; // [guess: how much]
  // its hit on an enemy, with everything that comes along [decompiled: EntityUtility 1720-2010]
  // [open: slippery movement; poison only shows, as nothing here heals itself]
  function petStrikes(l: Larva, dmg: number, x: number, y: number, ranged: boolean) {
    const h = petHit(rollSpread(dmg), petHas, ranged, { health: Math.min(1, l.hp / ENEMY[l.kind].hp), boss: l.kind === "ShamanBoss", stunned: (l.stunT ?? 0) > 0 }, CRIT_MULT);
    if (l.burn && Math.random() * 100 < (petHas[PC.eatFire] ?? 0)) { h.dmg += l.burn.dmg * 4; l.burn = undefined; }
    if (petHas[PC.slow]) { l.slow = petHas[PC.slow]; l.slowT = SLOW_ON_HIT_SECONDS; }
    if (!ranged && Math.random() * 100 < (petHas[PC.stun] ?? 0)) l.stunT = PET_STUN * (1 + (petHas[PC.stunLen] ?? 0) / 100);
    if (petHas[PC.burn]) l.burn = { dmg: petHas[PC.burn], t: l.burn?.t ?? 0, next: l.burn?.next ?? BURN.first, end: (l.burn?.t ?? 0) + BURN.time };
    petMana();
    critHit = h.crit;
    damageEnemy(l, h.dmg, x, y, 1.1); // (interrupts it, no push)
  }
  const petOnBoss = (dmg: number, ranged: boolean) => { const h = petHit(rollSpread(dmg), petHas, ranged, { health: 1, boss: true }, CRIT_MULT); critHit = h.crit; petMana(); return h.dmg; };
  const updateBurning = (dt: number) => {
    for (const l of [...larvae]) {
      const b = l.burn;
      if (!b || l.hp <= 0) continue;
      b.t += dt;
      if (Math.random() < dt * 8) particles.puff("FireFloaters", l.x, l.y, 1, [0, 0.4, 0]);
      if (b.t >= b.end) { l.burn = undefined; continue; }
      if (b.t >= b.next) { b.next += BURN.every; critHit = false; damageEnemy(l, b.dmg, l.x, l.y, 0); }
    }
  };
  // the enemies a pet or a minion goes for by itself
  const foesFor = (who: { x: number; y: number } | null) => {
      const out: { x: number; y: number }[] = [], far = (x: number, y: number) => Math.hypot(x - petHost.x, y - petHost.y);
      // [approximation of your list of combatants: what is after you, or was hit just now; the pet must see it]
      for (const l of larvae) if (l.hp > 0 && l !== mount && !isCritter(l.kind) && cattleOid(l.kind) === undefined && l.kind !== "ShamanBoss" && ENEMY[l.kind].aggressive !== false && l.aggro
        && ((l.hunts && far(l.x / TILE, l.y / TILE) < ENEMY[l.kind].aggro) || (l.lastHit > 0 && clock - l.lastHit < 5))
        && (!who || clearLine(who.x, who.y, l.x / TILE, l.y / TILE, (x, y) => isWallLike(peekTile(x, y))))) out.push({ x: l.x / TILE, y: l.y / TILE });
      if (boss.active && boss.aggro && boss.state !== "air") out.push({ x: boss.x / TILE, y: boss.y / TILE });
      for (const b of bossList) if (b.fighting) for (const q of b.parts()) out.push({ x: q.x, y: q.y });
      return out;
  };
  const petHost: PetHost = {
    x: 0, y: 0,
    foes: () => foesFor(pet),
    free: (x, y, flies) => { const t = peekTile(Math.floor(x), Math.floor(y)); return !isBlocking(t) || (flies && isPit(t)); },
    strike: (x, y, r, dmg) => {
      for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && Math.hypot(l.x / TILE - x, l.y / TILE - y) < r + (ENEMY[l.kind].radius ?? 0.35)) petStrikes(l, dmg, x * TILE, y * TILE, false);
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x / TILE - x, boss.y / TILE - y) < r + 1) damageBoss(petOnBoss(dmg, false));
      hurtBosses((bx, by, br) => Math.hypot(bx / TILE - x, by / TILE - y) < r + br / TILE, () => petOnBoss(dmg, false));
      critHit = false;
    },
    shoot: (x, y, ang, dmg) => {
      const a = pet && petShot[pet.name], fr = (a?.down ?? a?.side)?.frames, spr = fr ? new Sprite(fr[0]) : dotSprite(0xffa040, 3), v = PET_RANGE.speed * TILE;
      if (fr) spr.anchor.set(0.5);
      spr.rotation = ang;
      spr.position.set(x * TILE, y * TILE - 6);
      entityLayer.addChild(spr);
      shots.push({ x: x * TILE, y: y * TILE - 6, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: PROJECTILE_LIFE, dmg, crit: 0, spr, pet: true, pierced: petHas[PC.pierce] ? new Set() : undefined, goes: petHas[PC.pierce], frames: fr && fr.length > 1 ? fr : undefined, fps: a?.fps });
    },
    came: (x, y) => { particles.puff("SmallWhitePuff", x * TILE, y * TILE - 6, 8); },
  };
  const updatePet = (dt: number) => {
    const s = petStack(), name = s && PET_OF[s.id];
    petHost.x = (P.x + P.w / 2) / TILE; petHost.y = (P.y + P.h / 2) / TILE;
    if (pet && pet.name !== name) { pet = null; petSpr?.destroy(); petSpr = null; }
    updateBurning(dt);
    if (!s || !name) return;
    const card = cardOf(s), anims = petLook(name, card.skin);
    petHas = petSums(name, card);
    // what you wear and eat for it [decompiled: SummarizeConditionsSystem: damage and attack speed of its own kind, crits]
    if (anyTalent && PETS[name].kind !== "buff") {
      const far = PETS[name].kind === "range";
      for (const [c, from] of [[far ? PC.range : PC.melee, 235], [far ? PC.rangeSpd : PC.meleeSpd, 238], [PC.crit, 237], [PC.critDmg, 236]]) if (tal(from)) petHas[c] = (petHas[c] ?? 0) + tal(from);
    }
    if (!anims || !Object.keys(anims).length) return;
    if (!pet) { pet = new Pet(name, petHost.x, petHost.y); pet.come(petHost); petSpr = entityLayer.addChild(new Sprite(Texture.EMPTY)); }
    petSpr!.visible = deathT <= 0;
    if (deathT > 0) return;
    pet.update(dt, petDamage(card.xp, PETS[name].kind), petHost, 1 + (PETS[name].kind === "buff" ? 0 : petHas[PC.speed] ?? 0) / 1000, 1 + (petHas[PETS[name].kind === "range" ? PC.rangeSpd : PC.meleeSpd] ?? 0) / 1000);
    petT = drawFollower(pet, petSpr!, anims, pet.anim, petT, dt);
  };
  // shows a pet or a minion; gives how far into its animation it now is
  function drawFollower(p: Pet, spr: Sprite, anims: Record<string, CAnim>, anim: string, t: number, dt: number): number {
    const a = anims[anim] ?? anims.idle ?? anims.move, st = a?.[p.dir] ?? a?.down ?? a?.side;
    if (!a || !st) return t;
    if (p.restart) { t = 0; p.restart = false; }
    t += dt * a.fps;
    const n = a.remap.length, i = a.loop ? Math.floor(t) % n : Math.min(n - 1, Math.floor(t));
    spr.texture = st.frames[Math.min(st.frames.length - 1, a.remap[i] ?? 0)];
    spr.anchor.set(st.pivot[0], 1 - st.pivot[1]);
    spr.scale.x = p.dir === "side" && p.left ? -1 : 1;
    spr.position.set(Math.round(p.x * TILE), Math.round((p.y - p.lift - (p.info.high ?? 0)) * TILE) + 3);
    spr.zIndex = p.y * TILE;
    return t;
  }
  // ----- summoned minions (see minions.ts) -----
  const minionSpr = new Map<Minion, { spr: Sprite; t: number }>();
  let tomeWind: number | null = null, tomeWas = false, bossCursed = 0; // bossCursed: until when minions hurt a boss more
  let minionDigs: Minion | null = null; // whose dig is being worked out
  const maxMinions = () => 1 + gearStat("minions");
  // [decompiled: MinionExtensions.GetMinionDamage: a talent adds part of your magic damage]
  const minionDmg = (m: Minion) => Math.round(minionBase(m.kind.mult, m.level) * (1 + (skillBonus("summoning") + gearStat("minionDmg")) / 1000 + ((tal(279) / 100) * (gearStat("magic") + skillBonus("magic"))) / 1000));
  const minionRoll = (dmg: number, cursed: boolean, onBig = false) => {
    critHit = chance(gearStat("minionCrit"));
    const by = petBuffs(), more = (cursed ? CURSE.more : 0) + (onBig ? by?.[PC.minionBoss] ?? 0 : 0);
    return Math.max(1, Math.round(rollSpread(dmg) * (critHit ? CRIT_MULT + (by?.[PC.minionCritDmg] ?? 0) / 100 : 1) * (1 + more / 100)));
  };
  const minionStrikes = (l: Larva, dmg: number, x: number, y: number, burn = 0) => {
    if (burn) l.burn = { dmg: burn, t: l.burn?.t ?? 0, next: l.burn?.next ?? BURN.first, end: (l.burn?.t ?? 0) + BURN.time };
    damageEnemy(l, minionRoll(dmg, (l.cursed ?? 0) > clock, l.kind === "ShamanBoss"), x, y, 1.1);
  };
  // the Legendary Bow's ghosts: they don't count as minions
  let ghosts: Minion[] = [];
  const callGhost = (x: number, y: number) => { const m = new Minion("Ghost", 1, x, y); ghosts.push(m); particles.puff("SmallWhitePuff", x * TILE, y * TILE - 6, 8); }; // [approximation: the puff]
  let raysIn = 0;
  const minionOnBoss = (dmg: number) => minionRoll(dmg, bossCursed > clock, true);
  const dismiss = (m: Minion, puff = true) => {
    minions = minions.filter((q) => q !== m);
    ghosts = ghosts.filter((q) => q !== m);
    minionSpr.get(m)?.spr.destroy();
    minionSpr.delete(m);
    if (puff) particles.puff("SmallWhitePuff", m.x * TILE, m.y * TILE - 6, 8); // [approximation]
  };
  // a tome let go: quickly calls one, or takes the place of the oldest of another kind; held all the way it sends its kind away, or
  // fills up with them if there are none [decompiled: MinionSummonAndDismissSystem]
  const summon = (id: string, all: boolean, wx: number, wy: number) => {
    const t = TOMES[id];
    if (!t || deathT > 0) return;
    const alike = minions.filter((m) => m.tome === t.tome), cost = heldBack([minionCost(t.level)], gearStat("reserve"));
    if (all && alike.length) { alike.forEach((m) => dismiss(m)); attackCd = TOME.cooldown; return; }
    if (!all && cost > mana) { emote("mana", ["I'm out of mana"]); return; }
    let room = all ? maxMinions() : maxMinions() - minions.length;
    if (all) minions.slice().forEach((m) => dismiss(m));
    else if (room <= 0) {
      const out = minions.find((m) => m.tome !== t.tome) ?? alike.filter((m) => m.level < t.level).sort((a, b) => a.level - b.level)[0];
      if (!out) { emote("minions", ["I can't summon more minions"]); return; }
      dismiss(out);
      room = 1;
    }
    const n = Math.min(all ? room : 1, Math.floor(manaCap() / cost));
    if (n <= 0) { emote("mana", ["I'm out of mana"]); return; }
    // where you point, up to 12 tiles off and not through a wall
    const px = petHost.x, py = petHost.y, d = Math.min(TOME.reach, Math.hypot(wx - px, wy - py)), a = Math.atan2(wy - py, wx - px), a0 = Math.random() * Math.PI * 2;
    let r = 0;
    while (r + 0.25 <= d && petHost.free(px + Math.cos(a) * (r + 0.25), py + Math.sin(a) * (r + 0.25), true)) r += 0.25;
    for (let i = 0; i < n; i++) {
      const b = a0 + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.8, off = 0.8 + (Math.random() - 0.5) * 0.8, cx = px + Math.cos(a) * r, cy = py + Math.sin(a) * r;
      const x = cx + Math.cos(b) * off, y = cy + Math.sin(b) * off, ok = petHost.free(x, y, true) && clearLine(cx, cy, x, y, (tx, ty) => isWallLike(peekTile(tx, ty)));
      const m = new Minion(t.tome, t.level, ok ? x : cx, ok ? y : cy);
      minions.push(m);
      particles.puff("SmallWhitePuff", m.x * TILE, m.y * TILE - 6, 8); // [approximation]
      const snd = MINION_SOUNDS[m.kind.entity];
      if (snd) sfxAt(snd, m.x * TILE, m.y * TILE);
    }
    attackCd = TOME.cooldown;
    swingAnim = 0;
    wearHeld();
  };
  // a left click with a tome sends them all there, or at the enemy there [approximation: within 1.5 tiles of the click]
  const commandMinions = (wx: number, wy: number) => {
    if (!minions.length) { emote("noMinions", ["I have no minions to command"]); return; }
    const foe = larvae.filter((l) => l !== mount && !isCritter(l.kind) && cattleOid(l.kind) === undefined && Math.hypot(l.x / TILE - wx, l.y / TILE - wy) < 1.5)
      .sort((p, q) => Math.hypot(p.x / TILE - wx, p.y / TILE - wy) - Math.hypot(q.x / TILE - wx, q.y / TILE - wy))[0] ?? null;
    for (const m of minions) { m.target = foe; m.goal = null; if (!foe) m.send(wx, wy); }
    // [decompiled: EffectEventExtensions CommandMinionAttackSound, CommandMinionMoveArrow]
    sfxAt(foe ? "commandMinionAttack" : "commandMinionMove", wx * TILE, wy * TILE);
    if (!foe) particles.puff("CommandMinionMoveArrow", wx * TILE, wy * TILE, 1);
  };
  let fanning = false; // the other shots of a fan are being made
  const minionHost = (m: Minion, i: number): MinionHost => ({
    // [approximation: they spread around you; the game's push each other apart]
    x: petHost.x + (minions.length > 1 ? Math.cos((i / minions.length) * Math.PI * 2) * 0.8 : 0), y: petHost.y + (minions.length > 1 ? Math.sin((i / minions.length) * Math.PI * 2) * 0.8 : 0),
    foes: () => { const l = m.target as Larva | null; if (l && larvae.includes(l) && l.hp > 0) return [{ x: l.x / TILE, y: l.y / TILE }]; m.target = null; return foesFor(m); },
    free: petHost.free,
    came: petHost.came,
    ring: ((q) => ({ x: petHost.x, y: petHost.y, i: q.indexOf(m), n: q.length, t: clock }))(m.kind.orbit ? minions.filter((o) => o.kind.orbit) : []),
    touch: (x, y, r, dmg) => {
      const near = larvae.some((l) => !isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && Math.hypot(l.x / TILE - x, l.y / TILE - y) < r + (ENEMY[l.kind].radius ?? 0.35))
        || (boss.active && boss.state !== "air" && Math.hypot(boss.x / TILE - x, boss.y / TILE - y) < r + 1);
      let big = false;
      hurtBosses((bx, by, br) => { big ||= Math.hypot(bx / TILE - x, by / TILE - y) < r + br / TILE; return false; }, () => 0);
      if (!near && !big) return false;
      minionHost(m, i).strike(x, y, r, dmg);
      return true;
    },
    strike: (x, y, r, dmg) => {
      let any = false;
      for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && Math.hypot(l.x / TILE - x, l.y / TILE - y) < r + (ENEMY[l.kind].radius ?? 0.35)) { minionStrikes(l, dmg, m.x * TILE, m.y * TILE, m.kind.burns ? burnOf(m.level) : 0); any = true; }
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x / TILE - x, boss.y / TILE - y) < r + 1) { damageBoss(minionOnBoss(dmg)); any = true; }
      if (hurtBosses((bx, by, br) => Math.hypot(bx / TILE - x, by / TILE - y) < r + br / TILE, () => minionOnBoss(dmg))) any = true;
      if (any) gainSkill("summoning", 1); // [decompiled: AttackSystem]
      critHit = false;
    },
    shoot: (x, y, ang, dmg) => {
      const a = petShot[m.name], fr = (a?.down ?? a?.side)?.frames, spr = fr ? new Sprite(fr[0]) : dotSprite(0xa060ff, 3), v = (MINION_DEFS[m.name]?.ranged?.speed ?? 13) * TILE;
      if (fr) spr.anchor.set(0.5);
      spr.rotation = ang;
      spr.position.set(x * TILE, y * TILE - 6);
      entityLayer.addChild(spr);
      const more = m.kind.shots ?? 1, apart = ((m.kind.spread ?? 0) * Math.PI) / 180;
      if (more > 1 && !fanning) { fanning = true; for (let k = 0; k < more; k++) if (k !== (more - 1) / 2) minionHost(m, i).shoot(x, y, ang + (k - (more - 1) / 2) * apart, dmg); fanning = false; }
      shots.push({ x: x * TILE, y: y * TILE - 6, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: PROJECTILE_LIFE, dmg, crit: 0, spr, pet: true, minion: true, poison: poisonOf(m.kind, m.level), frames: fr && fr.length > 1 ? fr : undefined, fps: a?.fps });
    },
    wall: (x, y) => isWallLike(peekTile(Math.floor(x), Math.floor(y))),
    dig: (q, x, y, ux, uy) => {
      const tx = Math.floor(x), ty = Math.floor(y), t = getTile(tx, ty);
      if (isWallLike(t)) { minionDigs = q; damageTile(tx, ty, t, minionDig(q.level), false, false, true); minionDigs = null; needsSave = true; }
      minionHost(q, 0).strike(q.x + ux * q.kind.atk!.ahead!, q.y + uy * q.kind.atk!.ahead!, q.kind.atk!.r!, minionDmg(q));
    },
  });
  const updateMinions = (dt: number) => {
    if (deathT > 0) { [...minions, ...ghosts].forEach((m) => dismiss(m, false)); return; }
    // one too many (you took off what let you have it) goes, the oldest first [decompiled: MinionHandlerSystem]
    while (minions.length > maxMinions() || (minions.length && manaKept() > maxMana())) dismiss(minions[0]);
    mana = Math.min(mana, manaCap());
    for (const m of [...ghosts]) if (m.age > GHOST.life) dismiss(m);
    // the spectral hand's rays, once a second on all that's near [approximation: how often]
    if ((raysIn -= dt) <= 0) {
      raysIn = RAYS.every;
      for (const m of minions) if (m.kind.rays) for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && Math.hypot(l.x / TILE - m.x, l.y / TILE - m.y) < RAYS.reach) { critHit = false; damageEnemy(l, burnOf(m.level), l.x, l.y); }
    }
    [...minions, ...ghosts].forEach((m, i) => {
      const anims = minionLook(m.name);
      m.update(dt, m.tome === "Ghost" ? GHOST.dmg : minionDmg(m), minionHost(m, i), 1, 1 + gearStat("minionSpd") / 1000);
      let s = minionSpr.get(m);
      if (!s) minionSpr.set(m, s = { spr: entityLayer.addChild(new Sprite(Texture.EMPTY)), t: 0 });
      s.spr.alpha = m.tome === "Ghost" ? 0.6 : 1;
      if (anims) s.t = drawFollower(m, s.spr, anims, m.age < 0.5 && anims.spawn ? "spawn" : m.anim, s.t, dt);
    });
  };
  // what bombs leave burning with a talent
  const bombFires: { x: number; y: number; t: number; next: number; dmg: number; burn: number; spr: Sprite; frames: Texture[]; foe?: boolean }[] = [];
  const addFlames = (x: number, y: number, level: number, foe = false) => {
    const frames = stripFrames("fireBig_idle.png", 6, 35, 21), spr = frames.length ? new Sprite(frames[0]) : dotSprite(0xff8020, 8);
    if (frames.length) spr.anchor.set(0.514, 0.762);
    spr.position.set(x, y); spr.zIndex = y;
    entityLayer.addChild(spr);
    bombFires.push({ x, y, t: 0, next: FIRE_FLOOR.wait, dmg: Math.round(level * 20 * 0.3), burn: Math.round(burnOf(level) * (1 + tal(314) / 100)), spr, frames, foe });
  };
  // [decompiled: AttackContinuouslyAuthoring.LevelToDamage; guess: how often it hurts, and that it hurts you as well]
  const updateFlames = (dt: number) => {
    for (const f of [...bombFires]) {
      f.t += dt;
      if (f.frames.length) f.spr.texture = f.frames[Math.floor(f.t * 10) % f.frames.length];
      if (f.t >= FIRE_FLOOR.life) { f.spr.destroy(); bombFires.splice(bombFires.indexOf(f), 1); continue; }
      if (f.t < f.next) continue;
      f.next += FIRE_FLOOR.again;
      critHit = false;
      const r = FIRE_FLOOR.r * TILE;
      if (f.foe) { if (deathT <= 0 && Math.hypot(P.x + P.w / 2 - f.x, P.y + P.h / 2 - f.y) < r) hurtPlayer(rollSpread(f.dmg)); continue; } // a boss's own fire
      for (const l of [...larvae]) if (Math.hypot(l.x - f.x, l.y - f.y) < r + (ENEMY[l.kind].radius ?? 0.35) * TILE) {
        l.burn = { dmg: f.burn, t: l.burn?.t ?? 0, next: l.burn?.next ?? BURN.first, end: (l.burn?.t ?? 0) + BURN.time };
        damageEnemy(l, rollSpread(f.dmg), l.x, l.y, 0.001);
      }
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x - f.x, boss.y - f.y) < r + TILE) damageBoss(rollSpread(f.dmg));
      hurtBosses((bx, by, br) => Math.hypot(bx - f.x, by - f.y) < r + br, () => rollSpread(f.dmg));
      if (deathT <= 0 && Math.hypot(P.x + P.w / 2 - f.x, P.y + P.h / 2 - f.y) < r) hurtPlayer(rollSpread(f.dmg));
    }
  };
  // ----- merchants (see merchants.ts) -----
  const WORTH = new Map<string, Worth>(ALL_ITEMS.map((r) => [r[0], { id: r[1], sell: r[11], rarity: r[9] }]));
  const worthOf = (id: string) => WORTH.get(ITEM_OBJECT[id] ?? "") ?? null;
  const noSale = new Set(CANT_SELL.map((o) => ITEM_FROM_OBJECT[o]).filter((i) => !!i));
  const madeFrom = new Map<string, { it: Worth; n: number }[]>();
  // in ancient coins; 0: no merchant takes it
  const coinsFor = (id: string, buy = false): number => {
    if (noSale.has(id)) return 0;
    const dish = dishOf(id);
    if (dish) { const o = WORTH.get(DISHES[dish.dish].object); return coinValue(o ?? { id: 1, sell: -1, rarity: 0 }, [], randFromIndex(o?.id ?? 1) * 0.2 - 0.1, buy, 1, [coinsFor(dish.a), coinsFor(dish.b)]); }
    const it = worthOf(id);
    if (!it) return 0;
    let cost = madeFrom.get(id);
    if (!cost) madeFrom.set(id, cost = Object.entries(RECIPES.find((r) => r.id === id)?.cost ?? {}).flatMap(([i, n]) => { const w = worthOf(i); return w ? [{ it: w, n }] : []; }));
    return coinValue(it, cost, randFromIndex(it.id) * 0.2 - 0.1, buy, BUY_MULT[ITEM_OBJECT[id]] ?? 1);
  };
  const COIN = ITEM_FROM_OBJECT.AncientCoin;
  const merchantHost: MerchantHost = {
    T: TILE, layer: entityLayer, glow: propEmisLayer, tex: (f) => bossTex[f],
    player: () => ({ x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE }),
    blocked: (tx, ty) => blocksEnemy(tx, ty) || solidOn(tx, ty) || peekTile(tx, ty) === ENV_FILL || !!PROPS[peekTile(tx, ty)]?.blocking || STATIONS.has(peekTile(tx, ty)) || !!CHEST_KINDS[peekTile(tx, ty)],
    item: (o) => ITEM_FROM_OBJECT[o],
    // [data: MerchantItemRequirement: none, Ghorm's statue lit, the Hive Mother's, the Core awake, the Core's own boss (not here)]
    allowed: (r) => [true, statueCrystals.has("larvabosscrystal"), statueCrystals.has("hivebosscrystal"), coreAwake(), false][r] ?? false,
  };
  // the seasonal one's call [decompiled: SeasonalMerchant.interactSFX]
  const hail = (m: Merchant) => {
    const s = seasonNow(), x = m.x * TILE, y = m.y * TILE, own = VOICES[m.name];
    if (own) { if (own[1]) sfxAt(own[1], x, y); return; }
    sfxAt(SEASON_HAIL[s] ?? "seasonalMerchantLaugh", x, y);
    if (s === 5) for (const p of ["Confetti", "Confetti2"]) particles.puff(p, x, y, 5);
  };
  merchantHost.hail = hail;
  for (const s of merchantSaves) if (ROWS.some((r) => r.name === s.name)) merchants.push(new Merchant(merchantHost, s.name, s, s));
  // the Cloaked Merchant lives in his room in the ruins until a bed is made for him
  if (!CREATIVE && !merchants.some((m) => m.name === "CavelingMerchant")) {
    const at = bossSpots().cloaked?.[0];
    if (at) merchants.push(new Merchant(merchantHost, "CavelingMerchant", { x: at.x + 0.5, y: at.y + 0.5 }));
  }
  const bedRoom = (bx: number, by: number) => detectRoom(bx, by, (x, y) => { const t = peekTile(x, y); return isWallLike(t) || t === WOODDOOR || !!DOORS[t]; }, (x, y) => peekTile(x, y) === AIR);
  let bedT = 1;
  // [decompiled: SpawnMerchantSystem] every 5 s: whoever isn't in the world yet comes to a free bed whose room has their
  // idol; one whose bed is gone moves to another such room; one too far from its bed jumps back
  const checkBeds = () => {
    const claimed = new Set([...Object.values(beds).map((b) => `${b[0]},${b[1]}`), ...merchants.map((m) => m.bed ?? "")]);
    const freeRooms: { key: string; idols: Set<number>; empty: [number, number][] }[] = [];
    for (const c of chunks.values()) c.data.forEach((t, i) => {
      if (upright(t) !== BED) return;
      const bx = c.cx * CHUNK + (i % CHUNK), by = c.cy * CHUNK + Math.floor(i / CHUNK);
      if (claimed.has(`${bx},${by}`)) return;
      const room = bedRoom(bx, by);
      if (room?.empty.length) freeRooms.push({ key: `${bx},${by}`, idols: new Set(room.cells.flatMap(([x, y]) => [peekTile(x, y), hungOver.get(`${x},${y}`) ?? AIR])), empty: room.empty });
    });
    const p = merchantHost.player();
    const arrive = (m: Merchant, spots: [number, number][]) => {
      const [x, y] = spots[Math.floor(Math.random() * spots.length)], fx = (m.seasonal && SEASON_ARRIVE[seasonNow()]) || { puffs: [["MerchantSpawn"]] as [string, number?][], sfx: "merchantComes" };
      const burst = () => { for (const [p, n] of fx.puffs) particles.puff(p, m.x * TILE, m.y * TILE, n); };
      burst();
      m.moveTo(x + 0.5, y + 0.5);
      burst();
      sfxAt(fx.sfx, m.x * TILE, m.y * TILE);
      needsSave = true;
    };
    for (const row of ROWS) {
      const own = ITEM_FROM_OBJECT[row.item], idols = HANG_TILES[own] ?? [ITEM_TO_TILE[own]]; // (a calendar hangs on any of the four walls)
      const take = () => { const i = freeRooms.findIndex((r) => idols.some((t) => r.idols.has(t))); return i < 0 ? null : freeRooms.splice(i, 1)[0]; };
      let m = merchants.find((q) => q.name === row.name);
      if (!m) {
        const r = take();
        if (!r) continue;
        const [x, y] = r.empty[0];
        merchants.push(m = new Merchant(merchantHost, row.name, { x: x + 0.5, y: y + 0.5 }));
        m.bed = r.key;
        arrive(m, r.empty);
        continue;
      }
      if (Math.hypot(p.x - m.x, p.y - m.y) < PLAYER_CLEAR) continue;
      const [bx, by] = (m.bed ?? "").split(",").map(Number), known = m.bed !== undefined && chunks.has(`${Math.floor(bx / CHUNK)},${Math.floor(by / CHUNK)}`);
      if (m.bed !== undefined && known && upright(peekTile(bx, by)) !== BED) m.bed = undefined;
      if (m.bed === undefined) { const r = take(); if (r) { m.bed = r.key; arrive(m, r.empty); } }
      else if (known && Math.hypot(m.x - bx, m.y - by) > BED_LEASH) { const r = bedRoom(bx, by); if (r?.empty.length) arrive(m, r.empty); }
    }
  };
  type Vending = { name: string; x: number; y: number; stock: (Stack | null)[]; vending: true };
  let shop: Merchant | Vending | null = null, sellSlots: (Stack | null)[] = Array(6).fill(null), holdBuy = 0;
  const nearMerchant = () => { const p = merchantHost.player(); return merchants.map((m) => ({ m, d: Math.hypot(m.x - p.x, m.y - p.y) })).filter((q) => q.d <= TALK_REACH).sort((a, b) => a.d - b.d)[0]?.m ?? null; };
  const openShop = (m: Merchant) => {
    if (m.seasonal) {
      const open = invOpen && viaStation && seasonTalk;
      openChest = null; craftOpen = false; stationUse = null;
      invOpen = viaStation = seasonTalk = !open;
      if (open) return;
      // it opens on this season's things [decompiled: UIManager 1465], or else where you left it
      const now = SEASON_TABS.findIndex((t) => t.season === seasonNow());
      if (now >= 0) seasonTab = now;
      hail(m);
      return;
    }
    openChest = null; craftOpen = false; viaStation = false;
    shop = m; invOpen = true; holdBuy = 0;
    m.fresh = false;
    if (VOICES[m.name]) sfxAt(VOICES[m.name][0], m.x * TILE, m.y * TILE);
    else play(m.name === "SlimeMerchant" ? "merchantTalkLow" : "merchantTalk", 1);
    needsSave = true;
  };
  const openVending = (tx: number, ty: number) => {
    openChest = null; craftOpen = false; viaStation = false;
    shop = { name: "VendingMachine", x: tx + 1, y: ty + 0.5, vending: true, stock: VENDING_STOCK.map((id) => ({ id, n: 1 })) };
    invOpen = true; holdBuy = 0;
  };
  const closeShop = () => {
    shop = null;
    // what you'd laid out to sell comes back [decompiled: SellSlotsHandler.MoveAllSlotsToPlayerInventoryOrDrop]
    sellSlots.forEach((s) => { if (!s) return; const left = addStack(s); if (left > 0) throwStack({ ...s, n: left }); });
    sellSlots = Array(6).fill(null);
    needsSave = true;
  };
  const sellTotal = () => sellSlots.reduce((n, s) => n + (s ? coinsFor(s.id) * (maxStack(s.id) > 1 ? s.n : 1) : 0), 0);
  const sellAll = () => {
    const got = sellTotal();
    if (got <= 0) { play("denied", 0.7, 0.05, 1.15); return; }
    sellSlots = sellSlots.map((s) => (s && coinsFor(s.id) > 0 ? null : s));
    const left = addItem(COIN, got);
    if (left > 0) throwStack({ id: COIN, n: left });
    play("coins", 1);
    needsSave = true;
  };
  const canAfford = (id: string) => godMode || countOf(COIN) >= coinsFor(id, true);
  // one goes onto your cursor; anything else you were carrying goes in your bag [decompiled: InventoryUtility.Buy]
  const buyOne = (k: number, loud: boolean) => {
    const s = shop?.stock[k];
    if (!s) return;
    if (!canAfford(s.id)) { if (loud) play("denied", 0.7, 0.05, 1.15); return; }
    if (cursorStack && (cursorStack.id !== s.id || cursorStack.n >= maxStack(s.id))) {
      const left = addStack(cursorStack);
      if (left > 0) throwStack({ ...cursorStack, n: left });
      cursorStack = null;
    }
    if (!godMode) removeItem(COIN, coinsFor(s.id, true));
    if (cursorStack) cursorStack.n++; else cursorStack = { id: s.id, n: 1 };
    if (!("vending" in shop!) && --s.n <= 0) shop!.stock[k] = null;
    play("coins", 1);
    needsSave = true;
  };
  // ----- music (see music.ts) -----
  const music = new Music(musicDeck);
  let placeT = 0;
  const places = new Map<string, number>();
  const updateMusic = (dt: number) => {
    if (!sound.started || leaving) return; // nothing may sound before the first click; the ending has its own
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE, bx = Math.floor(px), by = Math.floor(py), biome = gameBiomeAt(bx, 1 - by);
    if ((placeT -= dt) <= 0) {
      placeT = 1;
      places.clear();
      const here = PLACES.filter((p) => p.biomes.includes(biome));
      if (here.length) for (let j = -PLACE_HALF; j < PLACE_HALF; j++) for (let i = -PLACE_HALF; i < PLACE_HALF; i++) {
        const t = peekTile(bx + i, by + j), ground = groundTileset(bx + i, by + j), wall = isWallLike(t) ? genCell(bx + i, by + j)?.wall ?? -1 : -1;
        for (const p of here) if (p.sets.includes(p.wall ? wall : ground)) places.set(p.roster, (places.get(p.roster) ?? 0) + 1);
      }
    }
    const areas: Area[] = [];
    for (const q of terminals.values()) if (q.active && q.timer >= 2) areas.push({ roster: "terminal", dist: Math.hypot(q.x - px, q.y - py) });
    if (boss.active) areas.push({ roster: "glurch", dist: Math.hypot(boss.x / TILE - px, boss.y / TILE - py) });
    for (const b of bossList) {
      if (b.dead || b.dying >= 0) continue;
      const dist = Math.hypot(b.x - px, b.y - py);
      if (b.id === "hive") areas.push({ roster: b.fighting ? "hive" : "hiveAsleep", dist });
      else if (b instanceof Commander) { if (b.fighting && !b.noBar) areas.push({ roster: b.second ? "commander2" : "commander", dist }); }
      else if (b instanceof Sahabar && b.fighting && b.angry) areas.push({ roster: "sahabarAngry", dist });
      else if (b.fighting && b.id !== "urschleim") areas.push({ roster: b.id, dist }); // (Urschleim has no music of its own [data: no music on its prefabs])
    }
    music.update(dt, areas, places, biome, deathT > 0);
    musicVolume();
  };
  const updateMerchants = (dt: number) => {
    if ((bedT -= dt) <= 0) { bedT = BED_CHECK; checkBeds(); }
    for (const m of merchants) m.update(dt, shop === m || (m.seasonal && invOpen && viaStation && seasonTalk));
    if (!shop) return;
    const p = merchantHost.player(), far = Math.hypot(shop.x - p.x, shop.y - p.y) > TALK_REACH + 1;
    if (!invOpen || far || deathT > 0) { closeShop(); if (far) invOpen = false; return; }
    // holding the button down keeps buying, faster after the first
    if (!mouse.left) { holdBuy = 0; return; }
    const hit = uiLayout().slots.find((sl) => sl.kind === "buy" && inBox(sl.box, mouse.x, mouse.y));
    if (!hit) return;
    holdBuy += dt;
    if (holdBuy > 0.5) { holdBuy -= 0.1; buyOne(hit.index, false); }
  };
  // Using a statue [decompiled: LarvaBossStatue.Use opens its window: one slot that only takes its
  // crystal (acceptsCrystalID) and its recipes, which work only with the crystal in]. Here E puts the
  // crystal in from your bag; once it's in, E opens the inventory with the statue's recipes.
  // [simplified: the slot isn't drawn and the crystal can't be taken back out]
  const useStatue = (s: StatueObj) => {
    if (!s.crystal) return;
    if (statueOn(s)) { invOpen = !invOpen; viaStation = invOpen; stationUse = null; seasonTalk = false; return; }
    const cx = (s.tx + 1) * TILE, cy = s.ty * TILE;
    if (countOf(s.crystal) <= 0) { popup(`Needs ${labelOf(s.crystal)}`, cx, cy - 16, 0xffffff); play("denied", 0.7, 0.05, 1.15); return; }
    removeItem(s.crystal, 1);
    statueCrystals.add(s.crystal);
    s.glow = 0;
    play("shoop", 1, 0); play("coreBell", 1, 0); // [decompiled: BossStatueSlotUI]
    needsSave = true;
  };
  const workingJobs = () => {
    const seen = new Set<string>();
    // (the table saw stands still without power)
    return smelting.filter((j) => { const k = j.at ? `${j.at.x},${j.at.y}` : ""; return !seen.has(k) && !!seen.add(k); })
      .filter((j) => !j.at || !ELEC_BY_TILE[peekTile(j.at.x, j.at.y)] || elecPowered.has(`${j.at.x},${j.at.y}`));
  };
  // What crafting's talents add to one craft: the item made and how many extra [decompiled: CraftingUIBase.CraftItem]
  const WALL_PARTS = /^(Wall|Floor|LitFloor|ThinWall|Fence|Bridge)|(Wall|Floor|Fence|Bridge)(Block|Item)?$/;
  const EXTRA_AT = new Set(["AlchemyTable", "DistilleryTable", "LaboratoryWorkbench"].flatMap((o) => { const id = ITEM_FROM_OBJECT[o]; return id ? [id] : []; }).concat("alchemy"));
  const crafted = (r: Recipe): { id: string; extra: number } => {
    const obj = ITEM_OBJECT[r.id] ?? "";
    let extra = 0, id = r.id;
    if (chance(tal(119)) && WALL_PARTS.test(obj)) extra++;
    if (chance(tal(120)) && EXTRA_AT.has(r.station)) extra++;
    if (["ConveyorBelt", "Rail", "ElectricalWire"].includes(obj)) extra += tal(121);
    if (chance(tal(122)) && /(Ring|Necklace)$/.test(obj) && ITEM_FROM_OBJECT[`Polished${obj}`]) id = ITEM_FROM_OBJECT[`Polished${obj}`];
    if (extra) popup(`+${extra} ${labelOf(id)}`, P.x + P.w / 2, P.y - 8, 0xffffff);
    else if (id !== r.id) popup(labelOf(id), P.x + P.w / 2, P.y - 8, 0xffffff);
    return { id, extra };
  };
  // many: with Ctrl held, up to 10 at once [decompiled: CraftingUIBase.ActivateRecipeSlot, PICK_UP_10; data: Rewired, left Ctrl]
  const doCraft = (r: Recipe, many = false) => {
    if (!canCraft(r) || !nearStation(r.station)) return;
    // in a furnace's window a click on a recipe only puts what it needs into the first slot [decompiled: Create.ActivateRecipeSlot]
    const fur = r.time ? smeltSlots() : null;
    if (fur) {
      const id = r.any ? r.any.items.find((x) => haveFor(r.station, x) > 0) : Object.keys(r.cost)[0], one = r.any ? 1 : Object.values(r.cost)[0];
      if (!id) return;
      // something else in there comes back to you first
      for (const [k, want] of [[0, id], [1, r.id]] as const) {
        const other = fur[k];
        if (!other || other.id === want) continue;
        const left = addStack(other);
        if (left > 0) throwStack({ ...other, n: left });
        fur[k] = null;
      }
      const n = Math.min(many ? one * 10 : one, haveFor(r.station, id), maxStack(id) - (fur[0]?.n ?? 0));
      if (n <= 0) { play("denied", 0.7, 0.05, 1.15); return; }
      takeFor(r.station, id, n);
      if (fur[0]) fur[0].n += n; else fur[0] = { id, n };
      play("select", 0.4, 0);
      needsSave = true;
      return;
    }
    // what you make goes on the cursor; something else there goes into the bag, and without room for it nothing is made
    const toHand = invOpen && !r.time, gives = r.gives ?? 1;
    if (toHand && cursorStack && (cursorStack.id !== r.id || cursorStack.n + gives > maxStack(r.id))) {
      const left = addStack(cursorStack);
      if (left > 0) { cursorStack.n = left; return; }
      cursorStack = null;
    }
    let times = 1;
    if (many && !r.time && maxStack(r.id) > 1) for (times = 10; times > 1 && !(canCraft(r, times) && (cursorStack?.n ?? 0) + gives * times <= maxStack(r.id)); ) times--;
    const used: Record<string, number> = Object.fromEntries(Object.entries(costOf(r)).map(([item, n]) => [item, n * times]));
    for (const [item, n] of Object.entries(used)) takeFor(r.station, item, n);
    // points: one for every ingredient used that has a price, 2 if none has; not for what a station makes over time
    // [decompiled: InventoryUtility.Craft]
    if (!r.time) gainSkill("crafting", Object.entries(used).reduce((a, [item, n]) => a + ((worthOf(item)?.sell ?? 0) !== 0 ? n : 0), 0) || 2 * times);
    // any sand: the first in the bag goes [decompiled: InventoryUtility.ConsumeObjectWithTag]
    if (r.any) for (let i = 0; i < times; i++) { const id = r.any.items.find((x) => haveFor(r.station, x) > 0); if (id) { used[id] = (used[id] ?? 0) + 1; takeFor(r.station, id, 1); } }
    if (r.time) smelting.push({ id: r.id, t: r.time, at: stationAt(r.station), used });
    else {
      for (let i = 0; i < times; i++) {
        const made = crafted(r), n = gives + made.extra;
        if (!toHand) addItem(made.id, n);
        else if (cursorStack && cursorStack.id === made.id) cursorStack.n += n;
        else cursorStack = { id: made.id, n };
      }
      if (r.id === "watercan") canFill.watercan = WATER_CAN_MAX; // [data: the workbench makes FullWaterCan]
      syncHotbar();
    }
    sfx("uiPick"); // [decompiled: CraftingUIBase]
    needsSave = true;
  };

  // ----- Input -----
  const keys = new Set<string>();
  // ----- Pause menu (Esc when nothing else is open) -----
  let paused = false;
  let wentTo: [number, number] = [0, 1]; // the way you last walked
  // the game's own menu (see showPause in menu.ts), which closes itself
  const postNow = makePost();
  const setPaused = (v: boolean) => {
    if (v === paused) return;
    paused = v;
    mouse.left = mouse.right = false;
    keys.clear();
    if (v) void showPause(assets, chosen.name).then(async (what) => {
      if (what === "exit") { await writeSave(); quitToMenu(); return; }
      setPaused(false);
      if (what === "stuck" && deathT <= 0) stats.hp = 0; // [decompiled: KillThroughStuckOption: you die as usual]
    });
  };

  addEventListener("keydown", (e) => {
    // (while a text is typed the letters are themselves; the controller's presses stand for the starting keys)
    const typing = !!writing || (invOpen && (petNaming || (naming && !!openCow))), k = typing || !e.isTrusted ? e.key.toLowerCase() : gameKey(e.key.toLowerCase());
    if (mirrorOpen) return;
    if (waking >= 0) { void startSound(); return; }
    if (petNaming && petCard() && petInfoOpen && invOpen) {
      e.preventDefault();
      const c = petCard()!, now = c.name ?? "", f = fontFor(6);
      if (k === "enter" || k === "escape") { petNaming = false; play("select", 0.4, 0); }
      else if (k === "backspace") c.name = now.slice(0, -1) || undefined;
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && (!f || textWidth(f, now + e.key) <= 66)) c.name = (now + e.key).trimStart() || undefined;
      needsSave = true;
      return;
    }
    if (writing) {
      e.preventDefault();
      const now = signs.get(writing) ?? "";
      if (k === "enter" || k === "escape") { writing = null; play("select", 0.4, 0); }
      else {
        const next = k === "backspace" ? now.slice(0, -1) : e.key.length === 1 && !e.ctrlKey && !e.metaKey && now.length < SIGN_MAX ? (now + e.key).trimStart() : now;
        if (next) signs.set(writing, next); else signs.delete(writing);
        const [sx, sy] = writing.split(",").map(Number);
        refreshNear(sx, sy);
      }
      needsSave = true;
      return;
    }
    if (naming && openCow && invOpen) {
      // typing an animal's name: letters go there, not to the game
      e.preventDefault();
      const l = openCow, now = l.called ?? "", f = fontFor(6);
      if (k === "enter" || k === "escape") { naming = false; play("select", 0.4, 0); }
      else if (k === "backspace") l.called = now.slice(0, -1) || undefined;
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && (!f || textWidth(f, now + e.key) <= 72)) l.called = (now + e.key).trimStart() || undefined;
      l.kept = needsSave = true;
      return;
    }
    if (paused) return;
    if (k === "escape" && !invOpen && !mapOpen && !craftOpen) { setPaused(true); return; }
    // while an instrument is played its keys play notes, Shift an octave higher [decompiled: PlayInstrumentHandler]
    if (playingInst) {
      const n = NOTE_KEYS.indexOf(e.code.startsWith("Digit") ? e.code.slice(5) : e.code.startsWith("Key") ? e.code.slice(3).toLowerCase() : k);
      if (n >= 0) { e.preventDefault(); if (!e.repeat) playNote(n + (e.shiftKey ? 12 : 0)); return; }
    }
    keys.add(k);
    if (k === " " || e.key === "Tab" || e.key === " ") e.preventDefault(); // the off-hand button (see updateOffHand)
    startSound();
    if (k === "r" && !e.repeat && !uiOpenNow() && held() === "roofingtool") roofSize = (roofSize % ROOF_SIZES) + 1;
    // a belt or drill in hand: R turns the way it will face [decompiled: the Rotate button, PlaceObjectSlot]
    if (k === "r" && !e.repeat && !uiOpenNow() && TURNS.has(ITEM_TO_TILE[held() ?? ""])) { placeDir = (placeDir + 1) % 4; play("select", 0.4, 0); }
    if (k === "r" && !e.repeat && !uiOpenNow() && DIR_TILES[held() ?? ""]) { placeDir = (placeDir + 1) % DIR_TILES[held()!].length; play("select", 0.4, 0); }
      if (k === "r" && !e.repeat && !uiOpenNow() && AREA_TOOLS[held() ?? ""]) { const { kind, max } = AREA_TOOLS[held()!]; toolSize[kind] = (areaOf(held()!).n % max) + 1; play("select", 0.4, 0); }
    if (k.length === 1 && k >= "0" && k <= "9") {
      selected = k === "0" ? 9 : parseInt(k, 10) - 1;
      sfx("playerSwapItem");
    }
    if (k === "n" && !e.repeat) toggleMusic();
    if (k === "c" && !e.repeat) craftOpen = !craftOpen;
    if (k === "h" && !e.repeat && riding && VEHICLES[riding.id].kart && deathT <= 0 && !uiOpenNow()) sfx(VEHICLES[riding.id].kart!.honk); // [guess: the key]
    // Interact: opens the nearest chest (or closes the open one); next to a station it opens the
    // inventory with that station's window
    if (k === "e" && !e.repeat) {
      const ride = riding || mount || uiOpenNow() ? null : nearVehicle(), beast = riding || mount || ride || uiOpenNow() ? null : nearMount();
      const pick = riding || mount || ride || beast || uiOpenNow() ? null : usePick((t) => !(sitting && SEATS[t]));
      if (pick && SPECIAL_USE.has(pick[2]) && deathT <= 0 && useSpecial(pick[0], pick[1])) { /* writing, or the map */ }
      else if (sitting && !uiOpenNow() && (upright(sitting.tile) === BED || !pick)) standUp();
      else if (riding) { if (deathT <= 0) leaveVehicle(); }
      else if (mount) { if (deathT <= 0) mountOff(); }
      else if (beast) { if (deathT <= 0) mountUp(beast); }
      else if (ride) { if (deathT <= 0) enterVehicle(ride); }
      else if (shop) { closeShop(); invOpen = false; }
      else if (openNet) { openNet = null; invOpen = false; }
      else if (openCow) { openCow = null; invOpen = false; }
      else if (openDresser) { openDresser = null; invOpen = false; }
      else if (openChest) { openChest = null; invOpen = false; }
      else {
        const best = pick && (CHEST_KINDS[pick[2]] || LOCKED_CHESTS[pick[2]]) ? pick : null, station = !!pick && !best && STATIONS.has(pick[2]);
        const door = pick && (pick[2] === WOODDOOR || DOORS[pick[2]]) ? pick : null;
        const statue = nearStatue(), seller = nearMerchant();
        if (seller && deathT <= 0) openShop(seller);
        else if (best) { if (!useLocked(best[0], best[1])) openChestAt(best[0], best[1]); }
        else if (invOpen) { invOpen = false; viaStation = false; }
        else if (station) { invOpen = viaStation = true; stationUse = [pick![0], pick![1]]; }
        else if (door) useDoor(door[0], door[1]);
        else if (useWall()) { /* it goes down */ }
        else if (nearNet() && deathT <= 0) { openNet = nearNet(); invOpen = true; craftOpen = viaStation = false; }
        else if (nearCow() && deathT <= 0) { openCow = nearCow(); invOpen = true; craftOpen = viaStation = false; }
        else if (statue) useStatue(statue);
        else if (aimsCoreGate() && deathT <= 0) useGate(coreGate()!);
        else if (nearCore()) useCore();
        else if (nearPet() && deathT <= 0) { pet!.pat(petHost); sfxAt("pettingSound", pet!.x * TILE, pet!.y * TILE); }
      }
    }
    if (k === "tab") {
      e.preventDefault();
      if (!e.repeat) {
        invOpen = !invOpen;
        viaStation = false;
      }
    }
    if (k === "escape") {
      invOpen = false;
      mapOpen = false;
    }
    if (k === "m" && !e.repeat) {
      mapOpen = !mapOpen;
      mapTimer = 0;
    }
    if (k === "l" && !e.repeat) darkness = !darkness;
    if (k === "escape") craftOpen = false;
    if (k === "f9") resetWorld().then(() => location.reload());
    if (k === "f8") dbDelete(ASSETS_KEY).then(() => location.reload());
  });
  addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); keys.delete(k); if (e.isTrusted) keys.delete(gameKey(k)); });
  const mouse = { x: 0, y: 0, left: false, right: false };
  app.canvas.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (mapDrag && mapOpen) { mapView.x -= (mouse.x - mapDrag.x) / mapCell(); mapView.y -= (mouse.y - mapDrag.y) / mapCell(); mapDrag = { x: mouse.x, y: mouse.y }; mapTimer = 0; }
  });
  app.canvas.addEventListener("pointerdown", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    startSound();
    if (waking >= 0) return;
    // Clicks on the game UI, handled like the game: left click picks up a stack or puts down the
    // one on your cursor (swapping or merging), right click picks up half or puts down one,
    // shift-click moves a stack between the hotbar and the bag (armor goes onto you), recipe slots
    // craft, and clicking outside the windows with a stack on the cursor throws it on the ground.
    const lay = uiLayout();
    naming = petNaming = false;
    if (mapOpen && !lay.open && e.button === 0 && travelClick(mouse.x, mouse.y)) return;
    // the hotbar arrows and the key hints work as buttons whether or not a window is open
    const btn = lay.slots.find((sl) => (sl.kind === "hint" || sl.kind === "hotbarArrow") && inBox(sl.box, mouse.x, mouse.y));
    if (btn) {
      if (e.button === 0) { if (btn.kind === "hint") hintClick(btn.index); else swapHotbar(btn.index === 0 ? -1 : 1); }
      return;
    }
    if (mapOpen && !lay.open) { if (e.button === 0) mapDrag = { x: mouse.x, y: mouse.y }; return; }
    if (lay.open && (e.button === 0 || e.button === 2)) {
      const hit = lay.slots.find((sl) => inBox(sl.box, mouse.x, mouse.y));
      if (hit) {
        if (hit.kind === "cItem" || hit.kind === "cCat" || hit.kind === "cSub" || hit.kind === "cArrow" || hit.kind === "cOpt") { if (e.button === 0) browserClick(hit, e.shiftKey); }
        else if (hit.kind === "recipe") { if (e.button === 0) doCraft(RECIPES[hit.index], e.ctrlKey); }
        else if (hit.kind === "seasonTab") { if (e.button === 0 && hit.index < 2) { seasonTab = (Math.max(0, seasonTab) + (hit.index === 0 ? 1 : SEASON_TABS.length - 1)) % SEASON_TABS.length; sfxAt("inventorySFXCraftingTier", P.x + P.w / 2, P.y); } }
        else if (hit.kind === "button") { if (e.button === 0) inventoryButton(hit.index); }
        else if (bagMode && e.button === 0 && !cursorStack && hit.slot !== undefined) bagClick(hit.slot);
        else if (hit.kind === "trash") trashClick();
        else if (hit.kind === "trashCan") { if (e.button === 0) trashDestroy(); }
        else if (hit.kind === "salvage") salvageClick(hit.index);
        else if (hit.kind === "upgrade") upgradeSlotClick(e.shiftKey);
        else if (e.shiftKey && !cursorStack && craftStation() === "upgradeforge" && hit.slot !== undefined && invSlots[hit.slot] && upTakes(invSlots[hit.slot]!.id)) {
          // shift-click takes it to the upgrade slot, and what was there comes back
          [invSlots[hit.slot], upSlot[0]] = [upSlot[0], invSlots[hit.slot]];
          clickSfx(); needsSave = true;
        }
        else if (hit.kind === "upButton") { if (e.button === 0) upgradeClick(); }
        else if (hit.kind === "buy") { if (e.button === 0) buyOne(hit.index, true); }
        else if (hit.kind === "cowMake") { if (openCow) cowMake(openCow); }
        else if (hit.kind === "petOpen") { if (e.button === 0 && petStack()) { petInfoOpen = !petInfoOpen; sfx("inventorySFXInfoTab"); } }
        else if (hit.kind === "petName") { if (e.button === 0) { petNaming = true; play("select", 0.4, 0); } }
        else if (hit.kind === "petTalent") { const c = petCard(); if (c && e.button === 0 && canTake(c, hit.index)) { c.on |= 1 << hit.index; needsSave = true; play("select", 0.6, 0.15); } }
        else if (hit.kind === "petReset") { const c = petCard(); if (c && e.button === 0 && spentPoints(c) > 0 && (godMode || countOf(COIN) >= PET_RESET)) { if (!godMode) removeItem(COIN, PET_RESET); c.on = 0; needsSave = true; play("select", 0.6, 0); } }
        else if (hit.kind === "cowName") { if (e.button === 0) { naming = true; play("select", 0.4, 0); } }
        else if (hit.kind === "cowBreed") { if (openCow && e.button === 0) { openCow.noBreed = !openCow.noBreed; openCow.kept = needsSave = true; play("select", 0.4, 0); } }
        else if (hit.kind === "vanity") { if (e.button === 0) vanityClick(hit.index); }
        else if (hit.kind === "net") {
          const st = openNet?.slots[hit.index];
          if (openNet && e.shiftKey && !cursorStack && st) { if (addStack({ ...st }) <= 0) { openNet.slots[hit.index] = null; openNet.t[hit.index] = 0; } clickSfx(); needsSave = true; }
          else if (openNet) netClick(openNet, hit.index);
        }
        // shift-click puts a bait in each empty slot
        else if (openNet && e.shiftKey && !cursorStack && hit.slot !== undefined && invSlots[hit.slot] && critterItem(invSlots[hit.slot]!.id)) {
          const st = invSlots[hit.slot]!;
          openNet.slots.forEach((s, j) => { if (!s && st.n > 0) { openNet!.slots[j] = { id: st.id, n: 1 }; openNet!.t[j] = 0; st.n--; } });
          if (st.n <= 0) invSlots[hit.slot] = null;
          clickSfx();
          needsSave = true;
        }
        else if (hit.kind === "sellButton") { if (e.button === 0) sellAll(); }
        else if (hit.kind === "sell") {
          const st = sellSlots[hit.index];
          if (e.shiftKey && !cursorStack && st) { const left = addStack(st); sellSlots[hit.index] = left > 0 ? { ...st, n: left } : null; clickSfx(); needsSave = true; }
          else containerClick(sellSlots, hit.index, e.button === 2);
        }
        // shift-click lays a stack out to sell
        else if (shop && e.shiftKey && !cursorStack && hit.slot !== undefined && invSlots[hit.slot]) {
          const st = invSlots[hit.slot]!;
          if (coinsFor(st.id) > 0) { clickSfx(); moveInto(st, sellSlots, sellSlots.map((_, j) => j)); if (st.n <= 0) invSlots[hit.slot] = null; needsSave = true; }
          else play("denied", 0.7, 0.05, 1.15);
        }
              else if (hit.kind === "skill") { if (e.button === 0) { talentTree = talentTree === hit.index ? -1 : hit.index; sfx("inventorySFXSkill"); } }
          else if (hit.kind === "skillTalent") {
            const k = SKILL_LIST[talentTree]?.[0], l = k && (talents[k] ??= Array(8).fill(0));
            if (k && l && e.button === 0 && talentPoints(k) > 0 && talentOpen(k, hit.index) && l[hit.index] < 5) { l[hit.index]++; sumTalents(); needsSave = true; play("select", 0.6, 0.15); }
          } else if (hit.kind === "skillReset") {
            const k = SKILL_LIST[talentTree]?.[0];
            if (k && e.button === 0 && talents[k]?.some((p) => p > 0) && (godMode || countOf(COIN) >= TALENT_RESET)) { if (!godMode) removeItem(COIN, TALENT_RESET); delete talents[k]; sumTalents(); needsSave = true; play("select", 0.6, 0); }
          }
          else if (hit.kind === "charTab") { if (e.button === 0 && charTabNow() !== hit.index) { skillsOpen = hit.index === 1; soulsOpen = hit.index === 2; sfx(hit.index === 0 ? "inventorySFXEquipmentTab" : "inventorySFXCharacterTab"); } }
        else if (hit.kind === "soul") { const id = SOULS[hit.index].id; if (e.button === 0 && souls.has(id)) { if (!soulsOff.delete(id)) soulsOff.add(id); stats.hp = Math.min(stats.hp, maxHp()); needsSave = true; play("select", 0.4, 0); } }
        else if (hit.kind === "pouchButton") { pouchOpen = !pouchOpen; sfx("inventorySFXInfoTab"); }
        else if (hit.kind === "pot") potClick(hit.index, e.button === 2, e.shiftKey);
        else if (hit.kind === "smelt") smeltClick(hit.index, e.button === 2, e.shiftKey);
        // shift-click puts ore into the open furnace
        else if (e.shiftKey && !cursorStack && hit.slot !== undefined && invSlots[hit.slot] && smeltSlots() && smeltOf(STATION_TILE[craftStation() as Exclude<Station, "hand">], invSlots[hit.slot]!.id)) {
          const st = invSlots[hit.slot]!;
          clickSfx();
          moveInto(st, smeltSlots()!, [0]);
          if (st.n <= 0) invSlots[hit.slot] = null;
          needsSave = true;
        }
        // shift-click puts an ingredient into the open pot
        else if (e.shiftKey && !cursorStack && hit.slot !== undefined && isIngredient(invSlots[hit.slot]?.id ?? "") && potSlots()) {
          const st = invSlots[hit.slot]!;
          clickSfx();
          moveInto(st, potSlots()!, [0, 1]);
          if (st.n <= 0) invSlots[hit.slot] = null;
          needsSave = true;
        }
        else if (hit.kind === "chest") {
          const c = chestSlots();
          if (c && cursorStack && !chestTakes(cursorStack.id, hit.index)) play("denied", 0.7, 0.05, 1.15);
          else if (c) { if (e.shiftKey && !cursorStack) chestShiftClick(hit.index); else containerClick(c, hit.index, e.button === 2, chestCap()); }
        } else if (hit.kind === "chestButton") {
          const c = chestSlots();
          if (c && e.button === 0) {
            sfx("inventorySFXSort");
            if (hit.index === 0) sortContainer(c);
            else if (quickStackInto(c)) needsSave = true;
          }
        }
        // shift-click in your inventory while a chest is open moves the stack into the chest
        else if (openChest && e.shiftKey && !cursorStack && hit.slot !== undefined && hit.slot < BAG_SLOTS && invSlots[hit.slot]) {
          const c = chestSlots()!, st = invSlots[hit.slot]!;
          if (!chestTakes(st.id)) { play("denied", 0.7, 0.05, 1.15); return; }
          clickSfx();
          moveInto(st, c, c.map((_, j) => j), (j) => chestTakes(st.id, j), chestCap());
          if (st.n <= 0) invSlots[hit.slot] = null;
          needsSave = true;
        }
        else if (hit.kind === "salvButton") { if (e.button === 0) salvageAll(); }
        else if (hit.kind === "repairToggle") {
          if (e.button === 0) {
            const m = hit.index === 0 ? "repair" : "reinforce";
            repairMode = repairMode === m ? "" : m;
            sfx((m === "repair" ? "inventorySFXRepair" : "inventorySFXReinforce") + (repairMode ? "On" : "Off"));
          }
        }
        // in repair / reinforce mode a left click on an item repairs it instead of picking it up
        else if (repairMode && e.button === 0 && hit.slot !== undefined && repairSlot(hit.slot)) { /* repaired */ }
        else if (hit.slot !== undefined) slotClick(hit.slot, e.button === 2, e.shiftKey);
        return;
      }
      if (uiOverMouse()) return;
      if (cursorStack) {
        // throw the carried stack in front of you
        throwStack(cursorStack);
        cursorStack = null;
        return;
      }
    }
    if (e.button === 0) mouse.left = true;
    if (e.button === 2) mouse.right = true;
  });
  // A click that is pressed and released between two frames still counts: the release waits
  // until the game loop has seen the press once.
  let leftSeen = true, rightSeen = true, releaseLeft = false, releaseRight = false;
  app.canvas.addEventListener("pointerdown", (e) => {
    if (e.button === 0 && mouse.left) leftSeen = false;
    if (e.button === 2 && mouse.right) rightSeen = false;
  });
  addEventListener("pointerup", () => {
    mapDrag = null;
    if (leftSeen) mouse.left = false; else releaseLeft = true;
    if (rightSeen) mouse.right = false; else releaseRight = true;
  });
  app.ticker.add(() => {
    // runs after the main game loop each frame
    leftSeen = rightSeen = true;
    if (releaseLeft) { mouse.left = false; releaseLeft = false; }
    if (releaseRight) { mouse.right = false; releaseRight = false; }
  }, undefined, -1);
  app.canvas.addEventListener("wheel", (e) => {
    if (browserShown()) {
      // the wheel scrolls the column under the mouse
      const C = L.creative, over = [C.cat, C.sub, C.bg].findIndex((b) => inBox(ubox(b.x, b.y, b.w, b.h), mouse.x, mouse.y));
      if (over >= 0) { browserScroll(over, e.deltaY > 0 ? 1 : -1); return; }
    }
    if (mapOpen && !uiLayout().open) { zoomMap(e.deltaY > 0); return; }
    selected = (selected + (e.deltaY > 0 ? 1 : -1) + 10) % 10;
    sfx("playerSwapItem");
  });

  let torchFrom = -1; // the slot to go back to
  setPadHost({
    canvas: app.canvas,
    mode: () => (paused || mirrorOpen ? "menu" : uiOpenNow() ? "windows" : mapOpen ? "map" : "play"),
    middle: () => ({ x: world.x + (P.x + P.w / 2) * world.scale.x, y: world.y + (P.y + P.h / 2) * world.scale.y }), tile: () => TILE * world.scale.x,
    // what you shoot, throw or cast goes as far as you aim; anything else stays on the tiles around you
    // [decompiled: PlacementHandler FindPlaceablePositionFromMouseOrJoystick, a square of the thing's size + 1.5 tiles]
    reach: () => {
      const id = held() ?? "", tile = ITEM_TO_TILE[id], size = tile === undefined ? undefined : PROPS[tile]?.size;
      return WEAPONS[id]?.ranged || TOMES[id] || BOMBS[id]?.thrown || CASTS[id] || RODS[id] !== undefined ? Infinity : (Math.max(1, ...(size ?? [])) + 1.5) / 2;
    },
    spots: () => uiLayout().slots.map((s) => ({ x: s.box.x + s.box.w / 2, y: s.box.y + s.box.h / 2 })).filter((s) => s.x > 0 && s.y > 0 && s.x < app.screen.width && s.y < app.screen.height),
    slot: (d) => { selected = (selected + d + 10) % 10; play("select", 0.4, 0); }, row: (d) => swapHotbar(d),
    // a torch in hand for as long as it is held [decompiled: QuickSwapTorch_HeldDown; approximation: only one from this row of the hotbar]
    torch: (down) => { if (down) { const i = Array.from({ length: 10 }, (_, k) => hotbar[k]).indexOf("torch"); if (i >= 0 && i !== selected) { torchFrom = selected; selected = i; } } else if (torchFrom >= 0) { selected = torchFrom; torchFrom = -1; } },
    sort: () => inventoryButton(0), stack: () => inventoryButton(1),
    drop: () => {
      if (cursorStack) { throwStack(cursorStack); cursorStack = null; return; }
      const s = uiLayout().slots.find((q) => q.slot !== undefined && inBox(q.box, mouse.x, mouse.y))?.slot, st = s === undefined ? null : invSlots[s];
      if (st) { throwStack(st); invSlots[s!] = null; }
    },
  });

  // Save when the tab is hidden or closed (hidden fires earlier and more reliably than unload)
  addEventListener("beforeunload", () => {
    writeSave(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") writeSave(true);
  });

  // ----- What the hover window says about an item (see hover.ts) -----
  const petLines = (s: Stack): Partial<Parameters<typeof hoverLines>[0]> => {
    const name = PET_OF[s.id], card = cardOf(s), xp = card.xp, lv = petLevel(xp), at = petXpFor(lv), k = PETS[name].kind;
    const stats: HoverLine[] = Object.entries(petSums(name, card)).map(([c, v]) => ({ text: petEffect(Number(c), v), color: HOVER_COLOR.white }));
    if (k !== "buff") stats.unshift({ text: say(k === "range" ? "weaponRangeDamage" : "weaponMeleeDamage", `{0}-{1} ${k === "range" ? "range" : "melee"} damage`, ...spread(petDamage(xp, k))), color: HOVER_COLOR.white });
    return {
      stats, statsTitle: k === "buff" ? { text: say("buffsOwnerTitle", "Buffs owner with:"), color: HOVER_COLOR.buffPet } : { text: say("petStatsTitle", "Pet stats:"), color: HOVER_COLOR.attackPet },
      pet: { level: lv, max: lv >= PET_MAX, xp: [xp - at, petXpFor(lv + 1) - at], buffs: k === "buff" },
    };
  };
  const tomeLines = (id: string): HoverLine[] => {
    const t = TOMES[id], k = MINIONS[t.tome], C = HOVER_COLOR, out: HoverLine[] = [];
    out.push({ text: say("weaponSecondary", "Secondary use: {0}", `Summons ${/^[aeiou]/.test(k.word) ? "an" : "a"} ${k.word} minion${k.orbit ? (k.rays ? " that deals damage on contact" : " that damages enemies on contact") : ""}. Hold to summon or dismiss all.`), color: C.use });
    out.push({ text: say(k.kind === "range" ? "weaponRangeDamage" : "weaponMeleeDamage", `{0}-{1} ${k.kind === "range" ? "range" : "melee"} damage`, ...spread(minionBase(k.mult, t.level))), color: C.minion });
    if (k.digs) out.push({ text: `+${minionDig(t.level)} mining damage`, color: C.minion });
    if (k.burns) out.push({ text: `+${burnOf(t.level)} burn damage applied on hit`, color: C.minion });
    if (k.poison) out.push({ text: `+${Math.round(poisonOf(k, t.level))}% chance to apply poison`, color: C.minion });
    out.push({ text: say("WeaponSecondary/ReservedManaCost", "Mana reservation: {0}", minionCost(t.level)), color: 0xc36ade });
    out.push({ text: say("useItemTerm", "Use: {0}", say("commandMinion", "Command minion.")), color: C.white });
    return out;
  };
  // a set's bonuses, dimmed until enough is worn, then its pieces, the ones you wear in white [decompiled: UIMouse; data: "{0} set: {1}"]
  const setLines = (id: string): HoverLine[] => {
    const set = SETS[SET_OF[id]];
    if (!set) return [];
    const on = new Set(worn().map((s) => s.id)), have = set.pieces.filter((p) => on.has(p)).length;
    return [...set.gives.map((g) => ({ text: say("set", "{0} set: {1}", g.need, g.text), color: have >= g.need ? HOVER_COLOR.set : HOVER_COLOR.setOff })),
      ...set.pieces.map((p) => ({ text: labelOf(p), color: on.has(p) ? HOVER_COLOR.white : HOVER_COLOR.off }))];
  };
  const OFFHAND_TERM = { shield: "Shield", dash: "Dash", teleport: "Teleport", detonate: "MinionDetonation", hook: "GrapplingHook" } as const;
  const offhandLine = (obj: string) => {
    const o = OFFHANDS[obj];
    return o && say(`OffHandMechanics/${OFFHAND_TERM[o.does]}`, OFFHAND_WORDS[o.does], o.does === "hook" ? o.value : Math.round(o.value * 100));
  };
  // the kind of tile the held button last laid, and until when the other kind waits
  const laid = { kind: "", until: 0 };
  const layKind = (kind: string) => { if (laid.kind && laid.kind !== kind && clock < laid.until) return false; laid.kind = kind; laid.until = clock + GROUND_TO_WALL; return true; };
  let hoverMark = ""; // the picture beside the name of the item last looked at
  const itemLines = (id: string, st: Stack | null | undefined): HoverLine[] => {
    const dish = dishOf(id), obj = dish ? DISHES[dish.dish].object : ITEM_OBJECT[id] ?? id, look = ITEM_LOOK[obj] ?? { type: 0, rarity: 0 }, b = BOMBS[id], max = maxDur(id);
    hoverMark = dish || look.type === 1100 ? "hoverFood" : look.type === 1300 ? "hoverCoin" : look.type === 1500 ? "hoverKey" : "";
    return hoverLines({
      obj, name: labelOf(id), rarity: look.rarity, type: look.type, reinforced: isReinforced(st), lvl: st?.l,
      dur: max ? [st ? durOf(st) : max, max] : undefined, full: CANS[id] ? [st ? canFill[id] : 0, CANS[id]] : undefined,
      mana: weaponAt(id, st?.l)?.mana, pierces: WEAPONS[id]?.ranged?.pierce, blast: b && [b.damage, b.tileDamage], pouch: POUCHES[id]?.size,
      conds: consumeConds(id) ?? undefined, condOther: condText, offhand: offhandLine(obj), set: setLines(id),
      ...(TOMES[id] ? { stats: tomeLines(id) } : {}), ...(st && PET_OF[st.id] ? petLines(st) : {}),
    });
  };
  const COND_TEXT: Record<CondKind, (v: number) => string> = {
    food: (v) => `+${v} food`, healPct: (v) => `Heals ${v}% health`, hurt: (v) => `-${v} health`, regen: (v) => `+${v} health over time`,
    maxhp: (v) => `+${v} max health`, glow: () => "Glow", speed: (v) => `${v > 0 ? "+" : ""}${v / 10}% movement speed`,
    perm: (v) => `+${v} max health for good (once)`, doubleFish: (v) => `+${v}% chance to get two fish`, crit: (v) => `+${v}% critical hit chance`,
    melee: (v) => `+${v / 10}% melee damage`, range: (v) => `+${v / 10}% range damage`, mana: (v) => `+${v / 10} mana a second`,
    manaPct: (v) => `Restores ${v}% mana`, magic: (v) => `+${v / 10}% magic damage`,
    fishing: (v) => `+${v} fishing`, armor: (v) => `+${v} armor`, dodge: (v) => `+${v}% dodge chance`, meleeSpd: (v) => `+${v / 10}% melee attack speed`,
    rangeSpd: (v) => `+${v / 10}% range attack speed`, atkSpd: (v) => `+${v / 10}% attack speed`, allDmg: (v) => `+${v / 10}% damage`, critDmg: (v) => `+${v}% critical damage`,
    mining: (v) => `+${v} mining damage`, miningPct: (v) => `+${v}% mining damage`, mineSpd: (v) => `+${v / 10}% mining speed`, maxMana: (v) => `+${v} max mana`,
    thorns: (v) => `+${v} thorns damage`, barrier: (v) => `+${v} magic barrier`, minionDmg: (v) => `+${v / 10}% minion damage`,
    minionSpd: (v) => `+${v / 10}% minion attack speed`, minionCrit: (v) => `+${v}% minion critical hit chance`,
  };
  const condText = (k: Cond) => (k.id[0] === "x" ? moreText(Number(k.id.slice(1)), k.value) : COND_TEXT[k.id](k.value));


  // ----- Combat helpers, explosives and projectiles -----
  let critHit = false; // whether the last damage rolled was a crit (shown in yellow)
  let lastDmg = 1; // that damage before it was one
  // well fed +5% damage, starving -1% a point (per mille)
  const foodPct = () => (stats.hunger >= WELL_FED_AT - tal(139) ? Math.round(50 * (1 + tal(140) / 100)) : stats.hunger < STARVING_BELOW ? -10 * (STARVING_BELOW - stats.hunger) : 0);
  const withCrit = (dmg: number, extraCrit: number) => {
    critHit = Math.floor(Math.random() * 100) < gearStat("crit") + extraCrit;
    lastDmg = dmg;
    if (Math.random() * 100 < (petBuffs()?.[PC.triple] ?? 0) + tal(222)) dmg *= 3;
    return critHit ? Math.round(dmg * (CRIT_MULT + gearStat("critDmg") / 100)) : dmg;
  };
  // What talents add to your own hits [decompiled: EntityUtility.CalculateDamage, PlayerController's after-hit conditions]
  const onBoss = (dmg: number) => Math.round(dmg * (1 + (tal(96) + boostOf("fish")) / 100));
  const onFoe = (l: Larva, dmg: number) => (l.kind === "ShamanBoss" ? onBoss(dmg) : Math.round(dmg * (1 + (((l.poisoned ?? 0) > clock ? tal(130) : 0) + (l.burn ? tal(194) : 0) + ((l.stunT ?? 0) > 0 ? tal(221) : 0)) / 100) *
    // the flame set's extra critical damage on what burns [guess: added to your other critical damage]
    (critHit && l.burn ? 1 + tal(195) / 100 / (CRIT_MULT + gearStat("critDmg") / 100) : 1)));
  const chance = (pct: number) => pct > 0 && Math.random() * 100 < pct;
  // after a hit of yours on a creature (null: a boss with its own body); cost: the mana it took
  const bossHitAt = { x: 0, y: 0 }; // where a boss was last hit
  // the souls of the first three titans [decompiled: PlayerController 7327, AttackSystem 1405-1417]
  const soulStrike = (l: Larva | null, ranged: boolean) => {
    if (!souls.size) return;
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE, x = l ? l.x / TILE : bossHitAt.x, y = l ? l.y / TILE : bossHitAt.y;
    const dx = x - px, dy = y - py, d = Math.max(0.01, Math.hypot(dx, dy)), side = Math.abs(dx) > Math.abs(dy);
    if (!ranged && critHit && soulOn("azeos") && Math.random() < SOUL.beam + tal(202) / 100) soulPowers.beam(px, py, side ? Math.sign(dx) : 0, side ? 0 : Math.sign(dy) || 1, lastDmg);
    if (!soulPowers.ready()) return;
    if (ranged && soulOn("omoroth") && Math.random() < SOUL.wind + tal(204) / 100) soulPowers.wind(x, y, lastDmg);
    if (soulOn("raakar") && Math.random() < SOUL.ball + tal(203) / 100) soulPowers.ball(px, py, dx / d, dy / d, lastDmg, l ? () => (larvae.includes(l) ? { x: l.x / TILE, y: l.y / TILE } : null) : () => { const b = bossList.find((q) => q.near && !q.dead && q.hp > 0 && Math.hypot(q.x - x, q.y - y) < 12); return b ? b.parts()[0] ?? null : null; });
  };
  const landed = (l: Larva | null, ranged: boolean, cost = 0) => {
    soulStrike(l, ranged);
    if (!anyTalent) return;
    if (critHit) { mana = Math.min(manaCap(), mana + Math.round((tal(264) / 100) * cost)); setBoost("critMagic", tal(268) * 10, 6); }
    if (l && !((l.poisoned ?? 0) > clock) && chance(tal(13))) { l.poisoned = clock + 15; setBoost("venom", tal(157), 5); } // [decompiled: CritChanceIncreaseFromPoisonApply]
    if (l && tal(170) < 0) { l.slow = tal(170) * (l.kind === "ShamanBoss" ? 0.5 : 1); l.slowT = 4; }
    if (l && !((l.slipT ?? 0) > clock) && chance(tal(63))) l.slipT = clock + 6;
    // one of eight things, four of which are nothing [decompiled: EntityUtility 1974]
    if (l && tal(299) > 0) {
      const v = tal(299), k = Math.floor(Math.random() * 8);
      if (k === 0 && !l.burn) l.burn = { dmg: v, t: 0, next: BURN.first, end: BURN.time };
      else if (k === 1 && !((l.poisoned ?? 0) > clock)) l.poisoned = clock + 15;
      else if (k === 2 && l.kind !== "ShamanBoss") l.stunT = Math.max(l.stunT ?? 0, 2);
      else if (k === 3) { l.slow = -v * (l.kind === "ShamanBoss" ? 0.5 : 1); l.slowT = 4; }
    }
    if (l && tal(334) > 0 && l.kind !== "ShamanBoss") { l.boomT = clock + CURSE.time; l.boom = tal(334); }
    if (l && l.kind !== "ShamanBoss") {
      if (l.burn && chance(tal(224)) && l.hp > 0) { const d = l.burn.dmg * 4; l.burn = undefined; critHit = false; damageEnemy(l, d, l.x, l.y); }
      if (tal(30) > 0) l.burn = { dmg: Math.round(tal(30) * (1 + tal(314) / 100)), t: l.burn?.t ?? 0, next: l.burn?.next ?? BURN.first, end: (l.burn?.t ?? 0) + BURN.time };
      if (tal(18) < 0) { l.slow = tal(18); l.slowT = SLOW_ON_HIT_SECONDS; }
      if (!((l.stunT ?? 0) > 0) && (chance(tal(318)) || (!ranged && chance(tal(219))))) l.stunT = PET_STUN;
    }
    if (!ranged && tal(19) > 0) stats.hp = Math.min(maxHp(), stats.hp + healed(tal(19))); // for each thing a swing hits [decompiled: EntityUtility.CalculateDamage]
    if (!ranged) return;
    if (l && tal(98) < 0 && chance(20)) { l.slow = tal(98) * (l.kind === "ShamanBoss" ? 0.5 : 1); l.slowT = 4; }
    if (l && l.kind !== "ShamanBoss" && !((l.stunT ?? 0) > 0) && chance(tal(102))) l.stunT = PET_STUN;
    // [decompiled: EntityUtility 1815] charmed for 20 s, not bosses, not twice at once
    if (l && l.kind !== "ShamanBoss" && l.hp > 0 && !((l.charmT ?? 0) > 0) && !isCritter(l.kind) && cattleOid(l.kind) === undefined && chance(tal(214))) { l.charmT = 20; l.foe = undefined; l.foeT = 0; l.hunts = false; l.way = undefined; particles.puff("Hearts", l.x, l.y, 8, [0, 0.8, 0]); }
    setBoost("shots", Math.min(boostOf("shots") + 20, tal(84) * 20), 8);
    if (chance(tal(88))) setBoost("shotCrit", 50, 3);
    if (chance(tal(92))) setBoost("shotMelee", 300, 10);
  };
  // after a swing that hit something; foe: the first thing it hit
  let lastFoe: unknown = null, hitStreak = 0;
  const swung = (foe: unknown) => {
    if (foe === lastFoe) { if (++hitStreak >= 2) setBoost("same", tal(94), 3); } else hitStreak = 0;
    lastFoe = foe;
    if (!anyTalent) return;
    setBoost("hits", Math.min(boostOf("hits") + 20, tal(82) * 20), 8);
    if (!boostOf("swift") && chance(tal(86))) setBoost("swift", 500, 2);
    if (chance(tal(90))) setBoost("meleeRange", 300, 10);
    if (tal(97) && chance(10)) {
      const h = Math.max(1, Math.round(healed((maxHp() * tal(97)) / 100)));
      stats.hp = Math.min(maxHp(), stats.hp + h);
      popup(`+${h}`, P.x + P.w / 2, P.y - 8, 0x5aff6a);
    }
  };
  // a charge that connects (a wall, you, or a hit with pushbackCountsAsCollision) [decompiled:
  // ChargeAttackStateSystem: PendingCollided -> vulnerabilityDuration if it has one, else collideDuration]
  const chargeCollide = (l: Larva, ch: NonNullable<EnemySpec["charge"]>) => {
    const c = l.charge!;
    if (ch.vulnerable) { c.state = "vuln"; c.t = ch.vulnerable; } else { c.state = "stun"; c.t = ch.collide; }
  };
  // push: 100 for each point of the game's pushback, about a tile [approximation of how it slows down]. A plain hit doesn't
  // push, and only a push (or a pet's or minion's hit) interrupts an enemy [decompiled: PlayerController 7343,
  // UpdateHealthFromBufferSystem 293]. 0: not your doing; the tiny default: yours, but no push
  const curseBursts: { x: number; y: number; dmg: number }[] = []; // cursed enemies that died: they burst on the next frame
  const KNOCK = 200; // [data: kKnockbackStrength 2]
  const damageEnemy = (l: Larva, dmg: number, fromX: number, fromY: number, push = 0.001) => {
    if (!larvae.includes(l) || l === mount) return;
    if (l.kind === "ShamanBoss") {
      const b = bossList.find((q) => q.id === "malugaz");
      if (godMode && b) dmg = b.hp;
      if (!b?.hit(dmg, l.x / TILE, l.y / TILE)) return;
      petLearns(dmg);
      l.hurtT = 0.2;
      popup(String(dmg), l.x, l.y - 24, critHit ? 0xffd040 : 0xffffff);
      return;
    }
    const spec0 = ENEMY[l.kind], ch0 = spec0.charge;
    // [decompiled: CalculateDamageReductionFromStatesSystem] capped unless open after a connected charge
    if (spec0.maxHit !== undefined && l.charge?.state !== "vuln") dmg = Math.min(dmg, spec0.maxHit);
    if (godMode && push > 0) dmg = l.hp; // dies at once (push 0 = a spike trap, not you) [decompiled: CalculateDamage]
    if (push > 10 && ch0?.pushbackCollides && l.charge?.state === "charge") chargeCollide(l, ch0);
    l.hp -= dmg;
    l.hurtT = 0.2;
    if (cattleOid(l.kind) === undefined && !isCritter(l.kind)) petLearns(dmg);
    l.aggro = true; // [wiki] orange slimes only fight back once hit
    l.lastHit = clock;
    popup(String(dmg), l.x, l.y - 10, critHit ? 0xffd040 : 0xffffff);
    const d = Math.max(1, Math.hypot(l.x - fromX, l.y - fromY));
    l.kbx = ((l.x - fromX) / d) * push;
    l.kby = ((l.y - fromY) / d) * push;
    const spec = ENEMY[l.kind];
    const snd = creatureSfx(l.kind, spec.gen?.id);
    if (l.hp <= 0) {
      if (push > 0 && !isCritter(l.kind) && cattleOid(l.kind) === undefined) {
        if (chance(tal(175)) && !isBlocking(getTile(Math.floor(l.x / TILE), Math.floor(l.y / TILE)))) callGhost(l.x / TILE, l.y / TILE);
        if ((l.boomT ?? 0) > clock) curseBursts.push({ x: l.x, y: l.y, dmg: l.boom! });
      }
      // a kill of yours gives its max health, up to 1000 [decompiled: UpdateHealthFromBufferSystem]; cattle and mounts count, critters
      // and spike traps don't [data: EnemyAuthoring]
      if (push > 0 && !isCritter(l.kind) && l.kind !== "HiveSpikeTrap") gainSkill("vitality", Math.min(1000, spec.hp));
      // the scarlet set: 3% more crits for 8 s, up to 5 times [decompiled: UpdateHealthFromBufferSystem, StackedCritChance; enemies only]
      if (tal(65) > 0 && push > 0 && !isCritter(l.kind) && cattleOid(l.kind) === undefined) setBoost("kills", Math.min(15, boostOf("kills") + 3), 8);
      if (snd?.[1]) sfxAt(snd[1], l.x, l.y); else play(spec.death, 0.7);
      // death puffs [decompiled: Larva death trigger SmallPurplePuff x30; SlimeBlob.OnDeath SlimeBlobDeathOrange /
      // Red x25 at its particleSpawnLocation (0, 0.5, 0)]; others: their particlesToSpawn on death
      // [decompiled: DeathEffect: creatures ExploDisc(centre, 0.5), Larva 0.25; lifetime 2/15 s]
      particles.tempSprite("ExploDiscID", l.x, l.y, l.kind === "larva" ? 0.25 : 0.5, [0, 0.5, 0], 2 / 15);
      if (l.kind === "larva") particles.puff("SmallPurplePuff", l.x, l.y, 30);
      else if (l.kind === "slime" || l.kind === "redslime") particles.puff(seasonNow() === 3 ? "SlimeBlobDeathSnow" : l.kind === "slime" ? "SlimeBlobDeathOrange" : "SlimeBlobDeathRed", l.x, l.y, 25, [0, 0.5, 0]);
      else if (spec.gen) particles.objectPuffs(spec.gen.id, 0, l.x, l.y);
    if (l.at) wormDeaths.push({ at: l.at, t: 0.5, puffs: l.kind === "WormSegment" ? ["SmallPurplePuff", "CoralDebrisPurple", "BlackDebris"] : ["SmallBrownPuff", "MushroomDebris", "BlackDebris"] });
      // each enemy's own loot table [data: lootTableID on the enemy prefab]
      if (!l.made && !(spec.loot && dropLoot(spec.loot, l.x, l.y)) && !spec.gen) {
        const r = Math.random();
        if (l.kind === "slime" || l.kind === "redslime") { if (r < 0.585) drop("slime", l.x, l.y); else if (r < 0.70) drop("scrap", l.x, l.y); }
        else if (l.kind === "larva") { if (r < 0.06) drop("meat", l.x, l.y); else if (r < 0.30) drop("slime", l.x, l.y); }
        else if (r < 0.46) drop("mushroom", l.x, l.y);
      }
      if (!l.made) seasonDrops(spec.gen?.id ?? SEASON_OID[l.kind], l.x, l.y);
      const sure = l.made ? undefined : SURE_LOOT[l.kind], sureItem = sure && ITEM_FROM_OBJECT[sure[0]];
      if (sureItem) drop(sureItem, l.x, l.y, false, undefined, sure[1]);
      // a saddled animal that is hit drops as an item you can put down again, saddle and all [data: *MountEntity MineableAuthoring,
      // health 2; decompiled: EntityUtility.DropSelfEntity keeps EquippedSaddleCD]
      if (mountOid(l.kind)) { const own = ITEM_OF_OID[mountOid(l.kind)!]; if (own) drop(own, l.x, l.y); }
      // [data: CocoonEntity objectToSpawn 3001, 3-9] a cocoon lets its larvae out
      const so = spec.spawnOnDeath;
      if (so && l.kind === "Cocoon") { sfxAt("cocoonHatchDefaultSfx", l.x, l.y); particles.puff("MediumPurplePuff", l.x, l.y, 60); } // [decompiled: Cocoon.HandleAnimationTrigger]
      if (so) for (let k = so.min + Math.floor(Math.random() * (so.max - so.min + 1)); k > 0; k--) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 6;
        spawnLarva(l.x + Math.cos(a) * r, l.y + Math.sin(a) * r, so.kind);
      }
      removeLarva(l);
    } else {
      if (snd?.[0]) sfxAt(snd[0], l.x, l.y); else play(spec.hurt, 0.6);
      // a hit ends an emote (TookDamage outranks IdleEmoting / CombatEmoting) [decompiled: StateID order]
      if (l.emote) { l.emote = undefined; l.act = undefined; }
      if (push > 1 && !spec.gen && !(l.tookT && l.tookT > 0)) {
        l.tookT = 0.3;
        l.bite = undefined; l.jump = undefined;
        if (l.charge && l.charge.state !== "idle") { l.charge.state = "idle"; l.charge.t = 0; }
      }
      // [decompiled: TakeDamageEffect: HitEffect, mirrored at random; Larva scales it 0.8]
      particles.tempSprite("HitEffect", l.x, l.y, (Math.random() < 0.5 ? -1 : 1) * (l.kind === "larva" ? 0.8 : 1), [0, 0.5, 0]);
      if (spec.gen) particles.objectPuffs(spec.gen.id, 2, l.x, l.y);
    }
  };
  const damageBoss = (dmg: number) => {
    if (!boss.active) return;
    if (godMode) dmg = boss.hp;
    petLearns(dmg);
    boss.hp -= dmg;
    boss.hurtT = 0.15;
    boss.aggro = true;
    boss.lastHit = clock;
    popup(String(dmg), boss.x, boss.y - 38, critHit ? 0xffd040 : 0xffffff);
    { const s = creatureSfx("boss"); if (s?.[0]) sfxAt(s[0], boss.x, boss.y); else play("slimeHurt", 0.7, 0.05, 0.7); }
    if (boss.hp <= 0) endBoss(true);
  };
  // the other bosses: hit the ones with a part that passes the test
  const hurtBosses = (test: (x: number, y: number, r: number) => boolean, roll: () => number): boolean => {
    let any = false;
    for (const b of bossList) {
      const p = b.parts().find((q) => test(q.x * TILE, q.y * TILE, q.r * TILE));
      if (!p) continue;
      const dmg = godMode ? b.hp : roll();
      if (!b.hit(dmg, p.x, p.y)) continue;
      petLearns(dmg);
      bossHitAt.x = p.x; bossHitAt.y = p.y;
      popup(String(dmg), p.x * TILE, (p.y - 2) * TILE, critHit ? 0xffd040 : 0xffffff);
      any = true;
    }
    return any;
  };
  // Calling a boss: its idol put down within 2 tiles of its altar glows for 3 s, then it's there and the idol is gone
  // [decompiled: BossSummoningSystem]. [approximation: an idol can only be put down there]
  // r: how near it has to lie when that isn't 2 tiles; such a boss comes at once, without clearing the ground
  type CallSpot = { item: string; x: number; y: number; r?: number; wait?: number; ready: () => boolean; call: () => void };
  const callSpots: CallSpot[] = [];
  let calling: { spot: CallSpot; t: number; spr: Sprite } | null = null;
  const putIdol = (item: string, wx: number, wy: number): boolean => {
    const s = callSpots.find((q) => ITEM_FROM_OBJECT[q.item] === item && Math.hypot(wx / TILE - q.x, wy / TILE - q.y) <= (q.r ?? 2));
    if (!s || calling || !s.ready()) return false;
    const spr = new Sprite(itemIcons[iconKeyOf(item)] ?? Texture.EMPTY);
    spr.anchor.set(0.5, 0.8);
    spr.position.set(Math.round(s.r ? wx : s.x * TILE), Math.round(s.r ? wy : s.y * TILE));
    spr.zIndex = spr.y;
    entityLayer.addChild(spr);
    calling = { spot: s, t: 0, spr };
    play("magicBuildup", 0.4, 0); // [decompiled: SummonArea]
    return true;
  };
  const updateCall = (dt: number) => {
    if (!calling) return;
    calling.t += dt;
    const glow = 0.5 + 0.5 * Math.sin(calling.t * 12);
    calling.spr.tint = (0xff << 16) | (Math.round(255 - 110 * glow) << 8) | Math.round(255 - 160 * glow);
    if (calling.t < (calling.spot.wait ?? (calling.spot.r ? 1 : 3))) return;
    const { spot, spr } = calling;
    calling = null;
    spr.destroy();
    // the tiles within 3 of it are cleared as it comes
    if (!spot.r) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) <= 3 && isWallLike(getTile(Math.floor(spot.x) + i, Math.floor(spot.y) + j))) bossHost.smash(Math.floor(spot.x) + i, Math.floor(spot.y) + j);
    spot.call();
    play("darkgleam", 1, 0);
    shakeCamera(0.3, 1.5, 1.5);
    needsSave = true;
  };
  const BOSS_DROPS: Record<string, { chest: number; loot: number; always: [string, number][] }> = {
    // [data: BossLarvaEntity / LarvaHiveBossEntity customLoot, lootTableID and chestToSpawn]
    ghorm: { chest: GHORM.chest, loot: GHORM.loot, always: [["LarvaBossCrystal", 1], ["LarvaMeat", 20], ["GhormsStomachBag", 1], ["MysteriousIdol", 1]] },
    hive: { chest: HIVE.chest, loot: HIVE.loot, always: [["LarvaMeat", 15]] },
    // [data: KingSlimeBossEntity customLoot; it has no loot table]
    king: { chest: KING.chest, loot: 0, always: [["KingSlimeCrown", 1], ["RoyalGel", 1], ["PetPrinceSlimeBlobEgg", 1], ["KingSlimeTrophy", 1], ["MusicSheetTerrariaJourneysBeginning", 1], ["HealingPotion", 5]] },
    azeos: { chest: AZEOS.chest, loot: AZEOS.loot, always: [["PileOfChum", 1], ["EchoMapFishingMerchant", 1]] }, // [data: BirdBossEntity customLoot]
    nimruza: { chest: NIMRUZA.chest, loot: NIMRUZA.loot, always: [["VoidNeuronCicada", 1], ["EchoMapLegendaryScepter", 1]] },
    commander: { chest: COMMANDER.chest, loot: COMMANDER.loot, always: [] },
    sahabar: { chest: SAHABAR.chest, loot: SAHABAR.loot, always: [["VoidNeuronRobotBoss", 1], ["VoidMerchantIdol", 1]] }, // [data: RobotBossEntity customLoot]
    ...Object.fromEntries(Object.values(HYDRAS).map((h) => [h.id, { chest: h.chest, loot: h.loot, always: h.always }])),
    worm: { chest: SNAKE.chest, loot: SNAKE.loot, always: [["AtlantianWormHeart", 1]] },
    urschleim: { chest: URSCHLEIM.chest, loot: URSCHLEIM.loot, always: [["GiantMitochondrion", 1]] }, // [data: WallBossEntity customLoot 9414]
    raakar: { chest: RAAKAR.chest, loot: RAAKAR.loot, always: [["EchoMapBindingString", 1]] },
    omoroth: { chest: OMOROTH.chest, loot: OMOROTH.loot, always: [["EchoMapShrineRoom", 1]] },
    ivy: { chest: IVY.chest, loot: IVY.loot, always: [["EchoMapWorshipMural", 1]] },
    morpha: { chest: MORPHA.chest, loot: MORPHA.loot, always: [] },
    igneous: { chest: IGNEOUS.chest, loot: IGNEOUS.loot, always: [["EchoMapTitanTemple", 1]] },
    malugaz: { chest: MALUGAZ.chest, loot: MALUGAZ.loot, always: [["HiveBossCrystal", 1]] }, // [data: ShamanBossEntity customLoot 2502]
  };
  // [decompiled: SlimeBossSystem] while a slime boss is in the air and landing, every tile within 3.5 tiles of it takes 10000 damage
  // with no loot dropped, so it crashes through walls and roots
  const crushAround = (x: number, y: number, r: number) => {
    const bx = x / TILE - 0.5, by = y / TILE - 0.5, btx = Math.round(bx), bty = Math.round(by), n = Math.ceil(r);
    for (let yy = -n; yy <= n; yy++) for (let xx = -n; xx <= n; xx++) {
      const tx2 = btx + xx, ty2 = bty + yy;
      if ((tx2 - bx) ** 2 + (ty2 - by) ** 2 > r * r) continue;
      const t2 = getTile(tx2, ty2);
      if ((isWallLike(t2) && t2 !== CORE) || t2 === ROOT) { setTile(tx2, ty2, AIR); wallDamage.delete(`${tx2},${ty2}`); }
    }
  };
  const bossFx = new Set<string>(); // the effects their bosses keep going this frame
  const bossSay = { text: "", t: 0, dur: 0, x: 0, y: 0 };
  const bossHost: BossHost = {
    loop: (key, effect, x, y) => { bossFx.add(key); particles.loop(key, effect, x * TILE, y * TILE, [0, 0.5, 0]); particles.moveLoop(key, x * TILE, y * TILE); },
    drain: (part) => {
      if (godMode || deathT > 0 || spawnSafe > 0 || waking >= 0) return;
      const d = Math.round(maxHp() * part);
      stats.hp -= d; P.hurtT = 0.2;
      popup(String(d), P.x + P.w / 2, P.y - 8, 0xb060ff);
    },
    say: (text, x, y, dur) => { Object.assign(bossSay, { text: wrapText(text), t: 0, dur, x, y }); },
    file: (f) => assets[f],
    wall: (tx, ty) => isWallLike(getTile(tx, ty)),
    water: (tx, ty) => peekTile(tx, ty) === WATER,
    // [decompiled: SnakePostPositionUpdateSystem.ReplaceTile] (never from under you)
    sea: (tx, ty) => {
      const t = getTile(tx, ty);
      if (t === WATER || t === CORE || t === GREAT_WALL || isPit(t) || Math.hypot(tx + 0.5 - (P.x + P.w / 2) / TILE, ty + 0.5 - (P.y + P.h / 2) / TILE) < 1.2) return;
      if (t !== AIR) bossHost.smash(tx, ty);
      if (getTile(tx, ty) !== AIR) return;
      const k = `${tx},${ty}`; floors.delete(k); tilled.delete(k); watered.delete(k);
      setTile(tx, ty, WATER); needsSave = true;
    },
    biome: (tx, ty) => gameBiomeAt(tx, 1 - ty),
    // (only in the parts of the world you have changed and that are loaded)
    bait: (object, x, y, r) => {
      const id = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.id === object); let best: { x: number; y: number } | null = null, bd = r;
      if (id < GEN_PROP0) return null;
      for (const c of chunks.values()) if (edited.has(c.key)) for (let i = c.data.indexOf(id); i >= 0; i = c.data.indexOf(id, i + 1)) {
        const q = { x: c.cx * CHUNK + (i % CHUNK) + 0.5, y: c.cy * CHUNK + Math.floor(i / CHUNK) + 0.5 }, d = Math.hypot(q.x - x, q.y - y);
        if (d < bd) { bd = d; best = q; }
      }
      for (const [k, t] of hungOver) if (t === id) { const [qx, qy] = k.split(",").map(Number), d = Math.hypot(qx + 0.5 - x, qy + 0.5 - y); if (d < bd) { bd = d; best = { x: qx + 0.5, y: qy + 0.5 }; } }
      return best;
    },
    block: (boxes) => { bossSolids = boxes; },
    slew: () => gainSkill("vitality", 1000), // [wiki: each bulb of Urschleim]
    lava: (tx, ty) => peekTile(tx, ty) === WATER && waterTsAt(tx, ty) === 3,
    item: (o, n, x, y) => { const id = ITEM_FROM_OBJECT[o]; if (id) drop(id, x * TILE, y * TILE, false, undefined, n); },
    burn: (x, y) => bossFire(x, y),
    openRoof: (tx, ty) => { if (!roofOpen(tx, ty)) { roofEdits.set(`${tx},${ty}`, 1); refreshNear(tx, ty); } },
    T: TILE, layer: entityLayer, glow: propEmisLayer, tex: (f) => bossTex[f],
    player: () => ({ x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE, alive: deathT <= 0 }),
    hurt: (dmg, x, y, push, burn) => {
      if (deathT > 0) return;
      hurtPlayer(rollDamage(dmg), true, undefined, burn);
      const dx = P.x + P.w / 2 - x * TILE, dy = P.y + P.h / 2 - y * TILE, d = Math.max(1, Math.hypot(dx, dy));
      if (push) { P.kbx = (dx / d) * push * 130; P.kby = (dy / d) * push * 130; }
    },
    hurtEnemies: (x, y, r, dmg) => { critHit = false; for (const l of [...larvae]) if (!isCritter(l.kind) && Math.hypot(l.x / TILE - x, l.y / TILE - y) <= r) damageEnemy(l, rollSpread(dmg), x * TILE, y * TILE, 200); },
    smash: (tx, ty) => {
      if (getTile(tx, ty) === WATER && hungOver.delete(`${tx},${ty}`)) { refreshNear(tx, ty); needsSave = true; particles.puff("WoodDebris", (tx + 0.5) * TILE, (ty + 0.5) * TILE, 8); return; } // what stands in the water
      const t = getTile(tx, ty);
      if (t === AIR || t === CORE || t === WATER || t === GREAT_WALL || isPit(t)) return;
      const nd = noDrops;
      noDrops = true;
      if (isWallLike(t) || t === ROOT) { setTile(tx, ty, AIR); wallDamage.delete(`${tx},${ty}`); }
      else for (let i = 0; i < 4 && getTile(tx, ty) === t; i++) damageTile(tx, ty, t, 10000, true, true, true); // (objects take 1 a hit)
      noDrops = nd;
    },
    ground: (tx, ty, dug, slime) => {
      if (getTile(tx, ty) !== AIR) return;
      const k = `${tx},${ty}`;
      if (Math.random() < dug) { tilled.add(k); watered.delete(k); }
      if (Math.random() < slime) slimeEdits.set(k, true);
      refreshNear(tx, ty);
      needsSave = true;
    },
    slime: (tx, ty, set) => { if (getTile(tx, ty) === AIR) { slimeEdits.set(`${tx},${ty}`, set || true); refreshNear(tx, ty); } },
    crush: (x, y, r) => crushAround(x * TILE, y * TILE, r),
    flood: (x, y, set) => bossSlimeTrail(x * TILE, y * TILE, set),
    ripple: (x, y) => ripple(x * TILE, y * TILE, 0.5, 0.6),
    sand: (tx, ty) => {
      const k = `${tx},${ty}`, t = getTile(tx, ty);
      if (t === CORE || t === GREAT_WALL) return;
      if (t === WATER || isPit(t)) { setTile(tx, ty, AIR); floors.delete(k); } else if (t !== AIR) bossHost.smash(tx, ty);
      if (getTile(tx, ty) !== AIR || (placedGround.get(k) ?? groundTileset(tx, ty)) === 26) return;
      tilled.delete(k); watered.delete(k);
      placedGround.set(k, 26); // [decompiled: ScarabBossSystem: it adds desert ground (tileset 26)]
      if (slimeSetAt(tx, ty) >= 0) slimeEdits.set(k, false);
      refreshNear(tx, ty);
    },
    shove: (x, y) => { const dx = P.x + P.w / 2 - x * TILE, dy = P.y + P.h / 2 - y * TILE, d = Math.max(1, Math.hypot(dx, dy)); P.kbx = (dx / d) * 120; P.kby = (dy / d) * 120; },
    count: (kind, x, y, r) => larvae.filter((l) => l.kind === kind && Math.hypot(l.x / TILE - x, l.y / TILE - y) <= r).length,
    shake: (dur, amp) => shakeCamera(dur, amp, amp),
    puff: (n, x, y, c, up = 0) => particles.puff(n, x * TILE, y * TILE, c, [0, up, 0]),
    sfx: (n, x, y) => sfxAt(n, x * TILE, y * TILE),
    spawn: (kind, x, y) => { spawnLarva(x * TILE, y * TILE, kind as EnemyKind); },
    creature: (kind, x, y) => { const n = larvae.length; spawnLarva(x * TILE, y * TILE, kind as EnemyKind); return larvae.length > n ? (larvae[n] as Mob) : null; },
    gone: (m) => !larvae.includes(m as Larva),
    remove: (m) => { if (larvae.includes(m as Larva)) removeLarva(m as Larva); },
    free: (tx, ty) => getTile(tx, ty) === AIR,
    died: (b) => {
      gainSkill("vitality", 1000);
      const d = BOSS_DROPS[b.id], tile = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.id === d.chest), name = Object.entries(ITEM_OBJECT).find(([, o]) => objectIdOf(o) === d.chest)?.[0];
      const always = d.always.flatMap(([o, n]) => (ITEM_FROM_OBJECT[o] ? [[ITEM_FROM_OBJECT[o], n] as [string, number]] : []));
      bossChest(tile, name ?? "glurchchest", always, d.loot, b.x * TILE, b.y * TILE);
      popup(`${b.name} defeated!`, b.x * TILE, (b.y - 3) * TILE, 0xffd27a);
      if (SOULS.some((s) => s.id === b.id)) {
        soulOrbs.add(b.id, b.x, b.y);
        const a = coreAdvice(true, () => false, (id) => id !== b.id);
        if (a?.where && mapMarks.delete(`shrine:${a.where}`)) emote("TalkToTheCore", ["I hear the Core whispering..."]); // [decompiled: SoulOrb.OnSpawn]
      }
      bossSaves[b.id] = b.save();
      needsSave = true;
    },
  };
  // What stands outside the screen isn't drawn: chunks reach far past it, and in a wall-rich place that is nine things in ten.
  // Two tiles to spare, and a sprite's own size; anything that isn't a plain sprite or a wall piece is left alone.
  const cullFar = () => {
    const z = world.scale.x, x0 = -world.x / z - TILE * 2, y0 = -world.y / z - TILE * 2, x1 = x0 + app.screen.width / z + TILE * 4, y1 = y0 + app.screen.height / z + TILE * 4;
    for (const c of entityLayer.children) {
      let r = 0, x = c.x, y = c.y;
      if (c instanceof MeshSimple) { const v = c.vertices; x += v[0]; y += v[1]; r = TILE * 3; }
      else if (c instanceof Sprite && !c.children.length) r = Math.max(c.texture.width * Math.abs(c.scale.x), c.texture.height * Math.abs(c.scale.y)) * 1.5;
      else continue;
      const far = x + r < x0 || x - r > x1 || y + r < y0 || y - r > y1;
      if (c.culled !== far) c.culled = far;
    }
  };
  // ----- souls (see souls.ts) -----
  const soulOrbs = new SoulOrbs(bossHost, (id) => souls.has(id), (id) => {
    souls.add(id);
    popup(`Gained the soul of ${SOULS.find((s) => s.id === id)!.name}!`, P.x + P.w / 2, P.y - 14, 0x9ff6ff);
    particles.puff("SmallEnergyExplosion", P.x + P.w / 2, P.y + P.h / 2, 10, [0, 0.5, 0]);
    needsSave = true;
  });
  for (const o of orbSaves) soulOrbs.add(...o);
  const soulPowers = new SoulPowers({
    boss: bossHost,
    strike: (x, y, r, dmg) => {
      let any = false;
      for (const l of [...larvae]) {
        if (isCritter(l.kind) || l === mount || cattleOid(l.kind) !== undefined || Math.hypot(l.x / TILE - x, l.y / TILE - y) > r + (ENEMY[l.kind].radius ?? 0.35)) continue;
        damageEnemy(l, onFoe(l, withCrit(rollSpread(dmg), 0)), x * TILE, y * TILE); any = true;
      }
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x / TILE - x, (boss.y - 12) / TILE - y) < r + 1.2) { damageBoss(onBoss(withCrit(rollSpread(dmg), 0))); any = true; }
      return hurtBosses((bx, by, br) => Math.hypot(bx / TILE - x, by / TILE - y) < r + br / TILE, () => onBoss(withCrit(rollSpread(dmg), 0))) || any;
    },
    pull: (x, y, r, dt) => {
      for (const l of larvae) {
        const dx = x * TILE - l.x, dy = y * TILE - l.y, d = Math.hypot(dx, dy);
        if (d < 4 || d > r * TILE || l.still || isCritter(l.kind) || cattleOid(l.kind) !== undefined || l.kind === "ShamanBoss") continue;
        const [sx, sy] = slide(l, (dx / d) * 1.5 * TILE, (dy / d) * 1.5 * TILE, dt); // [approximation: AddForceToNearbyEntities -50 as 1.5 tiles a second]
        l.x += sx * dt; l.y += sy * dt;
      }
    },
  });
  const updateSouls = (dt: number) => { soulOrbs.update(dt); soulPowers.update(dt); orbSaves = soulOrbs.save(); };
  // The bosses past the wall: each is made when you first come near its place or scan for it (working out its place takes a moment)
  const lateBosses: { id: string; key: string; make: (spots: Record<string, { x: number; y: number }[]>) => void }[] = [];
  let lateIn = 0;
  const wakeLate = (id: string) => {
    const i = lateBosses.findIndex((l) => l.id === id);
    if (i < 0) return;
    const [l] = lateBosses.splice(i, 1);
    l.make(bossSpots(new Set([l.key])));
  };
  let robot: Sahabar | null = null, commander: Commander | null = null;
  const bossFire = (x: number, y: number) => addFlames(x * TILE, y * TILE, 20, true); // [guess: how strong; the game leaves its napalm (object 6630)]
  // a Thumper within 10 tiles of its place brings up Ra-Akar [decompiled: ScarabBossAppearStateRequest]
  let raakarSpot: { x: number; y: number } | null = null;
  const THUMPER = GEN_PROP0 + GEN_PROPS.findIndex((g) => g.id === 151);
  const updateThumper = () => {
    const r = raakarSpot && (bossList.find((b) => b.id === "raakar") as Raakar | undefined);
    if (!r || r.here || !r.near) return;
    const { x, y } = raakarSpot!, n = RAAKAR.lure;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if (i * i + j * j <= n * n && getTile(x + i, y + j) === THUMPER) { r.come({ x: x + i + 0.5, y: y + j + 0.5 }); return; }
  };
  const roomsSeen = new Set<string>();
  const updateLate = (dt: number) => {
    if ((lateIn -= dt) > 0) return;
    lateIn = 1;
    updateThumper();
    const sites = bossSites(), px = P.x / TILE, py = P.y / TILE;
    // a merchant nobody has met yet stands in their room
    for (const [, name, site] of ROOM_MERCHANTS) {
      const s = sites.find((q) => q.key === site);
      if (!s || Math.hypot(s.x - px, s.y - py) > s.r + 30 || merchants.some((m) => m.name === name) || roomsSeen.has(name)) continue;
      roomsSeen.add(name);
      const at = bossSpots(new Set([site]))[name]?.[0];
      if (at) { merchants.push(new Merchant(merchantHost, name, { x: at.x + 0.5, y: at.y + 0.5 })); needsSave = true; }
    }
    if (!lateBosses.length) return;
    for (const l of lateBosses) {
      const s = sites.find((q) => q.key === l.key);
      if (l.key === "hydra" ? mapMarks.has(l.id) || Math.hypot(px, py) > 500 : s && (mapMarks.has(l.id) || Math.hypot(s.x - px, s.y - py) < s.r + 30)) { wakeLate(l.id); return; }
    }
  };
  if (!CREATIVE) {
    lateBosses.push({ id: "azeos", key: "BirdBoss", make: (at) => {
      if (!at.azeos?.length) { console.warn("No spot for Azeos"); return; }
      const home = { x: at.azeos[0].x + 0.5, y: at.azeos[0].y + 0.5 }, a = new Azeos(bossHost, home, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.azeos);
      bossList.push(a);
      callSpots.push({ item: "LargeShinyGlimmeringObject", ...home, r: AZEOS.lure, ready: () => !a.here, call: () => { a.come(); } });
    } });
    lateBosses.push({ id: "omoroth", key: "OctopusBossArea", make: (at) => {
      const pools = (at.omorothpool ?? at.omoroth ?? []).map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
      if (!pools.length) { console.warn("No spot for Omoroth"); return; }
      bossList.push(new Omoroth(bossHost, pools, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.omoroth));
    } });
    lateBosses.push({ id: "raakar", key: "ScarabBossArea", make: (at) => {
      if (!at.raakar?.length) { console.warn("No spot for Ra-Akar"); return; }
      bossList.push(new Raakar(bossHost, { x: at.raakar[0].x + 0.5, y: at.raakar[0].y + 0.5 }, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.raakar));
      raakarSpot = { x: at.raakar[0].x, y: at.raakar[0].y };
    } });
    // The hydras roam their biomes far out; none has a place of its own
    for (const kind of Object.keys(HYDRAS) as HydraKind[]) lateBosses.push({ id: HYDRAS[kind].id, key: "hydra", make: () => { bossList.push(new Hydra(bossHost, kind, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves[HYDRAS[kind].id])); } });
    // The Atlantean Worm swims about the Sunken Sea until a bait pillar draws it up
    lateBosses.push({ id: "worm", key: "hydra", make: () => { bossList.push(new Worm(bossHost, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.worm)); } });
    // Urschleim rolls round the world till it is killed; after that only a Primeval Slime Cell brings it back
    lateBosses.push({ id: "urschleim", key: "hydra", make: () => { bossList.push(new Urschleim(bossHost, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.urschleim)); } });
    // Nimruza comes when the sap is put on the sign in her palace, 3 tiles above it [data: GiantCicadaBossSummonAreaEntity]
    lateBosses.push({ id: "nimruza", key: "GiantCicadaBossDungeon", make: (at) => {
      const s = at.nimruzacall?.[0]; if (!s) { console.warn("No spot for Nimruza"); return; }
      const n = new Nimruza(bossHost, { x: s.x + 0.5, y: s.y + 0.5 - 3 }, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.nimruza);
      bossList.push(n);
      callSpots.push({ item: "GiantCicadaBossSummoningItem", x: s.x + 0.5, y: s.y + 0.5, ready: () => n.dead, call: () => n.call() });
    } });
    // S.A.H.A.B.A.R. sits in its hall till its console is given an override; later one on the rune calls it back, 2.5 tiles above [data: RobotBossSummonArea anticipationTime 4]
    lateBosses.push({ id: "sahabar", key: "RobotBossRoom", make: (at) => {
      const s = at.sahabar?.[0]; if (!s) { console.warn("No spot for S.A.H.A.B.A.R."); return; }
      const r = robot = new Sahabar(bossHost, { x: s.x + 0.5, y: s.y + 0.5 }, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves.sahabar), c = at.sahabarcall?.[0] ?? s;
      bossList.push(r);
      callSpots.push({ item: "RobotBossSummoningItem", x: c.x + 0.5, y: c.y + 0.5, wait: 4, ready: () => r.dead && r.dying < 0, call: () => r.call({ x: c.x + 0.5, y: c.y - 2 }) });
    } });
    // The Core Commander lies in its meteor till someone with all six souls breaks it; later its idol calls it back there
    lateBosses.push({ id: "commander", key: "CrystalMeteorScene", make: () => {
      const was = bossSaves.commander, s = bossSites().find((q) => q.key === "CrystalMeteorScene")!; let at: { x: number; y: number } | null = was?.i ? { x: was.x!, y: was.y! } : null, tile: [number, number] | null = null;
      if (!at) for (let j = -20; j <= 20 && !tile; j++) for (let i = -20; i <= 20; i++) if (getTile(s.x + i, s.y + j) === CRYSTAL_METEOR) { tile = [s.x + i, s.y + j]; break; }
      if (tile) at = { x: tile[0] + 6.5, y: tile[1] - 1.5 - COMMANDER.meteor.up }; // [data: the meteor's corner -6, -2; the boss stands 1.25 above its middle]
      if (!at) { console.warn("No spot for the Core Commander"); return; }
      const c = (commander = new Commander(bossHost, {
        souls: () => SOULS.every((q) => souls.has(q.id)),
        shatter: () => { if (!tile) return; const [w, h] = ENV_SIZE[CRYSTAL_METEOR]!; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = getTile(tile[0] + i, tile[1] - j); if (t === ENV_FILL || t === ENV_FILL_SOFT || t === CRYSTAL_METEOR) setTile(tile[0] + i, tile[1] - j, AIR); } needsSave = true; },
        rocks: (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r && getTile(Math.floor(x) + i, Math.floor(y) + j) === METEOR_ROCK) for (let n = 0; n < 4; n++) bossHost.smash(Math.floor(x) + i, Math.floor(y) + j); },
        pull: (x, y) => { const dx = x * TILE - P.x - P.w / 2, dy = y * TILE - P.y - P.h / 2, d = Math.hypot(dx, dy) || 1; P.kbx = (dx / d) * 1.5 * TILE; P.kby = (dy / d) * 1.5 * TILE; }, // [approximation: AddForceToNearbyEntities -50 as 1.5 tiles a second]
      }, at, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, was));
      bossList.push(c);
      callSpots.push({ item: "CoreBossSummoningItem", ...at, ready: () => c.dead && !c.meteor && c.dying < 0, call: () => c.call() });
    } });
    // the three big slimes wait in their rooms, and Glurch's idol brings them back there, the crown idol King Slime [data: their SummonAreas]
    for (const [id, key] of [["ivy", "PoisonSlimeBossDungeon"], ["morpha", "SlipperySlimeBossDungeon"], ["igneous", "LavaSlimeBossDungeon"]] as const) lateBosses.push({ id, key, make: (at) => {
      if (!at[id]?.length) { console.warn(`No spot for ${id}`); return; }
      const home = { x: at[id][0].x + 0.5, y: at[id][0].y + 0.5 }, b = new BigSlime(bossHost, id, home, { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, bossSaves[id]);
      bossList.push(b);
      callSpots.push({ item: "SlimeBossSummoningItem", ...home, ready: () => b.dead, call: () => b.call() });
      callSpots.push({ item: "KingSlimeSummoningItem", ...home, ready: () => !!bossList.find((q) => q.id === "king")?.dead, call: () => (bossList.find((q) => q.id === "king") as KingSlime).call(home) });
    } });
    const spots = bossSpots(), scale = { hp: bossMax / BOSS_HP, damage: bossLeap / BOSS_LEAP_DAMAGE }, mid = (p: { x: number; y: number }) => ({ x: p.x + 0.5, y: p.y + 0.5 });
    const seeded = new URandom((WORLD_SEED ^ 0x3003) >>> 0);
    if (spots.ghorm?.length) bossList.push(new Ghorm(bossHost, ghormRing(() => seeded.nextFloat(), BOSS_LARVA_RING[0], BOSS_LARVA_RING[1]), mid(spots.ghorm[0]), scale, bossSaves.ghorm));
    if (spots.hive?.length) bossList.push(new HiveMother(bossHost, mid(spots.hive[0]), (spots.egg ?? []).map(mid), scale, bossSaves.hive));
    if (spots.malugaz?.length) bossList.push(new Malugaz(bossHost, mid(spots.malugaz[0]), scale, bossSaves.malugaz));
    const king = new KingSlime(bossHost, { x: BOSS_POS.x + 0.5, y: BOSS_POS.y + 0.5 }, scale, bossSaves.king);
    bossList.push(king);
    // [data: SlimeBossSummonArea optionalBossToSummon 3025] the crown idol works at Glurch's place too
    callSpots.push({ item: "KingSlimeSummoningItem", x: BOSS_POS.x + 0.5, y: BOSS_POS.y + 0.5, ready: () => king.dead, call: () => king.call({ x: BOSS_POS.x + 0.5, y: BOSS_POS.y + 0.5 }) });
    // where each idol calls its boss [data: the SummonArea objects in their rooms, anticipationTime 3]
    callSpots.push({ item: "SlimeBossSummoningItem", x: BOSS_POS.x + 0.5, y: BOSS_POS.y + 0.5, ready: () => bossDefeated && !boss.active, call: () => { bossDefeated = false; startBoss(); boss.aggro = true; } });
    const of = <B extends Boss>(id: string) => bossList.find((b) => b.id === id) as B | undefined;
    const g = of<Ghorm>("ghorm"), h = of<HiveMother>("hive"), m = of<Malugaz>("malugaz");
    if (g && spots.ghormcall) { const at = mid(spots.ghormcall[0]); callSpots.push({ item: "LarvaBossSummoningItem", ...at, ready: () => g.dead, call: () => g.revive(at) }); }
    if (h && spots.hivecall) callSpots.push({ item: "HiveBossSummoningItem", ...mid(spots.hivecall[0]), ready: () => h.dead, call: () => h.revive() });
    if (m) callSpots.push({ item: "ShamanBossSummoningItem", ...mid(spots.malugaz[0]), ready: () => !m.mob, call: () => { m.call(); } });
    console.log(`Bosses: ${JSON.stringify(bossSites())}`);
  }
  // Damage to a tile from a swing or an explosion: walls lose their damage reduction, plants and
  // placed objects take at most 1 a hit; at 0 health the tile breaks and drops what it gives
  const DRILL_ONLY = new Set([COPPER_BOULDER, ...["TinOreBoulderEntity", "IronOreBoulderEntity", "GoldOreBoulderEntity"].map((e) => GEN_TILE_BY_ENTITY[e]).filter((t) => t !== undefined)]);
  const BOULDER_ORE: Record<number, string> = { [COPPER_BOULDER]: ITEM_FROM_OBJECT.CopperOre };
  for (const m of ["Tin", "Iron", "Gold"]) { const t = GEN_TILE_BY_ENTITY[`${m}OreBoulderEntity`]; if (t !== undefined) BOULDER_ORE[t] = ITEM_FROM_OBJECT[`${m}Ore`] ?? ""; }
  const boulderDmg = new Map<string, { factor: number; total: number; at: number; loot: number }>();
  // noWallLoot: walls and roots break without loot [decompiled: skipWallAndRootsLootDropOnDestroy]
  // A wall's hit and break sounds [data: some more files/sfx.json; Wall*BlockEntity TileEffectAuthoring sfxTableDamageId /
  // sfxTableDestroyId; decompiled: EffectEventExtensions.DamageTile, EffectsManager.PlayDestroyTileEffect]: each wall has
  // its own; one without plays the default. Ore in a wall adds oreHit on both.
  const wallSfx = (tx: number, ty: number, t: number, broke: boolean) => {
    const own = tileSfx(t) ?? GEN_TILE_SFX[["WallDirtBlockEntity", "WallClayBlockEntity", "WallStoneBlockEntity"][wallSetOf(t)] ?? "WallDirtBlockEntity"];
    const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
    sfxAt(own?.[broke ? 1 : 0] || (broke ? "defaultTileDestroy" : "defaultTileDamage"), x, y);
    if (FLECK[t] || natOreAt(tx, ty) >= 0) sfxAt("oreHit", x, y);
  };
  let humWait = 0, humming = new Map<string, number>();
  const humTiles: [string, number, number][] = [];
  const destroyFx = new Map<string, number>(); // tile -> clock of its last break effect
  const takeWhile = { start: null as number | null, dur: 0 };
  // The player is moved by mining [decompiled: PlayerController]: a hit that does nothing pushes you 0.3 tiles away from
  // the tile (Pushback: ReceivedPushbackCD covers the distance over 0.1 s along sqrt(t / 0.1), PushbackSystem); the blow
  // that breaks a wall gives an impulse of 10 x (wall - you) [approximation: with the player's mass 1 and linear damping 100
  // (PlayerGhostEntity) at the 20 Hz tick (PlatformConfiguration_PC) the damping stops it after one tick, so it moves you
  // half-way to the wall's centre over 0.05 s; whether the movement code keeps that velocity isn't checked]
  const minePushes: { x: number; y: number; t: number; dur: number; sqrt: boolean }[] = [];
  const minePush = (towardTx: number, towardTy: number, away: boolean) => {
    const vx = towardTx + 0.5 - (P.x + P.w / 2) / TILE, vy = towardTy + 0.5 - (P.y + P.h / 2) / TILE;
    if (away) {
      const d = Math.hypot(vx, vy) || 1;
      minePushes.length = 0; // a new pushback replaces the last one [ReceivedPushbackCD.AddPushback, after 0.1 s]
      minePushes.push({ x: (-vx / d) * 0.3, y: (-vy / d) * 0.3, t: 0, dur: 0.1, sqrt: true });
    } else minePushes.push({ x: vx * 10 * 0.05, y: vy * 10 * 0.05, t: 0, dur: 0.05, sqrt: false });
  };
  let wallChestChance = WALL_CHEST_CHANCE;
  // nothing breaks, and nothing is built, near a terminal that isn't used up or in an emitter's zone [decompiled: ImmunityZoneCD, TileType.immune]
  const guardZones = new Map<string, { tx: number; ty: number; z: number[]; off: number }>();
  const guarded = (tx: number, ty: number) => {
    for (const q of terminals.values()) if (!q.done && Math.hypot(tx + 0.5 - q.x, ty + 0.5 - q.y) < IMMUNE) return true;
    for (const g of guardZones.values()) if (g.off < 0 && inZone(g.z, tx - g.tx, g.ty - ty)) return true;
    return false;
  };
  const blasts: { tx: number; ty: number; t: number }[] = [];
  const damageTile = (htx: number, hty: number, tileHere: number, tileDmg: number, explosion: boolean, noWallLoot = false, drill = false) => {
    // an explosive wall: a hit lights it, and it goes when its health runs out (see EXPLOSIVE_WALLS)
    if (tileHere === GREAT_WALL) return;
    if (guarded(htx, hty)) return;
    // one blast sets off the next
    if (explosion && CHARGES[tileHere]) { if (!blasts.some((b) => b.tx === htx && b.ty === hty)) blasts.push({ tx: htx, ty: hty, t: 0.1 }); return; }
    const exw = EXPLOSIVE_WALLS[tileHere];
    if (exw) {
      const key = `${htx},${hty}`;
      const w = wallDamage.get(key) ?? { dmg: 0, last: clock };
      w.dmg += Math.max(0, tileDmg - (WALL_REDUCTION[tileHere] ?? 0));
      w.last = clock;
      wallDamage.set(key, w);
      if (!fuses.has(key)) {
        fuses.set(key, { t: 0, n: 0 });
        // [decompiled: WallExplosiveBlock: Parry x1 and Sparks x30 when lit]
        particles.puff("Parry", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 1);
        particles.puff("Sparks", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 30);
      }
      if (w.dmg >= (WALL_HP[tileHere] ?? 287)) blowQueue.push([htx, hty]);
      return;
    }
    // a chrysalis on open ground [data: ChrysalisEntity objectID 5511, health 2, no reduction, no loot]
    // (and moss, which is the same tile in other colours [data: StoneCavelingMoss, FungalGrowth, MossGrowth...: health 2, no loot])
    if (tileHere === AIR && (hasChrysalis(htx, hty) || hasMoss(htx, hty))) {
      const key = `${htx},${hty}`;
      const w = wallDamage.get(key) ?? { dmg: 0, last: clock };
      w.dmg += tileDmg;
      w.last = clock;
      wallDamage.set(key, w);
      if (w.dmg < 2) { if (!explosion) play("chrysalisDamage", 0.7, 0.1, 1.3); return; }
      wallDamage.delete(key);
      chrysBroken.add(key);
      if (!explosion) play("chrysalisDestroy", 0.9, 0.1, 0.9);
      refreshNear(htx, hty);
      needsSave = true;
      return;
    }
    if (tileHere === AIR || tileHere === CORE || isPit(tileHere) || tileHere === CHEST || graveAt(htx, hty)) return;
    // a digging spot only gives way to a shovel (see the digging code)
    if (isDigSpot(tileHere)) return;
    const key = `${htx},${hty}`;
    const cx = (htx + 0.5) * TILE, cy = (hty + 0.5) * TILE;
    let hp: number, dmg: number;
    let wobbleAfterBreak = false;
    const fenceOf = fenceSetAt(htx, hty);
    if (DRILL_ONLY.has(tileHere)) {
      // [data: Copper/Tin/Iron/GoldOreBoulderEntity requiresDrill 1, damage reduction 99999999]: only a drill mines ore
      // boulders. Its hits skip the reduction and fall off with the damage taken in the last second, by
      // 0.9^(damage x 0.0137); each 7200 drops one ore, and the boulder (12960480 health) never runs out [data:
      // damageDecreaseFactor 0.9, damageDecreaseExponential 0.013705862, lootDropsWhenDamaged damageToDealToDropLoot 7200
      // dropsLoot Copper/Tin/Iron/GoldOre, spawned 0 to 1 tile from its corner; decompiled: PugAutomationSystem mining job]
      if (!drill) { hp = 1; dmg = 0; }
      else {
        const key = `${htx},${hty}`, b = boulderDmg.get(key) ?? { factor: 1, total: 0, at: clock, loot: 0 };
        if (clock - b.at >= 1) { b.factor = Math.pow(0.9, b.total * 0.013705862); b.total = 0; b.at = clock; }
        b.total += tileDmg;
        b.loot += Math.round(tileDmg * b.factor);
        boulderDmg.set(key, b);
        wobbleTile(htx, hty, 1, false);
        const ore = BOULDER_ORE[tileHere];
        for (; b.loot >= 7200; b.loot -= 7200) if (ore) drop(ore, (htx + Math.random()) * TILE, (hty + Math.random()) * TILE);
        return;
      }
    } else if (isSolid(tileHere)) {
      // walls [data: WallDirt/Clay/StoneBlockEntity 135 / 179 / 300 health, reduction 1 / 22 / 55]
      hp = WALL_HP[tileHere] ?? 135;
      dmg = Math.max(0, tileDmg - (WALL_REDUCTION[tileHere] ?? 0));
    } else if (tileHere === ROOT || tileHere === MUSHROOM) {
      hp = tileHere === MUSHROOM ? 10 : ROOT_HP; // [data: MushroomEntity 10, WoodEntity 10]
      dmg = tileDmg;
    } else if (CRATES.has(tileHere) || tileHere === GIANT_MUSHROOM) {
      // [data: WoodenDestructibleEntity health 2, GiantMushroomEntity 10; no damage cap]
      hp = tileHere === GIANT_MUSHROOM ? 10 : 2;
      dmg = tileDmg;
    } else if (PROPS[tileHere]) {
      // the rooms' props [data: maxHealth]; without health they can't be broken
      if (PROPS[tileHere].hp === undefined) return;
      hp = PROPS[tileHere].hp!;
      // (a closed melody mural takes nothing: its reduction is 1200 until its melody is played)
      const red = PROPS[tileHere].mural && !((muralState.get(key)?.open ?? -1) >= 0) ? MURAL.reduction : PROPS[tileHere].reduction ?? 0;
      dmg = Math.min(Math.max(0, tileDmg - red), PROPS[tileHere].cap ?? Infinity);
    } else if (PLANTS.has(tileHere)) {
      // [data: *PlantEntity health 3, maxDamagePerHit 1]: three hits
      hp = 3;
      dmg = 1;
    } else if (isGlass(tileHere)) {
      hp = 1; // [data: every Wall*GlassBlockEntity and ThinWallGlass*Entity: health 1, no reduction]
      dmg = tileDmg;
    } else if (tileHere === FENCE) {
      hp = 10; // [data: WoodFenceEntity health 10, no damage cap]
      dmg = tileDmg;
    } else {
      // placed objects (torches, workbenches, furnaces, anvils) [data: health 2, at most 1
      // damage per hit], so they always take 2 hits
      hp = PLACED_HP;
      dmg = 1;
    }
    if (godMode && !explosion) dmg = hp;
    if (dmg <= 0) {
      if (explosion) return;
      if (minionDigs) { minionDigs.goal = null; particles.puff("Sparks", cx, cy, 5); play("clunk", 1, 0.1); return; } // it gives up at once
      // the game shows its "needs a drill" / "need a better pickaxe" emote here
      // [decompiled: GetDamageEmoteType RequiresDrill (an ore boulder), GetTileDamageEmoteType NeedHigherMiningSkill;
      // data: I2Languages Emotes/*]
      if (DRILL_ONLY.has(tileHere)) emote("RequiresDrill", ["I need a stationary drill for this", "It's too hard, I need a stationary drill"]);
      else emote("NeedHigherMiningSkill", ["I need higher mining damage", "My mining damage is too low"]);
      // a hit that does nothing [decompiled: PlayerController.PlayMineFailedEffect -> EffectEventExtensions FailedHitWithSparks:
      // SfxID.clunk (volume 1, pitch 1 +- 0.1), Sparks x5; no wobble]
      particles.puff("Sparks", cx, cy, 5);
      play("clunk", 1, 0.1);
      minePush(htx, hty, true);
      return;
    }
    const w = wallDamage.get(key) ?? { dmg: 0, last: clock };
    w.dmg += dmg;
    w.last = clock;
    wallDamage.set(key, w);
    // A hit that doesn't break the tile sends DamageTile, or DamageTileWeak when it would take 12 or more hits like this
    // one (round(maxHealth / damage)); the blow that breaks it sends only DestroyTile [decompiled: PlayerController
    // after damaging a tile, PlayMineEffects]. A weak hit on a wall plays weakHit (dirtImpact 0.6 at pitch 1.2 +- 0.1)
    // instead of the wall's own sound and wobbles half as much [decompiled: EffectEventExtensions.DamageTile]
    const weak = isSolid(tileHere) && Math.round(hp / Math.max(dmg, 1)) >= 12;
    if (isSolid(tileHere) && w.dmg < hp) wobbleTile(htx, hty, weak ? 0.5 : 1);
    if (!explosion && w.dmg < hp) {
      // "This will take a while..." (30+ hits: "...forever") once you've kept weak-hitting walls for 2 s, then at most
      // every 15 s; a normal hit stops it [decompiled: PlayMineEffects thisIsGoingToTakeAWhile, PlayerController.UpdateEmotes;
      // data: I2Languages Emotes/ThisWillTakeAWhile, ThisWillTakeForever]
      if (weak && !minionDigs) {
        const el = takeWhile.start === null ? null : clock - takeWhile.start;
        if (el !== null && el >= takeWhile.dur && el < 17) {
          if (Math.round(hp / Math.max(dmg, 1)) >= 30) emote("ThisWillTakeForever", ["This will take forever..."]);
          else emote("ThisWillTakeAWhile", ["This will take a while..."]);
          takeWhile.start = clock; takeWhile.dur = 15;
        } else if (el === null || el > 17) { takeWhile.start = clock; takeWhile.dur = 2; }
      } else takeWhile.start = null;
    }
    if (!explosion) {
      if (isSolid(tileHere) && w.dmg < hp) {
        if (weak) {
          sfxAt("weakHit", cx, cy);
          if (FLECK[tileHere] || natOreAt(htx, hty) >= 0) sfxAt("oreHit", cx, cy);
        } else wallSfx(htx, hty, tileHere, false);
      } else if (tileHere === ROOT) {
        if (w.dmg < hp) sfxAt(rootSfx(genCell(htx, hty)?.ground)[0], cx, cy);
      } else if (!isSolid(tileHere) && !(w.dmg < hp ? hitSfx(tileHere, cx, cy) : tileSfx(tileHere))) play(w.dmg === dmg ? "digStart" : "dirtHit", 0.3, 0.15);
      // mining XP: 1 per wall hit that deals at least 12 damage [decompiled: OnDamagingTile]
      if (isSolid(tileHere) && dmg >= MINING_XP_MIN_DAMAGE && !minionDigs) gainSkill("mining", 1);
    }
    if (w.dmg < hp) {
      // an object's OnTakeDamage particles (EntityMonoBehaviour.particlesToSpawn, TriggerEvent 2)
      const oid = PROPS[tileHere]?.oid;
      if (oid !== undefined) particles.objectPuffs(oid, 2, (htx + 0.5) * TILE, (hty + 0.5) * TILE);
      return;
    }
    if (tileHere === ROOT) {
      // the big root is the Wood object itself, so it always drops 1 wood (as a dirt wall
      // drops dirt), then rolls the WoodRoot loot table [data: WoodEntity lootTableID 150]:
      // about a third of the time another wood, sometimes a root seed
      // the desert's, sea's and crystal land's roots are wood of their own, with their own loot table
      const ground = genCell(htx, hty)?.ground, [kind, table] = ROOT_KINDS[ground ?? 0] ?? ROOT_KINDS[0], wood = ITEM_FROM_OBJECT[kind] ?? "wood";
      if (!noWallLoot) drop(wood, cx, cy);
      if (!noWallLoot && !dropLoot(table, cx, cy)) {
        if (Math.random() < 0.3246) drop(wood, cx, cy);
        else if (Math.random() < ROOT_SEED_CHANCE) drop("rootseed", cx, cy);
      }
      if (!explosion) sfxAt(rootSfx(ground)[1], cx, cy); // [data: WoodEntity TileEffectAuthoring sfxTableDestroyId]
      detachCoreRoots(htx, hty);
    } else if (CRATES.has(tileHere) || PLANTS.has(tileHere) || tileHere === GIANT_MUSHROOM || PROPS[tileHere]) {
      breakEnvObject(htx, hty, tileHere);
    } else {
      const item = tileHere === FENCE ? BUILD_ITEM_OF[`fence:${fenceOf}`] : TILE_TO_ITEM[tileHere]; // (painted fences have no item here yet)
      const skipLoot = noWallLoot && isWallLike(tileHere);
      if (item && !skipLoot) drop(item, cx, cy);
      if (isSolid(tileHere) && !skipLoot) { const table = wallLoot(item ? ITEM_OBJECT[item] : undefined, wallSetOf(tileHere)); if (table) dropLoot(table, cx, cy); }
      // a later ore in the wall drops its ore [approximation: the game's ore loot amounts aren't read; one ore]
      const lo = isSolid(tileHere) && !FLECK[tileHere] ? natOreAt(htx, hty) : -1;
      const loItem = lo >= 0 ? ITEM_FROM_OBJECT[LATER_ORE[lo].obj] : undefined;
      if (loItem && !skipLoot) drop(loItem, cx, cy);
      // a chest or station spills what it held
      if (CHEST_KINDS[tileHere] || STATIONS.has(tileHere)) { const nd = noDrops; noDrops = false; spillContainer(htx, hty); noDrops = nd; }
      // A wall's break sound and puffs [decompiled: EffectsManager.PlayDestroyTileEffect, run for every destroyed tile,
      // explosions included]: skipped while the same tile had one in the last 1.2 s, or when the player is more than
      // sqrt(200) tiles away
      const pdx = (P.x + P.w / 2) / TILE - (htx + 0.5), pdy = (P.y + P.h / 2) / TILE - (hty + 0.5);
      for (const [k, t] of destroyFx) if (clock - t >= 1.2) destroyFx.delete(k);
      // the broken wall's spot wobbles (amount 1, not ground), which moves the next walls' shared corners
      if (isSolid(tileHere) && !destroyFx.has(key)) wobbleAfterBreak = true;
      if (isSolid(tileHere) && !destroyFx.has(key) && pdx * pdx + pdy * pdy <= 200) {
        destroyFx.set(key, clock);
        wallSfx(htx, hty, tileHere, true);
        // the break puffs: the tile entity's TileEffectAuthoring.destroyPuffs; ore uses its wall's
        const obj = item ? ITEM_OBJECT[item] : undefined;
        const ent = obj && obj.startsWith("Wall") ? obj + "Entity" : ["WallDirtBlockEntity", "WallClayBlockEntity", "WallStoneBlockEntity"][wallSetOf(tileHere)] ?? "WallDirtBlockEntity";
        particles.tileBreak(ent, cx, cy, !prefs.particles);
      } else if (isGlass(tileHere)) {
        if (!destroyFx.has(key) && pdx * pdx + pdy * pdy <= 200) {
          destroyFx.set(key, clock);
          sfxAt("glassDestroy", cx, cy); // [data: the glass tiles' sfxTableDestroyId]
          particles.tileBreak(glassOf(tileHere)!.thin ? "ThinWallGlassEntity" : "WallGlassBlockEntity", cx, cy, !prefs.particles);
        }
      } else if (!isSolid(tileHere) && !breakSfx(tileHere, cx, cy) && !explosion) play("dirtHit", 0.6);
    }
    wallDamage.delete(key);
    if (!explosion && isSolid(tileHere) && !minionDigs) minePush(htx, hty, false);
    if (anyTalent && !explosion && !drill && !noWallLoot && isSolid(tileHere)) {
      const lo = FLECK[tileHere] ? -1 : natOreAt(htx, hty), ore = FLECK[tileHere] ? TILE_TO_ITEM[tileHere] : lo >= 0 ? ITEM_FROM_OBJECT[LATER_ORE[lo].obj] : undefined;
      if (ore) {
        if (Math.random() * 100 < tal(56)) drop(ore, cx, cy);
        const s = slots[heldSlot()];
        if (s && tal(252) && maxDur(s.id) && !isBroken(s)) s.d = Math.min(maxDur(s.id) * (isReinforced(s) ? 2 : 1), durOf(s) + tal(252)); // [decompiled: ChangeDurabilitySystem]
      }
      if (Math.random() * 1000 < tal(60)) dropLoot(350, cx, cy); // [data: LootTableID.ArcheologistWallLoot]
      setBoost("mined", tal(58) * 10, 5); setBoost("dug", tal(151), 5); // [decompiled: OnMiningWallBlock]
    }
    if (getTile(htx, hty) === tileHere) setTile(htx, hty, AIR); // (an object is gone already, and what hung over it is back)
    if (isWallLike(tileHere) || tileHere === FENCE) checkDoors(htx, hty);
    // what hung on the broken wall comes down [decompiled: DestroyEntityIfPlacementNotValidSystem]
    if (isWallLike(tileHere)) SIDES.forEach(([dx, dy], side) => {
      for (const t of [hungOver.get(`${htx + dx},${hty + dy}`) ?? AIR, getTile(htx + dx, hty + dy)])
        if (PROPS[t]?.hang === side) { breakEnvObject(htx + dx, hty + dy, t); torchScan = 0; }
    });
    // the wall beside it may have been hiding a locked chest [decompiled: DestroyTileSystem]: a wall left or right of the way you dig
    if (!explosion && isSolid(tileHere) && !noWallLoot && Math.random() < wallChestChance) {
      const dx = htx + 0.5 - (P.x + P.w / 2) / TILE, dy = hty + 0.5 - (P.y + P.h / 2) / TILE, s = Math.random() < 0.5 ? -1 : 1;
      const nx = htx + (Math.abs(dx) >= Math.abs(dy) ? 0 : s), ny = hty + (Math.abs(dx) >= Math.abs(dy) ? s : 0), nt = getTile(nx, ny);
      const wall = genCell(nx, ny)?.wall ?? -1, chest = LOCKED_TILE[wall === 55 ? "Solarite" : WALL_CHEST[gameBiomeAt(nx, 1 - ny)] ?? ""];
      if (chest && wall >= 0 && isSolid(nt) && nt !== CORE) {
        setTile(nx, ny, chest);
        play("chestUnlock", 0.4, 0); // [data: uiOpenLockedChestSfx]
        particles.puff("ShinyPuff", (nx + 0.5) * TILE, (ny + 0.5) * TILE, 10, [0, 0.5, 0]);
      }
    }
    if (wobbleAfterBreak) wobbleTile(htx, hty, 1, true);
    if (tileHere === GLURCH_CHEST && getTile(htx + 1, hty) === ENV_FILL) setTile(htx + 1, hty, AIR); // its east half
    if (upright(tileHere) === BED) {
      const bx = htx + (tileHere === BED ? 0 : 1), by = hty - (tileHere === BED ? 1 : 0); // its other end
      if (getTile(bx, by) === ENV_FILL) setTile(bx, by, AIR);
      for (const [k, b] of Object.entries(beds)) if (b[0] === htx && b[1] === hty) delete beds[k];
    }
    if (LIGHT_TILES.has(tileHere)) torchScan = 0;
    needsSave = true;
  };
  // Breaking your gravestone (2 hits) gives back everything you had when you died
  const hitGrave = (grave: (typeof graves)[number], tx: number, ty: number) => {
    graveHits.set(grave, (graveHits.get(grave) ?? 0) + 1);
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE, broke = (graveHits.get(grave) ?? 0) >= PLACED_HP;
    const gs = GRAVE_SFX?.[broke ? 1 : 0];
    if (gs) sfxAt(gs, cx, cy);
    if (!broke) return;
    for (const st of grave.items) {
      // put the stacks straight back where there's room, the rest spills on the ground; worn gear stays as worn as it was
      const left = addStack(st);
      if (left > 0) drop(st.id, cx, cy, false, st.d, left, st.l);
    }
    graves.splice(graves.indexOf(grave), 1);
    sfxAt("graveOpen", cx, cy);
    needsSave = true;
  };
  // A melee hit [decompiled: PlayerController.TryDealDamageToAnyEntity, TryDamageAnyEnemies,
  // CalculateTargetHitPosition, FigureOutWhichObjectToDamage; EquipmentSlot.GetHitCollider]:
  // - every enemy whose body overlaps the hit area takes its own damage roll; if any was hit, no
  //   object is hit by this swing
  // - otherwise, of the walls and objects the area overlaps, the one whose tile centre is nearest the
  //   aim point is hit (a sledgehammer hits all of them); a melee weapon only hits roots, plants,
  //   crates and graves
  let pendingHit: { t: number; box: MeleeHitbox; interval: number; mul?: number; push?: boolean; trail?: number; trailId?: number } | null = null;
  let swingWind: number | null = null, swingPush = false; // a swing being charged, 0..1; the hit being worked out pushes
  let storm: { t: number; next: number; dmg: number } | null = null; // the Legendary Pickaxe's
  const trails: { x: number; y: number; t: number; hits: number; dmg: number; id: number; g: Graphics; spr?: Sprite; frames: Texture[] }[] = [];
  // everything within r of a spot is hit as if by a swing
  const swingAround = (x: number, y: number, r: number, dmg: () => number, stun = 0) => {
    let any = false;
    for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && Math.hypot(l.x - x, l.y - y) < r + 6) {
      damageEnemy(l, onFoe(l, dmg()), x, y); landed(l, false); any = true;
      if (stun && larvae.includes(l) && l.kind !== "ShamanBoss" && !((l.stunT ?? 0) > 0) && chance(stun)) l.stunT = PET_STUN;
    }
    if (boss.active && boss.state !== "air" && Math.hypot(boss.x - x, boss.y - y) < r + TILE) { damageBoss(onBoss(dmg())); landed(null, false); any = true; }
    if (hurtBosses((bx, by, br) => Math.hypot(bx - x, by - y) < r + br, () => onBoss(dmg()))) { landed(null, false); any = true; }
    return any;
  };
  const layTrail = (n: number, id: number, ang: number, dmg: number) => {
    sfxAt(id === 9252 ? "crystalDestroy2" : id === 9267 ? "legendaryEnergyProjectileSpawn" /* [guess: the game's own isn't in the sound tables] */ : "hydraShockwaveAnticipate", P.x, P.y);
    for (let i = 1; i <= n; i++) {
      const x = P.x + P.w / 2 + Math.cos(ang) * i * TILE, y = P.y + P.h / 2 + Math.sin(ang) * i * TILE, g = new Graphics(), frames = id === 9273 ? stripFrames("voidClubTrail_spawn.png", 11, 18, 34) : [];
      g.position.set(x, y); g.zIndex = y;
      entityLayer.addChild(g);
      const spr = frames.length ? new Sprite(frames[0]) : undefined;
      if (spr) { spr.anchor.set(0.5, 0.85); g.addChild(spr); }
      trails.push({ x, y, t: 0, hits: 0, dmg: Math.max(1, Math.round(dmg * TRAILS[id].mul)), id, g, spr, frames });
    }
  };
  const updateSwings = (dt: number) => {
    for (const q of curseBursts.splice(0)) {
      const d = Math.round(q.dmg * (1 + (tal(57) + skillBonus("explosives")) / 100));
      particles.puff("SmallEnergyExplosion", q.x, q.y, 1); fxRing(q.x, q.y, TILE);
      critHit = false;
      for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && Math.hypot(l.x - q.x, l.y - q.y) < TILE + 6) damageEnemy(l, rollSpread(d), q.x, q.y);
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x - q.x, boss.y - q.y) < 2 * TILE) damageBoss(rollSpread(d));
      hurtBosses((bx, by, br) => Math.hypot(bx - q.x, by - q.y) < TILE + br, () => rollSpread(d));
    }
    for (const c of [...trails]) {
      const o = TRAILS[c.id];
      c.t += dt;
      if (c.t >= o.life) { c.g.destroy({ children: true }); trails.splice(trails.indexOf(c), 1); continue; }
      if (c.t >= c.hits * TRAIL_HIT.again) { c.hits++; swingAround(c.x, c.y, TRAIL_HIT.r * TILE, () => rollSpread(c.dmg), o.stun); }
      const up = Math.min(1, c.t / 0.12), fade = Math.min(1, (o.life - c.t) / 0.25);
      c.g.alpha = fade;
      if (c.spr) { c.spr.texture = c.frames[Math.min(c.frames.length - 1, Math.floor(c.t * 10))]; continue; }
      c.g.clear();
      // [approximation: the game makes the spikes and the notes from particles]
      if (c.id === 9267) for (let i = 0; i < 3; i++) c.g.circle(Math.sin(c.t * 9 + i * 2) * 5, -4 - i * 5 - c.t * 14, 2.2 - i * 0.4).fill({ color: i % 2 ? 0xffffff : o.color, alpha: 0.9 });
      else for (const [x, h, w] of [[-4, 8, 2.5], [4, 9, 2.5], [0, 14, 3.2]]) c.g.poly([x - w, 1, x, -h * up, x + w, 1]).fill(o.color).poly([x - w * 0.3, 0, x, -h * up, x + w * 0.4, 0]).fill({ color: 0xffffff, alpha: 0.5 });
    }
    if (storm) {
      storm.t -= dt; storm.next -= dt;
      if (storm.next <= 0) {
        storm.next += STORM.every;
        const cx = P.x + P.w / 2, cy = P.y + P.h / 2, d = storm.dmg, pick = pickAt(heldUse() ?? "", heldLevel());
        if (swingAround(cx, cy, STORM.r * TILE, () => withCrit(rollSpread(d), 0))) gainSkill("melee", 1);
        noDrops = godMode;
        pulled(true, () => hitTilesAround(cx, cy, STORM.r * TILE, roundEven((TILE_BASE_DAMAGE + (pick?.mining ?? 0) + gearStat("mining") + skillLevelOf("mining")) * (1 + gearStat("miningPct") / 100))));
        noDrops = false;
        fxRing(cx, cy, STORM.r * TILE, 0x2a8cc8, 0x9fe8ff);
        swingAnim = 0;
      }
      if (storm.t <= 0 || deathT > 0) storm = null;
    }
  };
  const meleeHit = (box: MeleeHitbox, mx: number, my: number, rollDmg: () => number) => {
    const px = P.x + P.w / 2, py = P.y + P.h / 2;
    const fx = facing === "side" ? Math.sign(playerSpr.scale.x) : 0, fy = facing === "down" ? 1 : facing === "up" ? -1 : 0;
    const len = (box.base + box.extra) * TILE, across = box.base * (1 + box.wide) * TILE;
    const cx = px + (fx * len) / 2, cy = py + (fy * len) / 2;
    const hw = (fx ? len : across) / 2, hh = (fy ? len : across) / 2;
    const r = (box.base / 2) * TILE;
    const gap = (x: number, y: number, w2: number, h2: number) => {
      // squared distance from the hit area to a rect (0 = overlapping)
      if (box.round) {
        const dx = Math.max(Math.abs(x - cx) - w2, 0), dy = Math.max(Math.abs(y - cy) - h2, 0);
        return Math.max(0, Math.hypot(dx, dy) - r);
      }
      return Math.hypot(Math.max(Math.abs(x - cx) - hw - w2, 0), Math.max(Math.abs(y - cy) - hh - h2, 0));
    };
    const touchesRect = (x: number, y: number, w2: number, h2: number) => {
      if (box.round) {
        const dx = Math.max(Math.abs(x - cx) - w2, 0), dy = Math.max(Math.abs(y - cy) - h2, 0);
        return dx * dx + dy * dy < r * r;
      }
      return Math.abs(x - cx) < hw + w2 && Math.abs(y - cy) < hh + h2;
    };
    // enemies
    let hitEnemy = false, first: unknown = null;
    const slow = SLOW_ON_HIT[heldUse() ?? ""];
    for (const l of [...larvae]) {
      if (!wormHit(l, (x, y) => touchesRect(x, y, LW / 2, LH / 2))) continue;
      if (isCritter(l.kind)) { squash(l); continue; }
      pulled(true, () => damageEnemy(l, onFoe(l, rollDmg()), px, py, swingPush || chance(tal(25)) ? KNOCK : undefined)); // [guess: a creature's loot comes to you too when you strike it down]
      landed(l, false);
      first ??= l;
      if (slow) { l.slow = slow; l.slowT = SLOW_ON_HIT_SECONDS; }
      hitEnemy = true;
    }
    // a dummy counts what a weapon does to it; any other tool takes it away [approximation]
    for (const d of [...dummies.values()]) if (touchesRect((d.x + 0.5) * TILE, (d.y + 0.5) * TILE, 6, 6)) {
      if (!["melee", "sledge"].includes(toolKind(heldUse() ?? ""))) { removeDummy(d); return; }
      strikeDummy(d, rollDmg());
      hitEnemy = true;
    }
    // a net comes back with what's in it
    for (const n of [...nets]) if (touchesRect((n.x + 0.5) * TILE, (n.y + 0.5) * TILE, 22, 22)) {
      noDrops = godMode;
      drop(NET.item, (n.x + 0.5) * TILE, (n.y + 0.5) * TILE);
      noDrops = false;
      for (const s of n.slots) if (s) drop(s.id, (n.x + 0.5) * TILE, (n.y + 0.5) * TILE);
      sfxAt("hitObjectRopeSfx", (n.x + 0.5) * TILE, (n.y + 0.5) * TILE); // [data: FishingNet.prefab]
      removeNet(n);
      needsSave = true;
      return;
    }
    // an empty boat or cart comes back as its item
    for (const v of [...vehicles]) if (v !== riding && touchesRect(v.x, v.y, 6, 5)) {
      noDrops = godMode;
      drop(v.id, v.x, v.y);
      noDrops = false;
      sfxAt("defaultDeath", v.x, v.y); // [data: Boat.prefab, Minecart.prefab]
      particles.puff("DirtBlockDust", v.x, v.y, 4);
      removeVehicle(v);
      needsSave = true;
      return;
    }
    if (boss.active && boss.state !== "air" && gap(boss.x, boss.y, 0, 0) < BOSS_BODY_R * TILE) {
      damageBoss(onBoss(rollDmg()));
      landed(null, false);
      first ??= boss;
      // half as strong on bosses
      if (slow) { boss.slow = Math.round(slow * 0.5); boss.slowT = SLOW_ON_HIT_SECONDS; }
      hitEnemy = true;
    }
    if (hurtBosses((x, y, r) => gap(x, y, 0, 0) < r, () => onBoss(rollDmg()))) { hitEnemy = true; landed(null, false); first ??= bossList; }
    if (hitEnemy) {
      if (tal(311) > 0) stacks.add("pick");
      swung(first);
      // slower weapons teach more [decompiled: PlayerController.AddCombatSkillByCooldownFromEquipmentSlot]
      const mw = WEAPONS[heldUse() ?? ""];
      gainSkill("melee", mw && !mw.ranged ? mw.cooldown * 2.5 : 1);
      wearHeld();
      return;
    }
    // the aim point
    let ax = fx * AIM_DEFAULT * TILE, ay = fy * AIM_DEFAULT * TILE;
    const mdx = mx - px, mdy = my - py, ml = Math.hypot(mdx, mdy);
    if (ml > 0 && (Math.acos(Math.max(-1, Math.min(1, (mdx * fx + mdy * fy) / ml))) * 180) / Math.PI < AIM_ANGLE) {
      const k = Math.min(ml, AIM_MAX * TILE) / ml;
      ax = mdx * k;
      ay = mdy * k;
    }
    const tpx = px + ax, tpy = py + ay;
    const ext = Math.max(hw, hh, r) + TILE;
    // a wall on the diagonal can't be reached past the two walls beside it: in the game those walls'
    // colliders are nearer and take the hit, so you never dig a corner gap you could squeeze into
    const ptx = Math.floor(px / TILE), pty = Math.floor(py / TILE);
    const cornerHidden = (tx: number, ty: number) =>
      Math.abs(tx - ptx) === 1 && Math.abs(ty - pty) === 1 && isBlocking(getTile(tx, pty)) && isBlocking(getTile(ptx, ty));
    type Cand = { tx: number; ty: number; t: number; d: number; grave?: (typeof graves)[number] };
    const cands = new Map<string, Cand>();
    for (let ty = Math.floor((cy - ext) / TILE); ty <= Math.floor((cy + ext) / TILE); ty++)
      for (let tx = Math.floor((cx - ext) / TILE); tx <= Math.floor((cx + ext) / TILE); tx++) {
        const tcx = (tx + 0.5) * TILE, tcy = (ty + 0.5) * TILE;
        if (!touchesRect(tcx, tcy, TILE / 2, TILE / 2)) continue;
        if (cornerHidden(tx, ty)) continue;
        const d = Math.hypot(tcx - tpx, tcy - tpy);
        const gr = graveAt(tx, ty);
        let ox = tx, oy = ty, t = getTile(tx, ty);
        if (t === ENV_FILL || t === ENV_FILL_SOFT) {
          const a = envAnchorOf(tx, ty);
          if (!a) continue;
          [ox, oy] = a;
          t = getTile(ox, oy);
        }
        if (t === WATER || isPit(t)) t = hungOver.get(`${tx},${ty}`) ?? t; // what hangs over water or a hole
        if (!gr) {
          const chrys = t === AIR && (hasChrysalis(tx, ty) || hasMoss(tx, ty)); // a chrysalis or moss on the ground breaks like an object
          if ((t === AIR && !chrys) || t === CORE || t === CHEST || isDigSpot(t) || isPit(t)) continue;
          if (box.kind === "weapon" && !(chrys || t === ROOT || t === MUSHROOM || PLANTS.has(t) || CRATES.has(t) || t === GIANT_MUSHROOM || PROPS[t]?.hp !== undefined)) continue;
          if (PROPS[t] && PROPS[t].hp === undefined) continue; // unbreakable decoration (stalagmites)
        }
        const k = gr ? `g${tx},${ty}` : `${ox},${oy}`;
        const prev = cands.get(k);
        if (!prev || d < prev.d) cands.set(k, { tx: ox, ty: oy, t, d, grave: gr ?? undefined });
      }
    if (!cands.size) return;
    const list = [...cands.values()].sort((a, b) => a.d - b.d);
    const targets = box.kind === "sledge" ? list : [list[0]];
    const held = heldUse();
    const pick = pickAt(held ?? "", heldLevel()) ?? null;
    // a hit on a wall, root or plant deals 20 + the pickaxe's mining + the sledge's mining + gear +
    // your mining level [decompiled: CalculateDamage]
    // all of it times the gear's mining percentage [decompiled: round((base + Mining) * max(1 + MiningPercentage / 100, 0))]
    const tileDmg = roundEven((TILE_BASE_DAMAGE + withBonus((pick ? pick.mining : 0) + (heldWeap()?.mining ?? 0), isReinforced(slots[heldSlot()])) + gearStat("mining") + skillLevelOf("mining")) * (1 + gearStat("miningPct") / 100));
    let wore = false;
    for (const c of targets) {
      if (c.grave) { const g = c.grave; pulled(true, () => hitGrave(g, c.tx, c.ty)); continue; }
      noDrops = godMode;
      pulled(true, () => damageTile(c.tx, c.ty, c.t, tileDmg, false));
      noDrops = false;
      // a pickaxe or sledgehammer wears on every swing that hits a wall
      if (!wore && (pick || held === "coppersledge") && isSolid(c.t)) { wearHeld(); wore = true; if (tal(311) > 0) stacks.add("pick"); }
    }
  };
  // A shovel dig at a tile [decompiled: PlayerAttackSystem.DamageFromShovel]: it hits the floor or bridge
  // laid there first (health 2, 1 a hit), a digging spot, or else the ground itself, with only the
  // shovel's Digging value. Ground that breaks drops its ground block and leaves a hole.
  const digAt = (tx: number, ty: number, digging: number): boolean => {
    if (guarded(tx, ty)) return false;
    const k = `${tx},${ty}`, t = getTile(tx, ty);
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    const rug = rugs.get(k), fl = floors.get(k); // a rug lies on top of the floor
    let hp: number, dmg: number;
    // a wire lies under rugs and floors but on top of bridges [decompiled: TileTypeUtility.GetSurfacePriorityFromJob: rug 770,
    // floor 730, circuitPlate 710, bridge 650]
    const rail = rails.has(k), wire = !rail && t === AIR && rug === undefined && (!fl || isBridge(fl)) && wireAt(tx, ty);
    if (fl || rug !== undefined || wire || rail) { hp = 2; dmg = 1; }
    else if (isDigSpot(t)) { hp = 1; dmg = 1; }
    else if (t === AIR && !isPlaza(tx, ty) && !inStartRoom(tx, ty) && !overlapsPlayer(tx, ty) && !graveAt(tx, ty)) {
      hp = GROUND_HP[zoneOf(tx, ty)] ?? GROUND_HP[2];
      dmg = digging;
    } else return false;
    if (godMode) dmg = hp;
    const dk = `g:${k}`;
    const w = wallDamage.get(dk) ?? { dmg: 0, last: clock };
    w.dmg += dmg;
    w.last = clock;
    wallDamage.set(dk, w);
    wobbleTile(tx, ty); // [decompiled: DamageTile: ground wobbles too (isGround)]
    popup(String(dmg), cx, cy - 6, 0xffffff);
    // the shovel, then what it hits: the rail, wire, rug, floor, bridge or ground there, or the digging spot
    // [decompiled: ShovelSlot.PlayDigEffects, EffectEventExtensions.DamageTile, EffectsManager.PlayDestroyTileEffect]
    sfxAt("shovelDig", cx, cy);
    const broke = w.dmg >= hp ? 1 : 0;
    if (!rail && !wire && rug === undefined && !fl && isDigSpot(t)) { const ds = tileSfx(t)?.[broke]; if (ds) sfxAt(ds, cx, cy); }
    else {
      const it = rail ? "rail" : wire ? "electricalwire" : rug !== undefined ? BUILD_ITEM_OF[`rug:${rug}`]
        : fl ? FLOOR_ITEM[fl] ?? BUILD_ITEM_OF[`${isBridge(fl) ? "bridge" : "floor"}:${plainSet((fl - 1000) >> 1)}`] : GROUND_ITEM[placedGround.get(k) ?? zoneOf(tx, ty)];
      sfxAt(itemTileSfx(it)?.[broke] || (broke ? "defaultTileDestroy" : "defaultTileDamage"), cx, cy);
    }
    // a hit bridge stirs the water under it, a broken one more [decompiled: EffectEventExtensions, EffectsManager.PlayDestroyTileEffect]
    if (!rail && !wire && rug === undefined && fl && isBridge(fl)) ripple(cx, cy, w.dmg < hp ? 0.5 : 1, w.dmg < hp ? 1 : 2);
    if (w.dmg < hp) return true;
    wallDamage.delete(dk);
    if (rail) {
      rails.delete(k);
      drop("rail", cx, cy);
      refreshNear(tx, ty);
    } else if (wire) {
      wireEdits.set(k, false);
      elecScan = 0;
      drop("electricalwire", cx, cy);
      refreshNear(tx, ty);
    } else if (rug !== undefined) {
      rugs.delete(k);
      const it = BUILD_ITEM_OF[`rug:${rug}`];
      if (it) drop(it, cx, cy);
      refreshNear(tx, ty);
    } else if (fl) {
      floors.delete(k);
      const it = FLOOR_ITEM[fl] ?? BUILD_ITEM_OF[`${isBridge(fl) ? "bridge" : "floor"}:${plainSet((fl - 1000) >> 1)}`]; // a painted one gives the plain one back
      if (it) drop(it, cx, cy);
      refreshNear(tx, ty);
    } else if (isDigSpot(t)) {
      // [data: DiggingSpotEntity lootTableID 50; the later biomes' 52 - 56]
      if (!dropLoot(PROPS[t]?.loot ?? DIGSPOT_LOOT, cx, cy)) drop("scrap", cx, cy);
      setTile(tx, ty, AIR);
    } else {
      drop(GROUND_ITEM[placedGround.get(k) ?? zoneOf(tx, ty)] ?? GROUND_ITEM[2], cx, cy);
      placedGround.delete(k);
      tilled.delete(k);
      watered.delete(k);
      setTile(tx, ty, HOLE);
      // the ground block's break puffs [data: Ground<Dirt|Clay|Stone>BlockEntity TileEffectAuthoring]
      particles.tileBreak(["GroundDirtBlockEntity", "GroundClayBlockEntity", "GroundStoneBlockEntity"][placedGround.get(k) ?? zoneOf(tx, ty)] ?? "GroundDirtBlockEntity", cx, cy, !prefs.particles);
      // the stones and grass lying there go with the ground
      const hc = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
      if (hc) redrawDecor(hc);
    }
    needsSave = true;
    return true;
  };
  // frames of a horizontal (or, for the dynamite pack, vertical) strip
  const stripFrames =(file: string, n: number, fw: number, fh: number) => {
    const base = fxTex[file];
    if (!base) return [] as Texture[];
    const vertical = base.height > base.width;
    return Array.from({ length: n }, (_, i) => new Texture({ source: base.source,
      frame: new Rectangle(vertical ? 0 : i * fw, vertical ? base.height - (i + 1) * fh : 0, fw, fh) }));
  };
  // a plain white square tinted, for things whose art is a particle effect
  const dotSprite = (color: number, size: number) => {
    const s = new Sprite(Texture.WHITE);
    s.tint = color;
    s.width = s.height = size;
    s.anchor.set(0.5);
    return s;
  };
  type Bomb = { foe?: Larva; kind: string; x: number; y: number; t: number; spr: Sprite; frames: Texture[] };
  type Thrown = { kind: string; x: number; y: number; dx: number; dy: number; mul: number; t: number; bounces: number; spr: Sprite; frames: Texture[] };
  // foe: an enemy's shot (hurts you, not enemies); frames: its animation
  type Shot = { burn?: number; skill?: [SkillName, number]; cost?: number; curse?: number; minion?: boolean; x: number; y: number; vx: number; vy: number; t: number; dmg: number; crit: number; spr: Sprite; foe?: boolean; pet?: boolean; goes?: number; frames?: Texture[]; fps?: number;
    side?: boolean; // a creature's shot at another: whether it hits the charmed ones or the others
    pierced?: Set<Larva>; hitSound?: string; boom?: number; blast?: Ranged["blast"];
    flight?: Flight; age?: number; bounces?: number; last?: Larva; tick?: number; stacks?: StackKind; poison?: number }; // (see laterWeapons.ts)
  type Fx = { spr: Sprite; t: number; life: number; frames?: Texture[] };
  const bombs: Bomb[] = [], thrown: Thrown[] = [], shots: Shot[] = [], fxs: Fx[] = [];
  const bombSprite = (kind: string) => {
    const b = BOMBS[kind];
    const frames = stripFrames(b.sheet, b.frames, b.fw, b.fh);
    if (kind === "seekerbomb" && itemIcons[kind]) frames.splice(0, frames.length, itemIcons[kind]); // [approximation: its item's picture; its own sprite isn't in the export]
    const spr = frames.length ? new Sprite(frames[0]) : dotSprite(0x303030, 6);
    spr.anchor.set(0.5, frames.length ? 0.75 : 0.5);
    entityLayer.addChild(spr);
    return { spr, frames };
  };
  // Placed bombs burn for 4 s, then explode [data: lifetime 4]
  const placeBomb = (kind: string, tx: number, ty: number) => {
    const { spr, frames } = bombSprite(kind);
    const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
    spr.position.set(x, y + 4);
    spr.zIndex = y;
    if (kind === "seekerbomb") { bombs.push({ kind, x, y, t: SEEKER.life, spr, frames }); sfxAt("seekerFuse", x, y); return; }
    bombs.push({ kind, x, y, t: BOMB_FUSE, spr, frames });
    play("fuse", 0.5, 0);
  };
  // see GRENADE: thrown along ang, wound up 0..1
  const throwGrenade = (kind: string, x: number, y: number, ang: number, windup: number) => {
    const { spr, frames } = bombSprite(kind);
    thrown.push({ kind, x, y, dx: Math.cos(ang), dy: Math.sin(ang), mul: 1 + (GRENADE.speedMul - 1) * windup, t: 0, bounces: 0, spr, frames });
  };
  let throwWind: number | null = null;
  let shotWind: number | null = null; // a bow or staff being charged, 0..1
  // what the held weapon has saved up, for the bar [decompiled: EquipmentConditionBarUISystem]: how full, in how many parts
  const savedUp = (): [number, number] | null => {
    const o = ITEM_OBJECT[heldUse() ?? ""], k: StackKind | null = o === "LegendaryMortar" ? "blasts" : o === "LegendaryScepter" ? "curse" : o === "LegendaryStaff" ? "beam" : o === "LegendaryMiningPick" ? "pick" : null;
    return k && stacks.of(k) ? [stacks.of(k) / STACKS[k].max, k === "beam" ? 1 : STACKS[k].max] : null;
  };
  let warmT = 0; // how long a gun that has to spin up first has been
  // a tier each 1/tiers of the way [decompiled: EquipmentSlot.Windup; WindupEffectCueSystem: clapper (0.1, pitch
  // 0.93 + 0.04 x tier) per new tier, then charge_bar_ui_1 (0.014) every 0.5 s while full]
  const windCue = (w: number, tiers: number, dt: number) => {
    const tier = Math.floor(w * tiers + 1e-6);
    if (tier > castCue.tier) { castCue.tier = tier; play("clapper", 0.1, 0, 0.93 + 0.04 * tier); }
    if (w >= 1) { castCue.soundT -= dt; if (castCue.soundT <= 0) { play("chargeBar", 0.014, 0); castCue.soundT = 0.5; } }
  };
  // ----- Fishing (see fishing.ts) -----
  const hook = { x: 0, y: 0, dx: 0, dy: 1, px: 0, py: 0, face: "down" as "down" | "up" | "side", side: 1 }; // where it's aimed, from where, facing which way
  let rightWas = false, reelT = 0, fought = false;
  // the pool of Omoroth's your hook is in, when its bait is on the line and it's down there [decompiled: Fishing, BaitOctopusBoss]
  const omorothPool = () => {
    const o = bossList.find((b) => b.id === "omoroth") as Omoroth | undefined;
    return o && !o.here && slots[EQUIP_FIRST + 6]?.id === ITEM_FROM_OBJECT.BaitOctopusBoss ? o.poolAt(hook.x / TILE, hook.y / TILE) : -1;
  };
  const angler = new Fishing({
    minigame: () => prefs.minigame,
    // [wiki: each fishing skill level gives 1 fishing]
    stats: () => ({ fishing: gearStat("fishing") + skillLevelOf("fishing"), bites: gearStat("bites"), moreFish: gearStat("moreFish"), moreLoot: gearStat("moreLoot"), closer: 0 }),
    land: (reach) => {
      hook.x = hook.px + hook.dx * reach * TILE; hook.y = hook.py + hook.dy * reach * TILE;
      for (let r = 0; r <= reach; r += 0.2) if (isSolid(peekTile(Math.floor((hook.px + hook.dx * r * TILE) / TILE), Math.floor((hook.py + hook.dy * r * TILE) / TILE)))) return null;
      const tx = Math.floor(hook.x / TILE), ty = Math.floor(hook.y / TILE);
      if (peekTile(tx, ty) !== WATER || floors.get(`${tx},${ty}`)) return null;
      return { needed: fishingNeeded(gameBiomeAt(tx, 1 - ty), waterTsAt(tx, ty)), shoal: envMarkerAt(tx, ty) === ENV_FISH || omorothPool() >= 0 };
    },
    roll: (fish) => {
      if (omorothPool() >= 0) return { item: "", oid: 0, fish: false };
      const fine = fish && chance(tal(180)); // a talent: at least an uncommon one [decompiled: Fishing, IncreasedChanceForHigherRarityFish]
      const tx = Math.floor(hook.x / TILE), ty = Math.floor(hook.y / TILE), t = fishingTables(gameBiomeAt(tx, 1 - ty), waterTsAt(tx, ty));
      let plain: Catch | null = null;
      for (let k = 0; k < (fine ? 200 : 8) && lootLoaded(); k++)
        for (const [name] of rollLoot(fish ? t.fish : t.loot)) {
          const item = ITEM_FROM_OBJECT[name];
          if (!item) continue;
          const got = { item, oid: objectIdOf(name) ?? 0, fish };
          if (!fine || (GEN_ITEM_INFO[item]?.rarity ?? 0) >= 1) return got;
          plain ??= got;
        }
      return plain;
    },
    rnd: Math.random,
  });
  const FISH_EMOTES = ["The fish aren't biting", "I need better tools for these waters"]; // [data: Emotes/...]
  const splashAt = (sound: string | null, volume = 0.6) => {
    if (sound) play(sound, volume, 0.1);
    particles.puff("SmallWaterSplash", hook.x, hook.y, 6); // (the puff stirs the water)
  };
  const updateFishing = (dt: number, right: boolean, aim: number, blocked: boolean) => {
    const px = P.x + P.w / 2, py = P.y + P.h / 2, rod = RODS[heldUse() ?? ""] !== undefined;
    const pressed = right && !rightWas;
    rightWas = right;
    if (!rod || deathT > 0) { if (angler.busy) angler.cancel(); return; }
    if (angler.phase === "idle") { if (blocked) return; hook.px = px; hook.py = py; }
    // walking off, or being pushed, ends it [decompiled: more than 0.1 tile]
    else if (angler.phase !== "pull" && Math.hypot(px - hook.px, py - hook.py) > 0.1 * TILE) { angler.cancel(); return; }
    if (angler.phase === "idle" || angler.phase === "cast") { hook.dx = Math.cos(aim); hook.dy = Math.sin(aim); hook.face = facing; hook.side = playerSpr.scale.x; }
    for (const e of angler.update(dt, right, pressed)) {
      if (e === "throw") play("shoop", 0.4, 0.1, 1.4);
      else if (e === "land") splashAt("fishSplash", 0.5);
      else if (e === "bite") { emote("bite", ["!"]); splashAt("fishSplash2"); }
      else if (e === "unskilled") { emote("fishing", FISH_EMOTES); ripple(hook.x, hook.y, 0.3, 0.3); }
      else if (e === "hooked") play("fishHook", 0.7, 0.05);
      else if (e === "caught") play("successTone", 0.5, 0);
      else if (e === "escaped") play("fishFail", 0.6, 0);
      else if (e === "snapped") { play("lineSnap", 0.8, 0.05); play("fishFail", 0.6, 0); }
      else if (e === "pull") { if (peekTile(Math.floor(hook.x / TILE), Math.floor(hook.y / TILE)) === WATER) splashAt("fishSplash"); }
      else if (e === "done" && angler.catch) {
        const got = angler.catch, pool = got.item ? -1 : omorothPool();
        if (pool >= 0) {
          const o = bossList.find((b) => b.id === "omoroth") as Omoroth, b = slots[EQUIP_FIRST + 6];
          o.come(pool);
          if (b && --b.n <= 0) slots[EQUIP_FIRST + 6] = null;
        }
        if (!got.item) { angler.catch = null; needsSave = true; continue; }
        pulled(true, () => drop(got.item, px, py, false, undefined, got.fish && Math.random() * 100 < gearStat("doubleFish") ? 2 : 1));
        gainSkill("fishing", 1);
        // one bait is used up
        const bait = slots[EQUIP_FIRST + 6];
        if (bait && isBait(bait.id) && !godMode && Math.random() * 100 >= gearStat("keepBait")) { bait.n--; if (bait.n <= 0) slots[EQUIP_FIRST + 6] = null; }
        angler.catch = null;
        needsSave = true;
      }
    }
    if (angler.phase === "wait") {
      // the float bobs, harder while something nibbles
      if (Math.random() < dt * (angler.nibble > 0 ? 8 : 0.7)) ripple(hook.x + (Math.random() - 0.5) * 4, hook.y, 0.2, angler.nibble > 0 ? 0.35 : 0.08);
    } else if (angler.phase === "mini") {
      reelT -= dt;
      if (angler.reeling && reelT <= 0) { play("fishReel", 0.3, 0.05); reelT = 0.4; }
      if (angler.struggling && !fought) play("fishStruggle", 0.5, 0.1);
      fought = angler.struggling;
      if (Math.random() < dt * (angler.struggling ? 12 : 3)) ripple(hook.x + (Math.random() - 0.5) * 8, hook.y + (Math.random() - 0.5) * 6, 0.3, angler.struggling ? 0.5 : 0.15);
    }
  };
  // the line, the float and what hangs from it
  const lineGfx = new Graphics(), sinkSpr = new Sprite(), lootSpr = new Sprite();
  sinkSpr.anchor.set(0.5); lootSpr.anchor.set(0.5);
  entityLayer.addChild(lineGfx, sinkSpr, lootSpr);
  let sinkOf = "";
  const rodFrames: Record<string, Texture[]> = {};
  const readRod = async (id: string) => {
    rodFrames[id] = [];
    if (!assets[RODS[id]]) return;
    const b = await nearestTex(RODS[id]);
    rodFrames[id] = Array.from({ length: 100 }, (_, i) => new Texture({ source: b.source, frame: new Rectangle((i % 10) * 40, Math.floor(i / 10) * 40, 40, 40) }));
  };
  const drawLine = (tipX: number, tipY: number, rod: string) => {
    const ph = angler.phase, on = ph === "throw" || ph === "wait" || ph === "mini" || ph === "pull";
    lineGfx.visible = sinkSpr.visible = on;
    lootSpr.visible = false;
    lineGfx.clear();
    if (!on) return;
    if (sinkOf !== rod && fxTex[SINKER_SHEET]) { sinkOf = rod; sinkSpr.texture = new Texture({ source: fxTex[SINKER_SHEET].source, frame: new Rectangle(...sinkerRect(rod)) }); }
    const wet = peekTile(Math.floor(hook.x / TILE), Math.floor(hook.y / TILE)) === WATER;
    let x = hook.x, y = hook.y;
    if (ph === "throw") {
      const u = Math.min(1, angler.t / FISHING.throwTime), ex = hook.px + hook.dx * angler.reach * TILE, ey = hook.py + hook.dy * angler.reach * TILE;
      x = tipX + (ex - tipX) * u; y = tipY + (ey - tipY) * u - Math.sin(u * Math.PI) * TILE;
    } else if (ph === "pull") {
      const u = Math.min(1, angler.t / FISHING.pull), v = u * u * (3 - 2 * u);
      x = hook.x + (hook.px - hook.x) * v; y = hook.y + (hook.py - hook.y) * v - Math.sin(u * Math.PI) * TILE * 1.5;
      const ic = angler.catch && smallPic(angler.catch.item);
      if (ic) { lootSpr.visible = true; lootSpr.texture = ic; lootSpr.position.set(Math.round(x), Math.round(y) + 7); }
    } else {
      if (wet) y += FISHING.sink * TILE - Math.max(-3, Math.min(3, (water?.sim.heightAt(hook.x / TILE, hook.y / TILE) ?? 0) * 12));
      if (angler.nibble > 0) y += 2 + Math.sin(clock * 30);
    }
    x = Math.round(x); y = Math.round(y);
    sinkSpr.position.set(x, y);
    sinkSpr.zIndex = lootSpr.zIndex = Math.max(hook.y, playerSpr.zIndex) + 0.02;
    lineGfx.zIndex = sinkSpr.zIndex + 0.01;
    // a slack line hangs a little
    const sag = ph === "mini" && angler.reeling ? 0 : ph === "wait" ? 5 : 2;
    lineGfx.moveTo(tipX, tipY).quadraticCurveTo((tipX + x) / 2, (tipY + y) / 2 + sag, x, y).stroke({ width: 1, color: angler.ended === "snapped" ? 0xff5050 : 0xffffff, alpha: 0.75 });
  };
  // The reeling game [data: FishingUI: root 4.875 under the middle; the fish moves 3 each way over the bar; the rod at
  // (-3.125, 1.5); the tension bar 0.594 under; decompiled: FishingUI.LateUpdate]
  const drawReel = (K: number) => {
    if (angler.phase !== "mini") return;
    const Y = -4.875, box = (k: string, x: number, y: number, w: number, h: number, tint = 0xffffff) => { const b = ubox(x, Y + y, w, h); drawNine(hud, k, b.x, b.y, b.w, b.h, K, tint); };
    const fight = angler.struggling && !angler.ended, strain = fight && angler.reeling, t = clock;
    box("hpFrame", 0, 0, 6.375, 0.625);
    box("fishBar", 0, 0, 6.25, 0.5);
    // the rod, its tip and the line down to the fish
    const tip = angler.reeling ? [-3.125 - 1.135 - 0.151 + 1.135, 1.5 + 0.904 - 1] : [-3.125 - 0.385 + 0.464, 1.5 - 1 + 1.087];
    const shake = strain ? Math.sin(t * 64) * 0.1 - 0.05 : fight ? Math.sin(t * 32) * 0.1 - 0.05 : 0;
    const fx = angler.pos * 3, fy = shake;
    hud.moveTo(ux(tip[0]), uy(Y + tip[1])).lineTo(ux(fx + 0.0625), uy(Y + fy + 0.0625)).stroke({ width: K, color: strain ? 0xff3030 : 0xffffff });
    box(angler.reeling ? "reelRodPull" : "reelRod", angler.reeling ? -3.125 - 1.135 + 0.9 : -3.125 - 0.385, 1.5 - 1, 1.125, 2.625);
    if (!angler.reeling || Math.floor(t * 12) % 2) box("reelHandle", -3.125 - 0.385, 0.5, 1.125, 2.625);
    box(fight ? "fishIconFight" : "fishIcon", fx, fy, 0.75, 0.5, angler.ended === "caught" ? 0x4cff63 : fight ? 0xffaaaa : 0xffffff);
    box("fishTension", 0, -0.59375, 6.375, 0.3125);
    const w = 6.25 * Math.min(1, angler.tension), red = Math.round(255 * (1 - Math.min(1, angler.tension)));
    if (w > 0.1) box("fishTensionFill", -3.125 + w / 2, -0.59375, w, 0.1875, (255 << 16) | (red << 8) | red);
  };
  // plants shaking (see PLANT_SHAKE): turned about their pivot, then put back
  const shakes: { s: EnvSprite; t: number; dir: number; x: number; y: number }[] = [];
  // A hit tile wobbles (see WOBBLE) [decompiled: EffectsManager.WobbleSequence fills WobbleArray (tile x, isGround ? -1 : 0,
  // tile z, wobbleCurve(t / 0.2) x amount), 10 at once; the Amplify/TopWall vertex shader (DXBC from the installed game,
  // disassembled) moves every tile vertex within 1.5 tiles of one: v = (vertex x - x, h, vertex z - z) with h the vertex's
  // height (+1 for ground), offset = normalize(v) x h x amount in x and up for a wall, in x and z for ground, the biggest
  // of the active ones winning]. So a wall's top corners and its face's top edge (h 1) move, its foot (h 0) doesn't, and
  // the next walls' shared corners move with them. A new hit on the same tile restarts it.
  const wobbles = new Map<string, { tx: number; ty: number; t: number; amt: number; a: number; ground: boolean; sp?: MeshSimple; x?: number; y?: number }>();
  // a vertex's screen offset (px) from the active wall wobbles: world (x, z) in tiles, height h
  const wobbleOffset = (vx: number, vz: number, h: number): [number, number] => {
    let bx = 0, by = 0, best = 0;
    if (h <= 0) return [0, 0];
    const up = pulses.size ? pulseAt(vx, vz) : 0;
    for (const w of wobbles.values()) {
      if (w.ground || w.a === 0) continue;
      const dx = vx - (w.tx + 0.5), dz = vz - (w.ty + 0.5), L = Math.hypot(dx, h, dz);
      if (L >= 1.5) continue;
      const ox = (dx / L) * h * w.a, oy = (h / L) * h * w.a, m = Math.hypot(ox, oy);
      if (m > best) { best = m; bx = ox; by = oy; }
    }
    return [bx * TILE, -by * TILE - up];
  };
  let pulseClock = 0, pulseNext = 0;
  const pulseAt = (vx: number, vy: number) => {
    for (let y = -1; y <= 0; y++) for (let x = -1; x <= 0; x++) if (tileAt(vx + x, vy + y) === HIVE_WALL) return hivePulse(vx, vy, pulseClock);
    return 0;
  };
  // ten times a second: which walls on screen breathe, and which of them moved a pixel since
  const updatePulses = (dt: number) => {
    const moved = new Set<string>();
    pulseClock += dt;
    if (pulseClock < pulseNext) return moved;
    pulseNext = pulseClock + 0.1;
    const x0 = Math.floor(-world.x / zoom / TILE) - 1, y0 = Math.floor(-world.y / zoom / TILE) - 1;
    const x1 = x0 + Math.ceil(app.screen.width / zoom / TILE) + 2, y1 = y0 + Math.ceil(app.screen.height / zoom / TILE) + 2;
    const now = new Set<string>();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (tileAt(x, y) === HIVE_WALL)
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (isWallTile(tileAt(x + i, y + j))) now.add(`${x + i},${y + j}`);
    for (const k of pulses.keys()) if (!now.has(k)) { pulses.delete(k); wobbledTops.add(k); }
    for (const k of now) {
      const [x, y] = k.split(",").map(Number), v = [pulseAt(x, y), pulseAt(x + 1, y), pulseAt(x, y + 1), pulseAt(x + 1, y + 1)].join();
      const was = pulses.get(k);
      if (was === v) continue;
      if (was === undefined) freshFace(k); // new here, or the walls around it changed
      pulses.set(k, v);
      moved.add(k);
    }
    return moved;
  };
  // a wall top's corners (SW, NW, NE, SE as wallTopVerts gives them) with the wobble added
  const wobbleTopVerts = (tx: number, ty: number, v: Float32Array) => {
    const xs = [tx, tx, tx + 1, tx + 1], zs = [ty + 1, ty, ty, ty + 1];
    for (let i = 0; i < 4; i++) { const [ox, oy] = wobbleOffset(xs[i], zs[i], 1); v[i * 2] += ox; v[i * 2 + 1] += oy; }
    return v;
  };
  const wobbleTile = (tx: number, ty: number, mult = 1, wall = false) => {
    const k = `${tx},${ty}`, old = wobbles.get(k);
    const amt = (WOBBLE.amt[0] + Math.random() * (WOBBLE.amt[1] - WOBBLE.amt[0])) * mult;
    if (wall || isSolid(getTile(tx, ty))) { wobbles.set(k, { tx, ty, t: 0, amt, a: 0, ground: false }); return; }
    ripple((tx + 0.5) * TILE, (ty + 0.5) * TILE, 1, mult); // shaking ground stirs the water beside it [decompiled: WobbleAtPosition, isGround]
    // ground: its cell sprite grows about its middle, the corners (0.5, 1, 0.5) away moving 0.5 / sqrt(1.5) x amount
    // in x and z [approximation: the neighbours' shared corners stay put]
    const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
    const sp = c?.root ? c.sprites[(ty - Math.floor(ty / CHUNK) * CHUNK) * CHUNK + (tx - Math.floor(tx / CHUNK) * CHUNK)] : undefined;
    if (!sp) return;
    wobbles.set(k, { tx, ty, t: 0, amt, a: 0, ground: true, sp, x: old?.x ?? sp.position.x, y: old?.y ?? sp.position.y });
  };
  // wall faces currently drawn as meshes so their top edge can move
  const faceMeshes = new Map<string, MeshSimple[]>();
  const chunkOfTile = (tx: number, ty: number) => chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
  const freshFace = (k: string) => {
    for (const m of faceMeshes.get(k) ?? []) if (!m.destroyed) m.destroy();
    faceMeshes.delete(k); faceSkip.delete(k);
  };
  const updateWobbles = (dt: number) => {
    const moved = updatePulses(dt);
    for (const [k, w] of wobbles) {
      w.t += dt;
      w.a = w.t >= WOBBLE.dur ? 0 : unityCurve(WOBBLE.curve, w.t / WOBBLE.dur) * w.amt;
      if (w.ground && w.sp && !w.sp.destroyed) {
        const s = 1 + 2 * (0.5 / Math.sqrt(1.5)) * w.a;
        const sx = Math.sign(w.sp.scale.x) || 1, sy = Math.sign(w.sp.scale.y) || 1;
        const bw = w.sp.texture.width, bh = w.sp.texture.height;
        w.sp.scale.set(sx * s, sy * s);
        w.sp.position.set(w.x! + (bw * (1 - s)) / 2, w.y! + (bh * (1 - s)) / 2);
      }
      if (w.t >= WOBBLE.dur || w.sp?.destroyed) wobbles.delete(k);
    }
    // walls within reach of a wall wobble: their tops and faces
    const near = new Set<string>();
    for (const w of wobbles.values()) if (!w.ground) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) near.add(`${w.tx + dx},${w.ty + dy}`);
    for (const k of moved) near.add(k);
    for (const k of [...near, ...wobbledTops]) {
      const [tx, ty] = k.split(",").map(Number);
      const c = chunkOfTile(tx, ty);
      if (!c?.root) continue;
      const lx = tx - c.cx * CHUNK, ly = ty - c.cy * CHUNK;
      const m = c.topMeshes.get(ly * CHUNK + lx);
      if (m && !m.destroyed) m.vertices = wobbleTopVerts(tx, ty, wallTopVerts(tx, ty, lx * TILE, ly * TILE));
      const om = c.oreTops.get(ly * CHUNK + lx);
      if (om && !om.destroyed) om.vertices = wobbleTopVerts(tx, ty, wallTopVerts(tx, ty, lx * TILE, ly * TILE));
    }
    wobbledTops.clear();
    for (const k of near) wobbledTops.add(k);
    // faces: a mesh per face while it moves, the chunk's batched faces drawn without it
    const redraw = new Set<Chunk>();
    for (const k of near) {
      const [tx, ty] = k.split(",").map(Number);
      const c = chunkOfTile(tx, ty);
      if (!c?.root || !c.faces) continue;
      let ms = faceMeshes.get(k);
      if (ms?.[0]?.destroyed) { freshFace(k); ms = undefined; }
      if (!ms) {
        const parts = faceParts(tx, ty);
        if (!parts.length) continue;
        ms = parts.map((tex) => stillMesh({ texture: tex, vertices: new Float32Array(8), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) }));
        c.root.addChildAt(ms[0], c.root.getChildIndex(c.faces) + 1);
        for (let i = 1; i < ms.length; i++) c.root.addChildAt(ms[i], c.root.getChildIndex(ms[i - 1]) + 1);
        faceMeshes.set(k, ms);
        faceSkip.add(k);
        redraw.add(c);
      }
      const lx = (tx - c.cx * CHUNK) * TILE, ly = (ty - c.cy * CHUNK) * TILE;
      // top-left, top-right (height 1, on the tile's south edge), bottom-right, bottom-left (height 0)
      const [ax, ay] = wobbleOffset(tx, ty + 1, 1), [bx, by] = wobbleOffset(tx + 1, ty + 1, 1);
      const v = faceVerts(tx, ty).map((p, i) => p + (i % 2 ? ly : lx));
      v[0] += ax; v[1] += ay; v[2] += bx; v[3] += by;
      for (const m of ms) m.vertices = v;
    }
    for (const [k, ms] of faceMeshes) {
      if (near.has(k) || pulses.has(k)) continue;
      for (const m of ms) if (!m.destroyed) m.destroy();
      faceMeshes.delete(k);
      faceSkip.delete(k);
      const [tx, ty] = k.split(",").map(Number);
      const c = chunkOfTile(tx, ty);
      if (c) redraw.add(c);
    }
    for (const c of redraw) redrawFaces(c);
  };
  const wobbledTops = new Set<string>();
  const shakeProp = (tx: number, ty: number, fromX: number) => {
    const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
    const s = c?.props.get((ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK)) as EnvSprite | undefined;
    const pv = s?.pv ?? (s?.anchor?.y === 1 ? [0, 0] : undefined); // (one hung by its foot turns about it as it is)
    if (!s || !pv || s.destroyed) return;
    const old = shakes.find((k) => k.s === s);
    if (old) { old.t = 0; return; }
    const sx = s.scale.x < 0 ? -1 : 1;
    const dir = Math.sign(fromX - (tx + 0.5) * TILE || 1) * sx > 0 ? 1 : -1;
    shakes.push({ s, t: 0, dir, x: s.x, y: s.y });
    s.pivot.set(pv[0], pv[1]);
    s.position.set(s.x + sx * pv[0], s.y + pv[1]);
  };
  const updateShakes = (dt: number) => {
    for (let i = shakes.length - 1; i >= 0; i--) {
      const k = shakes[i], s = k.s;
      k.t += dt;
      const u = k.t / PLANT_SHAKE.dur;
      if (s.destroyed) { shakes.splice(i, 1); continue; }
      if (u >= 1) { s.pivot.set(0, 0); s.position.set(k.x, k.y); s.rotation = 0; s.scale.y = 1; shakes.splice(i, 1); continue; }
      // Unity turns counter-clockwise for positive degrees; plantShakeL is R mirrored
      s.rotation = -k.dir * unityCurve(PLANT_SHAKE.rot, u) * Math.PI / 180;
      s.scale.y = unityCurve(PLANT_SHAKE.sy, u);
    }
  };
  // A slime's jump attack [decompiled: JumpAttackStateRequest / JumpAttackStateSystem; data: SlimeBlobEntity
  // and AggressiveSlimeBlobEntity: distanceToAttack 3, anticipationTime 0.55, airTime 0.45, jumpMoveSpeed 100,
  // cooldown 0]: anyone within 3 tiles (plus their combat radius) along walkable tiles starts it. It holds
  // still for the anticipation, aims again and leaps; the push falls off over the 0.45 s
  // (jumpMoveSpeed x (1 - elapsed / airTime), 10 tiles/s at the start with damping 10). The leap hits
  // within 0.375 of it (stopping it); then it recovers 0.5 s. Gives how it moves.
  // an animation's event: its sound, puffs and the white flash that warns of a strike [decompiled: SpriteObjectAnimationEventEffects]
  const eventFx = (l: Larva, list: EventFx | undefined, name: string) => {
    // a brute's club comes down in front of it [decompiled: CavelingBrute.AE_AttackEffects: 1.5 tiles off, 2.85 up, 2.5 aside, 1.5 down]
    if (name === "attack" && /CavelingBrute$|^DesertBrute$/.test(l.kind) && Math.hypot(l.x - P.x, l.y - P.y) < 20 * TILE) {
      const side = l.dir === "side", d = (side ? 2.5 : l.dir === "up" ? 2.85 : 1.5) * TILE;
      const x = l.x + (side ? (l.spr.scale.x < 0 ? -d : d) : 0), y = l.y + (side ? 0 : l.dir === "up" ? -d : d);
      sfxAt("voidBruteAttackSfx", l.x, l.y);
      particles.puff(zoneOf(Math.floor(x / TILE), Math.floor(y / TILE)) === 2 ? "StoneImpact" : "DirtImpact", x, y);
    }
    const e = list?.[name];
    if (!e || Math.hypot(l.x - P.x, l.y - P.y) > 20 * TILE) return;
    if (e[0] && GEN_SFX[e[0]]) sfxAt(e[0], l.x, l.y);
    if (e[1]) { l.flashT = l.flashFor = Math.abs(e[1]); l.bright = e[1] < 0; l.spr.filters = [(l.flashF ??= new ColorMatrixFilter())]; l.flashF.matrix = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]; }
    for (const [id, n, x, y, z] of e[2] ?? []) particles.puff(id, l.x, l.y, n, [x, y, z]);
  };
  const flashNow = (l: Larva, dt: number) => {
    if (!l.flashT) return;
    l.flashT = Math.max(0, l.flashT - dt);
    if (!l.flashT) { l.spr.filters = []; return; }
    // it grows to its end, then stops [data: brightFlashCurve / simpleFlashCurve, two keys each]
    const u = 1 - l.flashT / l.flashFor!, u2 = u * u, u3 = u2 * u, [top, m] = l.bright ? [0.8, 2.6538053] : [0.33, 1.0429139];
    const a = (3 * u2 - 2 * u3) * top + (u3 - u2) * m, k = Math.max(0, a);
    l.flashF!.matrix = [1 - k, 0, 0, 0, k, 0, 1 - k, 0, 0, k, 0, 0, 1 - k, 0, k, 0, 0, 0, 1, 0];

  };
  const hop = (l: Larva, spec: EnemySpec, dt: number, dx: number, dy: number, dp: number): [number, number] => {
    if (!l.jump) eventFx(l, EVENT_FX.slime, "anticipation");
    const j = (l.jump ??= { state: "antic", t: SLIME_JUMP.antic, dx: 0, dy: 0 });
    let vx = 0, vy = 0;
    j.t -= dt;
    if (j.state === "antic") {
      if (Math.abs(dx) > 1) l.spr.scale.x = dx < 0 ? -1 : 1;
      if (j.t <= 0) { eventFx(l, EVENT_FX.slime, "attack"); j.state = "air"; j.t = SLIME_JUMP.air; j.dx = dx / Math.max(1, dp); j.dy = dy / Math.max(1, dp); }
    } else if (j.state === "air") {
      const k = Math.max(0, j.t / SLIME_JUMP.air) * SLIME_JUMP.speed * TILE;
      vx = j.dx * k; vy = j.dy * k;
      // against the player's hurt capsule (0.7 x 0.4 tiles, as for contact hits)
      if (Math.abs(dx) < (SLIME_JUMP.hitR + 0.35) * TILE && Math.abs(dy) < (SLIME_JUMP.hitR + 0.2) * TILE) {
        hurtPlayer(rollDamage(spec.damage), false, l);
        const d = Math.max(1, dp);
        // [decompiled: JumpAttackStateSystem: pushback 1.3, and 0.8 back on itself]
        if (!turned(l)) { P.kbx = (dx / d) * 130; P.kby = (dy / d) * 130; }
        l.kbx = (-dx / d) * 80;
        l.kby = (-dy / d) * 80;
        j.t = 0;
      }
      if (j.t <= 0) { j.state = "recover"; j.t = SLIME_JUMP.recover; vx = vy = 0; }
    } else if (j.t <= 0) { l.jump = undefined; l.atkCd = 0; }
    return [vx, vy];
  };
  // Shells thrown at a spot: over whatever is between, then they burst [decompiled: MortarProjectile]. How high: approximation
  const lobs: { x: number; y: number; tx: number; ty: number; t: number; air: number; dmg: number; crit: number; r: Ranged; skill: Shot["skill"]; spr: Container; cost?: number; curse?: number; more?: number; gun?: boolean }[] = [];
  // what the legendary weapons save up with each hit, the blasts still to come and the scepter's curse clouds
  const stacks = new Stacks();
  const lateBlasts: { x: number; y: number; t: number; b: NonNullable<Ranged["blast"]> }[] = [];
  const clouds: { x: number; y: number; t: number; next: number; dmg: number; g: Graphics }[] = [];
  const addCloud = (x: number, y: number, dmg: number) => { const g = new Graphics(); g.position.set(x, y); g.zIndex = y - 20; entityLayer.addChild(g); clouds.push({ x, y, t: 0, next: CURSE_CLOUD.first, dmg, g }); };
  // walls and things on the ground around a spot take damage (not from an explosion)
  const hitTilesAround = (x: number, y: number, r: number, dmg: number) => {
    const done = new Set<string>();
    for (let ty = Math.floor((y - r) / TILE); ty <= Math.floor((y + r) / TILE); ty++) for (let tx = Math.floor((x - r) / TILE); tx <= Math.floor((x + r) / TILE); tx++) {
      if (Math.hypot((tx + 0.5) * TILE - x, (ty + 0.5) * TILE - y) > r) continue;
      const [ax, ay] = envAnchorOf(tx, ty) ?? [tx, ty], t = getTile(ax, ay);
      if (done.has(`${ax},${ay}`) || !isBlocking(t) || isPit(t)) continue;
      done.add(`${ax},${ay}`);
      damageTile(ax, ay, t, dmg, false);
    }
    if (done.size) needsSave = true;
  };
  const updateLobs = (dt: number) => {
    stacks.update(dt);
    for (const q of [...lateBlasts]) if ((q.t -= dt) <= 0) { lateBlasts.splice(lateBlasts.indexOf(q), 1); explode(q.x, q.y, q.b); }
    for (const c of [...clouds]) {
      c.t += dt;
      const fade = Math.min(1, c.t / 0.4, (CURSE_CLOUD.life - c.t) / 0.6);
      if (fade <= 0 && c.t > 1) { c.g.destroy(); clouds.splice(clouds.indexOf(c), 1); continue; }
      // [approximation: drawn as slow purple swirls]
      c.g.clear();
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + c.t * (i % 2 ? 0.9 : -0.7), d = CURSE_CLOUD.r * TILE * (0.25 + 0.6 * ((i * 0.37) % 1)); c.g.circle(Math.cos(a) * d, Math.sin(a) * d * 0.8, 5 + (i % 3) * 2).fill({ color: i % 3 ? 0x5a1c8c : 0x8a3cc8, alpha: 0.28 * Math.max(0, fade) }); }
      if (c.t < c.next) continue;
      c.next += CURSE_CLOUD.again;
      critHit = false;
      const r = CURSE_CLOUD.r * TILE;
      for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && Math.hypot(l.x - c.x, l.y - c.y) < r) { l.cursed = clock + CURSE.time; damageEnemy(l, rollSpread(c.dmg), l.x, l.y); }
      if (boss.active && boss.state !== "air" && Math.hypot(boss.x - c.x, boss.y - c.y) < r + TILE) { bossCursed = clock + CURSE.time; damageBoss(rollSpread(c.dmg)); }
      if (hurtBosses((bx, by, br) => Math.hypot(bx - c.x, by - c.y) < r + br, () => rollSpread(c.dmg))) bossCursed = clock + CURSE.time;
    }
    for (const s of [...lobs]) {
      s.t += dt;
      const lob = s.r.lob!;
      if (lob.fall) {
        // a rift opens six tiles up and lets a rock fall out of it [data: MeteorMortarProjectile: Rift at 6; approximation: the rock itself]
        const k = Math.min(1, s.t / lob.fall), rock = s.spr.children[1], rift = s.spr.children[0];
        s.spr.position.set(s.tx, s.ty); s.spr.zIndex = s.ty + 6;
        if (rift) { rift.alpha = Math.min(1, k * 5, (1 - k) * 4 + 0.2); rift.scale.set(Math.min(1, k * 4)); }
        if (rock) { const f = Math.max(0, (k - 0.35) / 0.65); rock.visible = k > 0.35; rock.position.set(0, -6 * TILE * (1 - f * f)); rock.rotation = k * 6; }
      }
      const k = Math.min(1, s.t / s.air), x = s.x + (s.tx - s.x) * k, y = s.y + (s.ty - s.y) * k, up = Math.sin(k * Math.PI) * 2 * TILE;
      if (!lob.fall) { s.spr.position.set(x, y - up); s.spr.zIndex = y + 6; s.spr.rotation = Math.atan2(s.ty - s.y - Math.cos(k * Math.PI) * 2 * TILE * Math.PI, s.tx - s.x) + Math.PI / 2; }
      if (k < 1) continue;
      s.spr.destroy({ children: true });
      lobs.splice(lobs.indexOf(s), 1);
      const burst = lob.burst ? CURSE_BURST[Math.min(CURSE_BURST.length - 1, s.more ?? 0)] : null, near = (burst?.r ?? lob.r) * TILE;
      if (burst) s.dmg = Math.floor(s.dmg * burst.mul);
      if (s.curse) for (const l of larvae) if (Math.hypot(l.x - s.tx, l.y - s.ty) < near) l.cursed = clock + CURSE.time;
      let any = false;
      for (const l of [...larvae]) if (!isCritter(l.kind) && Math.hypot(l.x - s.tx, l.y - s.ty) < near) { damageEnemy(l, onFoe(l, withCrit(rollSpread(s.dmg), s.crit)), s.tx, s.ty); landed(l, true, s.cost); any = true; }
      if (boss.active && Math.hypot(boss.x - s.tx, boss.y - 18 - s.ty) < near + 18) { damageBoss(onBoss(withCrit(rollSpread(s.dmg), s.crit))); any = true; }
      if (hurtBosses((bx, by, br) => Math.hypot(bx - s.tx, by - s.ty) < near + br, () => onBoss(withCrit(rollSpread(s.dmg), s.crit)))) any = true;
      if (any && s.skill) gainSkill(...s.skill);
      if (s.r.blast) explode(s.tx, s.ty, s.r.blast); else hitTilesAround(s.tx, s.ty, near, s.dmg);
      if (lob.chain) for (const q of chained(s.more ?? 0)) lateBlasts.push({ x: s.tx + q.dx * TILE, y: s.ty + q.dy * TILE, t: q.at, b: s.r.blast! });
      if (lob.fall) { sfxAt("poisonGrenadeExplode", s.tx, s.ty); particles.puff("Explosion_Medium", s.tx, s.ty, 1); shakeCamera(); ripple(s.tx, s.ty, 2, 6); } // [guess: that puff]
      if (burst) { sfxAt("scepterProjectileLegendaryUltimateSfx", s.tx, s.ty); shakeCamera(); fxRing(s.tx, s.ty, near); }
    }
  };
  // The burning line of a beam staff: from you toward the cursor, through enemies, up to the first wall, which it mines
  // [decompiled: BeamTargetUpdateSystem, BeamWeaponSlot]. [approximation: how it looks: the game's is made of effects]
  const beamG = new Graphics();
  propEmisLayer.addChild(beamG);
  let beaming = false;
  // a ring that widens and fades, for the scepter's burst [approximation]
  const rings: { g: Graphics; x: number; y: number; r: number; t: number; fill: number; line: number }[] = [];
  const fxRing = (x: number, y: number, r: number, fill = 0x6a1ab0, line = 0xc070ff) => { const g = new Graphics(); propEmisLayer.addChild(g); rings.push({ g, x, y, r, t: 0, fill, line }); };
  // ore nearby shows through the dark with a Core Eye [decompiled: ShaderTexturesFinalizeSystem hands the distance to the shader; approximation: how it looks]
  const oreG = new Graphics();
  propEmisLayer.addChild(oreG);
  let oreIn = 0;
  const updateOreSight = (dt: number) => {
    const n = tal(53);
    if (!(n > 0)) { if (oreG.visible) { oreG.clear(); oreG.visible = false; } return; }
    oreG.visible = true;
    oreG.alpha = 0.75 + 0.25 * Math.sin(clock * 3);
    if ((oreIn -= dt) > 0) return;
    oreIn = 0.5;
    oreG.clear();
    const cx = Math.floor((P.x + P.w / 2) / TILE), cy = Math.floor((P.y + P.h / 2) / TILE);
    for (let y = -Math.ceil(n); y <= n; y++) for (let x = -Math.ceil(n); x <= n; x++) {
      if (Math.hypot(x, y) > n) continue;
      const t = peekTile(cx + x, cy + y);
      if (!isSolid(t) || !(FLECK[t] || natOreAt(cx + x, cy + y) >= 0)) continue;
      const px = (cx + x + 0.5) * TILE, py = (cy + y + 0.5) * TILE;
      oreG.circle(px, py, 5).fill({ color: 0x9fe8ff, alpha: 0.18 }).poly([px, py - 3, px + 2, py, px, py + 3, px - 2, py]).fill({ color: 0xe8fbff, alpha: 0.55 });
    }
  };
  let beamT = 0; // how long the beam has been on
  let beamFire = 0;
  const updateBeam = (on: boolean, wx: number, wy: number, dt: number) => {
    updateOreSight(dt);
    for (const q of [...rings]) {
      q.t += dt / 0.45;
      q.g.clear();
      if (q.t >= 1) { q.g.destroy(); rings.splice(rings.indexOf(q), 1); continue; }
      q.g.circle(q.x, q.y, q.r * Math.sqrt(q.t)).fill({ color: q.fill, alpha: 0.3 * (1 - q.t) }).stroke({ width: 3, color: q.line, alpha: 1 - q.t });
    }
    const id = heldUse() ?? "", b = BEAMS[id], w = heldWeap()!;
    beamG.clear();
    beaming = !!b && on;
    beamFire = Math.max(0, beamFire - dt);
    if (!beaming) { beamT = 0; return; }
    beamT += dt;
    const x0 = P.x + P.w / 2, y0 = P.y + P.h / 2 - 6;
    let ang = Math.atan2(wy - (P.y + P.h / 2), wx - x0), ux = Math.cos(ang), uy = Math.sin(ang);
    const grown = b.grow ? Math.min(1, beamT / b.grow[1]) : 1, reach = (b.grow ? b.grow[0] + (b.reach - b.grow[0]) * grown : b.reach) * TILE;
    let far = reach, wall: [number, number] | null = null;
    const cast = (max: number) => {
      far = max; wall = null;
      for (let d = 2; d <= far; d += 2) {
        const tx = Math.floor((x0 + ux * d) / TILE), ty = Math.floor((y0 + 6 + uy * d) / TILE), t = getTile(tx, ty);
        if (isBlocking(t) && !isPit(t)) { far = d; wall = envAnchorOf(tx, ty) ?? [tx, ty]; break; }
      }
    };
    cast(reach);
    const along = (x: number, y: number) => (x - x0) * ux + (y - y0 - 6) * uy, away = (x: number, y: number) => { const k = Math.max(0, Math.min(far, along(x, y))); return Math.hypot(x - x0 - ux * k, y - y0 - 6 - uy * k); };
    // one that stops at the first enemy: which one, bending to it if it is only a little off the line
    type Aim = { x: number; y: number; l?: Larva; big?: boolean };
    const foes = (): Aim[] => {
      const out: Aim[] = larvae.filter((l) => !isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined).map((l) => ({ x: l.x, y: l.y, l }));
      if (boss.active && boss.state !== "air") out.push({ x: boss.x, y: boss.y - 12, big: true });
      hurtBosses((bx, by) => { out.push({ x: bx, y: by }); return false; }, () => 0);
      return out;
    };
    let aim: Aim | null = null, links: Aim[] = [];
    if (b.end) {
      const all = foes(), size = (q: Aim) => (q.l ? 7 : 20), first = (wide: number) => all.filter((q) => along(q.x, q.y) > 0 && away(q.x, q.y) < size(q) + wide).sort((p, q) => along(p.x, p.y) - along(q.x, q.y))[0] ?? null;
      aim = first(0) ?? (b.sticky ? first(TILE) : null);
      if (aim) {
        const d = Math.hypot(aim.x - x0, aim.y - y0 - 6) || 1;
        ang = Math.atan2(aim.y - y0 - 6, aim.x - x0); ux = Math.cos(ang); uy = Math.sin(ang);
        cast(Math.min(reach + TILE, d));
        if (wall) aim = null;
        else if (b.chain) links = chainFrom(aim, all, b.chain, CHAIN_REACH * TILE);
      }
    }
    if (attackCd <= 0) {
      const ramp = b.ramp ? 1 + stacks.of("beam") / 100 : 1, cost = Math.round(castCost(w, 0) * ramp);
      if (cost > mana) { emote("mana", ["I'm out of mana"]); beaming = false; return; }
      if (cost) { mana -= cost; manaCastT = MANA.castingFor; }
      attackCd = w.cooldown / Math.max(0.1, 1 + gearStat(b.body ? "meleeSpd" : "rangeSpd") / 1000);
      const dmg = Math.round(shotDamage(w, 1, b.body) * ramp), roll = () => withCrit(rollSpread(dmg), w.crit ?? 0), skill: SkillName = w.magic ? "magic" : b.body ? "melee" : "range";
      let any = false;
      const strike = (q: Aim) => {
        if (q.l) { damageEnemy(q.l, onFoe(q.l, roll()), x0, y0); landed(q.l, !b.body, cost); }
        else if (q.big) { damageBoss(onBoss(roll())); landed(null, !b.body, cost); }
        else if (hurtBosses((bx, by) => bx === q.x && by === q.y, () => onBoss(roll()))) landed(null, !b.body, cost);
        any = true;
      };
      if (b.end) { if (aim) for (const q of [aim, ...links]) strike(q); }
      else {
        const wide = b.wide ?? 0;
        for (const l of [...larvae]) if (!isCritter(l.kind) && l !== mount && wormHit(l, (x, y) => away(x, y) < 7 + wide)) strike({ x: l.x, y: l.y, l });
        if (boss.active && boss.state !== "air" && away(boss.x, boss.y - 12) < 20 + wide) strike({ x: boss.x, y: boss.y, big: true });
        if (hurtBosses((bx, by, br) => away(bx, by) < br + wide, () => onBoss(roll()))) { landed(null, true, cost); any = true; }
      }
      if (any) gainSkill(skill, w.cooldown * 2.5);
      if (b.ramp) stacks.add("beam", b.ramp);
      const hit = wall as [number, number] | null;
      if (hit) {
        noDrops = godMode;
        damageTile(hit[0], hit[1], getTile(hit[0], hit[1]), roundEven((TILE_BASE_DAMAGE + withBonus(w.mining ?? 0, isReinforced(slots[heldSlot()])) + gearStat("mining") + skillLevelOf("mining")) * Math.max(0, 1 + gearStat("miningPct") / 100)), false);
        noDrops = false;
      }
      // flames where it ends, once it reaches all the way, at most every half second and only where none burn [decompiled: TrySpawnObject]
      if (b.fire && grown >= 1 && beamFire <= 0 && !hit) {
        const fx = (Math.floor((x0 + ux * far) / TILE) + 0.5) * TILE, fy = (Math.floor((y0 + 6 + uy * far) / TILE) + 0.5) * TILE;
        beamFire = 0.5;
        if (!isBlocking(getTile(Math.floor(fx / TILE), Math.floor(fy / TILE))) && !bombFires.some((f) => Math.hypot(f.x - fx, f.y - fy) < TILE / 2)) addFlames(fx, fy, heldLevel() ?? GEAR_LEVEL[id]?.[0] ?? 1);
      }
      wearHeld();
      if (b.fire) sfxAt("flamethrowerStartSfx", x0, y0, 0.5); else play("staffBasic", 0.25, 0.15, b.chain ? 1.7 : 1.3); // [guess: which sound]
      swingAnim = 0;
      needsSave = true;
    }
    const x1 = x0 + ux * far, y1 = y0 + uy * far, wob = 0.5 + 0.5 * Math.sin(clock * 40);
    if (b.fire) {
      // [approximation: the game's flame is made of particles]
      const n = Math.max(3, Math.round(far / 5));
      for (let i = 0; i < n; i++) {
        const k = ((i / n + clock * 2.2) % 1), d = 9 + k * (far - 6), side = Math.sin(clock * 23 + i * 2.7) * (1 + k * 6), r = 2 + k * 6.5;
        beamG.circle(x0 + ux * d - uy * side, y0 + uy * d + ux * side, r).fill({ color: k < 0.3 ? b.core : k < 0.7 ? b.color : 0xc83a10, alpha: 0.75 * (1 - k * 0.6) });
      }
      return;
    }
    const bolt = (ax: number, ay: number, bx: number, by: number) => {
      const n = b.chain ? Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 9)) : 1, pts: [number, number][] = [[ax, ay]];
      for (let i = 1; i < n; i++) pts.push([ax + ((bx - ax) * i) / n + (Math.random() - 0.5) * 7, ay + ((by - ay) * i) / n + (Math.random() - 0.5) * 7]);
      pts.push([bx, by]);
      const line = (width: number, color: number, alpha: number) => { beamG.moveTo(...pts[0]); for (const q of pts.slice(1)) beamG.lineTo(...q); beamG.stroke({ width, color, alpha }); };
      line((b.chain ? 3 : 4) + wob + (b.ramp ? stacks.of("beam") / 100 : 0), b.color, 0.55);
      line(1.5, b.core, 0.95);
      beamG.circle(bx, by, 3 + wob * 1.5).fill({ color: b.color, alpha: 0.7 });
    };
    bolt(x0 + ux * 8, y0 + uy * 8, x1, y1);
    let from = aim;
    for (const q of links) { if (from) bolt(from.x, from.y - 6, q.x, q.y - 6); from = q; }
  };
  let shotCost = 0; // the mana it took
  let shotCurse: number | undefined;
  let shotSkill: Shot["skill"]; // what the shot being fired teaches when it hits
  const fireProjectile = (x: number, y: number, ang: number, r: Ranged, dmg: number, crit: number, speedMul = 1, pierce = false) => {
    const base = r.sheet ? fxTex[r.sheet] : undefined;
    let spr: Sprite, frames: Texture[] | undefined;
    if (base) {
      const [fx, fy, fw, fh] = r.frame;
      frames = Array.from({ length: r.frames ?? 1 }, (_, i) => new Texture({ source: base.source, frame: new Rectangle(fx + i * fw, fy, fw, fh) }));
      spr = new Sprite(frames[0]);
      spr.anchor.set(0.5);
      if (r.flight?.tint) spr.tint = r.flight.tint;
    } else spr = dotSprite(0x9fd0ff, 3);
    spr.rotation = ang;
    spr.position.set(x, y);
    entityLayer.addChild(spr);
    const v = r.speed * speedMul * TILE;
    shots.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: r.flight?.life ?? PROJECTILE_LIFE, dmg, crit, spr, frames: frames && frames.length > 1 ? frames : undefined, fps: r.fps,
      flight: r.flight, age: 0, bounces: r.flight?.bounces, stacks: r.stacks, pierced: pierce ? new Set() : undefined, hitSound: r.hit, boom: r.boom, blast: r.blast, skill: shotSkill, cost: shotCost, curse: shotCurse });
  };
  // Shoot the held bow, gun or staff; wound = how far it was charged, 0..1 [decompiled: RangeWeaponSlot.AttackWithItem,
  // RangeWeaponSpawnProjectileSystem]. A cast costs mana, up to twice as much when charged [decompiled: EquipmentSlot]
  const castCost = (w: { mana?: number }, wound: number) => (godMode ? 0 : Math.round((w.mana ?? 0) * (1 + ((w as { ranged?: Ranged }).ranged?.wind?.mana ?? 2) * wound - wound) * (1 - boostOf("blast") / 100)));
  // what a bow, gun, staff or beam does before the roll; mul: what charging it adds
  const shotDamage = (w: (typeof WEAPONS)[string], mul: number, body = false) => {
    const kind = w.magic ? "magic" : body ? "melee" : "range", pct = foodPct() + gearStat(kind) + skillBonus(kind);
    // talents: part of your fishing on bows and guns; magic grows with the mana you have left
    const flat = w.magic ? Math.round((tal(271) / 100) * barrier) : body ? 0 : Math.round((tal(55) / 100) * (gearStat("fishing") + skillLevelOf("fishing"))), full = w.magic ? 1 + (tal(273) * mana) / maxMana() / 100 : 1;
    return Math.round((Math.round(bonusDamage(w.damage, isReinforced(slots[heldSlot()])) * mul) + flat) * Math.max(0, 1 + pct / 1000) * full);
  };
  const shootHeld = (ang: number, wound: number, wx?: number, wy?: number) => {
    const w = heldWeap(), own = w?.ranged, r = wound >= 1 && own?.wind?.alt ? { ...own.wind.alt, wind: own.wind } : own;
    if (!w || !r || !own) return;
    if (r.wind?.full && wound > 0 && wound < 1) return; // [data: cancelAttackIfNotAtWindupTier]
    const cost = castCost(w, wound);
    if (cost > mana) { emote("mana", ["I'm out of mana"]); return; }
    if (cost) { mana -= cost; manaCastT = MANA.castingFor; }
    const wd = r.wind ?? { time: 1, tiers: 1, dmg: 1, speed: 1 };
    attackCd = w.cooldown / Math.max(0.1, 1 + gearStat("rangeSpd") / 1000);
    const dmg = shotDamage(w, wd.extra || r.lob || wd.alt ? 1 : 1 + (wd.time * wd.dmg - 1) * wound);
    const n = 1 + Math.floor((wd.extra ?? 0) * wound + 1e-6), shot = r.random ? CHAOS_SHOTS[Math.floor(Math.random() * CHAOS_SHOTS.length)] : r;
    shotSkill = [w.magic ? "magic" : "range", w.cooldown * 2.5]; // [decompiled: PlayerController.AddCombatSkill...: weaponCooldown x 2.5]
    shotCost = cost;
    shotCurse = w.curse;
    if (r.lob && wx !== undefined && wy !== undefined) {
      // to the cursor, at most 7 tiles off and no farther than the first wall; nearer spots take less time, unless charged
      // [data: mortarRaycastToTarget, scaleMortarAirTimeWithDistance 1, secondary 0]
      const x = P.x + P.w / 2, y = P.y + P.h / 2, max = r.lob.range * TILE;
      let d = 0;
      for (const end = Math.min(max, Math.hypot(wx - x, wy - y)); d < end; d += 2) { const t = getTile(Math.floor((x + Math.cos(ang) * d) / TILE), Math.floor((y + Math.sin(ang) * d) / TILE)); if (isBlocking(t) && !isPit(t)) break; }
      const base = fxTex[r.sheet], pic = base ? new Sprite(new Texture({ source: base.source, frame: new Rectangle(...r.frame) })) : dotSprite(0xb0a890, r.lob.burst ? 0.01 : 3);
      pic.anchor.set(0.5);
      let spr: Container = pic;
      if (r.lob.fall) {
        spr = new Container();
        const rock = new Graphics().circle(0, 0, 11).fill(0x4a3f4c).circle(-3, -3, 7).fill(0x6e5f6c).circle(4, 3, 2.5).fill(0x2c2530).circle(-4, 4, 2).fill(0x2c2530).circle(0, 0, 12).stroke({ width: 2, color: r.sheet.includes("Lesser") ? 0xdb3fb2 : 0x59fdcc, alpha: 0.8 });
        pic.position.set(0, -6 * TILE);
        spr.addChild(pic, rock);
      }
      spr.position.set(x, y);
      entityLayer.addChild(spr);
      const off = r.lob.spread && wound < 1 ? Math.random() * r.lob.spread * TILE : 0, turn = Math.random() * Math.PI * 2;
      lobs.push({ x, y: y - 6, tx: x + Math.cos(ang) * d + Math.cos(turn) * off, ty: y + Math.sin(ang) * d + Math.sin(turn) * off, t: 0, air: r.lob.fall ?? (r.lob.burst ? 0.01 : Math.max(0.05, r.lob.air * (wound >= 1 ? 1 : d / max))), dmg, crit: w.crit ?? 0, r, skill: shotSkill, spr, cost, curse: shotCurse,
        more: r.lob.chain ? stacks.take("blasts") : r.lob.burst ? stacks.take("curse") : undefined });
    } else for (let i = 0; i < n; i++)
      fireProjectile(P.x + P.w / 2, P.y + P.h / 2 - 6, ang + ((wd.spread ?? 0) * (i - (n - 1) / 2) * Math.PI) / 180, shot, dmg, w.crit ?? 0, 1 + (wd.speed - 1) * wound, !!r.pierce || (!!wd.pierce && wound >= 1));
    if (wd.bounce && wound >= 1) shots[shots.length - 1].bounces = 10;
    if (own.recoil) { P.kbx -= Math.cos(ang) * own.recoil * 100; P.kby -= Math.sin(ang) * own.recoil * 100; } // [approximation: how far it pushes you]
    shotSkill = shotCurse = undefined;
    // a snowball is gone once thrown, anything else wears
    const ammo = heldUse();
    if (ammo && !maxDur(ammo) && GEN_ITEM_INFO[ammo]?.stack) useUp(ammo); else wearHeld();
    if (r.sound && GEN_SFX[r.sound]) sfxAt(r.sound, P.x + P.w / 2, P.y);
    else play(r.sound ?? "select", 0.5, 0.1, r.sound ? 1 : 0.6);
    swingAnim = 0;
  };
  const FOE_BURN: Record<string, number> = { CavelingShaman: 13, VoidCavelingShaman: 52 }; // [data: their ApplyBurning]
  // An enemy's shot: flies at you, hurts you on touch [data: the creature's projectileID and its
  // MovementSpeed (taken as tiles a second: guess), rangeDamage x damageMultiplier]
  const fireFoeShot = (kind: string, x: number, y: number, ang: number, dmg: number, charmed?: Larva) => {
    const a = creatureShot[kind], st = a?.side ?? a?.down;
    const spr = st ? new Sprite(st.frames[0]) : dotSprite(0xffa040, 3);
    if (st) spr.anchor.set(0.5);
    spr.rotation = st && a?.side ? ang : 0;
    spr.position.set(x, y);
    entityLayer.addChild(spr);
    const v = (ENEMY[kind].gen?.ranged?.speed ?? 10) * TILE;
    shots.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: PROJECTILE_LIFE, dmg, crit: 0, spr, foe: !charmed, side: charmed && !isCharmed(charmed), burn: charmed ? undefined : FOE_BURN[kind], frames: st?.frames, fps: a?.fps });
  };
  // Whether an enemy is after you [decompiled: ChaseStateRequest, ChaseStateSystem]: it looks out every 1-2 s and starts when it
  // sees you within its range (or was just hit); out of sight it follows a path to you (l.way: its next tile), without one it gives up
  // [approximation: only walls block its view; a path is at most 12 tiles away and looked for 3 times a second]
  // in the larva set the larvae take you for one of theirs, whatever you do to them [decompiled: UpdateFactionSystem; data: faction 1.
  // The Hive Mother is of that faction too, but she fights on here]
  const kin = (l: Larva) => tal(28) > 0 && /^(larva|BigLarva|AcidLarva|HiveLarva|HiveBigLarva)/.test(l.kind);
  const hunting = (l: Larva, dt: number, dp: number, range: number): boolean => {
    l.sees = false;
    const foe = l.foe;
    if (turned(l) ? !foe : !l.aggro || kin(l) || deathT > 0 || dp >= range * TILE) { l.hunts = false; l.way = undefined; return false; }
    const x = l.x / TILE, y = l.y / TILE, px = foe ? foe.x / TILE : (P.x + P.w / 2) / TILE, py = foe ? foe.y / TILE : (P.y + P.h / 2) / TILE, hit = l.lastHit > 0 && clock - l.lastHit < 1;
    if (!l.hunts && !hit && (l.lookT = (l.lookT ?? 0) - dt) > 0) return false;
    l.sees = clearLine(x, y, px, py, (tx, ty) => isWallLike(peekTile(tx, ty)));
    if (!l.hunts) { l.lookT = 1 + Math.random(); if (!l.sees && !hit) return false; l.hunts = true; }
    if (l.sees) { l.way = undefined; return true; }
    l.wayT = (l.wayT ?? 0) - dt;
    if (!l.way || l.wayT <= 0) {
      l.wayT = 0.33;
      l.way = nextStep(Math.floor(x), Math.floor(y), Math.floor(px), Math.floor(py), blocksEnemy) ?? undefined;
      if (!l.way) { l.hunts = false; return false; }
    }
    return true;
  };
  // the way to its next tile, length 1
  const wayDir = (l: Larva): [number, number] => { const x = l.way![0] + 0.5 - l.x / TILE, y = l.way![1] + 0.5 - l.y / TILE, d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  // A read creature's turn (see creaturesData.ts and ENEMY's mode). dx/dy/dp: toward the player.
  const updateCreature = (l: Larva, spec: EnemySpec, dt: number, dx: number, dy: number, dp: number, kbDecay: number) => {

    const g = spec.gen!, critter = critterOf(l.kind);
    const mode = spec.mode ?? "walk";
    let vx = 0, vy = 0, chasing = false;
    const alive = deathT <= 0;
    const near = hunting(l, dt, dp, l.kind === "ShamanBoss" ? 15 : spec.aggro);
    if (l.actT !== undefined) l.actT -= dt;
    const acting = l.act !== undefined && (l.actT ?? 0) > 0;
    if (!acting) l.act = undefined;
    const startAct = (name: string) => {
      const a = creatureAnims[l.kind]?.[name];
      l.act = name;
      l.actT = a ? a.remap.length / a.fps : 0.5;
      l.playReset = true;
      l.actHit = false;
      l.anim = 0;
    };
    const face = (x: number, y: number) => {
      if (Math.abs(y) > Math.abs(x)) l.dir = y > 0 ? "down" : "up";
      else { l.dir = "side"; l.spr.scale.x = x < 0 ? -1 : 1; }
    };
    const wander = () => {
      l.wanderT -= dt;
      if (l.wanderT <= 0 && critter) {
        // a short rest, then up to 2 s in some direction; the flying ones hardly rest [data: Critter* idle 0.3-1, Butterfly* 0-0.1]
        const rest = l.wx !== 0 || l.wy !== 0, a = Math.random() * Math.PI * 2;
        l.wanderT = rest ? (critter.fly ? Math.random() * 0.1 : 0.3 + Math.random() * 0.7) : 0.3 + Math.random() * 1.7;
        l.wx = rest ? 0 : Math.cos(a) * spec.idle * TILE;
        l.wy = rest ? 0 : Math.sin(a) * spec.idle * TILE;
      } else if (l.wanderT <= 0) {
        const walking = l.wx === 0 && l.wy === 0;
        const a = Math.random() * Math.PI * 2;
        const [w0, w1] = spec.walk ?? [WANDER.minWalk, WANDER.maxWalk];
        if (walking && spec.idle > 0) {
          const dist = w0 + Math.random() * (w1 - w0);
          l.wanderT = Math.min(WANDER.maxWalkTime, dist / spec.idle);
          l.wx = Math.cos(a) * spec.idle * TILE;
          l.wy = Math.sin(a) * spec.idle * TILE;
        } else {
          l.wanderT = WANDER.minIdle + Math.random() * (WANDER.maxIdle - WANDER.minIdle);
          l.wx = l.wy = 0;
        }
      }
      vx = l.wx; vy = l.wy;
    };
    const touching = Math.abs(dx) < spec.radius * TILE + 0.35 * TILE && Math.abs(dy) < spec.radius * TILE * 0.7 + 0.2 * TILE;
    // within a melee creature's reach [data: minDistanceToAttemptHit, hitRadius 0.6 in front]
    const inReach = dp < ((spec.reach ?? 1) * 0.6 + 0.35) * TILE;
    const hitPlayer = (dmg: number, push = 0) => { // [data: bites and touches have no pushback]
      hurtPlayer(rollDamage(dmg), false, l);
      if (!push || turned(l)) return;
      const d = Math.max(1, dp);
      P.kbx = (dx / d) * push;
      P.kby = (dy / d) * push;
    };
    const oid = cattleOid(l.kind), herd = oid !== undefined && CATTLE[oid] && l !== leashed && !l.act?.startsWith("sleep") ? herdTurn(l, oid, dt, startAct) : null;
    if (herd === "gone") return;
    if (l === mount) {
      l.act = undefined; l.wx = l.wy = 0;
      if (l.rideV) { vx = l.rideV[0] * 60; vy = l.rideV[1] * 60; }
    } else if (herd || l === openCow) {
      l.wx = l.wy = 0;
      if (herd && herd !== "stay" && l !== openCow) { vx = herd[0] * spec.chase * TILE; vy = herd[1] * spec.chase * TILE; }
      else if (l.goal && !l.act) face(l.goal.x - l.x, l.goal.y - l.y);
    } else if (l === leashed) {
      // it comes along [data: ChaseState moveSpeedMultiplier]
      if (dp > (LEASH.keep + 0.3) * TILE) { vx = (dx / dp) * spec.chase * TILE; vy = (dy / dp) * spec.chase * TILE; }
      l.wx = l.wy = 0;
    } else if (mode === "still" || mode === "trap") {
      l.kbx = l.kby = 0;
      // [data: HiveSpikeTrapEntity hitRadius 0.49] whoever stands on it is hit, then it rests
      // (cooldown 1.25 s like the placed spike traps: guess)
      if (mode === "trap") {
        l.trapCd = (l.trapCd ?? 0) - dt;
        if (alive && l.trapCd <= 0 && dp < 0.49 * TILE + 0.2 * TILE) {
          l.trapCd = SPIKE_COOLDOWN;
          startAct("attack");
          hurtPlayer(rollDamage(spec.damage));
        }
      }
    } else if (mode === "worm") {
      // it goes through walls, at half its speed, and all of its body hurts [data: attackRadius 0.6, pushbackForce 1; decompiled: SnakeWormMovementJob]
      const s = (l.snake ??= newSnake(l.x / TILE, l.y / TILE)), at = { x: l.x / TILE, y: l.y / TILE };
      const you = turned(l) ? (l.foe ? { x: l.foe.x / TILE, y: l.foe.y / TILE } : null) : alive && l.aggro && !kin(l) ? { x: at.x + dx / TILE, y: at.y + dy / TILE } : null;
      const [ux, uy] = snakeStep(s, at, you, BURROW, dt), sp = spec.chase * TILE * (isWallLike(peekTile(Math.floor(at.x), Math.floor(at.y))) ? 0.5 : 1);
      l.kbx = l.kby = 0;
      vx = ux * sp; vy = uy * sp;
      if (you && l.atkCd <= 0 && l.at?.some((p) => Math.hypot(p.x - you.x, p.y - you.y) < BURROW.r + 0.3)) { l.atkCd = 1 + Math.random() * 0.25; hitPlayer(spec.damage, 100); }
    } else if (mode === "charge") {
      // [data: MushroomBruteEntity] wind-up, a straight rush that doesn't steer, stunned on a wall
      const ch = spec.charge ?? { windup: SHROOM_CHARGE.windup, duration: SHROOM_CHARGE.duration, collide: SHROOM_CHARGE.collide, cooldown: SHROOM_CHARGE.cooldown };
      const c = (l.charge ??= { state: "idle", t: 0, dx: 0, dy: 0, hit: false });
      c.t -= dt;
      if (c.state === "idle") {
        if (near && c.t <= 0) { c.state = "windup"; c.t = ch.windup; face(dx, dy); }
        else wander();
      } else if (c.state === "windup") {
        if (c.t <= 0) { c.state = "charge"; c.t = ch.duration; c.dx = dx / Math.max(1, dp); c.dy = dy / Math.max(1, dp); c.hit = false; }
      } else if (c.state === "charge") {
        vx = c.dx * spec.chase * TILE; vy = c.dy * spec.chase * TILE;
        const blocked = larvaHits(l.x + vx * dt, l.y) || larvaHits(l.x, l.y + vy * dt);
        if (!c.hit && touching && alive) { c.hit = true; hitPlayer(spec.damage, spec.gen?.id === 3180 ? 150 : 130); } // [data: MushroomBruteEntity 1.5, others 1.3]
        if (blocked || c.hit) { chargeCollide(l, ch); vx = vy = 0; }
        else if (c.t <= 0) { c.state = "stun"; c.t = 0; vx = vy = 0; }
      } else if (c.state === "vuln") {
        // [decompiled: ChargeAttackStateSystem.UpdateEnd] open for vulnerabilityDuration, then collideDuration to leave
        if (c.t <= 0) { c.state = "stun"; c.t = ch.collide; }
      } else if (c.t <= 0) { c.state = "idle"; c.t = ch.cooldown; }
    } else if (mode === "explode") {
      // [data: AcidLarvaEntity preChaseDuration 1, distanceToExplode 1, explodeRadius 2, explodeDamage 64]
      const ex = spec.explode!;
      if (near) {
        if (l.preT === undefined) { l.preT = 1; startAct("preChase"); }
        l.preT -= dt;
        if (l.preT <= 0) { vx = (dx / dp) * spec.chase * TILE; vy = (dy / dp) * spec.chase * TILE; }
        if (dp < ex.at * TILE) {
          sfxAt("mediumBombExplode", l.x, l.y);
          const puffs = stripFrames("puffs_dust.png", 3, 10, 9);
          if (puffs.length) for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2, s = new Sprite(puffs[0]);
            s.anchor.set(0.5);
            s.position.set(l.x + Math.cos(a) * ex.radius * TILE * 0.4, l.y + Math.sin(a) * ex.radius * TILE * 0.4);
            s.zIndex = l.y + 100;
            entityLayer.addChild(s);
            fxs.push({ spr: s, t: 0, life: 0.45, frames: puffs });
          }
          if (dp < ex.radius * TILE) hitPlayer(ex.damage, 200);
          play(spec.death, 0.7);
          if (!l.made) { dropLoot(spec.loot, l.x, l.y); seasonDrops(spec.gen?.id, l.x, l.y); }
          removeLarva(l);
          return;
        }
      } else { l.preT = undefined; wander(); }
    } else {
      // walk: wander; hostile ones chase within their distance and hit (melee) or shoot (ranged);
      // creatures with no attack run from you for a while once hit [guess]
      const r = l.melee ? undefined : g.ranged;
      const fleeing = spec.damage <= 0 && clock - l.lastHit < 3 && l.lastHit > 0;
      // the game's melee attack [decompiled: MeleeAttackStateSystem; data: each creature's MeleeAttackStateAuthoring]:
      // anticipation facing the target, then the hit: a lunge at moveForceForward x min(distance, 1) tiles/s unless
      // within 0.5 tiles (slowed by linear damping 10), hitting a circle hitRadius wide hitDistanceInfront ahead as
      // the lunge starts and again durationBeforeDamageDeal in (one hit per swing [guess]); then its cooldown
      // A box hit (caveling brute: hitBoxHalfLength along the swing, hitBoxHalfWidth across, hitOffset z north,
      // swung only along the axes) works the same way; with hitTiles its second hit also slams the tiles in half
      // that box for tileDamage, with no wall or root loot, and digs up bare ground [decompiled: Hit, hitTiles branch]
      const MS = g.meleeState && (g.meleeState.hitR > 0 || g.meleeState.bw) ? g.meleeState : undefined;
      // Emotes [decompiled: IdleEmoteStateRequest / IdleEmoteStateSystem, CombatEmoteSystemRequest / CombatEmoteStateSystem;
      // data: IdleEmote / CombatEmoteStateAuthoring]. Out of combat, once its cooldown (min-max) has run, it picks one of
      // its idle emotes at random: stands in its idle animation for preIdle min-max, then plays the emote for its
      // duration. In combat a combat emote (a caveling points, a brute taunts) comes every min-max cooldown, facing you;
      // on entering combat it may come at once (emoteInstantlyChance). Both outrank walking, chasing and attacking, so
      // they stand still meanwhile. [approximation: neither starts mid-swing; in combat = chasing you or fleeing]
      const ie = g.idleEmote, ce = g.combatEmote, sl = g.sleep;
      // [decompiled: IsInCombatSystem] in combat while chasing, attacking, taunting or hurt, and for 3 s after
      if ((near && !l.sleep) || l.bite || l.emote?.combat || l.hurtT > 0) l.combatT = clock;
      const inCombat = l.combatT !== undefined && clock - l.combatT < 3;
      const rnd = (r: [number, number]) => r[0] + Math.random() * (r[1] - r[0]);
      // Sleeping [decompiled: SleepStateRequest / SleepStateSystem; data: SleepStateAuthoring]: out of combat at full
      // health its sleep cooldown (min-max) runs down; then it falls asleep (the pre-sleep wait ends the next tick: the
      // code tests isRunning || elapsed), playing sleep -> sleeping for min-max seconds. Sleep (StateID 3) outranks
      // everything and locks, so it ignores you until hurt, the time is up, or you are within its wake radius
      // (caveling 2 tiles; 0 = never) with no wall between (a ray and every half tile on the line). It then plays
      // wakeUp for wakeUpDuration and its cooldown restarts.
      if (sl && !l.sleep) {
        if (!inCombat && l.hp >= spec.hp) {
          l.sleepCd = (l.sleepCd ?? rnd(sl.cd)) - dt;
          if (l.sleepCd <= 0 && !l.bite && !acting && !l.emote) l.sleep = { state: "pre", t: 0 };
        } else l.sleepCd = rnd(sl.cd);
      }
      if (l.sleep) {
        const z = l.sleep;
        if (z.state === "pre") { z.state = "asleep"; z.t = sl!.dur[1] > 0 ? rnd(sl!.dur) : Infinity; l.act = undefined; startAct("sleep"); l.actT = Infinity; }
        else if (z.state === "asleep") {
          z.t -= dt;
          let wake = l.hp < spec.hp || z.t <= 0;
          if (!wake && sl!.wakeR > 0 && dp < sl!.wakeR * TILE) {
            const ex = l.x / TILE - 0.5, ey = l.y / TILE - 0.5, d = dp / TILE;
            wake = true;
            for (let i = 0; i < d * 2; i++) if (isWallLike(getTile(Math.round(ex + (dx / dp) * i * 0.5), Math.round(ey + (dy / dp) * i * 0.5)))) { wake = false; break; }
          }
          if (wake) {
            if (sl!.wake > 0) { z.state = "waking"; z.t = sl!.wake; startAct("wakeUp"); l.actT = Infinity; }
            else { l.sleep = undefined; l.act = undefined; l.sleepCd = rnd(sl!.cd); }
          }
        } else {
          z.t -= dt;
          if (z.t <= 0) { l.sleep = undefined; l.act = undefined; l.actT = 0; l.sleepCd = rnd(sl!.cd); }
        }
      }
      if (ce && inCombat) {
        if (l.combatEmoteCd === undefined) {
          if (!l.wasInCombat && ce.instant > 0) { if (Math.random() < ce.instant) l.combatEmoteCd = 0; }
          else l.combatEmoteCd = rnd(ce.cd);
        } else if (l.combatEmoteCd <= 0 && !l.emote && !l.bite && !acting && alive) {
          const e = ce.anims[Math.floor(Math.random() * ce.anims.length)];
          l.combatEmoteCd = rnd(ce.cd);
          if (creatureAnims[l.kind]?.[e.name]) l.emote = { name: e.name, pre: e.pre[1] > 0 ? rnd(e.pre) : 0, t: e.dur, combat: true };
        }
      }
      if (ie) {
        if (l.idleEmoteCd === undefined) l.idleEmoteCd = rnd(ie.cd);
        else if (!inCombat && l.idleEmoteCd <= 0 && !l.emote && !l.bite && !acting) {
          l.idleEmoteCd = undefined;
          const e = ie.anims[Math.floor(Math.random() * ie.anims.length)];
          const tile = getTile(Math.floor(l.x / TILE), Math.floor(l.y / TILE));
          if (creatureAnims[l.kind]?.[e.name] && (!e.walkable || tile === AIR)) l.emote = { name: e.name, pre: e.pre[1] > 0 ? rnd(e.pre) : 0, t: e.dur, combat: false };
        }
      }
      l.wasInCombat = inCombat;
      if (l.sleep) { /* asleep: nothing else runs */ }
      else if (l.emote) {
        const em = l.emote;
        if (em.combat && dp > 0) face(dx, dy);
        if (em.pre > 0) { em.pre -= dt; l.act = undefined; }
        else {
          if (l.act !== em.name) { startAct(em.name); }
          l.actT = em.t;
          em.t -= dt;
          if (em.t <= 0) { l.emote = undefined; l.act = undefined; l.actT = 0; }
        }
      } else if (MS && l.bite) {
        const b = l.bite;
        b.t -= dt;
        if (b.state === "antic") {
          b.dx = dx / dp; b.dy = dy / dp;
          if (MS.disc) [b.dx, b.dy] = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
          face(b.dx, b.dy);
          if (b.t <= 0) {
            b.state = "hit"; b.t = MS.hit;
            const dist = dp / TILE;
            b.v = dist - spec.radius <= 0.5 ? 0 : MS.lunge * Math.min(dist, 1) * TILE;
          }
        } else {
          vx = b.dx * b.v; vy = b.dy * b.v;
          b.v *= Math.max(0, 1 - 10 * dt);
          const first = !b.started, second = b.t <= MS.hit - MS.dealAt && !b.done;
          b.started = true;
          if (second) b.done = true;
          // the hit's centre and half size in tiles (Unity z is north, so offZ moves it up the screen)
          const offY = -(MS.offZ ?? 0);
          const horiz = Math.abs(b.dx) > Math.abs(b.dy);
          const hx = MS.bw ? (horiz ? MS.bl! : MS.bw) : MS.hitR, hy = MS.bw ? (horiz ? MS.bw : MS.bl!) : MS.hitR;
          if ((first || second) && !b.bit && alive) {
            const px = dx - b.dx * MS.infront * TILE, py = dy - b.dy * MS.infront * TILE - offY * TILE;
            if (Math.abs(px) < (hx + 0.35) * TILE && Math.abs(py) < (hy + 0.2) * TILE) { b.bit = true; hitPlayer(spec.damage); }
          }
          // Malugaz's staff leaves fire on the tiles it hits [data: objectToSpawnOnHitTiles FireTrap]
          if (second && l.kind === "ShamanBoss") {
            const mb = bossList.find((q) => q.id === "malugaz") as Malugaz | undefined, cx = l.x / TILE + b.dx * MS.infront, cy = l.y / TILE + b.dy * MS.infront + offY;
            for (let j = -Math.floor(hy); j <= Math.floor(hy); j++) for (let i = -Math.floor(hx); i <= Math.floor(hx); i++) mb?.slam(cx + i, cy + j);
            sfxAt("malugazSlam", l.x, l.y);
            shakeCamera(0.2, 1, 1);
          }
          if (second && MS.tile) {
            const cx = l.x / TILE - 0.5 + b.dx * MS.infront, cy = l.y / TILE - 0.5 + b.dy * MS.infront + offY;
            for (let ty2 = Math.round(cy - hy / 2); ty2 <= Math.round(cy + hy / 2); ty2++)
              for (let tx2 = Math.round(cx - hx / 2); tx2 <= Math.round(cx + hx / 2); tx2++) {
                const t2 = getTile(tx2, ty2), k2 = `${tx2},${ty2}`;
                if (t2 === AIR && !hasChrysalis(tx2, ty2)) {
                  if (!isPlaza(tx2, ty2) && !inStartRoom(tx2, ty2) && !floors.has(k2) && !tilled.has(k2) && !crops.has(k2)) { tilled.add(k2); refreshNear(tx2, ty2); needsSave = true; }
                } else damageTile(tx2, ty2, t2, MS.tile, true, true);
              }
          }
          if (b.t <= 0) { l.bite = undefined; l.act = undefined; const [c0, c1] = spec.cd ?? [1, 1]; l.atkCd = c0 + Math.random() * (c1 - c0); }
        }
      } else if (acting && !l.jump) {
        // attacks stand still; a melee hit lands early in the swing [data: durationBeforeDamageDeal 0.05]
        if (!l.actHit && l.act === "attack" && inReach) { l.actHit = true; hitPlayer(spec.damage); }
        if (!l.actHit && l.act === "rangedAttack" && (l.actT ?? 0) < 0.5 * (creatureAnims[l.kind]!.rangedAttack!.remap.length / creatureAnims[l.kind]!.rangedAttack!.fps)) {
          l.actHit = true;
          fireFoeShot(l.kind, l.x, l.y - 6, Math.atan2(dy, dx), r?.damage ?? spec.damage, turned(l) ? l : undefined);
        }
      } else if (fleeing) {
        vx = (-dx / Math.max(1, dp)) * spec.chase * TILE; vy = (-dy / Math.max(1, dp)) * spec.chase * TILE;
      } else if (spec.hops && (l.jump || (near && l.sees && alive && l.atkCd <= 0 && dp < (SLIME_JUMP.at + SLIME_JUMP.targetR) * TILE))) {
        if (!l.jump) { startAct("jump"); face(dx, dy); }
        [vx, vy] = hop(l, spec, dt, dx, dy, dp);
      } else if (near && spec.damage > 0) {
        l.shotCd = (l.shotCd ?? 0) - dt;
        if (r && l.sees && dp < (r.range ?? 8) * TILE && l.shotCd <= 0 && creatureAnims[l.kind]?.rangedAttack) {
          l.shotCd = (r.cd[0] ?? 2) + Math.random() * ((r.cd[1] ?? 3) - (r.cd[0] ?? 2));
          face(dx, dy);
          startAct("rangedAttack");
        } else if (!r && MS && l.sees && l.atkCd <= 0 && dp < (spec.reach ?? 1) * TILE) {
          // [data: minDistanceToAttemptHit] the swing starts within reach
          l.bite = { state: "antic", t: MS.antic, dx: dx / dp, dy: dy / dp, v: 0, done: false };
          face(dx, dy);
          startAct("attack");
          l.actT = MS.antic + MS.hit;
        } else if (!r && !MS && inReach && l.atkCd <= 0) {
          const [c0, c1] = spec.cd ?? [1, 1];
          l.atkCd = c0 + Math.random() * (c1 - c0);
          face(dx, dy);
          if (creatureAnims[l.kind]?.attack) startAct("attack"); else hitPlayer(spec.damage);
        } else {
          // see chase.ts; its speed follows the pull with a damping of 10 a second [data: the bodies' linear damping]. It looks at
          // you all the while. Bumping into something turns the side it circles to [approximation: the game does when it loses sight]
          const [mx, my] = l.way ? wayDir(l) : chaseMove(dx / TILE, dy / TILE, clock, (l.seed ??= Math.random()), { keep: [g.keep[0] ?? 0, g.keep[1] ?? 0], side: g.side, avoid: g.avoid }, l.flip,
            (ox, oy) => blocksEnemy(Math.floor(l.x / TILE + ox), Math.floor(l.y / TILE + oy)));
          const k = Math.min(1, 10 * dt), v = (l.cv ??= [0, 0]);
          v[0] += (mx - v[0]) * k; v[1] += (my - v[1]) * k;
          vx = v[0] * spec.chase * TILE; vy = v[1] * spec.chase * TILE;
          chasing = true;
        }
      } else { l.cv = undefined; wander(); }
      // creatures without an attack animation (wingling, worm) hurt on touch
      if (spec.damage > 0 && !spec.hops && l.aggro && !kin(l) && alive && touching && l.atkCd <= 0 && !creatureAnims[l.kind]?.attack && !r) {
        const [c0, c1] = spec.cd ?? [1, 1];
        l.atkCd = c0 + Math.random() * (c1 - c0);
        hitPlayer(spec.damage);
      }
    }
    l.atkCd -= dt;
    if (l.idleEmoteCd !== undefined) l.idleEmoteCd -= dt;
    if (l.combatEmoteCd !== undefined) l.combatEmoteCd -= dt;
    if (l.slowT && l.slowT > 0) l.slowT -= dt;
    { const s = ((l.slowT ?? 0) > 0 ? l.slow ?? 0 : 0) + auraSlow(l.x, l.y); if (s) { const m = Math.max(0, 1 + s / 1000); vx *= m; vy *= m; } }
    if (l.still) { vx = vy = 0; l.kbx = l.kby = 0; }
    const [sx, sy] = slide(l, vx + l.kbx, vy + l.kby, dt), mx = sx * dt, my = sy * dt;

    if (mode === "worm") { l.x += mx; l.y += my; } else if (!critter?.fly && l !== mount && pushedOut(l, dt)) { /* moved */ } else if ((mx || my) && l !== mount) {
      const hitX = larvaHits(l.x + mx, l.y, critter?.fly);
      if (!hitX) l.x += mx; else l.wx = -l.wx;
      const hitY = larvaHits(l.x, l.y + my, critter?.fly);
      if (!hitY) l.y += my; else l.wy = -l.wy;
      if (chasing && (hitX || hitY)) { if (!l.bumped) l.flip = !l.flip; l.bumped = true; } else l.bumped = false;
    }
    l.kbx *= kbDecay;
    l.kby *= kbDecay;
    // animation: what it's doing now, facing where it moves
    const moving = Math.abs(vx) + Math.abs(vy) > (chasing ? 4 : 1);
    if (chasing && !l.way && !l.act) face(dx, dy);
    else if (moving && !l.act) face(vx, vy);
    const name = l.act ?? (mode === "charge" && l.charge ? ({ windup: "chargeAnticipation", charge: "charge", vuln: "vulnerable", stun: spec.charge?.vulnerable ? "endVulnerable" : "collide", idle: moving ? "move" : "idle" } as Record<string, string>)[l.charge.state]
      : moving ? "move" : "idle");
    // [decompiled: SpriteObject.PlayAnimation / EndAnimation] asking for a new animation plays the current one's
    // transition to it first (if it has one); the time restarts only when what's on screen changes
    const anims = creatureAnims[l.kind];
    const playAnim = (want: string, reset: boolean) => {
      const via = l.playing ? anims?.[l.playing]?.trans?.[want] : undefined;
      const next = via && anims?.[via] ? via : want;
      l.queued = next === via ? want : undefined;
      if (next !== l.playing || reset) l.anim = 0;
      l.playing = next;
    };
    if (name !== l.animName || l.playReset) { playAnim(name, !!l.playReset); l.animName = name; l.playReset = false; }
    let frame = 0;
    const cf = creatureFrames(l.kind, l.playing ?? name, l.dir);
    if (cf) {
      l.anim += dt * cf.a.fps;
      const rm = cf.a.remap, n = rm.length;
      // a finished non-looping animation goes on to the queued one, else its exit, else holds its last frame
      if (!cf.a.loop && l.anim >= n) {
        const nx = l.queued ?? cf.a.exit;
        if (nx && anims?.[nx]) { l.playing = nx; l.queued = undefined; l.anim = 0; }
      }
      const cf2 = creatureFrames(l.kind, l.playing ?? name, l.dir)!;
      const rm2 = cf2.a.remap, n2 = rm2.length;
      frame = Math.min(cf2.s.frames.length - 1, rm2[cf2.a.loop ? Math.floor(l.anim) % n2 : Math.min(n2 - 1, Math.floor(l.anim))] ?? 0);
      if (l.playReset === false && l.anim === 0) l.evAt = undefined;
      const src = rm2[cf2.a.loop ? Math.floor(l.anim) % n2 : Math.min(n2 - 1, Math.floor(l.anim))] ?? 0, at = `${l.playing}:${src}`;
      if (at !== l.evAt) { l.evAt = at; for (const e of cf2.a.ev?.[src] ?? []) eventFx(l, spec.gen?.events, e); }
      l.spr.texture = cf2.s.frames[frame];
      l.spr.anchor.set(cf2.s.pivot[0], 1 - cf2.s.pivot[1]);
      if (l.dir !== "side") l.spr.scale.x = 1;
    }
    l.spr.position.set(Math.round(l.x), Math.round(l.y + LH / 2));
    l.spr.zIndex = l.y;
    l.hurtT -= dt;
    l.spr.tint = l.hurtT > 0 ? 0xff6060 : 0xffffff;
    if (mode === "worm") updateWorm(l);
    // the extra parts play the same animation frame, at the same spot, just in front of the body
    // (z < 0) or behind it [data: graphical prefab sprite objects, local z]
    const parts = creatureParts[l.kind];
    if (parts) {
      l.parts ??= parts.map(() => { const s = new Sprite(Texture.EMPTY); entityLayer.addChild(s); return s; });
      parts.forEach((p, k) => {
        const s = l.parts![k];
        const pa = p.anims[l.playing ?? name] ?? p.anims[name] ?? p.anims.idle ?? p.anims.move;
        const st = pa && (pa[l.dir] ?? pa.down ?? pa.side ?? pa.up);
        s.visible = !!st && l.spr.visible;
        if (!st) return;
        const n = pa.remap.length;
        s.texture = st.frames[Math.min(st.frames.length - 1, pa.remap[pa.loop ? Math.floor(l.anim) % n : Math.min(n - 1, Math.floor(l.anim))] ?? 0)];
        s.anchor.set(st.pivot[0], 1 - st.pivot[1]);
        s.scale.x = l.spr.scale.x;
        s.position.copyFrom(l.spr.position);
        const saddled = l.kind.endsWith("Mount");
        s.zIndex = l.spr.zIndex + (saddled ? partRank(p.sprite, l.dir) : p.z < 0 ? 0.01 : -0.01);
        if (saddled && p.sprite.endsWith("MountSaddle")) {
          const d = p.defs.find((q) => q.name === (l.playing ?? name)) ?? p.defs[0], row = d[l.dir] ?? d.down, at = row?.seat?.[pa.remap[pa.loop ? Math.floor(l.anim) % n : Math.min(n - 1, Math.floor(l.anim))] ?? 0];
          if (row && at) l.seat = seatLift(at[1], row.pivot[1], s.texture.height);
        }
        s.tint = l.spr.tint;
        s.alpha = l.spr.alpha;
      });
    }
  };
    // a worm's pieces lie on the path its head took, each turned the way it goes (see worm.ts)
    const updateWorm = (l: Larva) => {
      const s = l.snake, art = wormTex[l.kind];
      if (!s || !art) return;
      record(s.path, { x: l.x / TILE, y: l.y / TILE }, 60);
      const at = (l.at = wormFollow(s.path, BURROW.n, BURROW.gap * Math.min(1, Math.max(0.2, s.t * 2)), BURROW.side));
      l.segs ??= at.slice(1).map(() => entityLayer.addChild(new Sprite(Texture.EMPTY)));
      at.forEach((p, i) => {
        const spr = i ? l.segs![i - 1] : l.spr, set = art[i === 0 ? 0 : i === at.length - 1 ? 2 : 1];
        if (!set.length) return;
        const [k, flip] = wormLook(wormFacing(at, i), set.length), pic = set[k];
        if (!pic) return;
        spr.texture = pic.t;
        spr.anchor.set(pic.px, 1 - pic.py);
        spr.scale.x = flip ? -1 : 1;
        spr.position.set(Math.round(p.x * TILE), Math.round(p.y * TILE));
        spr.zIndex = p.y * TILE - 0.01 * i;
        if (i) { spr.tint = l.spr.tint; spr.alpha = l.spr.alpha; spr.visible = l.spr.visible; }
      });
    };
  // An explosion [decompiled: ExplosionDamageSystem]: everything within the radius takes the
  // bomb's damage (you too), every tile in it takes the bomb's mining damage, and bare floor it
  // reaches is left dug up
  const explode = (x: number, y: number, kind: string | { damage: number; tileDamage: number; radius: number; stun?: boolean; yours?: boolean; fire?: boolean; stacks?: StackKind }) => { // yours: it can't hurt you
    const b = typeof kind === "string" ? BOMBS[kind] : kind;
    const r = b.radius * (1 + tal(307) / 100) * TILE;
    // [data: Explosion.prefab explosionProperties; LargeBomb.prefab deathSfx]
    sfxAt(kind === "grenade" ? "scatterGrenadeExplode" : kind === "stungrenade" || b.stun ? "stunGrenadeExplode" : "mediumBombExplode", x, y);
    if (kind === "largebomb") sfxAt("largeBombExplode", x, y);
    shakeCamera(); // [decompiled: Explosion: ShakeCameraNow() (0.1 s, amplitude 1)]
    ripple(x, y, 2, 10); // [decompiled: explosions push the water 10 over 2 tiles]
    // the explosion's puff [data: Explosion.prefab explosionProperties: Explosion 2020 -> Explosion_Medium,
    // StunExplosion 2017 -> Explosion_Stun; decompiled: Explosion.PlayEffectForExplosion plays it with count 1]
    particles.puff(b.stun ? "Explosion_Stun" : "Explosion_Medium", x, y, 1);
    critHit = false;
    const boomDmg = Math.round(b.damage * (1 + (tal(57) + skillBonus("explosives")) / 100));
    let boomHit = false;
    for (const l of [...larvae])
      if (wormHit(l, (ax, ay) => Math.hypot(ax - x, ay - y) <= r)) {
        boomHit = true;
        damageEnemy(l, rollSpread(boomDmg), x, y, KNOCK); // [data: every bomb's explosionPushback Normal = 2]
        if (typeof kind !== "string" && kind.stacks && !isCritter(l.kind)) stacks.add(kind.stacks);
        if (b.stun && larvae.includes(l)) l.stunT = STUN_SECONDS;
      }
    if (boss.active && Math.hypot(boss.x - x, boss.y - 18 - y) <= r + 18) { damageBoss(rollSpread(boomDmg)); boomHit = true; }
    if (hurtBosses((bx, by, br) => Math.hypot(bx - x, by - y) <= r + br, () => rollSpread(boomDmg))) boomHit = true;
    if (boomHit) gainSkill("explosives", 1); // [decompiled: AttackSystem]
    if (typeof kind !== "string" && kind.fire && !isBlocking(getTile(Math.floor(x / TILE), Math.floor(y / TILE)))) addFlames(x, y, heldLevel() ?? 15);
    // talents [decompiled: ExplosiveSystem.CreateExplosion]: cheaper casts for 10 s, stronger swings for 2 s, what it was made of, fire
    setBoost("blast", tal(310), 10);
    setBoost("boom", tal(312) * 10, 2);
    if (typeof kind === "string") {
      if (chance(tal(306))) for (const [i, q] of Object.entries(RECIPES.find((q) => q.id === kind)?.cost ?? {})) for (let j = 0; j < q; j++) drop(i, x, y);
      if (chance(tal(313))) addFlames(x, y, BOMBS[kind].level ?? 4);
    }
    const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
    const pd = Math.hypot(pcx - x, pcy - y);
    if (deathT <= 0 && pd <= r && !(typeof kind !== "string" && kind.yours)) {
      hurtPlayer(Math.round(rollSpread(b.damage) * (1 - Math.min(100, tal(309)) / 100)));
      P.kbx += ((pcx - x) / Math.max(1, pd)) * 200;
      P.kby += ((pcy - y) / Math.max(1, pd)) * 200;
    }
    const done = new Set<string>();
    for (let ty = Math.floor((y - r) / TILE); ty <= Math.floor((y + r) / TILE); ty++)
      for (let tx = Math.floor((x - r) / TILE); tx <= Math.floor((x + r) / TILE); tx++) {
        if (Math.hypot((tx + 0.5) * TILE - x, (ty + 0.5) * TILE - y) > r) continue;
        const [ax, ay] = envAnchorOf(tx, ty) ?? [tx, ty];
        const k = `${ax},${ay}`;
        if (done.has(k)) continue;
        done.add(k);
        const t = getTile(ax, ay);
        if (t === AIR) {
          if (!isPlaza(tx, ty) && !tilled.has(k) && !crops.has(k)) { tilled.add(k); refreshNear(tx, ty); }
        } else damageTile(ax, ay, t, b.tileDamage, true);
      }
    needsSave = true;
  };
  // Doors and spike traps near the player, every frame. Doors [data: WoodDoor horizontal / vertical
  // sprites] show open or closed (they're used with a right click or E, see useDoor); a door is
  // vertical with walls north and south [data: WoodDoorEntity adaptiveCondition: variation 2 when the
  // forward and back tiles are walls (35) or thin walls (40), else 0].
  // Spike traps [data: WoodSpikeTrapEntity 24 / SpikeTrapEntity 56 damage] hit an enemy standing on them.
  // using a door opens or closes it [decompiled: TriggerSetVariationSystem; Gate.ManagedLateUpdate plays
  // SfxID.shoop when the variation changes]; a door can't close on someone standing in it
  const useDoor = (tx: number, ty: number) => {
    const k = `${tx},${ty}`, d = DOORS[getTile(tx, ty)];
    if (d ? d.v % 2 === 1 : doorOpen.has(k)) {
      if (overlapsPlayer(tx, ty) || larvae.some((l) => Math.floor(l.x / TILE) === tx && Math.floor(l.y / TILE) === ty)) return;
      doorOpen.delete(k);
    } else if (!d) doorOpen.add(k);
    if (d) setTile(tx, ty, DOOR_ITEMS[d.item].tiles[d.v ^ 1]);
    play("shoop", 1, 0.1);
    needsSave = true;
  };
  // ---------- Electricity (src/electricity.ts) ----------
  // Once a second the electrical things within 40 x 30 tiles become connections; 20 times a second
  // [guess: the game updates with its simulation] the sources switch and the power is spread.
  // Sources [data: sourceEnergy, trigger radius]: generator always on, lever while switched on, pressure
  // plate while you stand within its radius, player sensors while you're within theirs, the hostile sensor
  // while an aggressive creature is; the inactive dynamo stays off.
  let elecConns = new Map<string, Conn>();
  const elecAt = new Map<string, { tx: number; ty: number; tile: number }>();
  let elecScan = 0, elecTick = 0;
  const circuitLit = new Map<string, { tile: number; sprs: Sprite[] }>();
  const toggleLever = (tx: number, ty: number) => {
    const k = `${tx},${ty}`;
    if (leverOn.has(k)) leverOn.delete(k); else leverOn.add(k);
    play("shoop", 1, 0.05, leverOn.has(k) ? 1.1 : 0.9); // [decompiled: Lever]
    elecTick = 0;
    needsSave = true;
  };
  // ----- the event terminals and the platforms that make monsters (see terminal.ts) -----
  const terminalSeen = new Map<string, string>(), platforms = new Map<string, Platform>(), platformGlow = new Map<string, Sprite>();
  let zoneGfx: Graphics | null = null, terminalClock: Sprite | null = null, zoneT = 0;
  const clearMade = (x: number, y: number, r: number) => { for (const p of platforms.values()) { const l = p.mob as Larva | null; if (l && larvae.includes(l) && Math.hypot(l.x / TILE - x, l.y / TILE - y) <= r) { particles.puff("SmallWhitePuff", l.x, l.y, 8); removeLarva(l); } if (l) p.mob = null; } };
  const terminalAt = (tx: number, ty: number, name: string) => {
    const k = `${tx},${ty}`; let q = terminals.get(k);
    if (q) return q;
    const x = tx + 1.5, y = ty - 0.5, at = (s: string) => sfxAt(s, x * TILE, y * TILE);
    q = new Terminal(name, x, y, (e, pitch) => {
      if (e === "start") at("eventTerminalStart");
      else if (e === "red") at("eventTerminalTurnRed");
      else if (e === "beep") play("eventTerminalBeep", Math.max(0, 1 - Math.hypot(P.x / TILE - x, P.y / TILE - y) / 20), 0, pitch);
      else if (e === "complete") at("eventTerminalComplete");
      else if (e === "win") { terminalsDone.add(k); needsSave = true; }
      else if (e === "shockwave") { at("eventTerminalShockwave"); particles.puff("EventTerminal/Kill Particles", x * TILE, y * TILE, 170); shakeCamera(0.3, 1.5, 1.5); clearMade(x, y, KILL_REACH); }
      else if (e === "lost") { popup("You were gone too long", x * TILE, (y - 2) * TILE, 0xff8a70); clearMade(x, y, 60); }
      else if (e === "chest") terminalChest(x, y);
    });
    q.done = terminalsDone.has(k);
    terminals.set(k, q);
    return q;
  };
  // a chest in its middle: the gems of the nearest of the three titans' lands, the Crystal Merchant's idol and its own table
  // [decompiled: EndTerminalEvent; approximation: the nearest is the first met on the way to the Core]
  const terminalChest = (x: number, y: number) => {
    const tx = Math.floor(x), ty = Math.floor(y), loot: [string, number][] = [];
    let gem = ""; for (let k = 1; k > 0 && !gem; k -= 0.02) gem = { 5: "NatureGemstone", 7: "SeaGemstone", 8: "DesertGemstone" }[gameBiomeAt(Math.floor(x * k), 1 - Math.floor(y * k))] ?? "";
    if (gem) loot.push([gem, 2 + Math.floor(Math.random() * 2)]);
    loot.push(["CrystalMerchantSpawnItem", 1]);
    if (lootLoaded()) loot.push(...rollLoot(TERMINAL_LOOT, 1));
    const tile = SCENE_OBJECT_TILES.AlienChestEntity, items = loot.flatMap(([o, n]) => (ITEM_FROM_OBJECT[o] ? [{ id: ITEM_FROM_OBJECT[o], n }] : []));
    if (tile && CHEST_KINDS[tile] && !overlapsPlayer(tx, ty)) {
      setTile(tx, ty, tile);
      const c = containerAt(tx, ty, CHEST_KINDS[tile].slots);
      for (const s of items) moveInto(s, c, c.map((_, j) => j));
    } else for (const s of items) drop(s.id, x * TILE, y * TILE, false, undefined, s.n);
    particles.puff("SmallWhitePuff", x * TILE, y * TILE, 12);
    needsSave = true;
  };
  const updateTerminals = (dt: number) => {
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE, live = new Set<string>();
    zoneT += dt;
    if (terminals.size || guardZones.size) zoneGfx ??= (() => { const g = new Graphics(); g.blendMode = "add"; propEmisLayer.addChild(g); return g; })();
    zoneGfx?.clear();
    let clock: Terminal | null = null;
    for (const [k, g] of guardZones) {
      const cx = (g.tx + 0.5) * TILE, cy = (g.ty + 0.5) * TILE;
      if (!EMITTERS[peekTile(g.tx, g.ty)]) { guardZones.delete(k); continue; }
      if (g.off >= 0 && (g.off += dt) >= 1.3) {
        guardZones.delete(k);
        setTile(g.tx, g.ty, AIR);
        sfxAt("eventTerminalShockwave", cx, cy);
        particles.puff("Explosion_ImmuneZoneEmitter", cx, cy, 1);
        needsSave = true;
        continue;
      }
      // its edge [approximation: RestrictedZoneEffect's shader isn't in the export; drawn like the terminals']
      const f = g.off >= 0 ? 1 - g.off / 1.3 : 1, zx = cx + g.z[0] * TILE, zy = cy - g.z[1] * TILE, w = (g.z[3] + 0.5) * TILE, h = (g.z[4] + 0.5) * TILE;
      if (g.z[2]) zoneGfx!.circle(zx, zy, (g.z[2] + 0.5) * TILE); else zoneGfx!.rect(zx - w, zy - h, w * 2, h * 2);
      zoneGfx!.stroke({ width: 1, color: 0x005789, alpha: 0.7 * f }).fill({ color: 0x005789, alpha: 0.05 * f });
    }
    for (const [k, q] of terminals) {
      const [tx, ty] = k.split(",").map(Number), d = Math.hypot(q.x - px, q.y - py);
      if (d > 70) { terminals.delete(k); terminalSeen.delete(k); continue; }
      q.update(dt, deathT > 0 ? 99 : d);
      const look = q.done ? "end" : (q.active ? "on" : "off") + q.on;
      if (terminalSeen.get(k) !== look) { terminalSeen.set(k, look); refreshAt(tx, ty); }
      if (q.active) clock = q;
      if (d > 26 || !zoneGfx || (q.done && q.over < 0)) continue;
      // its rings [data: RestrictedZoneEffect, ScanZoneEffect colours; approximation: their shaders aren't in the export]
      const g = zoneGfx, x = q.x * TILE, y = q.y * TILE, fade = q.over >= 0 ? Math.max(0, (q.over - 1.3) / 0.7) : 1;
      g.circle(x, y, IMMUNE * TILE).stroke({ width: 1, color: 0x005789, alpha: 0.7 * fade }).fill({ color: 0x005789, alpha: 0.05 * fade });
      if (q.over >= 0) { if (fade <= 0) g.circle(x, y, IMMUNE * TILE * Math.min(1, (1.3 - q.over) * 2)).stroke({ width: 2, color: 0x0090e0, alpha: Math.max(0, q.over / 1.3) }); continue; }
      const R = q.radius * TILE, c = !q.active ? 0x1a0200 : q.inside ? 0x009c00 : 0xff0c04, a = !q.active ? 0.6 : q.inside ? 0.9 : 0.5;
      g.circle(x, y, R).stroke({ width: 1, color: q.active ? c : 0x803020, alpha: a }).fill({ color: c, alpha: q.active ? 0.1 : 0.25 });
      if (q.active) for (let i = 0; i < 2; i++) { const f = (zoneT * (q.inside ? 0.8 : 0.2) + i / 2) % 1; g.circle(x, y, R * f).stroke({ width: 1, color: c, alpha: a * 0.6 * (1 - f) }); }
    }
    // the clock on it fills up
    const base = envTex["eventTerminal_active_emissive.png"];
    if (clock && base) {
      if (!terminalClock) { terminalClock = new Sprite(); terminalClock.blendMode = "add"; terminalClock.anchor.set(0.5); propEmisLayer.addChild(terminalClock); }
      const w = base.width / 16, i = Math.floor(clock.progress * 15);
      const tex = terminalClock.texture; if (tex === Texture.EMPTY || tex.frame.x !== base.frame.x + i * w) terminalClock.texture = new Texture({ source: base.source, frame: new Rectangle(base.frame.x + i * w, base.frame.y, w, base.height) });
      terminalClock.visible = true; terminalClock.tint = clock.inside ? 0x00ff0d : 0xff0000;
      terminalClock.position.set(clock.x * TILE, clock.y * TILE);
    } else if (terminalClock) terminalClock.visible = false;
    for (const o of elecAt.values()) {
      const mine = o.tile === MATERIALIZER, put = mine ? containers.get(`${o.tx},${o.ty}`)?.[0] : null;
      const kind = (mine ? FIGURINES[(ITEM_OBJECT[put?.id ?? ""] ?? "").replace(/Trophy$/, "")] || "none" : PLATFORM_TILES[o.tile]) as EnemyKind | undefined; if (!kind) continue;
      const k = `${o.tx},${o.ty}`, x = (o.tx + 0.5) * TILE, y = (o.ty + 0.5) * TILE; live.add(k);
      let p = platforms.get(k); if (!p) platforms.set(k, (p = new Platform()));
      const was = p.state;
      if ((kind as string) === "none") p.t = -1; // (without a figurine it stops)
      if (p.update(dt, elecPowered.has(k) && (kind as string) !== "none", !!p.mob && larvae.includes(p.mob as Larva))) {
        const n = larvae.length; spawnLarva(x, y, kind);
        if (larvae.length > n) { const l = larvae[larvae.length - 1]; l.made = true; if (!mine) { l.aggro = true; l.atkCd = 1 + Math.random(); } p.mob = l; }
        particles.puff("EnemySpawnerPlatform/SpawnEffect", x, y); sfxAt("spawnCreature", x, y);
      } else if (p.state === "making" && was !== "making") { particles.puff("EnemySpawnerPlatform/PreSpawnEffect", x, y); sfxAt("spawnCreatureAnticipation", x, y); }
      let s = platformGlow.get(k);
      if (!s) { s = new Sprite(envTex["enemySpawnerPlatform_emissive.png"] ?? Texture.EMPTY); s.anchor.set(0.5); s.position.set(x, y); s.blendMode = "add"; propEmisLayer.addChild(s); platformGlow.set(k, s); }
      s.visible = p.state !== "off"; s.tint = p.state === "making" ? 0x00ffff : 0x0000ff;
    }
    for (const [k, s] of platformGlow) if (!live.has(k)) { s.destroy(); platformGlow.delete(k); platforms.delete(k); }
  };
  for (const t of Object.keys(TERMINAL_TILES)) {
    const own = ENV_VIEW[Number(t)]?.parts, look = (tx: number, ty: number) => terminalSeen.get(`${tx},${ty}`) ?? (terminalsDone.has(`${tx},${ty}`) ? "end" : "off0");
    if (!own?.length) continue;
    const flat = (file: string, x: number, z: number, pivot: [number, number], more = {}): EnvPart => ({ files: [file], pivot, x, y: 0.009, z, flat: true, ...more });
    ENV_VIEW[Number(t)] = { parts: [], stage: look, extra: (tx, ty) => {
      const s = look(tx, ty), on = Number(/\d+$/.exec(s)?.[0] ?? 0);
      const main = s === "end" ? flat("eventTerminal_end.png", 1, 1.0625, [0.5, 0.5098]) : s.startsWith("on") ? flat("eventTerminal_active.png", 1, 1.0625, [0.5, 0.5098]) : own[0];
      return [main, ...TERMINAL_WIRES.map(([w, x, z, pv], i) => { const v = (on >> (i * 2)) & 3; return flat(`eventTerminalWire${w}${["", "_3", "_2", "_4"][v]}.png`, x, z, pv, { emissive: v > 0 }); })];
    } };
  }
  const updateElectricity = (dt: number) => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    for (let i = blasts.length - 1; i >= 0; i--) {
      const b = blasts[i], c = CHARGES[getTile(b.tx, b.ty)];
      if ((b.t -= dt) > 0) continue;
      blasts.splice(i, 1);
      if (!c) continue;
      setTile(b.tx, b.ty, AIR);
      elecPowered.delete(`${b.tx},${b.ty}`);
      explode((b.tx + 0.5) * TILE, (b.ty + 0.5) * TILE, c);
      needsSave = true;
    }
    elecScan -= dt;
    if (elecScan <= 0) {
      elecScan = 1;
      const next = new Map<string, Conn>();
      elecAt.clear();
      for (let ty = pty - 30; ty <= pty + 30; ty++)
        for (let tx = ptx - 40; tx <= ptx + 40; tx++) {
          const t = peekTile(tx, ty), e = ELEC_BY_TILE[t];
          const k = `${tx},${1 - ty}`;
          if (e) {
            // (a circuit put where another one was starts anew)
            const old = elecConns.get(k), fresh = connFor(e, e.variation);
            next.set(k, old && old.dir === fresh.dir && old.variation === fresh.variation && old.circuit === fresh.circuit ? old : fresh);
            elecAt.set(k, { tx, ty, tile: t });
          }
          // a wire carries power even under a wall [decompiled: every wire entity is a connection]
          else if (wireAt(tx, ty)) next.set(k, elecConns.get(k) ?? newConn({ mode: BY_DIR }));
          if (TERMINAL_TILES[t]) terminalAt(tx, ty, TERMINAL_TILES[t]);
          if (EMITTERS[t] && !guardZones.has(`${tx},${ty}`)) guardZones.set(`${tx},${ty}`, { tx, ty, z: zoneOfEmitter(tx, ty) ?? EMITTERS[t], off: -1 });
        }
      for (const q of terminals.values()) for (const c of CORNERS) { const k = `${q.x + c.x - 0.5},${1 - (q.y + c.y - 0.5)}`; next.set(k, elecConns.get(k) ?? newConn({ dir: 0 })); }
      elecConns = next;
      for (const [k, l] of circuitLit) if (elecAt.get(k)?.tile !== l.tile) { for (const s of l.sprs) s.destroy(); circuitLit.delete(k); }
    }
    elecTick -= dt;
    if (elecTick > 0 || !elecConns.size) return;
    elecTick = 0.05;
    for (const q of terminals.values()) for (let i = 0; i < 8; i += 2) {
      const a = CORNERS[i], c = elecConns.get(`${q.x + a.x - 0.5},${1 - (q.y + a.y - 0.5)}`); if (!c) continue;
      c.dir = (q.on & (1 << i) ? a.dir : 0) | (q.on & (2 << i) ? CORNERS[i + 1].dir : 0); c.source = c.dir ? POWER : 0;
    }
    const pcx = (P.x + P.w / 2) / TILE, pcy = (P.y + P.h / 2) / TILE;
    for (const [k, o] of elecAt) {
      const e = ELEC_BY_TILE[o.tile], c = elecConns.get(k)!;
      if (e.circuit || e.source <= 0) continue;
      const near = (r: number) => Math.hypot(pcx - (o.tx + 0.5), pcy - (o.ty + 0.5)) <= r;
      let on = false;
      if (e.entity === "UndergroundElectricityGeneratorEntity" || e.entity === "ElectricityGeneratorEntity") on = true; // [decompiled: ElectricityGenerator has no fuel]
      else if (e.entity === "LeverEntity") on = leverOn.has(`${o.tx},${o.ty}`);
      else if (e.entity === "PressurePlateEntity" || e.entity.startsWith("PlayerProximitySensor")) on = deathT <= 0 && near(e.radius ?? 1);
      else if (e.entity === "HostileCreatureProximitySensorEntity")
        on = larvae.some((l) => ENEMY[l.kind]?.aggressive && Math.hypot(l.x / TILE - (o.tx + 0.5), l.y / TILE - (o.ty + 0.5)) <= (e.radius ?? 4));
      c.source = on ? e.source : 0;
    }
    elecUpdate(elecConns);
    for (const [k, c] of elecConns) {
      const [x, z] = k.split(",").map(Number), tk = `${x},${1 - z}`;
      const was = elecPowered.has(tk), now = elecPoweredConn(c);
      if (now && CHARGES[elecAt.get(k)?.tile ?? -1] && CHARGES[getTile(x, 1 - z)] && !blasts.some((b) => b.tx === x && b.ty === 1 - z)) blasts.push({ tx: x, ty: 1 - z, t: 0 });
      if (was === now) continue;
      if (now) elecPowered.add(tk); else elecPowered.delete(tk);
      const kind = elecAt.get(k)?.tile;
      if (kind === SPEAKER || kind === CAT) refreshAt(x, 1 - z);
      if (now && kind === SPEAKER && spokeAt.has(tk)) sfxAt("explodingWallBlockCountDown", (x + 0.5) * TILE, (1 - z + 0.5) * TILE); // it sounds as its power comes on [data: Speaker.sfxByVariation]
      if (wireAt(x, 1 - z)) refreshNear(x, 1 - z);
      else if (elecAt.get(k)?.tile === LAMP || MACHINE_ART[elecAt.get(k)?.tile ?? -1]) refreshAt(x, 1 - z);
    }
    // (the speakers seen without power: only those can sound)
    for (const [k, o] of elecAt) if (o.tile === SPEAKER && !elecPowered.has(`${o.tx},${o.ty}`) && elecConns.has(k)) spokeAt.add(`${o.tx},${o.ty}`);
    // the circuits' lights [decompiled: CrossCircuit.SetEmissivePower: off up to 2, else (power / 10); its two lines have a
    // light each. The others' are taken the same way: guess]
    for (const [k, o] of elecAt) {
      const lit = PROPS[o.tile]?.lit;
      if (!lit) continue;
      let l = circuitLit.get(k);
      if (!l) {
        const sprs = lit.map(({ file, rect: [rx, ry, rw, rh] }) => {
          const b = envTex[file], s = propEmisLayer.addChild(new Sprite(b ? new Texture({ source: b.source, frame: new Rectangle(b.frame.x + rx, b.frame.y + b.height - ry - rh, rw, rh) }) : Texture.EMPTY));
          s.position.set((o.tx + 0.5) * TILE - rw / 2, (o.ty + 0.5) * TILE - rh / 2);
          s.blendMode = "add";
          return s;
        });
        circuitLit.set(k, (l = { tile: o.tile, sprs }));
      }
      const a = elecConns.get(k)!.amount, v = ELEC_BY_TILE[o.tile].variation;
      const lines = lit.length < 2 ? [Math.max(...a)] : v === 0 ? [Math.max(a[0], a[3]), Math.max(a[1], a[2])] : v === 1 ? [Math.max(a[0], a[1]), Math.max(a[2], a[3])] : [Math.max(a[1], a[3]), Math.max(a[0], a[2])];
      l.sprs.forEach((s, i) => { s.alpha = lines[i] > 2 ? Math.min(1, lines[i] / 10) : 0; });
    }
    // open gates fade out of the way [approximation: their open animation isn't played]
    for (const o of elecAt.values()) {
      if (!ELEC_GATES.has(o.tile)) continue;
      const ch = chunks.get(`${Math.floor(o.tx / CHUNK)},${Math.floor(o.ty / CHUNK)}`);
      const spr = ch?.props.get((o.ty - ch.cy * CHUNK) * CHUNK + (o.tx - ch.cx * CHUNK));
      if (spr) spr.alpha = elecPowered.has(`${o.tx},${o.ty}`) ? 0.25 : 1;
    }
  };
  let buildScan = 0;
  let doorsNear: [number, number][] = [], trapsNear: [number, number, number][] = [];
  // belts and drills near you (drawn and run), explosive walls that are lit, and walls about to go
  let autoNear: [number, number, number][] = [];
  const fuses = new Map<string, { t: number; n: number }>();
  const blowQueue: [number, number][] = [];
  const drillT = new Map<string, number>();
  const autoFrames = new Map<string, Texture[]>();
  const framesOf = (file: string, n: number) => {
    let f = autoFrames.get(file);
    if (!f) { const b = fxTex[file]; f = b ? stripFrames(file, n, Math.floor(b.width / n), b.height) : []; if (f.length) autoFrames.set(file, f); }
    return f;
  };
  // the way a belt or drill in hand will face (0 north, 1 east, 2 south, 3 west)
  let placeDir = 0, ghostFlip = false;
  const ghostSpr = overlay.parent!.addChild(new Sprite(Texture.EMPTY)); // over the cursor, which would hide it
  ghostSpr.alpha = 0.6;
  ghostSpr.visible = false;
  let ghostOf = -1, ghostAt: [number, number] = [0, 0];
  // water taken up [decompiled: EffectEventExtensions RefillWater / RefillEffects]: no text in the game; refillWater sfx; at the
  // held can SmallWaterSplash x8 + WaterDrip x10, at the water SmallWaterSplash x10 + WaterRipple x1 + the WaterSplash sprite
  // (1, 0.5 s). The can's spot (carryablePlaceItemSprite) is taken as the player's centre [approximation]; acid / mold / lava
  // water's own puffs aren't used
  const refillFx = (x: number, y: number) => {
    const cx = P.x + P.w / 2, cy = P.y + P.h / 2, wx = (x + 0.5) * TILE, wy = (y + 0.5) * TILE;
    play("puddle2", 0.6, 0.1, 1.1);
    play("splash", 0.8, 0.1);
    particles.puff("SmallWaterSplash", cx, cy, 8);
    particles.puff("SmallWaterSplash", wx, wy, 10);
    particles.puff("WaterDrip", cx, cy, 10);
    particles.puff("WaterRipple", wx, wy, 1);
    particles.tempSprite("WaterSplash", wx, wy, 1, [0, 0, 0], 0.5);
  };
  // the instrument being played (its item), or null
  let playingInst: string | null = null, sheetT = 0;
  const startInstrument = (item: string) => {
    playingInst = item;
    play("select", 0.5, 0); // [decompiled: StartPlaying plays the instrument's equip sound]
    notices.push({ text: "Playing: keys Z to M and Q to U, Shift for higher notes. Right click to stop", t: 0 });
  };
  let instRightWas = false; // the right button at the last step
  const stopInstrument = () => { if (playingInst) play("select", 0.5, 0, 0.8); playingInst = null; };
  const playNote = (key: number) => {
    const inst = playingInst ? INSTRUMENT_OF[playingInst] : undefined;
    if (!inst || key < 0 || key >= 24) return;
    const s = noteSound(inst, key);
    play(s.sound, 1, 0, s.rate, "instruments");
    // [decompiled: UpdateTones: a Note puff and two SmallAncientEnergy 1.5 tiles over the player]
    const nx = P.x + P.w / 2, ny = P.y + P.h / 2 - 1.5 * TILE;
    particles.puff("Note", nx, ny, 1);
    particles.puff("SmallAncientEnergy", nx, ny, 2);
    hearNote(key);
  };
  // melody murals near you: who hears the notes, and the opening
  let muralsNear: [number, number, number][] = [];
  const refreshAt = (tx: number, ty: number) => {
    const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
    if (c?.root) refreshCell(c, tx, ty);
  };
  const muralCentre = (tx: number, ty: number) => [(tx + 3) * TILE, (ty + 0.5) * TILE]; // [approximation: GetEntityLocalCenter of 6 x 1]
  const muralHears = (tx: number, ty: number) => {
    const [mx, my] = muralCentre(tx, ty);
    return Math.hypot(P.x + P.w / 2 - mx, P.y + P.h / 2 - my) <= MURAL.hear * TILE;
  };
  const muralSpot = (b: { at: [number, number, number][] }, k: number, tx: number, ty: number) =>
    [(tx + 0.5 + b.at[k][0]) * TILE, (ty + 0.5 - b.at[k][1] - b.at[k][2]) * TILE] as const;
  const hearNote = (note: number) => {
    for (const [tx, ty, t] of muralsNear) {
      const k = `${tx},${ty}`, m = PROPS[t].mural!;
      const st = muralState.get(k) ?? { progress: 0, scale: 0, open: -1, listen: false };
      if (st.open >= 0 || !muralHears(tx, ty) || !m.melodies.length) continue;
      muralState.set(k, st);
      const melody = muralMelody(m, tx, ty), before = st.progress;
      muralHear(st, melody, note);
      if (st.progress > before && m.lit) {
        // [decompiled: UpdateProgress: AncientSparks at the lit orb; progress.anim's AE_Progress: twinkle at 0.2]
        const n = Math.min(melody.length, m.lit.at.length), off = Math.floor((m.lit.at.length - n) / 2);
        const [px, py] = muralSpot(m.lit, st.progress - 1 + off, tx, ty);
        particles.puff("AncientSparks", px, py + 0.1 * TILE, 1);
        play("twinkle", 0.2, 0);
      }
      if (st.progress >= melody.length) { st.progress = 0; st.open = 0; needsSave = true; }
      refreshAt(tx, ty);
    }
  };
  const updateMurals = (dt: number) => {
    for (const [tx, ty, t] of muralsNear) {
      const k = `${tx},${ty}`, st = muralState.get(k);
      const listen = !!playingInst && muralHears(tx, ty);
      if (!st && !listen) continue;
      const s = st ?? { progress: 0, scale: 0, open: -1, listen: false };
      muralState.set(k, s);
      const was = muralStage(tx, ty);
      s.listen = listen;
      if (s.open >= 0 && s.open < MURAL.openTime) {
        const t0 = s.open;
        s.open = Math.min(MURAL.openTime, s.open + dt);
        const [cx, cy] = muralCentre(tx, ty);
        // AE_RumbleAndOpenEffects [guess: as the halves start to move]: the wall sound at half pitch, twinkle2 and the glass
        // windup at 0.3, sparks over the light and each lit orb; the earthquake rumble 0.5 s later
        if (t0 < 1 && s.open >= 1) {
          play("wall", 1, 0, 0.5);
          play("twinkle2", 0.3, 0);
          play("windupMagicGlass", 0.3, 0);
          particles.puff("AncientSparks", cx, cy - TILE, 1);
          const m = PROPS[t].mural!;
          if (m.lit) for (let i = 0; i < m.lit.at.length; i++) { const [px, py] = muralSpot(m.lit, i, tx, ty); particles.puff("AncientSparks", px, py + 0.1 * TILE, 1); }
        }
        if (t0 < 1.5 && s.open >= 1.5) play("earthquakeSpawn", 0.6, 0);
        // the stone dust while the halves move [data: StoneBlockDust rateOverTime 20 from 1 s]
        if (s.open > 1 && Math.floor(s.open * 20) !== Math.floor(t0 * 20)) {
          const [dl, dr] = muralShift(s.open);
          particles.puff("StoneBlockDust", (tx + 0.5 + 1.32 + dl) * TILE, (ty + 0.4) * TILE, 1);
          particles.puff("StoneBlockDust", (tx + 0.5 + 3.68 + dr) * TILE, (ty + 0.4) * TILE, 1);
        }
      }
      if (muralStage(tx, ty) !== was) refreshAt(tx, ty);
    }
  };
  // ----- Robot arms and splitters (rules in automation.ts) -----
  const splitTurn = new Map<string, number>();
  const sprinkT = new Map<string, number>(); // until each sprinkler waters again
  let sprinkTurn = 0;
  // an arm: seconds until it can act again, how long ago it took or let go, whether it holds something, its sprites
  // (a farm arm: the side it took from, the side it rests on, whether it had to turn to take)
  type ArmState = { cd: number; t: number; held: boolean; arm: Sprite; claw: Sprite; claw2: Sprite; item: Sprite; glow: Sprite | null; from: number; rest: number; turned: boolean };
  const arms = new Map<string, ArmState>();
  const armOut = (a: ArmState) => { for (const s of [a.arm, a.claw, a.claw2, a.item, a.glow]) s?.destroy(); };
  // the smelting recipe a station has for an item: what arms can feed it
  const smeltOf = (tile: number, item: string) => RECIPES.find((r) => r.time && r.station !== "hand" && STATION_TILE[r.station] === tile
    && (r.any ? r.any.items.includes(item) : Object.keys(r.cost).length === 1 && r.cost[item] !== undefined));
  const isSmelter = (tile: number) => RECIPES.some((r) => r.time && r.station !== "hand" && STATION_TILE[r.station] === tile);
  // the tile an object stands on, for a tile it covers
  const objectAt = (x: number, y: number): [number, number, number] => {
    const t = peekTile(x, y), a = t === ENV_FILL || t === ENV_FILL_SOFT ? envAnchorOf(x, y) : null;
    return a ? [a[0], a[1], peekTile(a[0], a[1])] : [x, y, t];
  };
  // what an arm takes from a tile: a stack lying there, else the first thing in a chest, or what a station has made
  // [decompiled: MoverMoveAndPickupJob, InventoryUtility.AutomatedPickup]
  const groundTake = (x: number, y: number): Stack | null => {
    const on = pickups.filter((p) => p.z === 0 && Math.floor(p.x / TILE) === x && Math.floor(p.y / TILE) === y);
    if (on.length) {
      // (what lies there one by one is one stack in the game)
      const f = on[0], same = f.d !== undefined || f.l !== undefined ? [f] : on.filter((p) => p.item === f.item && p.d === undefined);
      let n = 0;
      for (const p of same) { const k = p.n ?? 1; if (n && n + k > maxStack(f.item)) break; n += k; pickups.splice(pickups.indexOf(p), 1); }
      return { id: f.item, n, ...(f.d !== undefined ? { d: f.d } : {}), ...(f.l !== undefined ? { l: f.l } : {}) };
    }
    return null;
  };
  const armTake = (x: number, y: number): Stack | null => {
    const lying = groundTake(x, y);
    if (lying) return lying;
    const [ox, oy, t] = objectAt(x, y), c = containers.get(`${ox},${oy}`);
    if (!c) return null;
    const i = MACHINES[t] ? -1 : CHEST_KINDS[t] ? c.findIndex((s) => s) : t === COOKINGPOT ? 2 : isSmelter(t) ? 1 : -1, st = i >= 0 ? c[i] : null;
    if (st) c[i] = null;
    return st ?? null;
  };
  // where it puts it: a chest, a station that can use it, or the ground there; what doesn't fit falls down
  // [decompiled: PlaceInStorageJob, InventoryUtility MoveOrDropAmount / DropAllItems]
  const armPut = (x: number, y: number, st: Stack) => {
    const [ox, oy, t] = objectAt(x, y), max = maxStack(st.id);
    let left = st.n;
    if (MACHINES[t]) { if (machineTakes(t, st.id)) left = stash(containerAt(ox, oy, 1), st, max); }
    else if (HOLDER_OF[t]) { const h = HOLDER_OF[t], rest = { ...st }; moveInto(rest, containerAt(ox, oy, CHEST_KINDS[t].slots), CHEST_KINDS_IDX(t), (j) => holderTakes(h, st.id, j), h.one ? 1 : Infinity); left = rest.n; }
        else if (CHEST_KINDS[t]) left = stash(containerAt(ox, oy, CHEST_KINDS[t].slots), st, max);
    else if (t === COOKINGPOT && isIngredient(st.id)) left = stash(containerAt(ox, oy, 3), st, max, 0, 2);
    else if (smeltOf(t, st.id)) left = stash(containerAt(ox, oy, 2), st, max, 0, 1);
    if (left > 0) pickups.push({ item: st.id, x: (x + 0.5) * TILE, y: (y + 0.5) * TILE, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0.35, d: st.d, l: st.l, n: left > 1 ? left : undefined });
    needsSave = true;
  };
  // Stations smelt what arms bring by themselves and keep what they make for an arm, or for you when you open them
  // [simplified: the game's own furnace window shows these slots]
  let feedT = 0;
  const feedStations = (dt: number) => {
    if ((feedT -= dt) > 0) return;
    feedT = 0.25;
    const open = viaStation && invOpen ? stationAt(craftStation()) : undefined;
    for (const [k, c] of containers) {
      if (c.length !== 2) continue;
      const [x, y] = k.split(",").map(Number), tile = peekTile(x, y), s = c[0], r = s && smeltOf(tile, s.id);
      if (c[1] && open?.x === x && open.y === y && !smeltSlots()) {
        const n = c[1].n, left = addStack(c[1]);
        if (left < n) { popup(`+${n - left} ${labelOf(c[1].id)}`, P.x - 10, P.y - 10, 0xffd27a); play("pickup", 0.4, 0.05); needsSave = true; }
        if (left > 0) c[1].n = left; else c[1] = null;
      }
      if (!s || !r || smelting.some((j) => j.at?.x === x && j.at.y === y)) continue;
      const need = r.any ? 1 : r.cost[s.id];
      if (s.n < need || (c[1] && (c[1].id !== r.id || c[1].n >= maxStack(r.id)))) continue;
      if ((s.n -= need) <= 0) c[0] = null;
      smelting.push({ id: r.id, t: r.time!, at: { x, y }, used: { [s.id]: need }, auto: true });
      needsSave = true;
    }
  };
  // one seed from a tile: lying there, or the first in a chest [decompiled: AutomatedPickup takes one of a stack for a planter]
  const seedTake = (x: number, y: number): Stack | null => {
    const f = pickups.find((p) => p.z === 0 && SEED_PLANT[p.item] !== undefined && Math.floor(p.x / TILE) === x && Math.floor(p.y / TILE) === y);
    if (f) { if ((f.n ?? 1) > 1) f.n!--; else pickups.splice(pickups.indexOf(f), 1); return { id: f.item, n: 1 }; }
    const [ox, oy, t] = objectAt(x, y), c = CHEST_KINDS[t] ? containers.get(`${ox},${oy}`) : undefined, i = c ? c.findIndex((s) => s && SEED_PLANT[s.id] !== undefined) : -1;
    if (!c || i < 0) return null;
    const id = c[i]!.id;
    if (--c[i]!.n <= 0) c[i] = null;
    return { id, n: 1 };
  };
  // A farm arm harvests a ripe plant on either side and puts the crop down on the other, and takes seeds from either side to
  // plant them on the other; no seeds from a harvest [decompiled: MoverHarvestJob, PlantJob, AutomatedHarvest]. A seed that
  // can't be planted any more is held until it can
  const farmWork = (a: ArmState, tx: number, ty: number, dir: number, box: (Stack | null)[]) => {
    const to = (s: number) => [tx + DIRS[(s + 2) % 4][0], ty + DIRS[(s + 2) % 4][1]] as const;
    const st = box[0];
    if (st) {
      const [x, y] = to(a.from);
      if (SEED_PLANT[st.id] === undefined) armPut(x, y, st);
      else if (canSeed(x, y)) { plantSeed(x, y, st.id); refreshNear(x, y); }
      else return;
      box[0] = null; a.held = false; a.t = 0; a.cd = ARM.cool; a.rest = (a.from + 2) % 4;
      needsSave = true;
      return;
    }
    a.cd = 0;
    for (const s of [dir, (dir + 2) % 4]) {
      const x = tx + DIRS[s][0], y = ty + DIRS[s][1], crop = crops.has(`${x},${y}`) ? undefined : PLANT_CROP[getTile(x, y)];
      if (crop) {
        const at = `${x},${y}`;
        box[0] = { id: (goldPlants.has(at) && RARE_CROP[getTile(x, y)]) || crop[0], n: 1 };
        goldPlants.delete(at);
        rootSpread.delete(at);
        setTile(x, y, AIR);
        refreshNear(x, y);
      }
      else if (canSeed(...to(s))) box[0] = seedTake(x, y);
      if (!box[0]) continue;
      a.held = true; a.t = 0; a.cd = ARM.move; a.turned = a.rest !== s; a.from = s;
      needsSave = true;
      return;
    }
  };
  // Machines: what each works on and the seconds left; the ones at work now
  const machOn = new Set<string>();
  const machineTakes = (t: number, id: string) => { const k = MACHINES[t]?.kind; return k === "extract" ? !!EXTRACT[id] : k === "shred" ? !!GEAR_LEVEL[id] : k === "burn" && GEN_ITEM_INFO[id]?.rarity !== 4; };
  const updateMachine = (tx: number, ty: number, t: number, dt: number) => {
    const k = `${tx},${ty}`, m = MACHINES[t], box = containers.get(k), s = box?.[0];
    if (!box || !s || !machineTakes(t, s.id)) { machT.delete(k); return; }
    let j = machT.get(k);
    if (!j || j.id !== s.id) machT.set(k, (j = { id: s.id, t: m.time }));
    if (!elecPowered.has(k)) return;
    machOn.add(k);
    if ((j.t -= dt) > 0) return;
    machT.delete(k);
    // what it makes lies on the tile in front of it
    const [fx, fy] = DIRS[faceOf(tx, ty)];
    const lay = (id: string, n: number) => { if (n > 0) pickups.push({ item: id, x: (tx + 0.5 + fx * 1.2) * TILE, y: (ty + 0.5 + fy * 1.2) * TILE, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0.35, n: n > 1 ? n : undefined }); };
    if (m.kind === "extract") {
      if (--s.n <= 0) box[0] = null;
      for (const [id, a, b] of EXTRACT[s.id]) lay(id, a || b ? Math.round(a + Math.random() * (b - a)) : 2);
    } else {
      box[0] = null;
      if (m.kind === "shred") for (const [id, n] of Object.entries(salvageOf(s))) lay(id, n);
    }
    needsSave = true;
  };
  // Fireworks: power, or a torch in your hand within a tile, lights one. It burns, twitching, then flies up and goes off
  // [data: Firework*Entity ChangeVariationWhenPlayerHoldObjectNearby radius 1, ActivatedByElectricityState; decompiled: Firework,
  // FireworkBig, FireworkExplosion.Play]. [approximation: it leaves its tile as it takes off; its flash lights nothing]
  const lightFirework = (tx: number, ty: number, t: number) => {
    const k = `${tx},${ty}`, p = fireworkPart(t, tx, ty), b = envTex[p.files[0]], r = p.rect!;
    if (rockets.has(k) || !b) return;
    if (!elecPowered.has(k) && !(deathT <= 0 && held() === "torch" && Math.hypot(P.x + P.w / 2 - (tx + 0.5) * TILE, P.y + P.h / 2 - (ty + 0.5) * TILE) <= TILE)) return;
    const spr = entityLayer.addChild(new Sprite(new Texture({ source: b.source, frame: new Rectangle(b.frame.x + r[0], b.frame.y + b.height - r[1] - r[3], r[2], r[3]) })));
    spr.anchor.set(0.5);
    rockets.set(k, { tile: t, spec: FIREWORKS[t], t: 0, spr, n: 0 });
    play("fuse", 0.5, 0.15, 0.9);
    refreshAt(tx, ty);
  };
  const burstFirework = (px: number, py: number, h: number, [c1, c2, spark, linger, trail]: FireworkSpec["colors"], scale = 1, count = 100) =>
    particles.burst("FireworkExplosion/FireworkExplosion", px, py, h, (s) => {
      if ((s.name === "Fizzle" && !spark) || (s.name === "Linger" && !linger)) return null;
      const main = s.name === "FireworkExplosion" ? { ...s.main, max: count } : s.name === "Color2" ? { ...s.main, max: count } : s.main;
      const c = s.name === "FireworkExplosion" ? c1 : c2;
      return { ...s, main, sc: [2.6 * scale, 1.3 * scale, 2.1 * scale], trail: s.trail && { ...s.trail, life: trail, over: { m: 0, a: [...c, 1] } } };
    });
  const later: [number, () => void][] = []; // what a big firework still does, and the seconds until then
  const updateRockets = (dt: number) => {
    for (const l of [...later]) if ((l[0] -= dt) <= 0) { later.splice(later.indexOf(l), 1); l[1](); }
    for (const [k, o] of rockets) {
      const [tx, ty] = k.split(",").map(Number), s = o.spec, was = o.t, p = PROPS[o.tile], x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
      if (was < s.burn && peekTile(tx, ty) !== o.tile) { o.spr.destroy(); rockets.delete(k); continue; } // broken before it flew
      o.t += dt;
      while (o.n < s.ticks.length && o.t >= s.ticks[o.n]) { o.n++; if (s.big) sfx("bigFireworkCountDown"); else play("fwBubble", 0.4, 0.1); }
      if (was < s.burn && o.t >= s.burn) {
        sfx(s.big ? "bigFireworkTakeOff" : "fireworkTakeOff");
        if (s.big) particles.burst("FireworkBig/TakeOff", x, y, 0.375, (q) => (q.render?.mat ? q : null));
        setTile(tx, ty, AIR);
        needsSave = true;
      }
      const up = Math.max(0, Math.min(1, (o.t - s.burn) / s.fly)) * s.high;
      if (o.t >= s.burn + s.fly) {
        const h = up + p.y;
        burstFirework(x, y, h, s.colors, s.big ? 5 : 1, s.big ? 50 : 100);
        if (!s.big) sfx(s.sparkle ? "fireworkExplodeSparkles" : "fireworkExplode");
        else {
          later.push([0.5, () => { sfx("bigFireworkExplode"); shakeCamera(1.5, 2, 2); }]);
          // then 30 small ones around it, 0.15 s apart, all 5 above the ground
          for (let i = 0; i < 30; i++) later.push([1 + i * 0.15, () => {
            const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * 6;
            burstFirework(x + Math.cos(a) * d * 2.6 * TILE, y + Math.sin(a) * d * 2.1 * TILE, 5, [GOLD_SPARK, [1, 1, 1], [1, 1, 1], i > 19.8 ? [1, 1, 1] : null, 0.1]);
            sfx("fireworkLingeringSparkles");
          }]);
        }
        o.spr.destroy();
        rockets.delete(k);
        continue;
      }
      // it twitches at each tick: narrower and taller for a moment
      let sx = 1, sy = 1;
      for (const at of s.ticks) { const d = o.t - at; if (d > -0.066 && d < 0.117) { const q = d < 0 ? 1 + d / 0.066 : 1 - d / 0.117; sx = 1 - 0.2 * q; sy = 1 + 0.15 * q; } }
      o.spr.scale.set(sx, sy);
      o.spr.position.set(x + p.x * TILE, y - (p.y * sy + p.z + up) * TILE);
      o.spr.zIndex = depthOfTile(ty) + 0.5;
    }
  };
  const GOLD_SPARK = [1, 0.5, 0];
  // The item collector: with power it takes one stack after another from the 5 x 5 tiles in front of it and sets each down
  // behind it, in a chest or machine there if it fits [decompiled: ItemCollector; data: its mover's area (-2, -5) 5 x 5]
  const collT = new Map<string, number>();
  const updateCollector = (tx: number, ty: number, dt: number) => {
    const k = `${tx},${ty}`;
    if (!elecPowered.has(k)) return;
    const left = (collT.get(k) ?? 0) - dt;
    collT.set(k, Math.max(0, left));
    if (left > 0) return;
    const [fx, fy] = DIRS[faceOf(tx, ty)], box = containerAt(tx, ty, 1);
    if (box[0]) {
      armPut(tx - fx, ty - fy, box[0]);
      box[0] = null;
      collT.set(k, COLLECTOR.cool);
      play("collectorDrop", 0.5, 0.05);
      particles.puff("ItemCollectorTeleport", (tx - fx + 0.5) * TILE, (ty - fy + 0.5) * TILE, 1);
      return;
    }
    for (let far = 1; far <= 5; far++) for (let side = -2; side <= 2; side++) {
      const x = tx + fx * far - fy * side, y = ty + fy * far + fx * side, st = groundTake(x, y);
      if (!st) continue;
      box[0] = st;
      collT.set(k, COLLECTOR.take);
      play("collectorPick", 0.5, 0.05);
      particles.puff("ItemCollectorTeleport", (x + 0.5) * TILE, (y + 0.5) * TILE, 1);
      needsSave = true;
      return;
    }
  };
  // The flamethrower turret: while it has power it burns the 5 tiles in front of it, up to the first wall, growing to that
  // length in a second [decompiled: RayAttackStateSystem, FlamethrowerFX]
  const burners = new Map<string, { t: number; hit: number; len: number; wall: boolean; dir: number }>();
  const updateFlamer = (tx: number, ty: number, dt: number) => {
    const k = `${tx},${ty}`;
    if (!elecPowered.has(k)) { if (burners.delete(k)) sfxAt("flamethrowerEndSfx", (tx + 0.5) * TILE, (ty + 0.5) * TILE); return; }
    const dir = faceOf(tx, ty), [fx, fy] = DIRS[dir];
    let f = burners.get(k);
    if (!f) { burners.set(k, (f = { t: 0, hit: 0, len: 0, wall: false, dir })); sfxAt("flamethrowerStartSfx", (tx + 0.5) * TILE, (ty + 0.5) * TILE); }
    f.t += dt; f.hit -= dt; f.dir = dir;
    if (f.t < FLAMER.intro) return;
    let len = FLAMER.len;
    f.wall = false;
    for (let i = 1; i <= FLAMER.len; i++) { const t = peekTile(tx + fx * i, ty + fy * i); if (isBlocking(t) && !isPit(t)) { len = i - 1; f.wall = true; break; } }
    f.len = Math.max(0.3, len);
    if (f.hit > 0) return;
    f.hit = FLAMER.every;
    const reach = Math.min(len, FLAMER.len * Math.min(1, (f.t - FLAMER.intro) / FLAMER.expand)), sx = tx + 0.5 + fx * FLAMER.from, sy = ty + 0.5 + fy * FLAMER.from;
    // how far a point is from the flame, in tiles
    const off = (x: number, y: number) => { const dx = x / TILE - sx, dy = y / TILE - sy, a = Math.max(0, Math.min(reach, dx * fx + dy * fy)); return Math.hypot(dx - fx * a, dy - fy * a); };
    critHit = false;
    for (const l of [...larvae]) if (!isCritter(l.kind) && off(l.x, l.y) <= FLAMER.radius + 0.4) damageEnemy(l, rollSpread(FLAMER.dmg), sx * TILE, sy * TILE, 0);
    if (deathT <= 0 && off(P.x + P.w / 2, P.y + P.h / 2) <= FLAMER.radius + 0.3) hurtPlayer(rollSpread(FLAMER.dmg));
  };
  // The galaxite turret: with power it shoots straight ahead at an enemy in its narrow view that no wall hides
  // [decompiled: RangeAttackStateRequest, RangeAttackStateSystem; GalaxiteTurret.AE_AttackEffects]
  const guns = new Map<string, { cd: number; t: number; you?: boolean }>(); // t: seconds since it began to aim, -1 while it waits
  const updateTurret = (tx: number, ty: number, dir: number, dt: number) => {
    const k = `${tx},${ty}`, [fx, fy] = DIRS[dir], cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    const stone = STONE_TURRETS.has(peekTile(tx, ty)), near = stone ? STONE_TURRET.near : TURRET.near, windup = stone ? STONE_TURRET.windup : TURRET.windup;
    let g = guns.get(k);
    if (!g) guns.set(k, (g = { cd: TURRET.cool, t: -1 }));
    g.cd -= dt;
    if (g.t < 0) {
      if (g.cd > 0 || (!stone && !elecPowered.has(k))) return;
      const sees = (l: { x: number; y: number }) => {
        const dx = (l.x - cx) / TILE, dy = (l.y - cy) / TILE, d = Math.hypot(dx, dy);
        if (d < TURRET.min || d > near || Math.acos(Math.min(1, (dx * fx + dy * fy) / d)) >= TURRET.cone) return false;
        for (let s = 1; s < d; s += 0.5) { const t = peekTile(Math.floor(tx + 0.5 + (dx / d) * s), Math.floor(ty + 0.5 + (dy / d) * s)); if (isBlocking(t) && !isPit(t)) return false; }
        return true;
      };
      g.you = stone && deathT <= 0 && !godMode && sees({ x: P.x + P.w / 2, y: P.y + P.h / 2 });
      if (g.you || larvae.some((l) => !isCritter(l.kind) && sees(l))) { g.t = 0; if (stone) { play("gunCock", 0.2, 0.05, 0.8); play("rockScrape", 0.5, 0.05, 0.8); } }
      return;
    }
    const was = g.t;
    g.t += dt;
    if (stone && was < windup && g.t >= windup) {
      // (its arrow hurts only the side it was aimed at: approximation, in the game it hits whoever is first)
      fireProjectile(cx + fx * TILE * 0.7, cy - 6 + fy * TILE * 0.7, Math.atan2(fy, fx), STONE_TURRET.shot, STONE_TURRET.dmg, 0);
      if (g.you) shots[shots.length - 1].foe = true;
      play("slingshotImpact", 0.5, 0.1, 0.7);
      play("toolBreak", 0.5, 0.1, 0.7);
      if (GEN_SFX.bow) sfxAt("bow", cx, cy);
      particles.puff("AncientSmoke", cx, cy, 6);
    } else if (was < windup && g.t >= windup) {
      fireProjectile(cx + fx * TILE * 0.7, cy - 6 + fy * TILE * 0.7, Math.atan2(fy, fx), { ...TURRET.shot, hit: "energyImpact" }, TURRET.dmg, 0);
      play("slingshotFire", 0.3, 0.1);
      play("energyBlast", 0.5, 0.15);
      particles.puff("SmallColorfulExplosion", cx, cy, 1);
    }
    const s = g.t - windup, pic = stone ? (dir === 0 ? 2 : g.t < 0.05 || s >= 0.15 ? 0 : g.t < 0.1 || s >= 0.1 ? 3 : g.t < 0.15 || s >= 0.05 ? 2 : 1) : s < 0 || s >= 0.2 ? 0 : s < 0.05 ? 1 : s < 0.1 ? 2 : 3;
    if ((turretFlash.get(k) ?? 0) !== pic) { if (pic) turretFlash.set(k, pic); else turretFlash.delete(k); refreshAt(tx, ty); }
    if (g.t >= windup + TURRET.attack) { g.t = -1; g.cd = TURRET.cool; if (turretFlash.delete(k)) refreshAt(tx, ty); }
  };
  const updateArm = (tx: number, ty: number, dir: number, dt: number) => {
    const k = `${tx},${ty}`, on = elecPowered.has(k), box = containerAt(tx, ty, 1), farm = FARM_ARM_TILES.has(peekTile(tx, ty));
    let a = arms.get(k);
    if (!a) {
      const mk = () => entityLayer.addChild(new Sprite(Texture.EMPTY));
      const g = envTex[PROPS[peekTile(tx, ty)]?.parts?.[0]?.files[0] ?? ""] ? envTex["sactx-0-512x512-Uncompressed-environment-654b3db7_0.png"] : undefined;
      let glow: Sprite | null = null;
      if (farm && fxTex["seedArm_emissive.png"]) {
        glow = propEmisLayer.addChild(new Sprite(fxTex["seedArm_emissive.png"]));
        glow.position.set(tx * TILE, ty * TILE);
        glow.blendMode = "add";
      } else if (g) {
        // the lights on its base while it has power [data: SR Emissive, ElectricityOnlyEmissiveAmplify.mat, rect robot_arm_emissive_0]
        glow = propEmisLayer.addChild(new Sprite(new Texture({ source: g.source, frame: new Rectangle(g.frame.x + 46, g.frame.y + g.height - 473 - 16, 16, 16) })));
        glow.position.set(tx * TILE, ty * TILE);
        glow.blendMode = "add";
      }
      // (after a load: a seed goes to the side it can be planted on, a crop away from the field)
      const back = (dir + 2) % 4, side = (s: number) => [tx + DIRS[s][0], ty + DIRS[s][1]] as const;
      const from = farm && box[0] && (SEED_PLANT[box[0].id] !== undefined ? !canSeed(...side(back)) && canSeed(...side(dir)) : !tilled.has(side(dir).join()) && tilled.has(side(back).join())) ? back : dir;
      arms.set(k, (a = { cd: box[0] ? ARM.move : 0, t: 9, held: !!box[0], arm: mk(), claw: mk(), claw2: mk(), item: mk(), glow, from, rest: dir, turned: false }));
      a.claw2.scale.x = -1;
    }
    if (on) {
      a.cd -= dt;
      const [fx, fy] = DIRS[dir];
      if (farm) { if (a.cd <= 0) farmWork(a, tx, ty, dir, box); }
      else if (a.cd <= 0 && box[0]) { armPut(tx - fx, ty - fy, box[0]); box[0] = null; a.held = false; a.t = 0; a.cd = ARM.cool; }
      else if (a.cd <= 0) {
        a.cd = 0;
        const st = armTake(tx + fx, ty + fy);
        if (st) { box[0] = st; a.held = true; a.t = 0; a.cd = ARM.move; needsSave = true; }
      }
    }
    if (on && a.t === 0) sfxAt(farm ? "robotFarmArmSfx" : "robotArmSfx", (tx + 0.5) * TILE, (ty + 0.5) * TILE); // [decompiled: RobotArm]
    a.t += dt;
    if (a.glow) a.glow.visible = on;
    const p = armPose(dir, a.held, a.t), cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE, z = depthOfTile(ty + 1) + 0.6; // (over what it reaches across)
    const at = (s: Sprite, tex: Texture | undefined, x: number, y: number, px: number, py: number, dz: number) => {
      s.visible = !!tex;
      if (!tex) return;
      s.texture = tex;
      s.position.set(Math.round(x - px * tex.width), Math.round(y - (1 - py) * tex.height));
      s.zIndex = z + dz;
    };
    if (farm) {
      const f = farmPose(a.from, a.rest, a.held, a.turned, a.t);
      at(a.arm, framesOf(f.sheet.file, f.frames)[f.frame], cx + FARM_ARM_AT[0] * TILE, cy - FARM_ARM_AT[1] * TILE, f.sheet.pivot[0], f.sheet.pivot[1], 0);
      a.claw.visible = a.claw2.visible = false;
      at(a.item, f.item && box[0] ? smallOf(box[0]) : undefined, cx + (f.item?.[0] ?? 0) * TILE, cy - (f.item?.[1] ?? 0) * TILE, 0.5, 0.5, 0.01);
      return;
    }
    at(a.arm, framesOf(p.sheet.file, p.frames)[p.frame], cx + ARM_AT[0] * TILE, cy - ARM_AT[1] * TILE, p.sheet.pivot[0], p.sheet.pivot[1], 0);
    const kx = cx + p.at[0] * TILE, ky = cy - (p.at[1] + p.at[2]) * TILE, ct = framesOf(p.claw, p.clawFrames)[p.clawFrame];
    // the claw's picture is its left half; the right one is its mirror image
    at(a.claw, ct, kx, ky, 1, 1, 0.02);
    at(a.claw2, ct, kx, ky, 1, 1, 0.02);
    if (ct) a.claw2.position.x = a.claw.x + 2 * ct.width;
    const pic = box[0] ? smallOf(box[0]) : undefined;
    at(a.item, pic, kx, ky - p.itemY * TILE, 0.5, 0.5, 0.01);
  };
  const updateAutomation = (dt: number) => {
    feedStations(dt);
    machOn.clear();
    updateRockets(dt);
    for (const k of burners.keys()) { const [x, y] = k.split(",").map(Number); if (peekTile(x, y) !== FLAMER.tile || !autoNear.some((o) => o[0] === x && o[1] === y)) burners.delete(k); }
    for (const [k, a] of arms) { const [x, y] = k.split(",").map(Number); if (!ARM_TILES.has(peekTile(x, y)) || !autoNear.some((o) => o[0] === x && o[1] === y)) { armOut(a); arms.delete(k); } }
    // lit explosive walls wobble at their flash times and go when the fuse runs out
    for (const [k, f] of fuses) {
      const [x, y] = k.split(",").map(Number), ex = EXPLOSIVE_WALLS[peekTile(x, y)];
      if (!ex) { fuses.delete(k); continue; }
      f.t += dt;
      while (f.n < ex.flashes.length && f.t > ex.flashes[f.n]) { wobbleTile(x, y, 1, true); f.n++; }
      if (f.t >= ex.fuse) { fuses.delete(k); blowQueue.push([x, y]); }
    }
    // (one step of a chain a frame: each blast lights the next)
    for (const [x, y] of blowQueue.splice(0)) {
      const k = `${x},${y}`, ex = EXPLOSIVE_WALLS[getTile(x, y)];
      fuses.delete(k);
      wallDamage.delete(k);
      if (!ex) continue;
      setTile(x, y, AIR);
      refreshNear(x, y);
      explode((x + 0.5) * TILE, (y + 0.5) * TILE, ex);
    }
    for (const [k, v] of sprinkT) if (v > 0) sprinkT.set(k, v - dt);
    for (const [tx, ty, t] of autoNear) {
      if (t === SPRINKLER) {
        // every 1 to 2 seconds it waters the dug-up ground within 2 tiles that is dry [decompiled: SprinklerSystem]
        const k = `${tx},${ty}`;
        if (peekTile(tx, ty) !== t || (sprinkT.get(k) ?? 0) > 0) continue;
        sprinkT.set(k, 1 + Math.random());
        for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) {
          const w = `${x},${y}`;
          if ((x === tx && y === ty) || !tilled.has(w) || watered.has(w)) continue;
          watered.set(w, WATERED_SECONDS);
          refreshNear(x, y);
          needsSave = true;
        }
        continue;
      }
      const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
      const spr = c?.props.get((ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK)) as (Sprite & { foot?: [number, number] }) | undefined;
      if (MACHINES[t]) { if (peekTile(tx, ty) === t) updateMachine(tx, ty, t, dt); continue; }
      if (FIREWORKS[t]) { if (peekTile(tx, ty) === t) lightFirework(tx, ty, t); continue; }
      if (t === COLLECTOR.tile) { if (peekTile(tx, ty) === t) updateCollector(tx, ty, dt); continue; }
      if (t === FLAMER.tile) { if (peekTile(tx, ty) === t) updateFlamer(tx, ty, dt); continue; }
      const gd = TURRET_TILES.get(t);
      if (gd !== undefined) { if (peekTile(tx, ty) === t) updateTurret(tx, ty, gd, dt); continue; }
      const ad = ARM_TILES.get(t);
      if (ad !== undefined) { if (peekTile(tx, ty) === t) updateArm(tx, ty, ad, dt); continue; }
      const bd = BELT_TILES.get(t);
      if (bd !== undefined) {
        const fr = framesOf(beltFile(bd, beltVariant(bd, (dx, dy) => BELT_TILES.get(peekTile(tx + dx, ty + dy)) ?? -1)), 4);
        if (spr && fr.length) spr.texture = fr[Math.floor(worldTime * BELT.fps) % fr.length];
        continue;
      }
      const dr = DRILL_TILES.get(t);
      if (!dr) continue;
      const k = `${tx},${ty}`, on = elecPowered.has(k), spec = dr.crude ? DRILLS.crude : DRILLS.drill;
      if (spr) {
        // the drill's picture for its way and power, standing on the same foot point as the one first drawn
        const sh = drillSheet(dr.crude, dr.dir, on), fr = framesOf(sh.file, sh.frames);
        spr.foot ??= [spr.x + spr.width / 2, spr.y + spr.height];
        if (fr.length) {
          const tex = fr[Math.floor(worldTime * 30) % fr.length]; // [data: SpriteAsset drill, 30 pictures a second]
          spr.texture = tex;
          spr.scale.x = sh.flip ? -1 : 1;
          spr.position.set(Math.round(spr.foot[0] + (sh.flip ? 1 : -1) * tex.width / 2), Math.round(spr.foot[1] - tex.height));
        }
      }
      if (!on) { drillT.delete(k); continue; }
      const w = (drillT.get(k) ?? 0) + dt;
      if (w < spec.every) { drillT.set(k, w); continue; }
      drillT.set(k, w - spec.every);
      // each second it mines the tile it faces and hurts whoever stands there [data: MinerCD, AttackContinuously]
      const ax = tx + DIRS[dr.dir][0], ay = ty + DIRS[dr.dir][1];
      let [ox, oy] = [ax, ay], at = getTile(ax, ay);
      if (at === ENV_FILL || at === ENV_FILL_SOFT) { const a = envAnchorOf(ax, ay); if (a) { [ox, oy] = a; at = getTile(ox, oy); } }
      if (at !== AIR && at !== ENV_FILL && at !== ENV_FILL_SOFT) damageTile(ox, oy, at, spec.mine, false, false, true);
      const hx = (ax + 0.5) * TILE, hy = (ay + 0.5) * TILE, r = (spec.radius + 0.5) * TILE;
      critHit = false;
      for (const l of [...larvae]) if (!isCritter(l.kind) && Math.hypot(l.x - hx, l.y - hy) <= r) damageEnemy(l, rollSpread(spec.hit), hx, hy, 0);
      if (deathT <= 0 && Math.hypot(P.x + P.w / 2 - hx, P.y + P.h / 2 - hy) <= r) hurtPlayer(rollSpread(spec.hit));
      particles.puff("Sparks", hx - DIRS[dr.dir][0] * 6, hy - DIRS[dr.dir][1] * 6, 3);
    }
  };
  const trapCd = new Map<string, number>();
  const updateBuildings = (dt: number) => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    buildScan -= dt;
    if (buildScan <= 0) {
      buildScan = 0.25;
      doorsNear = [];
      trapsNear = [];
      autoNear = [];
      muralsNear = [];
      for (let ty = pty - 18; ty <= pty + 18; ty++)
        for (let tx = ptx - 24; tx <= ptx + 24; tx++) {
          const t = peekTile(tx, ty);
          if (t === WOODDOOR && DOOR_ITEMS.wooddoor) {
            // an older save's or a room's wood door takes the look of its facing
            const k = `${tx},${ty}`, up = doorFacing(0, isWallLike(peekTile(tx - 1, ty)) && isWallLike(peekTile(tx + 1, ty)), isWallLike(peekTile(tx, ty - 1)) && isWallLike(peekTile(tx, ty + 1))) === 1;
            setTile(tx, ty, DOOR_ITEMS.wooddoor.tiles[(up ? 2 : 0) + (doorOpen.delete(k) ? 1 : 0)]);
          } else if (t === WOODDOOR) doorsNear.push([tx, ty]);
          else if (BELT_TILES.has(t) || DRILL_TILES.has(t) || ARM_TILES.has(t) || t === SPRINKLER || MACHINES[t] || t === COLLECTOR.tile || t === FLAMER.tile || FIREWORKS[t] || TURRET_TILES.has(t)) autoNear.push([tx, ty, t]);
          else if (PROPS[t]?.mural) muralsNear.push([tx, ty, t]);
          else if (t === WOODSPIKES || t === SPIKES) trapsNear.push([tx, ty, t]);
        }
    }
    for (const [tx, ty] of doorsNear) {
      const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
      const spr = c?.props.get((ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK));
      if (!spr) continue;
      const vertical = isWallLike(peekTile(tx, ty - 1)) && isWallLike(peekTile(tx, ty + 1)) && !(isWallLike(peekTile(tx - 1, ty)) && isWallLike(peekTile(tx + 1, ty)));
      const open = doorOpen.has(`${tx},${ty}`);
      const want = doorTex[`woodDoor_${vertical ? "vertical" : "horizontal"}_${open ? (vertical ? "open_top" : "open") : "closed"}.png`];
      if (want && spr.texture !== want) spr.texture = want;
    }
    for (const [k, v] of trapCd) if (v - dt <= 0) trapCd.delete(k); else trapCd.set(k, v - dt);
    for (const [tx, ty, t] of trapsNear) {
      const k = `${tx},${ty}`;
      if (trapCd.has(k)) continue;
      const victims = larvae.filter((l) => Math.floor(l.x / TILE) === tx && Math.floor(l.y / TILE) === ty);
      if (!victims.length) continue;
      trapCd.set(k, SPIKE_COOLDOWN);
      critHit = false;
      for (const l of victims) damageEnemy(l, rollSpread(SPIKE_DAMAGE[t]), l.x, l.y + 1, 0);
      const frames = stripFrames(t === WOODSPIKES ? "spikeTrapWood_attack.png" : "spikeTrapSpike_attack.png", 6, 10, 19);
      if (frames.length) {
        const s = new Sprite(frames[0]);
        s.anchor.set(0.5, 1);
        s.position.set((tx + 0.5) * TILE, (ty + 1) * TILE - 3);
        s.zIndex = depthOfTile(ty) + 0.5;
        entityLayer.addChild(s);
        fxs.push({ spr: s, t: 0, life: 0.4, frames });
      }
      play("metalSmall", 0.3, 0.1, 1.2);
    }
  };
  // bombs, grenades, shots and explosion effects, every frame
  const updateExplosives = (dt: number) => {
    for (const b of [...bombs]) {
      b.t -= dt;
      if (b.kind === "seekerbomb") {
        const near = (l: Larva) => Math.hypot(l.x - b.x, l.y - b.y) / TILE;
        if (b.foe && !larvae.includes(b.foe)) b.foe = undefined;
        if (!b.foe && b.t < SEEKER.life - SEEKER.delay) b.foe = larvae.filter((l) => !isCritter(l.kind) && l !== mount && cattleOid(l.kind) === undefined && near(l) <= SEEKER.reach).sort((p, q) => near(p) - near(q))[0];
        if (b.foe) {
          const d = Math.max(0.01, near(b.foe)), s = Math.min(d, SEEKER.speed * dt) / d;
          b.x += (b.foe.x - b.x) * s; b.y += (b.foe.y - b.y) * s;
          b.spr.position.set(b.x, b.y + 4); b.spr.zIndex = b.y;
          if (near(b.foe) < SEEKER.touch + (ENEMY[b.foe.kind].radius ?? 0.35) || blocksPlayer(Math.floor(b.x / TILE), Math.floor(b.y / TILE))) b.t = 0;
        }
      } else if (b.frames.length) b.spr.texture = b.frames[Math.min(b.frames.length - 1, Math.floor((1 - b.t / BOMB_FUSE) * b.frames.length))];
      if (b.t <= 0) { b.spr.destroy(); bombs.splice(bombs.indexOf(b), 1); explode(b.x, b.y, b.kind); }
    }
    for (const g of [...thrown]) {
      g.t += dt;
      const p = Math.min(1, g.t / GRENADE.life);
      const sp = GRENADE.speed * g.mul * GRENADE.speedPts[Math.min(15, Math.max(0, Math.round(p * 15)))] * TILE;
      // walls turn it back (a mirror bounce on the axis it hit)
      const nx = g.x + g.dx * sp * dt, ny = g.y + g.dy * sp * dt;
      if (isBlocking(getTile(Math.floor(nx / TILE), Math.floor(g.y / TILE)))) { g.dx = -g.dx; g.bounces++; } else g.x = nx;
      if (isBlocking(getTile(Math.floor(g.x / TILE), Math.floor(ny / TILE)))) { g.dy = -g.dy; g.bounces++; } else g.y = ny;
      const hitEnemy = larvae.some((l) => !isCritter(l.kind) && Math.hypot(l.x - g.x, l.y - g.y) < (GRENADE.hitR + (ENEMY[l.kind].radius ?? 0.35)) * TILE);
      const h = unityCurve(GRENADE.vert, p) * GRENADE.maxH * TILE;
      g.spr.position.set(g.x, g.y - h);
      g.spr.zIndex = g.y;
      if (g.frames.length) g.spr.texture = g.frames[Math.floor(g.t * 15) % g.frames.length];
      if (p >= 1 || hitEnemy || g.bounces > GRENADE.bounces) { g.spr.destroy(); thrown.splice(thrown.indexOf(g), 1); explode(g.x, g.y, g.kind); }
    }
    for (const s of [...shots]) {
      s.t -= dt;
      const fl = s.flight, pace = speedAt(fl, s.age ?? 0), wasX = s.x, wasY = s.y;
      s.age = (s.age ?? 0) + dt;
      s.x += s.vx * pace * dt;
      s.y += s.vy * pace * dt;
      if (fl?.pull) for (const l of larvae) { // [approximation: a force of -50 as 1.5 tiles a second]
        const dx = s.x - l.x, dy = s.y + 6 - l.y, d = Math.hypot(dx, dy);
        if (!isCritter(l.kind) && !l.still && l !== mount && d > 3 && d < fl.pull * TILE && !blocksPlayer(Math.floor((l.x + (dx / d) * 4) / TILE), Math.floor((l.y + (dy / d) * 4) / TILE))) { l.x += (dx / d) * 1.5 * TILE * dt; l.y += (dy / d) * 1.5 * TILE * dt; }
      }
      if (fl?.siphon && Math.floor(s.age / SIPHON.every) > Math.floor((s.age - dt) / SIPHON.every) && Math.hypot(P.x + P.w / 2 - s.x, P.y + P.h / 2 - s.y) < SIPHON.you * TILE && larvae.some((l) => !isCritter(l.kind) && Math.hypot(l.x - s.x, l.y - s.y) < SIPHON.near * TILE)) mana = Math.min(manaCap(), mana + maxMana() * SIPHON.share * SIPHON.every);
      s.spr.position.set(s.x, s.y);
      s.spr.zIndex = s.y + 6;
      let hit = s.t <= 0;
      const tt = peekTile(Math.floor(s.x / TILE), Math.floor((s.y + 6) / TILE));
      if (!hit && isBlocking(tt) && !isPit(tt)) { // shots fly over water and holes
        hit = true;
        const bx = Math.floor(s.x / TILE), by = Math.floor((s.y + 6) / TILE);
        if (fl?.walls) { damageTile(bx, by, getTile(bx, by), fl.walls, false); hit = isBlocking(getTile(bx, by)); needsSave = true; }
        else if (s.bounces) {
          // turns back off the side it met [decompiled: ProjectileSystem, tileCollidedWith.normal]
          const open = (x: number, y: number) => { const t = peekTile(Math.floor(x / TILE), Math.floor((y + 6) / TILE)); return !isBlocking(t) || isPit(t); };
          const xOk = open(s.x, wasY), yOk = open(wasX, s.y);
          if (!xOk || yOk === xOk) s.vx = -s.vx;
          if (!yOk || yOk === xOk) s.vy = -s.vy;
          s.x = wasX; s.y = wasY; s.bounces--; s.last = undefined; hit = false;
          s.spr.rotation = Math.atan2(s.vy, s.vx);
          if (s.hitSound && GEN_SFX[s.hitSound]) sfxAt(s.hitSound, s.x, s.y, 0.5);
        }
      }
      if (!hit && hitsSolid(s.x / TILE, (s.y + 6) / TILE, s.x / TILE, (s.y + 6) / TILE)) hit = true;
      const dum = !hit && !s.foe && dummies.get(`${Math.floor(s.x / TILE)},${Math.floor((s.y + 6) / TILE)}`);
      if (dum) { strikeDummy(dum, withCrit(rollSpread(s.dmg), s.crit)); hit = true; }
      if (s.frames) s.spr.texture = s.frames[Math.floor(s.age * (s.fps ?? 10)) % s.frames.length];
      if (s.foe) {
        // an enemy's shot hits you
        if (!hit && deathT <= 0 && Math.hypot(P.x + P.w / 2 - s.x, P.y + P.h / 2 - s.y) < 8) {
          hurtPlayer(rollDamage(s.dmg), false, undefined, s.burn);

          hit = true;
        }
      } else if (!hit)
        for (const l of larvae)
          if (!isCritter(l.kind) && (s.side === undefined || isCharmed(l) === s.side) && !s.pierced?.has(l) && !((s.pet || s.side !== undefined) && (l === mount || cattleOid(l.kind) !== undefined)) && l !== s.last && wormHit(l, (x, y) => Math.hypot(x - s.x, y - (s.y + 6)) < Math.max(8, (fl?.r ?? 0) * TILE + 4))) {
            if (s.minion) { if (s.poison && chance(s.poison)) l.poisoned = clock + 15; minionStrikes(l, s.dmg, s.x - s.vx * 0.05, s.y - s.vy * 0.05); gainSkill("summoning", 1); }
            else if (s.pet) petStrikes(l, s.dmg, s.x - s.vx * 0.05, s.y - s.vy * 0.05, true);
            else if (s.side !== undefined) damageEnemy(l, rollDamage(s.dmg), s.x - s.vx * 0.05, s.y - s.vy * 0.05);
            else {
              if (s.curse) l.cursed = clock + CURSE.time;
              const roll = withCrit(rollSpread(s.dmg), s.crit);
              damageEnemy(l, s.skill ? onFoe(l, roll) : roll, s.x - s.vx * 0.05, s.y - s.vy * 0.05);
              if (s.skill) { landed(l, true, s.cost); gainSkill(...s.skill); }
              if (s.stacks) stacks.add(s.stacks);
              // splinters fly out behind what it hit [approximation: which ways]
              if (fl?.shards) for (let k = fl.shards.min + Math.floor(Math.random() * (fl.shards.max - fl.shards.min + 1)), a = Math.atan2(s.vy, s.vx); k > 0; k--) { fireProjectile(s.x, s.y, a + (Math.random() - 0.5) * 2.4, SHARD_SHOT, Math.max(1, Math.round(s.dmg * fl.shards.mul)), s.crit, 1, true); shots[shots.length - 1].pierced!.add(l); }
              if (s.bounces) { const d = Math.hypot(s.x - l.x, s.y + 6 - l.y) || 1, nx = (s.x - l.x) / d, ny = (s.y + 6 - l.y) / d, dot = s.vx * nx + s.vy * ny; if (dot < 0) { s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny; } s.bounces--; s.last = l; s.spr.rotation = Math.atan2(s.vy, s.vx); break; }
            }
            if (s.pierced && (s.goes === undefined || s.goes-- > 0)) { s.pierced.add(l); continue; } // flies on
            hit = true;
            break;
          }
      if (!hit && boss.active && boss.state !== "air" && Math.hypot(boss.x - s.x, boss.y - 18 - s.y) < 22) {
        damageBoss(s.minion ? minionOnBoss(s.dmg) : s.pet ? petOnBoss(s.dmg, true) : onBoss(withCrit(rollSpread(s.dmg), s.crit)));
        hit = true;
        if (s.minion) gainSkill("summoning", 1);
        if (s.curse) bossCursed = clock + CURSE.time;
        if (s.skill) { landed(null, true, s.cost); gainSkill(...s.skill); }
      }
      if (!hit && !s.foe) {
        hit = hurtBosses((bx, by, br) => Math.hypot(bx - s.x, by - s.y) < br, () => (s.minion ? minionOnBoss(s.dmg) : s.pet ? petOnBoss(s.dmg, true) : onBoss(withCrit(rollSpread(s.dmg), s.crit))));
        if (hit && s.minion) gainSkill("summoning", 1);
        if (hit && s.curse) bossCursed = clock + CURSE.time;
        if (hit && s.skill) { landed(null, true, s.cost); gainSkill(...s.skill); }
      }
      if (hit) {
        s.spr.destroy();
        shots.splice(shots.indexOf(s), 1);
        if (s.hitSound && s.t > 0) { if (GEN_SFX[s.hitSound]) sfxAt(s.hitSound, s.x, s.y); else play(s.hitSound, 0.4, 0.1); }
        if (s.blast) explode(s.x, s.y + 6, s.blast); // (when its time is up too)
        if (fl?.cloud) addCloud(s.x, s.y + 6, Math.max(1, Math.round(s.dmg * 0.5))); // [data: damageMultiplier 0.5]
        // the fireball bursts: half its damage to everything within a tile [decompiled: explosionUseWeaponDamage, x 0.5]
        if (s.boom && s.t > 0) {
          particles.puff("SmallEnergyExplosion", s.x, s.y, 1);
          ripple(s.x, s.y, s.boom, 2);
          critHit = false;
          for (const l of [...larvae]) if (Math.hypot(l.x - s.x, l.y - (s.y + 6)) < s.boom * TILE) damageEnemy(l, rollSpread(Math.round(s.dmg * 0.5)), s.x, s.y, KNOCK);
        }
      }
    }
    updateLobs(dt);
    particles.update(dt);
    updateShakes(dt);
    updateWobbles(dt);
    for (const f of [...fxs]) {
      f.t += dt;
      const k = f.t / f.life;
      if (f.frames) f.spr.texture = f.frames[Math.min(f.frames.length - 1, Math.floor(k * f.frames.length))];
      else f.spr.alpha = Math.max(0, 1 - k);
      if (k >= 1) { f.spr.destroy(); fxs.splice(fxs.indexOf(f), 1); }
    }
  };
  Object.assign((window as any).__cavekit, { minions: () => minions, summon, commandMinions, minionDmg, maxMinions, manaKept, manaCap, bombFires, addFlames, skillBonus, graves, doCraft, costOf, repairCost, buffs, bombs, shots, explode, placeBomb, thrown, throwGrenade, damageEnemy, shakeProp, shakes, gearStat, slots, maxHp, armorTotal,
    select: (i: number) => { selected = i; }, recipes: RECIPES,
    containers, slimeEdits, placedGround, hasGroundSlime, slimeSetAt, coverAt, signs, paints, sitting: () => sitting, catching, dwellers, chrysBroken, ground: () => ({ poisonT, acidT, slideX, slideY }), startBoss, endBoss, openChestAt, chestSlots, chestKind,
    statues, statueCrystals, useStatue, nearStatue, nearStation, meleeHit, getPending: () => pendingHit, getFacing: () => facing });

  // ---------- Self-check (open the page with ?check, or call __cavekit.check()) ----------
  // Checks what can go wrong without anyone looking: sprites that didn't load, what the world places
  // around the start, room objects still missing, the electricity running, and page errors.
  const pageErrors: string[] = [];
  window.addEventListener("error", (e) => pageErrors.push(String(e.message)));
  const consoleError = console.error.bind(console);
  console.error = (...a: unknown[]) => { pageErrors.push(a.map(String).join(" ").slice(0, 200)); consoleError(...a); };
  const check = async () => {
    const ck = (window as any).__cavekit;
    const r: Record<string, unknown> = {};
    r.creaturesWithoutSprites = Object.entries(ENEMY).filter(([k, e]) => e.gen && !creatureAnims[k]).map(([k]) => k);
    r.propsWithoutSprites = Object.entries(PROPS).filter(([, p]) => !envTex[p.files[0]]).map(([, p]) => p.name);
    const placed: Record<string, number> = {};
    let chrys = 0, fish = 0, wires = 0;
    let wireSpot: [number, number] | null = null;
    for (let ty = -200; ty <= 200; ty++)
      for (let tx = -200; tx <= 200; tx++) {
        const k = envCreatureAt(tx, ty) ?? dungeonEnemyAt(tx, ty);
        if (k) placed[k] = (placed[k] ?? 0) + 1;
        if (hasChrysalis(tx, ty)) chrys++;
        if (envMarkerAt(tx, ty) === ENV_FISH) fish++;
        if (wireAt(tx, ty)) { wires++; wireSpot ??= [tx, ty]; }
      }
    r.placedWithin200 = placed;
    r.chrysalisTiles = chrys;
    r.fishShoals = fish;
    r.wireTiles = wires;
    missingObjects.clear();
    for (let ty = -1000; ty <= 1000; ty += 128) for (let tx = -1000; tx <= 1000; tx += 128) dungeonEnemyAt(tx, ty);
    r.missingRoomObjects = [...missingObjects.values()].reduce((s, v) => s + v, 0);
    // electricity: stand by the first wire, let it run, count the connections and the powered tiles
    if (wireSpot) {
      const [ox, oy] = [P.x, P.y];
      P.x = (wireSpot[0] + 0.5) * TILE - P.w / 2;
      P.y = (wireSpot[1] + 0.5) * TILE - P.h / 2;
      for (let i = 0; i < 20; i++) { ck.step(3); await new Promise((res) => setTimeout(res, 20)); }
      const wireSprites = [...chunks.values()].reduce((s, ch) => s + [...ch.overlays.keys()].filter((k) => k >= 9 * CHUNK * CHUNK && k < 10 * CHUNK * CHUNK).length, 0);
      r.electricity = { at: wireSpot, connections: elecConns.size, poweredTiles: elecPowered.size, wireSprites };
      P.x = ox; P.y = oy;
    }
    r.pageErrors = pageErrors.slice(0, 20);
    r.ok = !(r.creaturesWithoutSprites as string[]).length && !(r.propsWithoutSprites as string[]).length && !pageErrors.length;
    return r;
  };
  (window as any).__cavekit.check = check;
  (window as any).__cavekit.respawnDbg = (tx: number, ty: number, r = 24) => RESPAWN_RULES.map((u) => { let n = 0; for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) if (u.on(x, y)) n++; return `${u.kind}:${n}`; });
  (window as any).__cavekit.elecDbg = () => [...elecConns].map(([k, c]) => `${k}:${ELEC_BY_TILE[elecAt.get(k)?.tile ?? -1]?.entity ?? "w"} m${c.mode} d${c.dir} s${c.source} a${c.amount.join("/")}`);
  Object.assign((window as any).__cavekit, { angler, hook, water: () => water, buildWater, mana: (v?: number) => { if (v !== undefined) mana = v; return mana; }, maxMana,
    // what can keep you from acting right now
    busy: () => ({ paused, invOpen, craftOpen, openChest, deathT, attackCd, shotWind, clock, overPanel: uiOverMouse(), held: heldUse() }),
    useLocked, LOCKED_CHESTS, LOCKED_TILE, shootHeld, wallChest: (v: number) => { wallChestChance = v; } });
  if (new URLSearchParams(location.search).has("check"))
    setTimeout(async () => { const r = await check(); (window as any).__check = r; console.log("CAVEKIT CHECK " + JSON.stringify(r)); }, 3000);

  // left while dying (the gravestone is already down): coming back is the respawn, not a second death
  if (stats.hp <= 0 && charType !== "hardcore") respawnPlayer();
  app.ticker.add((t) => {
    if (paused) return;
    animateProps(clock);
    animateWater(Math.min(t.deltaMS / 1000, 0.05), clock, Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h / 2) / TILE));
    const dt = Math.min(t.deltaMS / 1000, 0.05);
    clock += dt;
    hintT = Math.max(0, hintT - dt);
    trashLidT = Math.max(0, trashLidT - dt);
    if (uiBits.length) stepUiBits(dt);
    // the station's window closed (or you walked away): give its items back, end repair mode
    bindSalvage();
    if (STATION_TILE.upgradeforge) bindUpgrade();
    if (repairMode && !((invOpen || craftOpen) && craftStation() === "salvage")) closeSalvage();
    // and so does any other station's when you walk away
    if (viaStation && invOpen && craftStation() === "hand") invOpen = viaStation = false;
    // a chest closes with the inventory, when you walk out of reach, or when it's gone
    if (openChest) {
      const [ctx, cty] = openChest;
      const far = Math.hypot((ctx + 0.5) * TILE - (P.x + P.w / 2), (cty + 0.5) * TILE - (P.y + P.h / 2)) > REACH + TILE;
      if (!invOpen || far || !CHEST_KINDS[peekTile(ctx, cty)]) { openChest = null; if (far) invOpen = false; }
    }
    if (zoomFor() !== zoom) { zoom = zoomFor(); world.scale.set(zoom); }
    const most = prefs.vsync ? 0 : FPS[prefs.fps];
    if (app.ticker.maxFPS !== most) app.ticker.maxFPS = most;
    const post = postNow(zoom);
    if ((app.stage.filters?.length ? 1 : 0) !== (post ? 1 : 0)) { app.stage.filterArea = app.screen; app.stage.filters = post as never; }
    (litUniforms.uniforms.uBloom as Float32Array)[0] = prefs.bloom * 2 * zoom;
    const tilePx = TILE * zoom;

    // ground slime slows you 50% [decompiled]; food doesn't change your speed (any more) [decompiled: HungerAndRunningSystem]
    // (oil 30%, slippery slime not at all [decompiled: EnvironmentalConditionsSystem])
    const slimeUnder = slimeSetAt(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h - 2) / TILE));
    const slimeSlow = slimeUnder < 0 || slimeUnder === 10 || (slimeUnder !== 69 && tal(20) > 0) ? 0 : slimeUnder === 69 ? 0.3 : GROUND_SLIME_SLOW * Math.max(0, 1 - tal(227) / 100);
    // turning to a new facing while standing still slows the first steps: speed * progress^2 over
    // 1/15 s [decompiled: Walk.UpdateState / CalculateSpeedMultiplier; data: PlayerGhostEntity
    // walkingReorientationDelay 0.0667]
    reorientT += dt;
    const reorient = Math.min(1, reorientT / WALK_REORIENT_DELAY) ** 2;
    const speed = godMode ? BASE_SPEED * reorient : BASE_SPEED * (1 + gearStat("speed") / 1000 + skillBonus("running") / 1000) * (1 - slimeSlow) * reorient *
      (throwWind !== null || shotWind !== null || tomeWind !== null || warmT > 0 ? GRENADE.windupMove : swingWind !== null ? SWINGS[heldUse() ?? ""]?.move ?? 1 : 1) * (beaming ? BEAMS[heldUse() ?? ""]?.move ?? 1 : 1); // [decompiled: PlayerVelocityCalculationSystem: slowed while winding up]

    // Movement with collision (each axis separately)
    let ax = 0, ay = 0;
    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if (keys.has("d") || keys.has("arrowright")) ax += 1;
    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;
    if (ax !== 0 && ay !== 0) { ax *= Math.SQRT1_2; ay *= Math.SQRT1_2; }
    if (pad.on && (pad.x || pad.y)) { ax = pad.x; ay = pad.y; }
    // (playing an instrument keeps you still [decompiled: SetTargetMovementSpeed, PlayingInstrument])
    if (deathT > 0 || playingInst) { ax = 0; ay = 0; }
    const offMove = updateOffHand(dt, ax, ay);
    if (offMove) ax = ay = 0;
    if (seatCheck) { // a save made while sitting
      seatCheck = false;
      const x = Math.floor((P.x + P.w / 2) / TILE), y = Math.floor((P.y + P.h / 2) / TILE);
      if (SEATS[peekTile(x, y)] && seatBlocks(peekTile(x, y))) sitDown(x, y);
    }
    if (sitting) {
      const [sx, sy] = seatPos(sitting);
      sitting.t += dt;
      if (deathT > 0 || riding || mount || peekTile(sitting.x, sitting.y) !== sitting.tile || (sitting.t > 1 && Math.hypot(P.x + P.w / 2 - sx, P.y + P.h / 2 - sy) > TILE)) sitting = null;
      else {
        const bed = upright(sitting.tile) === BED;
        sitting.go = sitting.t > (bed ? SLEEP.min : SIT_TIME) && (ax || ay) ? sitting.go + dt : 0;
        if (sitting.go > (bed ? 0 : SIT_TIME)) standUp();
        if (sitting && bed) stats.hp = Math.min(maxHp(), stats.hp + healed((maxHp() * SLEEP.heal * (1 + tal(335) / 100) * dt) / 1000));
        if (sitting) {
          P.x = sx - P.w / 2; P.y = sy - P.h / 2;
          P.kbx = P.kby = ax = ay = 0;
          minePushes.length = 0;
          if (!uiOpenNow()) { mouse.left = false; if (bed || !consumeConds(held() ?? "") && !INSTRUMENT_OF[held() ?? ""]) mouse.right = false; }
        }
      }
    }
    // walking into a bed gets you into it, once until you've walked some other way [decompiled: ClaimBedSystem: within 0.4 tiles of
    // where you lie; approximation: beds are solid here, so pushing against one for 0.2 s]
    if (sitting) bedPush = -1;
    else if ((ax || ay) && !riding && !mount && deathT <= 0 && !uiOpenNow()) {
      const m = Math.max(Math.abs(ax), Math.abs(ay)), r = PLAYER_R + 3;
      const x = Math.floor((P.x + P.w / 2 + (ax / m) * r) / TILE), y = Math.floor((P.y + P.h / 2 + (ay / m) * r) / TILE);
      if (upright(peekTile(x, y)) !== BED) bedPush = 0;
      else if (bedPush >= 0 && (bedPush += dt) > 0.2) { bedPush = -1; sitDown(x, y); }
    }
    if (mount && (deathT > 0 || !larvae.includes(mount) || mount.hp <= 0)) mount = null;
    const rideK = mount ? RIDE.animal * RIDE.saddle : 1;
    // slippery slime: you keep 98% of the way you were going, each 60th of a second; the talent takes a fifth of its value
    // in percent off that [decompiled: Walk.UpdateState]
    let gx = ax, gy = ay;
    if (slimeUnder === 10 && !riding && !mount && deathT <= 0 && !(tal(62) > 0)) {
      const keep = Math.pow(0.98 * (1 - tal(137) / 500), 60 * dt);
      gx = ax + (slideX - ax) * keep;
      gy = ay + (slideY - ay) * keep;
      if (Math.hypot(ax, ay) < 0.05 && Math.hypot(gx, gy) < 0.05) gx = gy = 0;
    }
    slideX = gx; slideY = gy;
    if (offMove) gx = gy = slideX = slideY = 0;
    let dx = (gx * speed * rideK + P.kbx + (offMove?.[0] ?? 0) * TILE) * dt, dy = (gy * speed * rideK + P.kby + (offMove?.[1] ?? 0) * TILE) * dt;
    // a conveyor belt under you pushes you along it (see automation.ts)
    if (!riding && !mount && deathT <= 0) {
      const bx = (P.x + P.w / 2) / TILE, by = (P.y + P.h / 2) / TILE, bd = BELT_TILES.get(peekTile(Math.floor(bx), Math.floor(by)));
      if (bd !== undefined) { const [px2, py2] = beltPush(bd, bx, by, Math.floor(bx), Math.floor(by)); dx += px2 * speed * dt; dy += py2 * speed * dt; }
    }
    // mining pushes (see minePush): the distance done this frame
    for (let i = minePushes.length - 1; i >= 0; i--) {
      const m = minePushes[i], t0 = m.t;
      m.t = Math.min(m.dur, m.t + dt);
      const f = (t: number) => (m.sqrt ? Math.sqrt(t / m.dur) : t / m.dur);
      dx += m.x * (f(m.t) - f(t0)) * TILE;
      dy += m.y * (f(m.t) - f(t0)) * TILE;
      if (m.t >= m.dur) minePushes.splice(i, 1);
    }
    const ox = P.x, oy = P.y;
    if (riding && deathT > 0) riding = null;
    kartSlow = slimeSlow; kartSlip = slimeUnder === 10;
    if (riding) rideStep(riding, ax, ay, dt); else if (!sitting) movePlayer(dx, dy);
    // food goes down with distance walked, not ridden [wiki]
    if (mount) { handsFull(); mount.x = P.x + P.w / 2; mount.y = P.y + P.h / 2; mount.rideV = [ax, ay]; if (ax || ay) needsSave = true; }
    if (deathT <= 0 && !riding && !mount) {
      const went = Math.hypot(P.x - ox, P.y - oy) / TILE;
      stats.walked += went * (1 - tal(67) / 100);
      // a point of running for every tile you walk yourself [decompiled: Walk.UpdateStateAfterPhysics]
      if ((ax || ay) && went < 5) { runXp += went; while (runXp > 1) { runXp--; gainSkill("running", 1); } }
      if (anyTalent && went >= 0.01 && (ax || ay)) {
        runT += dt;
        runLose = 0.75;
        if ((runDmgT += dt) > 3) { runDmgT = 0; setBoost("ran", tal(75), 8); }
      } else if ((runLose -= dt) < 0) runT = runDmgT = 0;
      while (stats.walked >= tilesPerFood(charType)) {
        stats.walked -= tilesPerFood(charType);
        stats.hunger = Math.max(0, stats.hunger - 1);
      }
    }
    const kbDecay = Math.pow(0.002, dt);
    P.kbx *= kbDecay;
    P.kby *= kbDecay;
    const moving = !riding && !mount && (ax !== 0 || ay !== 0);
    stillT = riding || mount || moving ? 0 : stillT + dt;
    // the wool set lets you doze off after 3 s without moving or doing anything; it heals like a bed. Two seconds of sleep then
    // fill mana faster for 30 s [decompiled: ConditionsFromMovementSystem, Sleep.UpdateState; ManaSystem]
    if ((waterT -= dt) <= 0) {
      waterT = 0.25; nearWater = false;
      if (tal(185) > 0 || tal(315) > 0 || tal(380) > 0) { const x = Math.floor((P.x + P.w / 2) / TILE), y = Math.floor((P.y + P.h / 2) / TILE); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (peekTile(x + i, y + j) === WATER) nearWater = true; }
    }
    idleT = mouse.left || mouse.right || keys.has("e") ? 0 : idleT + dt;
    dozeT = tal(347) > 0 && stillT > 3 && idleT > 3 && deathT <= 0 && !sitting ? dozeT + dt : 0;
    if (dozeT > 0) stats.hp = Math.min(maxHp(), stats.hp + healed((maxHp() * SLEEP.heal * (1 + tal(335) / 100) * dt) / 1000));
    if ((sitting && upright(sitting.tile) === BED ? sitting.t : dozeT) > 2) setBoost("rested", tal(323), 30);
    if (moving) needsSave = true;

    // Footsteps
    stepT -= dt;
    if (moving && stepT <= 0) {
      stepT = 0.33;
      const z = zoneOf(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h) / TILE));
      play(z === 0 ? "stepDirt" : "stepClay", 0.25, 0.15);
      // [decompiled: PlayerController.StepVFX: the ground's footstep puff x6 and a Footstep print (scale 2, 3 s)]
      const fx = P.x + P.w / 2, fy = P.y + P.h, fk = `${Math.floor(fx / TILE)},${Math.floor(fy / TILE)}`;
      // which ground, by the top tile [decompiled: TileTrackerSystem GetTop by TileTypeUtility.SurfacePriority
      // (groundSlime above floor / bridge above ground); PlayerController.UpdateOnTileEffects flags]: slime first,
      // then floors and bridges by tileset (glass 34 / 41-52: print only; stone 7: stone; others dirt), grass (Turf 13 /
      // Nature 8 / Moss 75), stone (1, 72), larva hive (6) blood, sand (12 / 26 / 71 / 74, Meadow 35), beach (Sea 10),
      // oasis (66), clay (11), anything else dirt
      const ftx = Math.floor(fx / TILE), fty = Math.floor(fy / TILE);
      const stepSlime = slimeSetAt(ftx, fty);
      if (stepSlime >= 0) {
        // [decompiled: StepVFX: orange SlimeFootstep x6 + FootstepSlime; acid AcidFootstep x12 + FootstepAcid; poison
        // PoisonFootstep x12 + FootstepAcid; slippery SlipperySlimeFootstep x12 + FootstepBlueSplat; oil OilFootstep x12
        // + FootstepOilSplat; the splat at scale 0.25 for 0.5 s]
        const SLIME: Record<number, [string, number, string]> = { 6: ["AcidFootstep", 12, "FootstepAcid"], 8: ["PoisonFootstep", 12, "FootstepAcid"],
          10: ["SlipperySlimeFootstep", 12, "FootstepBlueSplat"], 69: ["OilFootstep", 12, "FootstepOilSplat"] };
        const [pf, pn, ps] = SLIME[stepSlime] ?? ["SlimeFootstep", 6, "FootstepSlime"];
        particles.puff(pf, fx, fy, pn);
        particles.tempSprite(ps, fx, fy, 0.25, [0, 0.02, 0], 0.5);
      } else {
        const pg = placedGround.get(fk), fl = floors.get(fk), sf = sceneGround(ftx, fty)?.floor;
        // the floor's tileset: placed floors are FLOOR_WOOD / BRIDGE_WOOD (set 5) or 1000 + set * 2 + bridge
        const fset = fl !== undefined ? (fl >= 1000 ? (fl - 1000) >> 1 : 5) : sf ? sf.set : -1;
        if (fset === 34 || (fset >= 41 && fset <= 52)) {
          particles.tempSprite("Footstep", fx, fy, 2, [0, 0.01, 0], 3);
        } else {
          // a rug lies on top of all of these: dirt puffs, but petals on the Valentine floor (122) [decompiled: UpdateOnTileEffects onRoses]
          const rug = rugs.get(fk), GROUNDS: Record<string, number> = { grounddirt: 0, groundclay: 11, groundstone: 1, groundgrassblock: 8, groundbeachsandblock: 10, groundsandblock: 12, grounddesertsandblock: 26, groundmeadowblock: 35 };
          const ts = rug !== undefined ? (rug === 122 ? 122 : -2) : fset >= 0 ? (fset === 7 ? 1 : -2) : pg !== undefined ? GROUNDS[GROUND_ITEM[pg]] ?? -2 : groundTileset(ftx, fty);
          const STEP: Record<number, string> = { 13: "Grass", 8: "Grass", 75: "Grass", 1: "Stone", 72: "Stone", 6: "Blood", 12: "Sand",
            26: "Sand", 71: "Sand", 74: "Sand", 35: "Sand", 10: "Beach", 66: "Oasis", 11: "Clay", 122: "Rose" };
          particles.puff(`${STEP[ts] ?? (ts === -1 ? ["Dirt", "Clay", "Stone"][z] : "Dirt")}Footstep`, fx, fy, 6);
          particles.tempSprite("Footstep", fx, fy, 2, [0, 0.01, 0], 3);
        }
      }
    }
    // walking into tall grass or a bush shakes it [decompiled: TallGrass / Bush OnPlayerTriggerEnter: grassImpact
    // (0.3, pitch 1.15 +-0.125); their shake animation's AE_Shake: SmallDirtSmoke x4 / x2, LeafDebris x10 / x5]
    {
      const ftx = Math.floor((P.x + P.w / 2) / TILE), fty = Math.floor((P.y + P.h) / TILE), fk = `${ftx},${fty}`;
      if (fk !== lastFootTile) {
        lastFootTile = fk;
        const ft = getTile(ftx, fty);
        if (ft === TALL_GRASS || ft === BUSH) {
          const g = ft === TALL_GRASS;
          shakeProp(ftx, fty, P.x + P.w / 2);
          play("grassImpact", 0.3, 0.125, 1.15);
          particles.puff("SmallDirtSmoke", (ftx + 0.5) * TILE, (fty + 0.5) * TILE, g ? 4 : 2);
          particles.puff("LeafDebris", (ftx + 0.5) * TILE, (fty + 0.5) * TILE, g ? 10 : 5);
        } else if (BRUSH_PAST[ft] && !((crops.get(fk)?.stage ?? 0) < 0)) { // (a seed doesn't)
          shakeProp(ftx, fty, P.x + P.w / 2);
          play(BRUSH_PAST[ft][1], BRUSH_PAST[ft][0], 0.125, 1.15);
          if (ft === MUSHROOM) particles.puff("SmallDirtSmoke", (ftx + 0.5) * TILE, (fty + 0.5) * TILE, 2); // [decompiled: Mushroom.AE_Shake]
        }
      }
    }

    // Camera follows the player
    let shx = 0, shy = 0;
    if (cam.t < cam.dur && prefs.shake) {
      cam.t += dt;
      const r = Math.min(1, cam.t / cam.dur) % 1;
      shx = unityCurve(CAMERA_SHAKE.x, r) * cam.ax * TILE * zoom;
      shy = -unityCurve(CAMERA_SHAKE.y, r) * cam.ay * TILE * zoom;
    }
    world.position.set(
      Math.round(app.screen.width / 2 - (P.x + P.w / 2) * zoom + shx),
      Math.round(app.screen.height / 2 - (P.y + P.h / 2) * zoom + shy)
    );

    // Load and build nearby chunks, unload far ones
    const radius = Math.ceil(Math.max(app.screen.width, app.screen.height) / 2 / zoom / CHUNK_PX);
    const pcx = Math.floor((P.x + P.w / 2) / CHUNK_PX);
    const pcy = Math.floor((P.y + P.h / 2) / CHUNK_PX);
    const need = new Set<string>();
    for (let oy = -radius; oy <= radius; oy++)
      for (let ox = -radius; ox <= radius; ox++) {
        const c = getChunk(pcx + ox, pcy + oy);
        need.add(c.key);
        if (!c.root) buildChunkView(c, chunkLayer);
      }
    for (const c of chunks.values())
      if (!need.has(c.key)) {
        destroyChunkView(c);
        if (!edited.has(c.key)) chunks.delete(c.key);
      }

    // Core roots that came loose drop and fade away
    if (fallingRoots.length) rebuildCoreEmission();
    for (const fr of [...fallingRoots]) {
      fr.t += dt;
      fr.spr.y += 30 * dt;
      fr.spr.alpha = Math.max(0, 1 - fr.t / 0.6);
      if (fr.t >= 0.6) { fr.spr.visible = false; fallingRoots.splice(fallingRoots.indexOf(fr), 1); }
    }
    // Animate torch flames
    const fi = Math.floor(clock * 10) % Math.max(1, flameTex.length);
    for (const f of flames) f.texture = flameTex[fi];

    // Player sprite: like the game, you always face the mouse cursor whichever way you walk;
    // walking away from where you face plays the walk cycle backwards
    const lying = sitting && upright(sitting.tile) === BED ? BED_LIE[faceOf(sitting.x, sitting.y)] : null; // (null: not in bed)
    {
      let fdx = mouse.x - app.screen.width / 2, fdy = mouse.y - app.screen.height / 2;
      // or, with that setting off, the way you go [decompiled: PlayerController, faceMouseDirection]
      if (!prefs.faceMouse && !pad.on) { if (ax || ay) wentTo = [ax, ay]; [fdx, fdy] = wentTo; }
      if (Math.abs(fdy) > Math.abs(fdx)) facing = fdy > 0 ? "down" : "up";
      else {
        facing = "side";
        playerSpr.scale.x = fdx < 0 ? -1 : 1;
      }
      // on an animal you look where it goes [decompiled: MountRiding.UpdateFacingDirection]
      if (lying) { facing = "down"; playerSpr.scale.x = lying.flip; }
      playerSpr.rotation = lying?.turn ?? 0;
      if (mount) { facing = mount.dir; if (mount.dir === "side") playerSpr.scale.x = mount.spr.scale.x; }
      if (riding && VEHICLES[riding.id].kart) { facing = riding.dir === "D" ? "down" : riding.dir === "U" ? "up" : "side"; if (facing === "side") playerSpr.scale.x = riding.dir === "L" ? -1 : 1; }
      // with a line out you keep looking at the water
      if (angler.busy && angler.phase !== "cast") { facing = hook.face; playerSpr.scale.x = hook.side; }
      if (wakeNow) { facing = wakeNow.face === "down" ? "down" : "side"; playerSpr.scale.x = wakeNow.face === "left" ? -1 : 1; }
      const faceKey = facing + playerSpr.scale.x;
      if (faceKey !== prevFaceKey) {
        if (!wasMoving) reorientT = 0;
        prevFaceKey = faceKey;
      }
      wasMoving = moving;
    }
    const fvx = facing === "side" ? playerSpr.scale.x : 0, fvy = facing === "down" ? 1 : facing === "up" ? -1 : 0;
    const backward = moving && ax * fvx + ay * fvy < -0.1;
    // the walk clip runs 2.5x fast while moving [decompiled: CalculateAnimationSpeedSystem]
    walkClock = moving ? walkClock + (backward ? -dt : dt) * 2.5 : 0;
    // Which clip plays: a swing (1/6 s) right after each hit, the wind-up while the button stays
    // held for the next one, otherwise running or standing
    swingAnim += dt;
    swingHeld = mouse.left && deathT <= 0;
    const dir = facing === "down" ? "D" : facing === "up" ? "U" : "R";
    let clip = PLAYER_ANIM[moving ? "run" : "idle"][dir], ct = moving ? (((walkClock % 1.5) + 1.5) % 1.5) : 0;
    if (sitting || (riding && VEHICLES[riding.id].kart)) clip = PLAYER_ANIM.sit[dir];
    else if (off.up >= 0) { clip = PLAYER_ANIM.shield[dir]; ct = off.up; }
    else if (swingAnim < PLAYER_ANIM.swing[dir].length) { clip = PLAYER_ANIM.swing[dir]; ct = swingAnim; }
    else if (swingWind !== null) { clip = PLAYER_ANIM.windup[dir]; ct = swingWind * (SWING_TIME - PLAYER_ANIM.swing[dir].length); }
    else if (swingHeld && swingAnim < SWING_TIME) { clip = PLAYER_ANIM.windup[dir]; ct = swingAnim - PLAYER_ANIM.swing[dir].length; }
    const [bc, br] = keyAt(clip.body, ct, [0, 0] as [number, number]);
    void dress();
    playerSpr.texture = lying ? mframe(lying.col, 6) : dozeT > 0 && facing !== "up" ? mframe(facing === "down" ? 0 : 1, 6) : mframe(bc, br);
    const heldRod = RODS[held() ?? ""] !== undefined ? held()! : null;
    if (heldRod && !rodFrames[heldRod]) void readRod(heldRod);
    const pose = heldRod && angler.busy ? rodPose(angler, dir) : null;
    if (pose) playerSpr.texture = mframe(...pose.body);
    const bob = pose ? 0 : keyAt(clip.bob, ct, 0);
    // the body's center sits 11 px above the player's position, plus the walk bob
    const side = facing === "side" ? playerSpr.scale.x : 1;
    const bodyX = Math.round(P.x + P.w / 2), bodyY = Math.round(P.y + P.h / 2 - BODY_OFFSET_Y - bob) - (riding ? VEHICLES[riding.id].sit : mount ? Math.round(mount.seat ?? RIDE.up) - BODY_OFFSET_Y : sitting ? (lying?.up ?? SEATS[sitting.tile][1]) - BODY_OFFSET_Y : 0);
    if (mount) {
      // the animal is drawn where you are now
      const mx = Math.round(P.x + P.w / 2), my = Math.round(P.y + P.h / 2 + LH / 2);
      for (const s of [mount.spr, ...(mount.parts ?? [])]) s.position.set(mx, my);
    }
    drawVehicles();
    playerSpr.position.set(bodyX, bodyY);
    const shine = clothesGlow && playerSpr.visible && deathT <= 0 ? glowFrame(...(pose ? pose.body : [bc, br]) as [number, number]) : undefined;
    playerGlowSpr.visible = !!shine;
    if (shine) {
      if (!playerGlowSpr.parent) propEmisLayer.addChild(playerGlowSpr);
      playerGlowSpr.texture = shine;
      playerGlowSpr.position.set(bodyX, bodyY);
      playerGlowSpr.scale.x = playerSpr.scale.x;
    }
    // held item at the clip's carry point; tools show the clip's cell of their swing sheet
    {
      const id = held() ?? "";
      if (SWING_SHEETS[id] && !swingAsked.has(id)) { swingAsked.add(id); void readSwing(id, SWING_SHEETS[id]); }
      const frames = heldFrames[id];
      // (other items without a swing sheet, such as bombs, potions, food and ranged weapons, are
      // held as their icon too)
      const icon = !frames && id ? smallOf(slots[heldSlot()] ?? { id }) : undefined;
      heldSpr.visible = (!!frames || !!icon) && deathT <= 0 && !lying;
      if (heldSpr.visible) {
        const [cx, cy] = keyAt(clip.carry, ct, [0, 0] as [number, number]);
        if (frames) {
          const [ic, ir] = keyAt(clip.item, ct, [0, 0] as [number, number]);
          heldSpr.texture = frames[ic][ir];
          heldSpr.rotation = (-keyAt(clip.rot, ct, 0) * side * Math.PI) / 180;
          heldSpr.position.set(bodyX + side * cx, bodyY - cy);
        } else if (icon) {
          heldSpr.texture = icon;
          heldSpr.rotation = 0;
          heldSpr.position.set(bodyX + side * (cx + PLACE_ITEM_OFFSET[0]), bodyY - (cy + PLACE_ITEM_OFFSET[1]));
        }
        heldSpr.scale.x = side;
      }
      const sheet = off.up >= 0 ? offHand()?.sheet : undefined;
      if (sheet) {
        if (!shieldFrames[sheet]) { shieldFrames[sheet] = []; void readShield(sheet); }
        const t = shieldFrames[sheet][(dir === "D" ? 0 : dir === "R" ? 4 : 8) + Math.min(3, Math.floor(off.up * 60 + 0.01))], [cx, cy] = clip.carry[0][1];
        heldSpr.visible = !!t;
        if (t) { heldSpr.texture = t; heldSpr.rotation = 0; heldSpr.scale.x = side; heldSpr.position.set(bodyX + side * cx, bodyY - cy); }
      }
      if (heldRod && rodFrames[heldRod]?.length && deathT <= 0) {
        const [cx, cy] = pose?.at ?? keyAt(clip.carry, ct, [0, 0] as [number, number]);
        heldSpr.texture = rodFrames[heldRod][pose?.rod ?? (dir === "D" ? 10 : dir === "R" ? 20 : 30)];
        heldSpr.position.set(bodyX + side * cx, bodyY - cy);
        heldSpr.rotation = 0;
        heldSpr.visible = true;
      }
      drawLine(bodyX + side * (pose?.tip[0] ?? 0), bodyY - (pose?.tip[1] ?? 0), heldRod ?? "");
    }
    // the player's depth is where they stand; the held item is behind you when facing up, in front otherwise
    playerSpr.zIndex = sitting ? depthOfTile(sitting.y) + (lying ? -0.2 : 0.3) : P.y + P.h / 2 + (mount ? riderRank(mount.dir) : 0);
    heldSpr.zIndex = playerSpr.zIndex + (facing === "up" ? -1 : 1) * (mount ? 0.0005 : 0.01);

    // Hovered tile
    const wx = (mouse.x - world.x) / zoom, wy = (mouse.y - world.y) / zoom;
    let htx = Math.floor(wx / TILE), hty = Math.floor(wy / TILE);
    // any tile of a big object (a large crate, a boulder) means the object itself
    const anchorHere = envAnchorOf(htx, hty);
    if (anchorHere) [htx, hty] = anchorHere;
    const pcxPx = P.x + P.w / 2, pcyPx = P.y + P.h / 2;
    const dist = Math.hypot((htx + 0.5) * TILE - pcxPx, (hty + 0.5) * TILE - pcyPx);
    const inReach = dist <= REACH && !solidOn(htx, hty); // (nothing goes where a statue stands)
    const tileHere = getTile(htx, hty);
    const overPanel = uiOverMouse();

    // Attacking: a left click near an enemy hits it instead of mining
    attackCd -= dt;
    // statues with their crystal glow up: 0.5 s after it goes in, the emission fades in over 3 s
    // [decompiled: BossStatueSystem delayedActivationTimer 0.5, LarvaBossStatue.GlowChange_Coroutine 3 s]
    for (const s of statues) {
      if (!statueOn(s)) { for (const e of s.emis) e.alpha = 0; continue; }
      s.glow += dt;
      const a = Math.max(0, Math.min(1, (s.glow - 0.5) / STATUE_GLOW_SECONDS));
      for (const e of s.emis) e.alpha = a;
    }
    updateGreatWall(dt);
    updateMerchants(dt);
    updatePet(dt);
    updateHolders(dt);
    updateMinions(dt);
    updateFlames(dt);
    updateNets(dt);
    updateDummies(dt);
    updateLeash();
    updateMusic(dt);
    {
      // the Core wakes: its base and glow come up with each crystal [decompiled: TheCore.SetGlow, strength = done / 3]
      if (waking >= 0) wakeUp(dt);
      else if (!prefs.hints) hints.active = null; // [decompiled: TutorialRunner stops the one going on]
      else if (!CREATIVE) { const n = hints.done.size; hints.update(dt); if (hints.done.size !== n) { who.hints = [...hints.done]; needsSave = true; } }
      if (wakeNow) showCore(wakeNow.glow, wakeNow.open, 99); else showCore(statuesDone() / 3, coreAwake(), dt);
    }
    // Melee damage [decompiled: EntityUtility.CalculateDamage]: the held weapon's damage (a pickaxe
    // hits with its own weapon damage, bare hands with 10), times the damage-percent conditions
    // (melee skill +0.5% a level, well fed +5%, starving -1% a point), then a +-10% roll.
    // Gear and potions add their melee damage per mille; a crit (whole-percent chance) does 1.5x
    // plus the critical damage bonus.
    const meleeDamage = (mul = 1) => {
      const heldW = heldUse();
      const pick = pickAt(heldW ?? "", heldLevel());
      const base = bonusDamage((heldW && (toolDamageAt(heldW, heldLevel()) ?? heldWeap()?.damage)) || (pick ? pick.melee : FIST_DAMAGE), !!heldW && isReinforced(slots[heldSlot()]));
      const pct = Math.ceil(skillLevelOf("melee") / 0.2) + foodPct() + gearStat("melee");
      // the talent that adds part of your mining damage
      const flat = tal(54) ? Math.round((tal(54) / 100) * (withBonus((pick ? pick.mining : 0) + (heldWeap()?.mining ?? 0), isReinforced(slots[heldSlot()])) + gearStat("mining") + skillLevelOf("mining"))) : 0;
      return withCrit(rollSpread(Math.round((base * mul + flat) * Math.max(0, 1 + pct / 1000))), (heldW && heldWeap()?.crit) || 0);
    };
    // every melee swing, punch or pickaxe swing waits 0.4 s [decompiled]; daggers and sledges have
    // their own cooldown
    const heldWeapon = heldWeap();
    // [decompiled: MeleeWeaponSlot.CalculateCooldown: pickaxes and sledges use mining speed, the rest melee attack speed]
    const swingId = heldUse() ?? "", minesWith = PICKAXES.some((p) => p.id === swingId) || MELEE_HITBOX[swingId]?.kind === "sledge";
    const attackInterval = godMode ? 0.25 : (heldWeapon?.cooldown ?? PICKAXES.find((p) => p.id === swingId)?.cd ?? SWORD_INTERVAL) / Math.max(0.1, 1 + gearStat(minesWith ? "mineSpd" : "meleeSpd") / 1000);
    // Ranged weapons fire at the cursor; grenades are thrown there
    const heldBomb = BOMBS[hotbar[selected] ?? ""];
    if (!overPanel && mouse.left && deathT <= 0 && (heldWeapon?.ranged || heldBomb?.thrown)) {
      if (heldWeapon?.ranged?.warm) { if (warmT === 0) sfxAt("minigunBeginSFX", P.x, P.y); warmT += dt; }
      if (attackCd <= 0 && warmT >= (heldWeapon?.ranged?.warm ?? 0)) {
        if (heldWeapon?.ranged) shootHeld(Math.atan2(wy - pcyPx, wx - pcxPx), 0, wx, wy);
        else {
          // winding up while the button is held; thrown on release (below)
          if (throwWind === null) { castCue.tier = 0; castCue.soundT = 0; castCue.flashCd = 0; }
          throwWind = Math.min(1, (throwWind ?? 0) + dt / GRENADE.windup);
          windCue(throwWind, GRENADE.tiers, dt);
        }
      }
    }
    else if (warmT > 0) { warmT = 0; sfxAt("minigunEndSFX", P.x, P.y); }
    // things a right click uses before whatever you hold
    const rightUses = inReach && !!(CHEST_KINDS[tileHere] || LOCKED_CHESTS[tileHere] || DOORS[tileHere] || tileHere === WOODDOOR || ELEC_BY_TILE[tileHere]?.entity === "LeverEntity");
    const rightHeld = mouse.right && !overPanel && !uiOpenNow() && deathT <= 0;
    // Holding the right button charges a bow, gun or staff; letting go shoots, the left button calls it off
    // [decompiled: EquipmentSlot.UpdateEquipment / LateUpdateEquipment]
    if (heldWeapon?.ranged && !heldWeapon.ranged.wind?.none && rightHeld && !mouse.left && (shotWind !== null || (attackCd <= 0 && !rightUses))) {
      const wd = heldWeapon.ranged.wind;
      if (shotWind === null && castCost(heldWeapon, 1) > mana) emote("mana", ["I'm out of mana"]);
      else {
        if (shotWind === null) { castCue.tier = 0; castCue.soundT = 0; castCue.flashCd = 0; }
        shotWind = Math.min(1, (shotWind ?? 0) + dt / (wd?.time ?? 1));
        windCue(shotWind, wd?.tiers ?? 1, dt);
      }
    } else if (shotWind !== null) {
      const w = shotWind;
      shotWind = null;
      if (heldWeapon?.ranged && !mouse.left && !mouse.right && deathT <= 0) shootHeld(Math.atan2(wy - pcyPx, wx - pcxPx), w, wx, wy);
    }
    updateBeam(mouse.left && !overPanel && !uiOpenNow() && deathT <= 0, wx, wy, dt);
    // a tome: the right button calls, held down or not; the left one commands [decompiled: SummoningWeaponSlot]
    const tome = heldUse();
    if (tome && TOMES[tome] && rightHeld && !mouse.left && (tomeWind !== null || (attackCd <= 0 && !rightUses))) {
      if (tomeWind === null) { castCue.tier = 0; castCue.soundT = 0; castCue.flashCd = 0; }
      tomeWind = Math.min(1, (tomeWind ?? 0) + dt / TOME.windup);
      windCue(tomeWind, 1, dt);
    } else if (tomeWind !== null) {
      const full = tomeWind >= 1;
      tomeWind = null;
      if (tome && TOMES[tome] && !mouse.left && !mouse.right) summon(tome, full, wx / TILE, wy / TILE);
    }
    if (tome && TOMES[tome] && mouse.left && !tomeWas && !overPanel && deathT <= 0) commandMinions(wx / TILE, wy / TILE);
    tomeWas = mouse.left;
    // a melee weapon's charged swing, and the Legendary Staff's orb: the left button calls it off
    const sw = SWINGS[heldUse() ?? ""], swStack = slots[heldSlot()];
    if (sw && !isBroken(swStack) && rightHeld && !mouse.left && !storm && (swingWind !== null || (attackCd <= 0 && !rightUses))) {
      if (swingWind === null && sw.orb && castCost(heldWeapon ?? {}, 1) > mana) emote("mana", ["I'm out of mana"]);
      else {
        if (swingWind === null) { castCue.tier = 0; castCue.soundT = 0; castCue.flashCd = 0; }
        swingWind = Math.min(1, (swingWind ?? 0) + dt / sw.time);
        windCue(swingWind, sw.tiers, dt);
      }
    } else if (swingWind !== null) {
      const w = swingWind, ang = Math.atan2(wy - pcyPx, wx - pcxPx);
      swingWind = null;
      if (sw && !mouse.left && !mouse.right && deathT <= 0) {
        if (sw.orb) {
          const cost = castCost(heldWeapon!, 1);
          if (w >= 1 && cost <= mana) {
            if (cost) { mana -= cost; manaCastT = MANA.castingFor; }
            attackCd = 0.4; swingAnim = 0;
            fireProjectile(pcxPx, pcyPx, ang, ORB_SHOT, shotDamage(heldWeapon!, 1), heldWeapon!.crit ?? 0, 1, true);
            wearHeld();
          }
        } else {
          attackCd = attackInterval; swingAnim = 0;
          if (w >= 1 && sw.storm) { const n = stacks.take("pick"); storm = { t: Math.max(0.01, n * STORM.each), next: 0, dmg: meleeDamage(swingDamage(sw, 1)) }; wearHeld(); } // [guess: one hit with nothing saved up]
          else {
            const box = swingBox(MELEE_HITBOX[heldUse() ?? ""] ?? FIST_BOX, sw, w);
            pendingHit = { t: Math.min(attackInterval, HIT_DELAY) / (box.quick ? 2 : 1), box, interval: attackInterval, mul: swingDamage(sw, w), push: sw.push && w > 0.2, trail: trailOf(sw, w), trailId: sw.trail?.id };
            if (w > 0.2) { const r = Math.max(box.base, box.base + box.extra) * TILE, f = facing === "side" ? [playerSpr.scale.x, 0] : [0, facing === "up" ? -1 : 1]; fxRing(pcxPx + (f[0] * r) / 2, pcyPx + (f[1] * r) / 2, r / 2, 0xffffff, 0xffffff); } // [approximation: the game draws a bigger arc]
          }
        }
      }
    }
    updateSwings(dt);
    updateFishing(dt, rightHeld, Math.atan2(wy - pcyPx, wx - pcxPx), rightUses);
    // mana fills up again
    manaCastT = Math.max(0, manaCastT - dt);
    mana = Math.min(manaCap(), mana + (MANA.regen + gearStat("manaRegen") / 10 + (tal(272) / 1000) * barrier) * (manaCastT > 0 ? MANA.casting + tal(269) / 100 : 1) * (1 + boostOf("rested") / 100) * dt);
    // a wound-up grenade leaves the hand when the button is let go (or the grenade is put away)
    if (throwWind !== null && !(mouse.left && heldBomb?.thrown)) {
      const kind = hotbar[selected];
      if (heldBomb?.thrown && kind && deathT <= 0) {
        throwGrenade(kind, pcxPx, pcyPx, Math.atan2(wy - pcyPx, wx - pcxPx), throwWind);
        if (!chance(tal(305))) useUp(kind);
        attackCd = GRENADE.cooldown;
        swingAnim = 0;
        needsSave = true;
      }
      throwWind = null;
    }
    if (heldBomb?.thrown || heldWeapon?.ranged || BEAMS[heldUse() ?? ""] || TOMES[heldUse() ?? ""]) { /* handled above */ }
    else if (!overPanel && mouse.left && deathT <= 0 && !SHOVELS[heldUse() ?? ""] && !(tileHere === CHEST && inReach)) {
      // A melee swing: the cooldown starts now and the hit lands HIT_DELAY later [decompiled:
      // AttackWithEquipmentSystem, QueueHitSystem], in the held item's hit area (meleeHit)
      if (attackCd <= 0) {
        attackCd = attackInterval;
        swingAnim = 0;
        const box = MELEE_HITBOX[heldUse() ?? ""] ?? FIST_BOX;
        pendingHit = { t: Math.min(attackInterval, HIT_DELAY) / (box.quick ? 2 : 1), box, interval: attackInterval };
      }
    }
    if (pendingHit) {
      pendingHit.t -= dt;
      if (pendingHit.t <= 0) {
        const h = pendingHit;
        pendingHit = null;
        if (deathT <= 0) { if (heldUse() === "bugnet") catchCritters(); else { swingPush = !!h.push; meleeHit(h.box, wx, wy, () => meleeDamage(h.mul)); swingPush = false; if (h.trail && h.trailId) layTrail(h.trail, h.trailId, Math.atan2(wy - pcyPx, wx - pcxPx), meleeDamage(h.mul)); } }
      }
    }

    // Walls heal after a few seconds without being hit [wiki]
    // [data: walls regain 100% of their health 5 s after the last hit]
    for (const [k, w] of wallDamage) if (clock - w.last > WALL_REGEN_DELAY) wallDamage.delete(k);

    // Mining and picking things up
    const mineable = tileHere !== AIR && tileHere !== CORE;
    swingT -= dt;
    // Breaking your gravestone gives back everything you had when you died
    const grave = graveAt(htx, hty);
    // a shovel only digs: floors, digging spots and the ground under the cursor
    const shovelDig = shovelAt(heldUse() ?? "", heldLevel()) ?? 0;
    if (shovelDig) {
      if (!grave && !overPanel && mouse.left && inReach && deathT <= 0 && swingT <= 0) {
        noDrops = godMode;
        const dug = pulled(true, () => digAt(htx, hty, shovelDig));
        noDrops = false;
        if (dug) {
          swingT = SWING_TIME;
          swingAnim = 0;
          wearHeld();
        }
      }
    } else if (!grave && !overPanel && mouse.left && inReach && tileHere === CHEST && deathT <= 0) {
      const cx = (htx + 0.5) * TILE, cy = (hty + 0.5) * TILE;
      {
        // open a chest: a room's chest drops from the loot table the room gives it [data: CustomScene
        // prefabInventoryOverrides lootTableOverride, e.g. ClayHiddenChest 300 WorldChest]; a room chest
        // without one is empty (the chest prefabs carry no loot table of their own). Chests of the
        // fallback generator (no WebGPU) use WorldChest 300.
        const roomLoot = usingGameGenerator() ? sceneLootAt(htx, hty) : LOOT.worldChest;
        if (usingGameGenerator() && roomLoot === undefined) { /* empty */ }
        else if (!dropLoot(roomLoot ?? LOOT.worldChest, cx, cy)) {
          const loot: [string, number, number][] = [["copperbar", 4, 8], ["tinbar", 4, 8], ["torch", 2, 4]];
          for (const [item, lo, hi] of loot) {
            const n = lo + Math.floor(Math.random() * (hi - lo + 1));
            drop(item, cx, cy, false, undefined, n);
          }
        }
        breakSfx(CHEST, cx, cy);
        setTile(htx, hty, AIR);
        needsSave = true;
      }
    }
    void mineable;

    // Eating and drinking: right click with food, a dish or a potion selected; each of its
    // conditions takes effect [decompiled: EatableSlotConsumeResultEvaluationSystem]
    eatCd -= dt;
    for (const [k, v] of potionCd) if (v - dt <= 0) potionCd.delete(k); else potionCd.set(k, v - dt);
    const heldId = held();
    const conds = heldId ? consumeConds(heldId) : null;
    const isPotion = !!heldId && !!POTIONS[heldId];
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && conds && eatCd <= 0 && deathT <= 0 && !(isPotion && potionCd.has(heldId))) {
      useUp(heldId);
      applyConds(talentFood(heldId, conds));
      sfx(isPotion ? "drinkPotion" : "eatFood");
      // [decompiled: EffectEventExtensions EatDefault / EatMushroom / EatHeartBerry / DrinkPotionDefault] puffs at the
      // feet, 0.3125 up: SmallWhitePuff x10; mushroom SmallWhitePuff x5 + MushroomDebris x8; heart berry SmallRedPuff x14;
      // a potion SmallRedPuff x10
      {
        const ex = P.x + P.w / 2, ey = P.y + P.h, up = [0, 0.3125, 0];
        if (isPotion) particles.puff("SmallRedPuff", ex, ey, 10, up);
        else if (heldId === "mushroom") { particles.puff("SmallWhitePuff", ex, ey, 5, up); particles.puff("MushroomDebris", ex, ey, 8, up); }
        else if (heldId === "heartberry") particles.puff("SmallRedPuff", ex, ey, 14, up);
        else particles.puff("SmallWhitePuff", ex, ey, 10, up);
      }
      eatCd = 0.6;
      // each potion has its own cooldown [data: cooldown 5 on each potion]
      if (isPotion) potionCd.set(heldId, POTION_COOLDOWN);
      needsSave = true;
    }
    // a treat makes your pet better at once [decompiled: EatableSlot.FeedPet]
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && TREATS[heldId] && pet && eatCd <= 0 && deathT <= 0) {
      if (petLevel(petCard()?.xp ?? 0) < PET_MAX) { petGain(TREATS[heldId]); useUp(heldId); sfx("eatFood"); popup(`+${TREATS[heldId]} xp`, pet.x * TILE, pet.y * TILE - 12, 0x9be08a); }
      eatCd = ACTION_DELAY;
    }
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && CASTS[heldId] && !casting && eatCd <= 0 && deathT <= 0) { casting = { item: heldId, t: 0, x: P.x, y: P.y }; eatCd = ACTION_DELAY; }
    updateCast(dt);
    if (!overPanel && !uiOpenNow() && mouse.right && (heldId === LEASH.item || heldId === LEASH.cage || heldId === SADDLE) && eatCd <= 0 && deathT <= 0) { useOnAnimal(heldId, wx, wy); eatCd = ACTION_DELAY; }
    // A summoning idol: right click on its boss's altar
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && eatCd <= 0 && deathT <= 0 && inReach && callSpots.some((s) => ITEM_FROM_OBJECT[s.item] === heldId) && putIdol(heldId, wx, wy)) {
      useUp(heldId);
      eatCd = ACTION_DELAY;
      needsSave = true;
    }
    // Bombs: right click puts one down on an empty floor tile in reach
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && BOMBS[heldId] && !BOMBS[heldId].thrown && heldId !== "dynamite" && !guarded(htx, hty) && eatCd <= 0 && deathT <= 0 &&
      inReach && tileHere === AIR && !bombs.some((b) => Math.floor(b.x / TILE) === htx && Math.floor(b.y / TILE) === hty)) {
      if (!chance(tal(305))) useUp(heldId); // [the talent's text; the decompiled code only shows it for thrown ones]
      placeBomb(heldId, htx, hty);
      eatCd = ACTION_DELAY;
      needsSave = true;
    }
    updateExplosives(dt);
    updateBuildings(dt);
    updateElectricity(dt);
    windowSfx();
    updateTerminals(dt);
    updateAutomation(dt); stepWormDeaths(dt); stepBagMode();
    updateGates(dt);
    updateMurals(dt);

    // ----- Enemies -----
    worldTime += dt;
    if (!worldPaused) updateRespawns(dt);
    critterT -= dt;
    if (critterT <= 0 && deathT <= 0 && usingGameGenerator() && !worldPaused) {
      critterT = CRITTER.every[0] + Math.random() * (CRITTER.every[1] - CRITTER.every[0]);
      spawnCritter();
    }
    cookPots(dt);
    spawnTimer -= dt;
    // with the game's generator, enemies come from territories and spawn rules (see onChunkBuilt)
    if (spawnTimer <= 0 && deathT <= 0 && !usingGameGenerator() && !CREATIVE) {
      spawnTimer = 4;
      if (larvae.length < MAX_ENEMIES) {
        for (let tries = 0; tries < 12; tries++) {
          // enemies appear out of sight, in the dark, away from torches and the Core
          const ang = Math.random() * Math.PI * 2, dd = (16 + Math.random() * 8) * TILE;
          const sx = pcxPx + Math.cos(ang) * dd, sy = pcyPx + Math.sin(ang) * dd;
          const stx = Math.floor(sx / TILE), sty = Math.floor(sy / TILE);
          if (!chunkLoaded(stx, sty) || peekTile(stx, sty) !== AIR) continue;
          // never within 20 tiles of the Core [decompiled: sqrDistanceFromCoreToAllowSpawningEnemies]
          if (isPlaza(stx, sty) || inStartRoom(stx, sty) || Math.hypot(stx, sty) < NO_SPAWN_NEAR_CORE) continue;
          if (torchList.some((tq) => Math.hypot(tq.x - stx, tq.y - sty) < 8)) continue;
          if (larvaHits(sx, sy)) continue;
          // [wiki] orange slimes appear on ground slime in the Underground; larvae live in the Clay Caves.
          // (Shroomans, red slimes, cavelings and other early enemies aren't in yet.)
          // Underground: orange and red slimes on ground slime, shroomans elsewhere [fallback only, no WebGPU:
          // the mix is made up; the game generator's path uses the real spawn rules]
          const zz = zoneOf(stx, sty);
          if (zz === 2) continue;
          let kind: EnemyKind = "larva";
          // larvae live in larva rooms [data: LarvaRoom template]; elsewhere in the Clay Caves only
          // now and then
          if (zz === 1 && roomAt(stx, sty)?.kind !== "larva" && Math.random() < 0.85) continue;
          if (zz === 0) {
            if (hasGroundSlime(stx, sty)) kind = Math.random() < 0.8 ? "slime" : "redslime";
            else if (Math.random() < 0.35) kind = "shrooman";
            else continue;
          }
          spawnLarva(sx, sy, kind);
          break;
        }
      }
    }
    // every tile on the line between two points is walkable [decompiled: JumpAttackStateRequest walks
    // MathUtilities.NextPosOnLine and checks IsWalkableTile]
    const walkableLine = (x0: number, y0: number, x1: number, y1: number) => {
      let x = Math.floor(x0 / TILE), y = Math.floor(y0 / TILE);
      const ex = Math.floor(x1 / TILE), ey = Math.floor(y1 / TILE);
      const sx = Math.sign(ex - x), sy = Math.sign(ey - y), adx = Math.abs(ex - x), ady = Math.abs(ey - y);
      let err = adx - ady;
      for (;;) {
        if (isBlocking(peekTile(x, y))) return false;
        if (x === ex && y === ey) return true;
        const e2 = 2 * err;
        if (e2 > -ady) { err -= ady; x += sx; }
        if (e2 < adx) { err += adx; y += sy; }
      }
    };
    for (const l of worldPaused ? [] : [...larvae]) {
      if (l.spr.destroyed) continue; // (gone since this frame began: eaten, grown up)
      if (isCharmed(l)) { charmAt = clock; l.charmT! -= dt; if (Math.random() < dt * 1.5) particles.puff("Hearts", l.x, l.y, 1, [0, 0.8, 0]); }
      const after = isCharmed(l) || (clock - charmAt < 0.5 && !isCritter(l.kind) && cattleOid(l.kind) === undefined && l.kind !== "ShamanBoss") ? charmFoe(l, dt) : (l.foe = undefined), charmed = turned(l);
      const ddx = (after ? after.x : pcxPx) - l.x, ddy = (after ? after.y : pcyPx) - l.y;
      const dp = Math.hypot(ddx, ddy);
      // its chunk unloaded: it waits there until the chunk loads again
      if (!chunks.get(`${Math.floor(l.x / CHUNK_PX)},${Math.floor(l.y / CHUNK_PX)}`)?.root) { stashLarva(l); continue; }
      if (isCritter(l.kind)) {
        // it leaves when you've been far away for a while, and you squash the ones on the ground by walking over them
        l.farT = !l.kept && dp > CRITTER.range * TILE ? (l.farT ?? 0) + dt : 0;
        if (l.farT > CRITTER.gone) { removeLarva(l); continue; }
        if (prefs.squash && moving && !critterOf(l.kind)!.fly && deathT <= 0 && Math.abs(ddx) < CRITTER.squash[0] * TILE && Math.abs(ddy) < CRITTER.squash[1] * TILE) { squash(l); continue; }
      }
      let vx = 0, vy = 0;
      const spec = ENEMY[l.kind];
      if (spec.life && (l.age = (l.age ?? 0) + dt) > spec.life) { particles.puff("BlueSlimeSmall", l.x, l.y, 3); removeLarva(l); continue; }
      // heal 50% every 5 s once out of combat for 5 s [data]
      if (l.hp < spec.hp && clock - l.lastHit >= ENEMY_HEAL_DELAY) {
        l.hp = Math.min(spec.hp, l.hp + spec.hp * ENEMY_REGEN);
        l.lastHit = clock;
      }
      flashNow(l, dt);
      // stunned by a stun grenade: stands still
      if (l.stunT && l.stunT > 0) { l.stunT -= dt; continue; }
      // the creatures read from the export have their own turn
      if (spec.gen) { updateCreature(l, spec, dt, ddx, ddy, Math.max(1, dp), kbDecay); continue; }
      const hunts = hunting(l, dt, dp, spec.aggro);
      // [data: TookDamageStateAuthoring duration 0.3 on larva, slimes, mushrooms; decompiled: TookDamageStateRequest /
      // System] a hit that doesn't kill puts it in TookDamage for 0.3 s: whatever it was doing (a bite, a leap, a charge)
      // is dropped and it only drifts with the knockback; a new hit doesn't restart it
      if (l.tookT !== undefined && l.tookT > 0) { l.tookT -= dt; }
      else if (l.kind === "shrooman") {
        // Mushrooms only attack with a charge [data: MushroomEnemyEntity charge behaviour]: a 1 s
        // wind-up, then a straight rush at 8x walking speed for up to 3 s that doesn't steer; hitting
        // you or a wall stops it for 1 s, then a 1 s cooldown before it can charge again.
        const c = (l.charge ??= { state: "idle", t: 0, dx: 0, dy: 0, hit: false });
        c.t -= dt;
        if (c.state === "idle") {
          if (hunts && l.sees && c.t <= 0) { c.state = "windup"; c.t = SHROOM_CHARGE.windup; eventFx(l, EVENT_FX.shrooman, "anticipationSound"); }
          else {
            // mushrooms wander 2-4 tiles, then rest 1-1.5 s [data: MushroomEnemyEntity]
            l.wanderT -= dt;
            if (l.wanderT <= 0) {
              const walking = l.wx === 0 && l.wy === 0;
              const a = Math.random() * Math.PI * 2;
              if (walking) {
                const dist = 2 + Math.random() * 2;
                l.wanderT = Math.min(3, dist / spec.idle);
                l.wx = Math.cos(a) * spec.idle * TILE;
                l.wy = Math.sin(a) * spec.idle * TILE;
              } else {
                l.wanderT = 1 + Math.random() * 0.5;
                l.wx = l.wy = 0;
              }
            }
            vx = l.wx;
            vy = l.wy;
          }
        } else if (c.state === "windup") {
          if (Math.abs(ddx) > 1) l.spr.scale.x = ddx < 0 ? -1 : 1;
          if (c.t <= 0) { c.state = "charge"; c.t = SHROOM_CHARGE.duration; c.dx = ddx / Math.max(1, dp); c.dy = ddy / Math.max(1, dp); c.hit = false; }
        } else if (c.state === "charge") {
          vx = c.dx * spec.idle * TILE * SHROOM_CHARGE.speedMul;
          vy = c.dy * spec.idle * TILE * SHROOM_CHARGE.speedMul;
          const blocked = larvaHits(l.x + vx * dt, l.y) || larvaHits(l.x, l.y + vy * dt);
          if (blocked || c.t <= 0) { c.state = "stun"; c.t = blocked ? SHROOM_CHARGE.collide : 0; vx = vy = 0; }
        } else if (c.t <= 0) { c.state = "idle"; c.t = SHROOM_CHARGE.cooldown; }
      } else if (spec.hops && (l.jump || (l.atkCd <= 0 && deathT <= 0 && dp < (SLIME_JUMP.at + SLIME_JUMP.targetR) * TILE && walkableLine(l.x, l.y, pcxPx, pcyPx)))) {
        [vx, vy] = hop(l, spec, dt, ddx, ddy, dp);
      } else if (l.kind === "larva" && (l.bite || (hunts && l.sees && l.atkCd <= 0 && dp < LARVA_MELEE.at * TILE))) {
        const M = LARVA_MELEE;
        if (!l.bite) eventFx(l, EVENT_FX.larva, "anticipation");
        const b = (l.bite ??= { state: "antic", t: M.antic, dx: 0, dy: 0, v: 0, done: false });
        b.t -= dt;
        if (b.state === "antic") {
          // faces the target all through the anticipation
          b.dx = ddx / Math.max(1, dp); b.dy = ddy / Math.max(1, dp);
          if (b.t <= 0) {
            b.state = "hit"; b.t = M.hit; eventFx(l, EVENT_FX.larva, "attack");
            const dist = dp / TILE;
            b.v = dist - 0.2 <= M.still ? 0 : M.lunge * Math.min(dist, 1) * TILE;
          }
        } else {
          vx = b.dx * b.v; vy = b.dy * b.v;
          b.v *= Math.max(0, 1 - M.damping * dt);
          // [decompiled: MeleeAttackStateSystem.Hit] a hit as the lunge starts (playerDamage is the full bite even
          // then) and another 0.05 s in; the player takes it once [guess: one hit per bite]
          const first = !b.started, second = b.t <= M.hit - M.dealAt && !b.done;
          b.started = true;
          if (second) b.done = true;
          if ((first || second) && !b.bit) {
            if (Math.abs(ddx) < (M.hitR + 0.35) * TILE && Math.abs(ddy) < (M.hitR + 0.2) * TILE && deathT <= 0) {
              b.bit = true;
              hurtPlayer(rollDamage(spec.damage), false, l); // (a larva's bite doesn't push [data])
            }
          }
          if (b.t <= 0) { l.bite = undefined; l.atkCd = M.cd[0] + Math.random() * (M.cd[1] - M.cd[0]); }
        }
      } else if (hunts) {
        // chase at the chase speed [data]
        const sp = spec.chase, [ux, uy] = l.way ? wayDir(l) : [ddx / Math.max(1, dp), ddy / Math.max(1, dp)];
        vx = ux * sp * TILE;
        vy = uy * sp * TILE;
      } else {
        // wander: walk 1-3 tiles (at most 3 s), then rest 0.5-1 s [data: enemy prefabs]
        l.wanderT -= dt;
        if (l.wanderT <= 0) {
          const walking = l.wx === 0 && l.wy === 0;
          const a = Math.random() * Math.PI * 2;
          if (walking) {
            const dist = WANDER.minWalk + Math.random() * (WANDER.maxWalk - WANDER.minWalk);
            l.wanderT = Math.min(WANDER.maxWalkTime, dist / spec.idle);
            l.wx = Math.cos(a) * spec.idle * TILE;
            l.wy = Math.sin(a) * spec.idle * TILE;
          } else {
            l.wanderT = WANDER.minIdle + Math.random() * (WANDER.maxIdle - WANDER.minIdle);
            l.wx = l.wy = 0;
          }
        }
        vx = l.wx;
        vy = l.wy;
      }
      // a slow scales its own movement [decompiled: MovementSpeedDecrease, per mille]
      if (l.slowT && l.slowT > 0) l.slowT -= dt;
      { const s = ((l.slowT ?? 0) > 0 ? l.slow ?? 0 : 0) + auraSlow(l.x, l.y); if (s) { const m = Math.max(0, 1 + s / 1000); vx *= m; vy *= m; } }
      const [sx, sy] = slide(l, vx + l.kbx, vy + l.kby, dt), mx = sx * dt, my = sy * dt;
      if (pushedOut(l, dt)) { /* moved */ } else if (!larvaHits(l.x + mx, l.y)) l.x += mx; else l.wx = -l.wx;
      if (!larvaHits(l.x, l.y + my)) l.y += my; else l.wy = -l.wy;
      l.kbx *= kbDecay;
      l.kby *= kbDecay;
      // contact damage
      l.atkCd -= dt;
      // the player's hit area: a capsule 0.7 tiles wide and 0.4 tall [data: PlayerGhostEntity.prefab's
      // second PhysicsShape, capsule r 0.2 h 0.7 turned along x; that it is the hurt area is our reading]
      const touching = Math.abs(ddx) < LW / 2 + 0.35 * TILE && Math.abs(ddy) < LH / 2 + 0.2 * TILE && (!charmed || !!after);
      const charging = l.kind === "shrooman" && l.charge?.state === "charge" && !l.charge.hit;
      if (touching && l.aggro && !spec.hops && l.kind !== "larva" && deathT <= 0 && (l.kind === "shrooman" ? charging : l.atkCd <= 0)) {
        // larvae wait 0.1-2 s between bites [data: LarvaEntity melee min/max cooldown]; a slime's jump
        // attack takes 1 s: anticipation 0.55 + air 0.45, cooldown 0 [data: SlimeBlobEntity JumpAttackState]
        l.atkCd = l.kind === "larva" ? 0.1 + Math.random() * 1.9 + 0.4 : 1;
        if (l.charge && charging) { l.charge.hit = true; l.charge.state = "stun"; l.charge.t = SHROOM_CHARGE.collide; }
        hurtPlayer(rollDamage(spec.damage), false, l);
        const d = Math.max(1, dp);
        if (!charmed) {
          P.kbx = (ddx / d) * 130; // [data: MushroomEnemyEntity pushback 1.3]
          P.kby = (ddy / d) * 130;
        }
      }
      // animation
      if (l.kind === "slime" || l.kind === "redslime") {
        l.anim += dt * 10; // slimes always wobble
        const fr = l.kind === "slime" ? slimeFrames : redFrames;
        l.spr.texture = fr[Math.floor(l.anim) % fr.length];
      } else if (l.kind === "shrooman") {
        if (Math.abs(vx) > 1) l.spr.scale.x = vx < 0 ? -1 : 1;
        if (Math.abs(vx) + Math.abs(vy) > 1) l.anim += dt * 10;
        l.spr.texture = shroomFrames[Math.floor(l.anim) % shroomFrames.length];
      } else {
        const mv = Math.abs(vx) + Math.abs(vy) > 1;
        if (mv) {
          if (Math.abs(vy) > Math.abs(vx)) l.dir = vy > 0 ? "down" : "up";
          else {
            l.dir = "side";
            l.spr.scale.x = vx < 0 ? -1 : 1;
          }
          l.anim += dt * 8;
        }
        if (l.bite) {
          // facing the bite, its 4 attack frames over the 0.4 s anticipation, then holding the last
          const bx = l.bite.dx, by = l.bite.dy;
          if (Math.abs(by) > Math.abs(bx)) l.dir = by > 0 ? "down" : "up";
          else { l.dir = "side"; l.spr.scale.x = bx < 0 ? -1 : 1; }
          const el = l.bite.state === "antic" ? LARVA_MELEE.antic - l.bite.t : LARVA_MELEE.antic;
          l.spr.texture = larvaAtk[l.dir][Math.min(3, Math.floor(el * 10))];
        } else {
          const frames = l.dir === "down" ? larvaDown : l.dir === "up" ? larvaUp : larvaSide;
          l.spr.texture = frames[Math.floor(l.anim) % 4];
        }
      }
      l.spr.position.set(Math.round(l.x), Math.round(l.y));
      l.spr.zIndex = l.y;
      l.hurtT -= dt;
      l.spr.tint = l.hurtT > 0 ? 0xff6060 : 0xffffff;
    }

    // ----- Boss fight (Glurch) -----
    // [wiki] it waits in its slime area, bouncing in place; the ground shakes more as you get close;
    // it only attacks once you're within about 5 tiles, then jumps onto you, smashing walls,
    // and jumps faster once badly hurt.
    const toBoss = Math.hypot(pcxPx / TILE - BOSS_POS.x, pcyPx / TILE - BOSS_POS.y);
    if (!CREATIVE && !boss.active && !bossDefeated && toBoss < 22 && deathT <= 0) startBoss();
    if (boss.active && (Math.hypot(pcxPx - boss.x, pcyPx - boss.y) > 45 * TILE || deathT > 0)) endBoss(false); // resets if you leave or faint
    if (boss.active && boss.spr) {
      boss.t += dt;
      boss.anim += dt;
      // enrage below 30% health, calm again above 50% [data]
      if (!boss.enraged && boss.hp < bossMax * BOSS_ENRAGE) { boss.enraged = true; sfxAt("glurchRage", boss.x, boss.y); }
      else if (boss.enraged && boss.hp > bossMax * BOSS_CALM) boss.enraged = false;
      const enraged = boss.enraged;
      if (boss.hp < bossMax && clock - boss.lastHit >= 5) {
        boss.hp = Math.min(bossMax, boss.hp + bossMax * BOSS_REGEN); // heals 15% when left alone [data]
        boss.lastHit = clock;
      }
      const distP = Math.hypot(pcxPx - boss.x, pcyPx - boss.y);
      const homeX = (BOSS_POS.x + 0.5) * TILE, homeY = (BOSS_POS.y + 0.5) * TILE;
      // it notices you within 6 tiles while unhurt, 20 once hurt, and won't follow you more than
      // 25 tiles from home [decompiled]
      const notice = (boss.hp < bossMax ? BOSS_AGGRO_HURT_TILES : BOSS_AGGRO_TILES) * TILE;
      const youFromHome = Math.hypot(pcxPx - homeX, pcyPx - homeY);
      boss.aggro = distP < notice && youFromHome <= BOSS_LEASH_TILES * TILE && deathT <= 0;
      let lift = 0;
      const J = BOSS_JUMP;
      if (boss.state === "idle") {
        boss.spr.texture = bossIdle[Math.floor(boss.anim * 8) % bossIdle.length];
        boss.restT = Math.max(0, boss.restT - dt);
        // with nobody to jump at it goes home, then rests there for 10 s
        const atHome = Math.hypot(boss.x - homeX, boss.y - homeY) < 2 * TILE;
        if (boss.aggro || (!atHome && boss.restT <= 0)) { boss.state = "squash"; boss.t = 0; sfxAt("glurchWarn", boss.x, boss.y); }
        else if (atHome && boss.restT <= 0) boss.restT = BOSS_HOME_REST;
      } else if (boss.state === "squash") {
        // wind-up [data: anticipationTime 0.65, enraged 0.43]
        const wind = enraged ? J.windupEnraged : J.windup;
        boss.spr.texture = bossSquash[Math.min(3, Math.floor((boss.t / wind) * 4))];
        if (boss.t > wind) {
          sfxAt("glurchJump", boss.x, boss.y);
          boss.state = "air";
          boss.t = 0;
          boss.sx = boss.x; boss.sy = boss.y;
          // jump at you, or back home; how far it gets is its jump speed times its longest air time
          const tx = boss.aggro ? pcxPx : homeX, ty = boss.aggro ? pcyPx : homeY;
          const dx = tx - boss.x, dy = ty - boss.y, dd = Math.hypot(dx, dy);
          // (a slime sword's slow shortens its jumps)
          const slowMul = Math.max(0, 1 + ((boss.slowT > 0 ? boss.slow : 0) + auraSlow(boss.x, boss.y)) / 1000);
          const sp = (enraged ? J.speedEnraged : J.speed) * TILE * slowMul, maxAir = enraged ? J.airEnraged : J.air;
          const reach = Math.min(dd, sp * maxAir);
          boss.ex = dd > 0 ? boss.x + (dx / dd) * reach : boss.x;
          boss.ey = dd > 0 ? boss.y + (dy / dd) * reach : boss.y;
          boss.airT = Math.max(0.12, reach / sp);
        }
      } else if (boss.state === "air") {
        const k = Math.min(1, boss.t / boss.airT);
        boss.x = boss.sx + (boss.ex - boss.sx) * k;
        boss.y = boss.sy + (boss.ey - boss.sy) * k;
        lift = Math.sin(k * Math.PI) * 24;
        boss.spr.texture = bossAir;
        if (k >= 1) {
          boss.state = "land";
          boss.t = 0;
          // [decompiled: SlimeBoss.AE_LandingEffect: its "Explosion" particles and SlimeBossImpact (1, +-0.2)]
          play("slimeBossImpact", 1, 0.2);
          // the camera shakes 0.2 s, amplitude 4 x (1 - distance / 50), distance in tiles
          { const dd = Math.min(50, Math.hypot(pcxPx - boss.x, pcyPx - boss.y) / TILE), a = 4 * (1 - dd / 50); shakeCamera(0.2, a, a); }
          particles.puff("SlimeBoss/Explosion", boss.x, boss.y);
        }
      } else if (boss.state === "land") {
        // landing [data: landTime 0.35]
        boss.spr.texture = bossLand[Math.min(3, Math.floor((boss.t / J.land) * 4))];
        if (boss.t > J.land) {
          // [decompiled: SlimeBossSystem, Landing -> FinishLanding] once the landing has played, it hits
          // everything in a 5 x 3 tile box centred half a tile south of it (boxHalfHorizontalWidth 2.5,
          // boxHalfVerticalWidth 1.5, attackOffset z -0.5) for its jump damage, pushing back 2
          const bx0 = boss.x, by0 = boss.y + 0.5 * TILE;
          const nx = Math.max(bx0 - 2.5 * TILE, Math.min(pcxPx, bx0 + 2.5 * TILE));
          const ny = Math.max(by0 - 1.5 * TILE, Math.min(pcyPx, by0 + 1.5 * TILE));
          if (Math.hypot(pcxPx - nx, pcyPx - ny) <= PLAYER_R && deathT <= 0) {
            hurtPlayer(rollDamage(bossLeap), true, "boss");
            const d = Math.max(1, Math.hypot(pcxPx - boss.x, pcyPx - boss.y));
            P.kbx = ((pcxPx - boss.x) / d) * 260;
            P.kby = ((pcyPx - boss.y) / d) * 260;
          }
          bossSlimeTrail();
          boss.state = "rest";
          boss.t = 0;
        }
      } else {
        // [decompiled: IdleAfterLanding] it sits still 0.5 s (0.2 s enraged) before its next move
        boss.spr.texture = bossIdle[Math.floor(boss.anim * 8) % bossIdle.length];
        if (boss.t > (enraged ? 0.2 : 0.5)) { boss.state = "idle"; boss.t = 0; }
      }
      // [decompiled: SlimeBossSystem] while in the air and landing, every tile within 3.5 tiles of it
      // takes 10000 damage with no loot dropped, so it crashes through walls and roots
      if (boss.state === "air" || boss.state === "land") crushAround(boss.x, boss.y, 3.5);
      // its only listed attack is the leap; standing against it just pushes you away
      if (boss.state !== "air" && Math.hypot(pcxPx - boss.x, pcyPx - (boss.y - 10)) < 26) {
        const d = Math.max(1, Math.hypot(pcxPx - boss.x, pcyPx - boss.y));
        P.kbx = ((pcxPx - boss.x) / d) * 120;
        P.kby = ((pcyPx - boss.y) / d) * 120;
      }
      boss.spr.position.set(Math.round(boss.x), Math.round(boss.y - lift));
      boss.spr.zIndex = boss.y;
      boss.hurtT -= dt;
      boss.spr.tint = boss.hurtT > 0 ? 0xff9090 : 0xffffff;
    }
    if (!CREATIVE) { updateLate(dt); updateCall(dt); for (const b of bossList) b.update(dt); updateSouls(dt); }
    // the world ahead, a piece at a time
    if (!CREATIVE && --prepareIn <= 0) prepareIn = prepareWorld(Math.floor(pcxPx / TILE), Math.floor(pcyPx / TILE)) ? 6 : 60;
    // one bar: Glurch's, else the nearest of the others that's fighting
    const foe = bossList.filter((b) => b.fighting && b.near && b.dying < 0).sort((a, b) => Math.hypot(a.x * TILE - pcxPx, a.y * TILE - pcyPx) - Math.hypot(b.x * TILE - pcxPx, b.y * TILE - pcyPx))[0];
    barFor = boss.active ? { name: "Glurch the Abominous Mass", hp: boss.hp, max: bossMax } : foe ?? null;
    bossBar.visible = !!barFor && !barFor.noBar;
    bossName.visible = false; // drawn with the game's font in the HUD text pass
    if (barFor) {
      // the boss bar uses the game's own bar frame and fill pieces, centered at the top
      const K = uiK(), U = uiU();
      const bw = Math.round(12 * U), bh = Math.round(0.469 * U), bx = Math.round((app.screen.width - bw) / 2), by = 64;
      bossBar.clear();
      if (drawNine(bossBar, "hpFrame", bx, by, bw, bh, K)) {
        const iw = Math.round(bw - 0.125 * U), ih = Math.round(0.375 * U);
        const fw = Math.round(iw * Math.max(0, barFor.hp / barFor.max));
        if (fw > 0) drawNine(bossBar, "hpFill", bx + Math.round((bw - iw) / 2), by + Math.round((bh - ih) / 2), fw, ih, K);
        // yellow while a shield holds, as long as what is left of it [decompiled: HydraBoss health bar; approximation: the exact shade]
        const sh = "shield" in barFor ? Number(barFor.shield) : 0, sw = Math.round(iw * sh);
        if (sw > 0) bossBar.rect(bx + Math.round((bw - iw) / 2), by + Math.round((bh - ih) / 2), sw, ih).fill({ color: 0xf2c84b, alpha: 0.85 });
      }
      bossName.position.set(bx, by - 26);
    }
    // the cast bar while a grenade or a shot winds up (see CAST_BAR), or a rod is swung back
    const wound = throwWind ?? shotWind ?? tomeWind ?? swingWind ?? (angler.phase === "cast" ? angler.ratio : null) ?? savedUp()?.[0] ?? null;
    const tiers = throwWind !== null ? GRENADE.tiers : shotWind !== null ? WEAPONS[held() ?? ""]?.ranged?.wind?.tiers ?? 1 : swingWind !== null ? SWINGS[heldUse() ?? ""]?.tiers ?? 1 : tomeWind === null && angler.phase !== "cast" ? savedUp()?.[1] ?? 1 : 1;
    castBar.visible = castFill.visible = wound !== null;
    if (wound !== null) {
      const K = uiK(), U = uiU(), cx = app.screen.width / 2, cy = app.screen.height / 2 + CAST_BAR.y * U;
      const bw = Math.round(CAST_BAR.bgW * U), bh = Math.round(CAST_BAR.bgH * U), bx = Math.round(cx - bw / 2), by = Math.round(cy - bh / 2);
      const fw = Math.round(CAST_BAR.fillW * U), fh = Math.round(CAST_BAR.fillH * U), fx = Math.round(cx - fw / 2), fy = Math.round(cy - fh / 2);
      // full: the background flashes white, linear over 0.3 s, restarted at most every 0.4 s
      castCue.flashCd -= dt;
      if (wound >= 1 && castCue.flashCd <= 0) { castCue.flashT = 0; castCue.flashCd = CAST_BAR.flashEvery; }
      const fl = castCue.flashT >= 0 && castCue.flashT < CAST_BAR.flash ? 1 - castCue.flashT / CAST_BAR.flash : 0;
      if (castCue.flashT >= 0) castCue.flashT += dt;
      castBar.clear(); castFill.clear(); castMask.clear();
      drawNine(castBar, "hpFrame", bx, by, bw, bh, K);
      castFlash.visible = fl > 0;
      castFlash.clear(); castFlash.alpha = fl;
      if (fl > 0) drawNine(castFlash, "hpFrame", bx, by, bw, bh, K);
      drawNine(castFill, "castFill", fx, fy, fw, fh, K);
      castMask.rect(fx, fy, Math.round(fw * Math.min(1, wound)), fh).fill(0xffffff);
      for (let i = 1; i < tiers; i++) {
        const dw = Math.round(CAST_BAR.divW * U), dh = Math.round(CAST_BAR.divH * U);
        drawNine(castBar, "castDivider", Math.round(fx + (fw * i) / tiers - dw / 2), Math.round(cy - dh / 2), dw, dh, K);
      }
    } else { castCue.flashT = -1; castFlash.visible = false; }

    // ----- Pickups fly to the player -----
    pickupUsed = 0;
    // gravestones
    for (const g of graves) {
      const gt = ui.grave?.parts[4];
      if (gt) pickupSpr(gt, g.tx * TILE + 3, (g.ty + 0.5) * TILE - 13, 10, 13, depthOfTile(g.ty)); // its foot on the tile's centre [data: Gravestone.prefab, sprite at (0, 0, 0)]
    }
    // closing the inventory puts a carried stack back in your bags
    if (cursorStack && !uiOpenNow()) {
      const left = addStack(cursorStack);
      if (left > 0) pendingDrops.push({ ...cursorStack, n: left });
      cursorStack = null;
    }
    // so does what is in a pouch that was taken off or swapped for one it doesn't fit in [decompiled]
    for (let i = POUCH_IN; i < invSlots.length; i++) { const st = invSlots[i]; if (st && !pouchTakes(i, st.id)) { invSlots[i] = null; pendingDrops.push(st); } }
    // items that didn't fit in your bags fall at your feet
    while (pendingDrops.length) {
      const pd = pendingDrops.pop()!;
      drop(pd.id, pcxPx, pcyPx + 4, true, pd.d, pd.n, pd.l);
    }
    pickNums.clear();
    glints.clear();
    let beams = 0;
    for (const p of [...pickups]) {
      p.t += dt;
      p.wait -= dt;
      const ddx = pcxPx - p.x, ddy = pcyPx - p.y, d = Math.hypot(ddx, ddy);
      if (p.held && d > REENTER * TILE) p.held = undefined;
      // it starts for you when you are near and nothing stands between, or from anywhere if you broke it loose, and then keeps coming
      // [decompiled: PickUpItemSystem, PickUpItemTransformSystem]
      if (p.fly === undefined && p.wait <= 0 && !p.held && deathT <= 0 && (p.pull || d < PICKUP_RANGE * (1 + tal(181) / 100))) {
        if (roomFor(p.item) > 0 && clearLine(pcxPx / TILE, pcyPx / TILE, p.x / TILE, p.y / TILE, (tx, ty) => isWallLike(peekTile(tx, ty)))) p.fly = 0;
        else p.pull = undefined;
      }
      if (p.fly !== undefined && (deathT > 0 || roomFor(p.item) <= 0)) { p.fly = undefined; p.vx = p.vy = 0; }
      if (p.fly !== undefined) {
        p.fly += dt;
        const step = Math.min(d, pickupStep(p.fly, dt) * TILE);
        if (d > 0) { p.x += (ddx / d) * step; p.y += (ddy / d) * step; }
        p.vx = p.vy = 0;
        if (d - step < PICKUP_NEAR * TILE && p.fly > PICKUP_DELAY) {
          const left = addStack({ id: p.item, n: p.n ?? 1, d: p.d, l: p.l });
          // the first time you ever get an item the game says "New item: <name>" at the bottom left
          if (!seenItems.has(p.item)) { seenItems.add(p.item); notices.push({ text: `New item: ${labelOf(p.item)}`, t: 0 }); }
          if (left > 0) p.n = left; else pickups.splice(pickups.indexOf(p), 1);
          play("twitch", 0.2, 0.1, 0.7); // [decompiled: DroppedItem.ManagedLateUpdate]
          needsSave = true;
          continue;
        }
      } else if (p.z === 0) {
        // on a conveyor belt it rides to the next tile (see automation.ts)
        const btx = Math.floor(p.x / TILE), bty = Math.floor(p.y / TILE), here = peekTile(btx, bty), sd = SPLIT_TILES.get(here);
        // a splitter sends each thing the other way from the last, and parts a stack in two
        if (sd !== undefined && p.way?.[0] !== `${btx},${bty}`) {
          const sk = `${btx},${bty}`, turn = splitTurn.get(sk) ?? 0, n = p.n ?? 1;
          p.way = [sk, splitDir(sd, turn)];
          if (n > 1) { pickups.push({ ...p, n: Math.floor(n / 2), way: [sk, splitDir(sd, turn + 1)] }); p.n = Math.ceil(n / 2); }
          splitTurn.set(sk, turn + (n > 1 ? 2 : 1));
        } else if (sd === undefined && p.way) p.way = undefined;
        const bd = sd !== undefined ? p.way![1] : BELT_TILES.get(here);
        if (bd !== undefined && dt > 0) {
          const nt = peekTile(btx + DIRS[bd][0], bty + DIRS[bd][1]);
          const [gx, gy] = beltCarry(p.x / TILE, p.y / TILE, bd, btx, bty, isWallLike(nt) || !!PROPS[nt]?.blocking, dt);
          p.vx = (gx * TILE - p.x) / dt;
          p.vy = (gy * TILE - p.y) / dt;
        } else {
          p.vx *= Math.pow(0.02, dt);
          p.vy *= Math.pow(0.02, dt);
        }
      }
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (!isWallLike(peekTile(Math.floor(nx / TILE), Math.floor(p.y / TILE)))) p.x = nx; else p.vx = 0;
      if (!isWallLike(peekTile(Math.floor(p.x / TILE), Math.floor(ny / TILE)))) p.y = ny; else p.vy = 0;
      // dropped items show their small picture, at its own pixel size like in the game
      const pic = smallOf({ id: p.item, d: p.d });
      // it floats up and down over its shadow
      const pose = droppedPose(p.t, !!p.fresh), my = p.y - pose.y * TILE;
      if (pic) pickupSpr(pic, Math.round(p.x - (pic.width * pose.sx) / 2), Math.round(my - (pic.height * pose.sy) / 2), pic.width * pose.sx, pic.height * pose.sy, p.y);
      // how many there are [data: DroppedItem AmountNumber: thinTiny, centred 0.3125 right of and below the middle, its shadow a pixel off]
      if ((p.n ?? 1) > 1 && fonts.tiny && Math.abs(ddx) < 24 * TILE && Math.abs(ddy) < 16 * TILE) {
        const nx = Math.round(p.x) + 5, ny = Math.round(my) + 5;
        drawText(pickNums, fonts.tiny, String(p.n), nx + 1, ny + 1, 1, 0x000000, 0.5, 0.5);
        drawText(pickNums, fonts.tiny, String(p.n), nx, ny, 1, 0xffffff, 0.5, 0.5);
      }
      if (legendary(p.item)) {
        // [data: LegendaryBeam: a 4 x 4 picture at 0.426 x 2.46, its middle 3.757 up; colour x the material's 22]
        if (pillarTex) {
          const s = (legBeams[beams] ??= propEmisLayer.addChild(new Sprite(pillarTex)));
          s.anchor.set(0.5); s.blendMode = "add"; s.tint = 0x6e5900; s.visible = true;
          s.width = 4 * 0.426 * TILE; s.height = 4 * 2.46 * TILE;
          s.position.set(p.x - 0.047 * TILE, p.y - 3.757 * TILE);
          beams++;
        }
        const key = glintKeys.get(p) ?? `legendary${++glintNo}`;
        glintKeys.set(p, key); glints.add(key);
        particles.loop(key, "LegendaryBeamParticles/Particles", p.x, p.y, [0, 0, 0]);
      }
    }
    for (let k = beams; k < legBeams.length; k++) legBeams[k].visible = false;
    for (let k = pickupUsed; k < pickupSprs.length; k++) pickupSprs[k].visible = false;
    updateMovingShadows();

    // ----- Survival -----
    if (deathT <= 0) {
      P.sinceHit += dt;
      const mh = maxHp();
      const mb = maxBarrier();
      barrier = Math.min(barrier, mb);
      if (barrier >= mb || P.sinceHit < 6) barrierT = 1; // (the first tenth comes at once)
      else if ((barrierT += dt) >= 1) { barrierT -= 1; barrier = Math.min(mb, barrier + Math.ceil(0.1 * mb)); }
      if (thornHits.length) {
        const t = gearStat("thorns");
        critHit = false;
        for (const f of thornHits.splice(0)) if (f === "boss") damageBoss(t); else damageEnemy(f, t, f.x, f.y, 0.001); // (no push; the kill counts as yours)
      }
      if (REGEN > 0 && stats.hunger >= STARVING_BELOW && P.sinceHit > 4) stats.hp = Math.min(mh, stats.hp + REGEN * dt);
      // healing over time from food
      if (stats.regenT > 0) {
        stats.regenT -= dt;
        stats.hp = Math.min(mh, stats.hp + healed(stats.regenRate * (1 + tal(105) / 100) * dt));
      }
      // healing talents: under half health, the cooking aura, after a potion [decompiled: HealFromConditionsSystem]
      if (anyTalent) stats.hp = Math.min(mh, stats.hp + healed(((stats.hp < mh / 2 ? tal(106) : 0) / 10 + tal(5) / 10 + tal(146) / 10 + (mh * tal(211)) / 1000 + boostOf("potion")) * (1 + tal(105) / 100) * dt));
      poisonT = Math.max(0, poisonT - dt);
      const under = riding || waking >= 0 ? -1 : slimeSetAt(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h - 2) / TILE));
      if (tal(34) > 0) poisonT = 0;
      else if (under === 8) poisonT = 15;
      if (under === 3 && !burning && !godMode && !(tal(159) > 0)) burning = { dmg: 40, t: 0, next: BURN.first }; // [decompiled: EnvironmentalConditionsSystem: lava slime, Burning 40 for 8.4 s]
      if (under !== 6 || godMode || tal(37) > 0) acidT = -1;
      else if (acidT < 0) acidT = 0.5;
      else if ((acidT -= dt) <= 0) {
        acidT = 1;
        stats.hp -= 12; // [data: kAcidDamage; guess: armor doesn't help]
        P.hurtT = 0.3;
        P.sinceHit = 0;
        popup("12", P.x + P.w / 2, P.y - 8, 0xff5a4a);
        sfx("playerTakeDamage");
      }
      // on fire: like the enemies you burn, after 1 s and then every 2, for 8.4 s [decompiled: DealDamageFromConditionSystem]
      if (burning) {
        burning.t += dt;
        if (Math.random() < dt * 8) particles.puff("FireFloaters", P.x + P.w / 2, P.y + P.h / 2, 1, [0, 0.4, 0]);
        if (burning.t >= BURN.time || tal(159) > 0 || godMode) burning = null;
        else if (burning.t >= burning.next) {
          burning.next += BURN.every;
          stats.hp -= burning.dmg;
          P.hurtT = 0.3; P.sinceHit = 0;
          popup(String(burning.dmg), P.x + P.w / 2, P.y - 8, 0xff5a4a);
          sfx("playerTakeDamage", 0, 0.7);
        }
      }
      for (const [k, b] of talBoosts) { b.t -= dt; if (b.t <= 0) talBoosts.delete(k); }
      // timed conditions run out
      for (const [k, b] of buffs) { b.t -= dt; if (b.t <= 0) buffs.delete(k); }
    sumGear();
      if (stats.hp > mh) stats.hp = mh;
      if (stats.hp < mh * 0.25 && !lowHpWarned) {
        lowHpWarned = true;
        sfx("lowHealth", 0, 0.15); // (its table holds the same file four times over; nothing in the decompiled code plays it [approximation: 0.6 of one])
      }
      if (stats.hp > mh * 0.4) lowHpWarned = false;
      if (stats.hp <= 0) {
        stats.hp = 0;
        deathT = charType === "hardcore" ? Infinity : RESPAWN_SECONDS;
        respawned = false;
        deathAge = 0;
        deathAt = { x: Math.round(pcxPx), y: Math.round(pcyPx) };
        invOpen = craftOpen = mapOpen = false;
        openChest = null;
        // the bag goes into a gravestone where you fell; what that takes depends on the character's type,
        // and what you wear stays on (see modes.ts)
        const items: Stack[] = [];
        if (cursorStack) {
          const free = invSlots.findIndex((v, i) => !v && i < BAG_SLOTS);
          if (free >= 0) invSlots[free] = cursorStack; else items.push(cursorStack);
          cursorStack = null;
        }
        for (let i = graveFrom(charType); i < EQUIP_FIRST; i++) { const st = invSlots[i]; if (st) items.push({ ...st }); invSlots[i] = null; }
        // the pouches stay on, what is in them goes with the bag [guess]
        if (graveFrom(charType) < EQUIP_FIRST) for (let i = POUCH_IN; i < invSlots.length; i++) { const st = invSlots[i]; if (st) items.push({ ...st }); invSlots[i] = null; }
        if (charType !== "hardcore") {
          let broke = false;
          for (let j = 0; j < 3; j++) {
            const s = slots[EQUIP_FIRST + j], full = s ? maxDur(s.id) : 0;
            if (!s || !full || isBroken(s)) continue;
            s.d = Math.max(0, durOf(s) - roundEven(full * DEATH_DURABILITY));
            if (s.d === 0) broke = true;
          }
          if (broke) equipmentBreak();
        } else {
          void permaKill();
          // once the message has been up a moment, any key or click goes back to the menu [our own: the game
          // leaves through its pause menu, which this edition doesn't have]
          setTimeout(() => { for (const ev of ["keydown", "mousedown"]) addEventListener(ev, quitToMenu, { once: true }); }, 1500);
        }
        {
          let gx = Math.floor(pcxPx / TILE), gy = Math.floor(pcyPx / TILE);
          if (isBlocking(getTile(gx, gy)) || graveAt(gx, gy)) {
            const free = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].find(([ox, oy]) => !isBlocking(getTile(gx + ox, gy + oy)) && !graveAt(gx + ox, gy + oy));
            if (free) { gx += free[0]; gy += free[1]; }
          }
          graves.push({ tx: gx, ty: gy, items });
        }
        needsSave = true;
      }
    } else {
      deathT -= dt;
      deathAge += dt;
      if (deathT <= 0) fadeInT = 1;
      if (!respawned && deathT <= RESPAWN_SECONDS / 6) {
        respawned = true;
        respawnPlayer();
      }
    }
    // Combat text floats up and fades (drawn in world space, at the world's pixel scale)
    popupGfx.clear();
    for (const p of [...popups]) {
      p.age += dt;
      const LIFE = p.life ?? 5 / 6, FADE = 0.125;
      if (p.age > LIFE + FADE) { popups.splice(popups.indexOf(p), 1); continue; }
      const f = p.number ? fonts.tiny : fonts.small;
      if (!f) continue;
      const alpha = (p.opacity ?? 0.7) * (p.age > LIFE ? 1 - (p.age - LIFE) / FADE : 1);
      const y = Math.round(p.wy - floatHeight(p.age) * TILE);
      // pops in from nothing over the first 1/6 s (drawn as a growing outline-free text)
      if (p.age < 1 / 12) continue;
      drawText(popupGfx, f, p.text, p.wx, y, 1, p.color, 0.5, 1, null, alpha);
    }

    // the Core's words, letter by letter [approximation: 30 a second]
    if (coreSay.text && fonts.small) {
      const s = coreSay.text, n = Math.floor(coreSay.t * 30), lines = s.split("\n").length;
      drawText(popupGfx, fonts.small, s.slice(0, n), 0.5 * TILE, -7.2 * TILE - lines * 4, 1, 0x9fe8ff, 0.5, 0.5, 0x0a1a24, 1);
    }
    if (bossSay.text && (bossSay.t += dt) > bossSay.dur) bossSay.text = "";
    if (bossSay.text && fonts.small) drawText(popupGfx, fonts.small, bossSay.text.slice(0, Math.floor(bossSay.t * 30)), bossSay.x * TILE, bossSay.y * TILE, 1, 0xd9b8ff, 0.5, 0.5, 0x160a24, 1);
    deathText.clear(); // drawn with the game's font in the HUD text pass
    P.hurtT -= dt;
    // a ghost's look [data: Player ghostColor, alpha 0.78, the body 0.5; approximation: one alpha for all of you]
    const ghostly = tal(190) > 0;
    playerSpr.tint = P.hurtT > 0 ? 0xff7070 : ghostly ? 0x7efaff : 0xffffff;
    playerSpr.alpha = ghostly ? 0.65 : 1;
    barT = Math.max(0, barT - dt);
    if (soakT > 0 && waking < 0) {
      const a = soakT / 0.15, b = 1 - a;
      soakTint.matrix = [b, 0, 0, 0, 0, 0, b, 0, 0, a, 0, 0, b, 0, a, 0, 0, 0, 1, 0];
      soakT = Math.max(0, soakT - dt);
      playerSpr.filters = soakT > 0 ? [soakTint] : [];
    }
    if (deathT <= 0 && spawnSafe > 0) {
      if (spawnSafe === Infinity) { if (moving || mouse.left || mouse.right) spawnSafe = 2; }
      else spawnSafe = Math.max(0, spawnSafe - dt);
    }
    const blink = spawnSafe === Infinity ? 1 : 0.5;
    playerSpr.visible = deathT <= 0 && !(spawnSafe > 0 && Math.round(clock * 60) % (24 * blink) >= 16 * blink);
    if (wakeNow && !wakeNow.shown) playerSpr.visible = false;
    if (deathT <= 0 && !playerSpr.visible) heldSpr.visible = false;
    // driving, or on an animal, only a torch shows in your hand [decompiled: PlayerController._lastIsRidingAndOnlyAllowedToDisplayTorch]
    if ((mount || riding?.kart) && held() !== "torch") heldSpr.visible = false;
    // the burst [data: MinerDeath.anim: a flash, then four blood frames, 12 a second, gone at 0.4167 s]
    const burst = deathT > 0 && deathAge < 5 / 12 ? deathFrames[Math.floor(deathAge * 12)] : undefined;
    deathSpr.visible = !!burst;
    if (burst) { deathSpr.texture = burst; deathSpr.position.set(deathAt.x, deathAt.y - BODY_OFFSET_Y); deathSpr.zIndex = deathAt.y + 0.02; }
    // the HUD goes and comes back over 0.3 s [decompiled: UIManager.FadeOutAllGameplayUI]
    hudAlpha = Math.max(0, Math.min(1, hudAlpha + (deathT > 0 || waking >= 0 ? -dt : dt) / 0.3));
    overlay.visible = pointerSpr.visible = waking < 0;
    // (without the in-game UI the windows and the map still show [decompiled: UIManager.CalcGameplayUITargetScaleMultiplier])
    for (const o of hudParts) o.alpha = prefs.ui || uiOpenNow() || mapOpen ? hudAlpha : 0;
    fadeInT = Math.max(0, fadeInT - dt);
    const dark = deathT > 0 ? (charType === "hardcore" ? 0 : Math.min(1, Math.max(0, (deathAge - 1) / 3))) : fadeInT;
    fadeSpr.visible = dark > 0;
    if (dark > 0) { fadeSpr.alpha = dark * dark * (3 - 2 * dark); fadeSpr.width = app.screen.width; fadeSpr.height = app.screen.height; } // [guess: the game's "smooth" curve read as smoothstep]

    // ----- Farming -----
    // [decompiled: HoeSlot / WaterCanSlot / PlacementHandlerSeeder] all on the right button, held
    farmCd -= dt;
    const fkey = `${htx},${hty}`;
    const heldF = heldUse();
    if (!overPanel && !uiOpenNow() && mouse.right && inReach && !guarded(htx, hty) && deathT <= 0 && farmCd <= 0 && heldF && !graveAt(htx, hty)) {
      const roof = heldF === "roofingtool" ? roofChange() : null;
      if (roof) {
        for (const [x, y] of roof.tiles) {
          roofEdits.set(`${x},${y}`, roof.open ? 1 : 0);
          particles.puff(roof.open ? "RoofingToolEffect/OpenRoofEffect" : "RoofingToolEffect/CloseRoofEffect", (x + 0.5) * TILE, (y + 0.5) * TILE);
        }
        farmCd = ROOF_COOLDOWN;
        swingAnim = 0;
        wearHeld();
        play("roofing", 1);
        beamScan = 0;
        needsSave = true;
      } else if (HOES.has(heldF)) {
        // HoeSlot.Dig: a ripe plant (or a mushroom) is harvested; bare ground is dug up; dug-up
        // ground is flattened again, destroying whatever grows on it
        let did = true, dugUp = false;
        if ((PLANTS.has(tileHere) && !crops.has(fkey)) || tileHere === MUSHROOM) {
          if (tileHere === MUSHROOM) { drop("mushroom", (htx + 0.5) * TILE, (hty + 0.5) * TILE); setTile(htx, hty, AIR); }
          else breakEnvObject(htx, hty, tileHere);
        } else if (tilled.has(fkey) && (tileHere === AIR || PLANTS.has(tileHere))) {
          if (PLANTS.has(tileHere)) breakEnvObject(htx, hty, tileHere);
          tilled.delete(fkey);
          watered.delete(fkey);
          dugUp = true;
          particles.puff("DirtBlockDust", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 3);
        } else if (tileHere === AIR && !isPlaza(htx, hty)) {
          tilled.add(fkey);
          // [decompiled: EffectEventExtensions DigGround: DirtBlockDebris x5, DirtBlockDust x12]
          particles.puff("DirtBlockDebris", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 5);
          particles.puff("DirtBlockDust", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 12);
        } else did = false;
        if (did) {
          farmCd = HOE_COOLDOWN;
          swingAnim = 0;
          wearHeld();
          sfxAt(dugUp ? "shovelDigDugUp" : "shovelDig", (htx + 0.5) * TILE, (hty + 0.5) * TILE); // [decompiled: HoeSlot.PlayDigEffects]
          refreshNear(htx, hty);
          const hc = chunks.get(`${Math.floor(htx / CHUNK)},${Math.floor(hty / CHUNK)}`);
          if (hc) redrawDecor(hc);
          needsSave = true;
        }
      } else if (heldF === BUCKET || BUCKET_WATER[heldF] !== undefined) {
        // [decompiled: BucketSlot.PlaceItem] water fills it (the water stays); full, it is poured into a hole or over other
        // water, or waters dug-up ground
        if (bucketOk(heldF, htx, hty)) {
          const to = heldF === BUCKET ? BUCKET_OF_WATER[waterTsAt(htx, hty)] ?? BUCKET_OF_WATER[0] : BUCKET;
          if (heldF !== BUCKET) {
            if (isPit(tileHere)) {
              placedWater.set(fkey, BUCKET_WATER[heldF]);
              if (tileHere !== WATER) setTile(htx, hty, WATER);
              const wc = chunks.get(`${Math.floor(htx / CHUNK)},${Math.floor(hty / CHUNK)}`);
              if (wc) wc.waterDirty = true;
            } else watered.set(fkey, WATERED_SECONDS);
            refreshNear(htx, hty);
          }
          slots[heldSlot()] = { id: to, n: 1 };
          syncHotbar();
          farmCd = WATER_CAN_COOLDOWN;
          refillFx(htx, hty); // [approximation: pouring out looks and sounds the same]
          needsSave = true;
        }
      } else if (AREA_TOOLS[heldF]?.kind === "seed") {
        // [decompiled: SeederSlot.PlaceItem] the first seeds in the bag go into every free dug-up tile of the square
        const work = areaWork(heldF);
        if (work.length) {
          farmCd = WATER_CAN_COOLDOWN;
          const seed = slots.find((s, i) => i < BAG_SLOTS && !!s && SEED_PLANT[s.id] !== undefined)?.id;
          if (!seed) emote("NoSeeds", ["I'm out of seeds"]);
          else {
            for (const [x, y] of work) {
              if ((inv[seed] ?? 0) <= 0) break;
              useUp(seed);
              plantSeed(x, y, seed);
              refreshNear(x, y);
              particles.puff("DirtBlockDebris", (x + 0.5) * TILE, (y + 0.5) * TILE, 5);
              particles.puff("DirtBlockDust", (x + 0.5) * TILE, (y + 0.5) * TILE, 12);
            }
            sfxAt("shovelDig", P.x, P.y); // [decompiled: SeederSlot.PlaceSeedEffects]
            swingAnim = 0;
            wearHeld();
          }
        }
      } else if (heldF === LARGE_CAN) {
        const work = areaWork(heldF), wet = work.find(([x, y]) => peekTile(x, y) === WATER);
        if (wet) {
          canFill[heldF] = CANS[heldF];
          farmCd = WATER_CAN_COOLDOWN;
          refillFx(wet[0], wet[1]);
          needsSave = true;
        } else if (work.length) {
          for (const [x, y] of work) { const k = `${x},${y}`, was = watered.has(k); watered.set(k, WATERED_SECONDS); if (!was) refreshNear(x, y); }
          canFill[heldF] = Math.max(0, canFill[heldF] - WATER_PER_USE); // (5 however many tiles it waters)
          farmCd = WATER_CAN_COOLDOWN;
          needsSave = true;
        }
      } else if (heldF === "watercan") {
        // WaterCanSlot.PlaceItem: water refills the can; otherwise dug-up ground under the cursor
        // becomes watered ground and the can loses 5
        if (tileHere === WATER && canFill.watercan < WATER_CAN_MAX) {
          canFill.watercan = WATER_CAN_MAX;
          farmCd = WATER_CAN_COOLDOWN;
          refillFx(htx, hty);
          needsSave = true;
        } else if (tilled.has(fkey) && !isSolid(tileHere) && canFill.watercan > 0) {
          const was = watered.has(fkey);
          watered.set(fkey, WATERED_SECONDS);
          canFill.watercan = Math.max(0, canFill.watercan - WATER_PER_USE);
          farmCd = WATER_CAN_COOLDOWN;
          if (!was) refreshNear(htx, hty);
          needsSave = true;
        }
      } else if (SEED_PLANT[heldF] && canSeed(htx, hty) && (inv[heldF] ?? 0) > 0) {
        // seeds go on dug-up or watered ground only [data: seed canBePlacedOnObjects]
        useUp(heldF);
        plantSeed(htx, hty, heldF);
        farmCd = ACTION_DELAY;
      }
    }
    // watered ground dries out; crops on watered ground grow a stage at a time
    for (const [k, v] of watered) {
      if (v - dt <= 0) { watered.delete(k); refreshKey(k); } else watered.set(k, v - dt);
    }
    for (const [k, cr] of crops) {
      if (worldPaused || !watered.has(k)) continue;
      cr.t += dt;
      const need = cr.stage < 0 ? SEED_STAGE_SECONDS : PLANT_STAGE_SECONDS;
      if (cr.t < need) continue;
      cr.t -= need;
      cr.stage++;
      if (cr.stage >= PLANT_HIGHEST_STAGE) {
        crops.delete(k);
        // [decompiled: Plant.PlayRipeEffects]
        const [x, y] = k.split(",").map(Number), px = (x + 0.5) * TILE, py = (y + 0.5) * TILE, oid = CROP_ART[cr.kind]?.oid;
        if (Math.hypot(px - P.x, py - P.y) < 24 * TILE) particles.puff(oid === 8021 ? "BeachFloorTilesDebris" : oid === 8041 ? "CrystalDebrisPaleBlueSmall" : "LeafDebris", px, py, oid === 8021 ? 8 : 4);
        if (CROP_ART[cr.kind]?.spread?.[2] === 0) rootSpread.set(k, 1); // (its first root comes after 1 s)
      }
      refreshKey(k);
      needsSave = true;
    }
    // a ripe root plant grows a root every 2 to 3 minutes [decompiled: RootPlantGrowSystem; data: 120-180 s]
    if (!worldPaused) for (const [k, v] of rootSpread) {
      if (v - dt > 0) { rootSpread.set(k, v - dt); continue; }
      const [x, y] = k.split(",").map(Number), s = CROP_ART[getTile(x, y)]?.spread;
      if (!s || crops.has(k)) { rootSpread.delete(k); continue; }
      growRoot(x, y);
      rootSpread.set(k, s[0] + Math.random() * (s[1] - s[0]));
      needsSave = true;
    }

    // Placing (uses the selected hotbar slot)
    cooldown -= dt;
    if (angler.busy || shotWind !== null || tomeWind !== null) cooldown = Math.max(cooldown, 0.1); // the right button is taken
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && LOCKED_CHESTS[tileHere] && deathT <= 0) {
      useLocked(htx, hty);
      cooldown = 0.5;
    }
    // a right click on a chest opens it [decompiled: Chest.Use]
    const brushing = PAINT_BRUSH[heldUse() ?? ""] !== undefined && PAINT_TILES.has(tileHere); // painting it, not using it
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && !brushing && CHEST_KINDS[tileHere] && deathT <= 0) {
      openChestAt(htx, hty);
      cooldown = ACTION_DELAY;
    }
    if (!overPanel && !uiOpenNow() && !writing && cooldown <= 0 && inReach && mouse.right && !brushing && SPECIAL_USE.has(tileHere) && deathT <= 0) {
      useSpecial(htx, hty);
      cooldown = 0.4;
    }
    // a right click on a lever switches it [decompiled: Lever; data: LeverEntity sourceEnergy 13]
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && ELEC_BY_TILE[tileHere]?.entity === "LeverEntity" && deathT <= 0) {
      toggleLever(htx, hty);
      cooldown = 0.3;
    }
    // a paint brush colours the glass, paintable wall or floor under the mouse; it doesn't wear out [decompiled: PaintToolSlot,
    // EffectID.Paint: drinking at pitch 1.5 +- 0.1, 60 of the colour's puff]. The brush's bigger sizes (R) aren't in yet
    const brush = PAINT_BRUSH[heldUse() ?? ""];
    if (brush !== undefined && paintable(htx, hty) && !guarded(htx, hty) && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && deathT <= 0) {
      const fk0 = `${htx},${hty}`, fl0 = floors.get(fk0);
      if (PAINT_TILES.has(tileHere)) { if (brush) paints.set(fk0, brush); else paints.delete(fk0); refreshNear(htx, hty); }
      else if (isGlass(tileHere)) setTile(htx, hty, paintedGlass(tileHere, brush));
      else if (paintedWall(tileHere, brush) !== null) setTile(htx, hty, paintedWall(tileHere, brush)!);
      else if (fl0 !== undefined) { floors.set(fk0, floorKind(paintedSet((fl0 - 1000) >> 1, brush)!, isBridge(fl0))); refreshNear(htx, hty); }
      play("drink", 1, 0.1 / 1.5, 1.5);
      particles.puff(PAINT_PUFF[brush], (htx + 0.5) * TILE, (hty + 0.5) * TILE, 60);
      cooldown = godMode ? 0.15 : 0.25;
      needsSave = true;
    }
    // an instrument in hand: a right click starts or stops playing it
    if (playingInst && hotbar[selected] !== playingInst) stopInstrument();
    // (once a press, not while held [decompiled: PlayerController: SecondInteract_Pressed for the InstrumentSlot])
    const pressedRight = mouse.right && !instRightWas;
    instRightWas = mouse.right;
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && pressedRight && deathT <= 0 && INSTRUMENT_OF[hotbar[selected] ?? ""]) {
      if (playingInst) stopInstrument(); else startInstrument(hotbar[selected]!);
      cooldown = 0.4;
    }
    // a right click on a door opens or closes it
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && (tileHere === WOODDOOR || DOORS[tileHere]) && deathT <= 0) {
      useDoor(htx, hty);
      cooldown = 0.3;
    }
    // floors, bridges and ground blocks [data: WoodFloor / WoodBridge / Ground*Block placement]: a floor
    // goes on bare ground, a bridge over water or a hole, and a ground block fills water or a hole
    {
      const item = hotbar[selected];
      const fkey2 = `${htx},${hty}`;
      if (item && !guarded(htx, hty) && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && deathT <= 0 && (inv[item] ?? 0) > 0) {
        let did = false;
        const lay = BUILD_ITEMS[item];
        if (lay && canLay(item, htx, hty)) {
          if (lay.kind === "rug") rugs.set(fkey2, lay.set);
          else floors.set(fkey2, floorKind(lay.set, lay.kind === "bridge"));
          if (lay.kind === "bridge") ripple((htx + 0.5) * TILE, (hty + 0.5) * TILE, 1, 2); // [decompiled: EffectEventExtensions.PlaceTile]
          did = true;
        }
        else if (item === "electricalwire" && canLay(item, htx, hty)) { wireEdits.set(fkey2, true); elecScan = 0; did = true; }
        else if (item === "rail" && canLay(item, htx, hty)) { rails.add(fkey2); did = true; }
        // a boat goes on open water, a cart on a rail, one to a tile
        else if (VEHICLES[item] && (VEHICLES[item].cart ? rails.has(fkey2) : VEHICLES[item].kart ? tileHere === AIR && !blocksPlayer(htx, hty) : !blocksBoat(htx, hty)) && !vehicles.some((v) => Math.floor(v.x / TILE) === htx && Math.floor(v.y / TILE) === hty)) {
          const m = railMask(htx, hty);
          vehicles.push({ id: item, x: (htx + 0.5) * TILE, y: (hty + 0.5) * TILE, dir: VEHICLES[item].cart && m & 5 && !(m & 10) ? "D" : "R", vx: 0, vy: 0, v: 0, roll: 0 });
          if (!VEHICLES[item].cart && !VEHICLES[item].kart) ripple((htx + 0.5) * TILE, (hty + 0.5) * TILE, 0.5, 1); // [decompiled: PlaceObject, TryAddWaterImpulseForObject]
          did = true;
        }
        else if (item === DUMMY.item && tileHere === AIR && !blocksPlayer(htx, hty) && !(Math.abs((htx + 0.5) * TILE - P.x - P.w / 2) < 12 && Math.abs((hty + 0.5) * TILE - P.y - P.h / 2) < 12)) {
          dummies.set(fkey2, newDummy(htx, hty));
          did = true;
        }
        // an animal out of its cage
        else if (cattleKind(item) && tileHere === AIR && !blocksPlayer(htx, hty)) {
          const n = larvae.length;
          spawnLarva((htx + 0.5) * TILE, (hty + 0.5) * TILE, cattleKind(item)!);
          if (larvae.length > n) { larvae[n].kept = true; did = true; }
        }
        // the Bait Pillar stands in water, and only there [data: BaitOnAPoleEntity canBePlacedOnWater]
        else if (item === "baitonapole" && tileHere === WATER && !hungOver.has(fkey2)) {
          hungOver.set(fkey2, GEN_PROP0 + GEN_PROPS.findIndex((g) => g.id === 152));
          ripple((htx + 0.5) * TILE, (hty + 0.5) * TILE, 0.5, 1);
          did = true;
        }
        else if (item === NET.item && netFits(htx, hty)) {
          nets.push(newNet(htx, hty));
          sfxAt("fishingNetSplashSfx", (htx + 0.5) * TILE, (hty + 0.5) * TILE);
          ripple((htx + 0.5) * TILE, (hty + 0.5) * TILE, 1, 1);
          did = true;
        }
        // a caught critter is let loose, and stays [data: CritterAuthoring persistent when placed]
        else if (critterItem(item) && tileHere === AIR) {
          const n = larvae.length;
          spawnLarva((htx + 0.5) * TILE, (hty + 0.5) * TILE, critterItem(item)!);
          if (larvae.length > n) { larvae[n].kept = true; did = true; }
        }
        else if (groundOf(item) >= 0 && isPit(tileHere) && (GROUND_ITEM.includes(item) || !isBridge(floors.get(fkey2))) && layKind("ground")) {
          floors.delete(fkey2);
          placedWater.delete(fkey2);
          placedGround.set(fkey2, groundOf(item)); ripple((htx + 0.5) * TILE, (hty + 0.5) * TILE, 1, 1);
          setTile(htx, hty, AIR);
          did = true;
        }
        if (did) {
          useUp(item);
          refreshNear(htx, hty);
          // [decompiled: EffectEventExtensions.PlaceTile: shoop (1, +-0.1), DirtBlockDust x6]
          play("shoop", 1, 0.1);
          particles.puff("DirtBlockDust", (htx + 0.5) * TILE, (hty + 0.5) * TILE, 6);
          cooldown = godMode ? 0.15 : ACTION_DELAY; // [decompiled: PlaceObjectSlot]
          needsSave = true;
        }
      }
    }
    // in a Creative world creatures are placed like objects [decompiled: PlaceObjectSlot]
    if (CREATIVE && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && tileHere === AIR && deathT <= 0) {
      const item = hotbar[selected], oid = item ? GEN_ITEM_INFO[item]?.id ?? -1 : -1, kind = oid === 3009 ? "shrooman" : DUNGEON_ENEMIES[oid]; // 3009 MushroomEnemy
      // a merchant: each is here once, so putting them down again moves them [approximation: the game makes another]
      const seller = ROWS.find((r) => r.id === oid);
      if (item && seller) {
        const x = htx + 0.5, y = hty + 0.5, there = merchants.find((m) => m.name === seller.name);
        useUp(item);
        if (there) there.moveTo(x, y); else merchants.push(new Merchant(merchantHost, seller.name, { x, y }));
        play("shoop", 1, 0.1);
        cooldown = godMode ? 0.15 : ACTION_DELAY;
        needsSave = true;
      } else if (item && kind && ENEMY[kind]) {
        useUp(item);
        spawnLarva((htx + 0.5) * TILE, (hty + 0.5) * TILE, kind);
        play("shoop", 1, 0.1);
        cooldown = godMode ? 0.15 : ACTION_DELAY;
        needsSave = true;
      }
    }
    if (!mouse.right) laid.kind = "";
    // a painting, lantern, torch... on the side of the wall under the mouse
    const hang = hangSpot(hotbar[selected], htx, hty);
    if (hang?.ok && !guarded(htx, hty) && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && deathT <= 0 && (inv[hotbar[selected]!] ?? 0) > 0) {
      if (getTile(hang.x, hang.y) === AIR) setTile(hang.x, hang.y, hang.tile);
      else { hungOver.set(`${hang.x},${hang.y}`, hang.tile); refreshNear(hang.x, hang.y); }
      useUp(hotbar[selected]!);
      torchScan = 0;
      play("shoop", 1, 0.1);
      particles.puff("DirtBlockDust", (hang.x + 0.5) * TILE, (hang.y + 0.5) * TILE, 3);
      cooldown = godMode ? 0.15 : ACTION_DELAY;
      needsSave = true;
    }
    // an object of several tiles is centred on the mouse and needs all of them free
    const bigSpot = bigPlace(hotbar[selected]);
    if (bigSpot && !guarded(htx, hty) && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && deathT <= 0 && bigSpot.ok && (inv[hotbar[selected]!] ?? 0) > 0) {
      const fill = PROPS[bigSpot.tile].blocking ? ENV_FILL : ENV_FILL_SOFT;
      const [[ax, ay], ...rest] = bigSpot.tiles;
      for (const [x, y] of rest) setTile(x, y, fill);
      if (TURNS.has(bigSpot.tile)) faces.set(`${ax},${ay}`, (placeDir + 2) % 4);
      setTile(ax, ay, bigSpot.tile);
      useUp(hotbar[selected]!);
      play("shoop", 1, 0.1);
      particles.puff("DirtBlockDust", (ax + 0.5) * TILE, (ay + 0.5) * TILE, 3);
      cooldown = godMode ? 0.15 : ACTION_DELAY;
      needsSave = true;
    } else if (!bigSpot && !guarded(htx, hty) && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && openUnder(htx, hty) && deathT <= 0 && !graveAt(htx, hty)) {
      const item = hotbar[selected];
      const way = item && DOOR_ITEMS[item] ? doorWay(item, htx, hty, 0) : 0;
      const newTile = !item || way < 0 ? undefined : DOOR_ITEMS[item]?.tiles[way * 2] ?? DIR_TILES[item]?.[placeDir % DIR_TILES[item].length] ?? (placeDir % 2 ? SIDEWAYS[ITEM_TO_TILE[item]] : undefined) ?? ITEM_TO_TILE[item];
      // the bed is 1 x 2: its head end takes the tile north of where you place it
      // (sideways it takes the one east)
      const isBed = upright(newTile ?? AIR) === BED, bx = htx + (newTile === BED ? 0 : 1), by = hty - (newTile === BED ? 1 : 0);
      const bedOk = !isBed || (openUnder(bx, by) && !overlapsPlayer(bx, by));
      // the Glurch chest is 2 x 1: its east half takes the tile east of where you place it
      const wideOk = newTile !== GLURCH_CHEST || (openUnder(htx + 1, hty) && !overlapsPlayer(htx + 1, hty));
      if (item && newTile !== undefined && !(getTile(htx, hty) !== AIR && noneUnder(newTile)) && bedOk && wideOk && (inv[item] ?? 0) > 0 && !(isBlocking(newTile) && overlapsPlayer(htx, hty)) && (!isWallLike(newTile) || layKind("wall"))) {
        if (isBed) setTile(bx, by, ENV_FILL);
        if (newTile === GLURCH_CHEST) setTile(htx + 1, hty, ENV_FILL);
        useUp(item);
        if (newTile === FENCE) { const s = BUILD_ITEMS[item]?.set ?? 5; if (s === 5) fenceSets.delete(`${htx},${hty}`); else fenceSets.set(`${htx},${hty}`, s); }
        if (TURNS.has(newTile)) faces.set(`${htx},${hty}`, (placeDir + 2) % 4);
        setTile(htx, hty, newTile);
        if (newTile === TORCH) torchScan = 0;
        if (isWallLike(newTile) || newTile === FENCE) checkDoors(htx, hty);
        // [decompiled: EffectEventExtensions.PlaceObject / PlaceTile: shoop, DirtBlockDust x3 for an object, x6 for a block]
        play("shoop", 1, 0.1);
        particles.puff("DirtBlockDust", (htx + 0.5) * TILE, (hty + 0.5) * TILE, isWallLike(newTile) ? 6 : 3);
        cooldown = godMode ? 0.15 : ACTION_DELAY;
        needsSave = true;
      }
    }

    // ----- Lighting -----
    const cols = Math.ceil(app.screen.width / tilePx) + 3;
    const rows = Math.ceil(app.screen.height / tilePx) + 3;
    lightSprite.visible = darkness;
    pugSprite.visible = false;
    if (!darkness || !pug.ok) { litLayer.filters = null; collectShadows(false, 0, 0); }
    torchGlowGfx.visible = darkness;
    glowRTSpr.visible = darkness;
    glowSprite.visible = false; // colored light now comes from the light map itself
    if (darkness) {
      if (!light || light.cols !== cols * LIGHT_SUB || light.rows !== rows * LIGHT_SUB) buildLight(cols * LIGHT_SUB, rows * LIGHT_SUB);
      const L = light as LightState;
      const fx = Math.floor(-world.x / tilePx) - 1;
      const fy = Math.floor(-world.y / tilePx) - 1;

      torchScan -= dt;
      if (torchScan <= 0) {
        torchScan = 0.25;
        torchList = [];
        propLights = [];
        emitList = [];
        const shineRuns: { x0: number; x1: number; y0: number; y1: number; c: number[] }[] = [];
        // covers the whole lit area (48 x 32 tiles) plus a torch's reach
        for (let ty = fy - 16; ty < fy + rows + 16; ty++)
          for (let tx = fx - 20, run: number[] | null = null; tx <= fx + cols + 20; tx++)
            {
              const t = tx < fx + cols + 20 ? peekTile(tx, ty) : AIR;
              // water that glows by itself lights its banks: each row's stretch of it, joined to the same one above
              const shine = t === WATER ? WATER_MATS[matOf(waterTsAt(tx, ty))].shine : undefined;
              if (run && (!shine || shine !== run)) {
                const r = shineRuns[shineRuns.length - 1];
                r.x1 = tx; run = null;
                const up = shineRuns.find((q) => q !== r && q.y1 === ty && q.x0 === r.x0 && q.x1 === r.x1 && q.c === r.c);
                if (up) { up.y1++; shineRuns.pop(); }
              }
              if (shine && !run) shineRuns.push({ x0: tx, x1: tx + 1, y0: ty, y1: ty + 1, c: (run = shine) });
              if (LIGHT_TILES.has(t)) torchList.push({ x: tx, y: ty, t });
              const own = PROP_LIGHTS[t];
              if (own) for (const l of own) propLights.push({ x: tx, y: ty, t, l });
              const crop = CROP_ART[t];
              if (crop) {
                // only a ripe tulip, sunrice, lunacorn or gleam root glows [decompiled: Plant.UpdateMaterialAndGlow]
                const g = crop.glow && !crops.has(`${tx},${ty}`) ? crop.glow[goldPlants.has(`${tx},${ty}`) ? 1 : 0].light : null;
                if (g) addGlow(tx, ty, [[0, -0.3125, 1, 1, g[0] * CROP_GLOW, g[1] * CROP_GLOW, g[2] * CROP_GLOW, CROP_GLOW]]);
                continue;
              }
              const em = PROPS[t]?.emit;
              if (em) addGlow(tx, ty, em);
            }
        for (const [k, t] of hungOver) {
          const [tx, ty] = k.split(",").map(Number);
          if (tx < fx - 20 || tx >= fx + cols + 20 || ty < fy - 16 || ty >= fy + rows + 16) continue;
          if (LIGHT_TILES.has(t)) torchList.push({ x: tx, y: ty, t });
          for (const l of PROP_LIGHTS[t] ?? []) propLights.push({ x: tx, y: ty, t, l });
          if (PROPS[t]?.emit) addGlow(tx, ty, PROPS[t].emit!);
        }
        // the stations that are working now
        for (const [k, c] of containers) {
      if (!c[1] || workingAt.has(k)) continue;
      const [x, y] = k.split(",").map(Number);
      if (peekTile(x, y) === FURNACE && faceOf(x, y) === 2) addGlow(x, y, FURNACE_AFTER);
    }
    for (const { at } of workingJobs()) if (at && STATION_GLOW[peekTile(at.x, at.y)] && faceOf(at.x, at.y) === 2) addGlow(at.x, at.y, STATION_GLOW[peekTile(at.x, at.y)]);
        for (const k of workingAt) { const [x, y] = k.split(",").map(Number), l = STATION_LIGHT[peekTile(x, y)]; if (l) propLights.push({ x, y, t: -1, l }); }
        for (const r of shineRuns) emitList.push({ x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, hw: (r.x1 - r.x0) / 2, hh: (r.y1 - r.y0) / 2, color: [r.c[0], r.c[1], r.c[2]], cover: 0 });
        // only so many fit: the ones nearest the middle of the screen
        if (emitList.length > MAX_EMITTERS) {
          const mx = fx + cols / 2, my = fy + rows / 2;
          emitList.sort((p, q) => Math.hypot(p.x - mx, p.y - my) - Math.hypot(q.x - mx, q.y - my));
          emitList.length = MAX_EMITTERS;
        }
      }

      type Src = { x: number; y: number; r: number; s: number; c: number[]; h?: number; own?: boolean };
      const TORCH_LIGHT = [255, 238, 204];
      // [decompiled ConditionsEffectsHandler.UpdateCombinedLight] the player gives off light only
      // while holding an item with ActAsLightSourceWhenHeldInHand (or a glow condition). The torch's
      // handGlow is color (1, 0.93, 0.8), range 6 [data: TorchEntity.prefab]; it drives the player's
      // glow light: intensity flickering 0.65-0.75, 1.0 above the ground [data: Player.prefab]
      const holdingTorch = hotbar[selected] === "torch" && (inv.torch ?? 0) > 0;
      const handFl = 1 + Math.sin(clock * 9) * 0.04 + Math.sin(clock * 23) * 0.03;
      const srcs: Src[] = [
        // the Core's light, from its data: a point light 1.69 tiles south of the Core's middle,
        // range 5.5 tiles, color (0.31, 0.87, 1.0), flickering between 90% and 110%
        // [data: TheCore.prefab PugLight local (0, 1.952, -1.6875) under SRPivot: 1.952 tall]
        { x: 0.5, y: -2.5 + 1.69, h: 1.952, r: wakeNow?.range ?? 5.5, s: 1 + (wakeNow ? 0 : coreGlowNow) + Math.sin(clock * 5.3) * 0.06 + Math.sin(clock * 13.1) * 0.04, c: [79, 221, 255] },
      ];
      if (CREATIVE) srcs.length = 0;
      // a worn lantern's OrangeGlow: the glow light's range is the condition's value; the lights are
      // combined by the largest range [decompiled: ConditionsEffectsHandler.CombineLightSources]
      // [data: Global Objects (Main Manager) glowColors: OrangeGlow (45) = (1, 0.725, 0.412)]; each
      // source's colour is weighted by its range squared, then normalised [decompiled:
      // ConditionsEffectsHandler.CombineLightSources]
      // a glowing pet [data: glow colour as the lantern's]
      if (pet && PETS[pet.name].kind !== "buff" && petHas[PC.glow] && deathT <= 0) srcs.push({ x: pet.x, y: pet.y, h: 0.75, r: Math.max(2, petHas[PC.glow]), s: 1, c: [255, 185, 105] });
      const lightSrcs: [number[], number][] = [];
      if (holdingTorch) lightSrcs.push([[1, 0.93, 0.8], 6]);
      // what you wear, hold and ate: each glow condition adds up on its own
      {
        const shine: Record<string, number> = {}, inHand = heldUse(), ate = buffs.get("glow");
        for (const id of [...wornIds(), ...(inHand && HELD_GEAR[inHand] ? [inHand] : [])]) if (GLOW_OF[id]) shine[GLOW_OF[id][0]] = (shine[GLOW_OF[id][0]] ?? 0) + GLOW_OF[id][1];
        if (ate) shine[ate.tint ?? "BlueGlow"] = (shine[ate.tint ?? "BlueGlow"] ?? 0) + ate.value;
        for (const [n, r] of Object.entries(shine)) lightSrcs.push([GLOW_COLOR[n], r]);
      }
      if (lightSrcs.length) {
        let R = 0;
        for (const [, r] of lightSrcs) R = Math.max(R, r);
        let rad = [0, 0, 0];
        for (const [c, r] of lightSrcs) rad = rad.map((v, k) => v + c[k] * r * r);
        rad = rad.map((v) => v / (R * R));
        const mean = (rad[0] + rad[1] + rad[2]) * 0.333;
        if (mean > 1) { rad = rad.map((v) => v / mean); R *= mean; }
        if (R < 2) { rad = rad.map((v) => (v * R) / 2); R = 2; }
        if (R > 0)
          srcs.push({ x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE, r: R, s: 0.7 + (handFl - 1) * 0.71,
            c: rad.map((v) => Math.round(Math.min(1, v) * 255)) as [number, number, number], h: HELD_LIGHT_HEIGHT, own: true });
      }
      // [decompiled LarvaBossStatue.ManagedLateUpdate] a statue's light is on only while a boss item
      // sits in its slot (the Glurch Eye in Glurch's statue; the other bosses aren't in yet)
      for (const sl of statueLights) {
        if (!statueOn(sl.statue)) continue;
        const fl = 0.65 + Math.sin(clock * 5.1 + sl.x) * 0.03 + Math.sin(clock * 12.7 + sl.y) * 0.02;
        srcs.push({ x: sl.x, y: sl.y, r: 3, s: fl, c: [79, 221, 255], h: 0.75 });
      }
      for (const l of holderLights) srcs.push({ ...l, s: 0.7 });
      for (const p of pickups) if (legendary(p.item)) srcs.push({ x: p.x / TILE, y: p.y / TILE, h: 0.3, r: 2, s: 0.65, c: [255, 156, 0] }); // [data: DroppedItem PugLight]
      for (const tq of torchList) {
        // gentle flicker, different for each torch
        const fl = 1 + Math.sin(clock * 9 + tq.x * 1.7 + tq.y * 2.3) * 0.04 + Math.sin(clock * 23 + tq.x) * 0.03;
        // torch light from the torch's data: range 5 tiles, color (1, 0.93, 0.8), brightness
        // flickering between 0.5 and 0.65
        srcs.push({ x: tq.x + 0.5, y: tq.y + 0.5, r: LIGHT_TILES.get(tq.t) ?? 5, s: 0.575 + (fl - 1) * 1.07, c: TORCH_LIGHT });
      }
      for (const { x, y, t, l } of propLights) {
        let [lx, h, lz, r, lo, hi] = l, k = 1;
        if (GATES.has(t)) {
          const g = gates.get(`${x},${y}`); // [decompiled: WayPoint.SetGlow: light 0.05 to 0.75]
          if (g && t !== PORTAL) lo = hi = 0.05 + 0.7 * gateGlow(g);
          else if (!g || !isOn(g)) k = g ? charge(g) : 0;
        }
        if (ELEC_BY_TILE[t]) {
          // [decompiled: Lamp.ManagedLateUpdate] a lamp is as bright as its power, full at 11
          const c = elecConns.get(`${x},${1 - y}`);
          k = elecPowered.has(`${x},${y}`) ? (t === LAMP && c ? Math.min(1, Math.max(0, Math.max(...c.amount) - 1) / 10) : 1) : 0;
          // a siren's lights go round, 270 degrees a second [data: SirenLamp spinDegBySeconds; the game uses two spotlights:
          // approximation]
          if (t === SIREN) { const a = (clock * 270 * Math.PI) / 180, d = lx; lx = d * Math.cos(a); lz = d * Math.sin(a); }
        }
        if (k > 0) srcs.push({ x: x + 0.5 + lx, y: y + 0.5 - lz, h, r, s: flickerAt(clock, x * 7 + y * 13, lo, hi) * k, c: [l[6] * 255, l[7] * 255, l[8] * 255] });
      }
      { const g = coreGate(); if (g && isOn(g)) { const m = middle(g); srcs.push({ x: m.x, y: m.y, h: 0.5, r: 6, s: 0.05 + 0.7 * gateGlow(g), c: [0, 79, 221] }); } }
      // Ghorm's horn [data: CrystalPointLight colour (0, 0.49, 1), intensity 2, range 6]
      for (const b of bossList) { const l = b instanceof Ghorm ? b.light() : null; if (l) srcs.push({ x: l.x, y: l.y, h: l.h, r: 6, s: 2, c: [0, 125, 255] }); }
      for (const b of bossList) if (b.lights) srcs.push(...b.lights());
      for (const m of merchants) if (!m.seasonal) srcs.push(m.light());
      if (wakeNow?.light) srcs.push({ x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE, h: 0.9, r: wakeNow.light, s: 0.66, c: [79, 221, 255] }); // [data: SpawnEffect Light]
      // Malugaz's fires [data: FireTrap IndirectLightSprite emissive (1, 0.64, 0.1); approximation: a small light each]
      for (const b of bossList) if (b.id === "king" && b.sprites.length) srcs.push({ x: b.x, y: b.y - 1, h: 1, r: 6, s: 0.65, c: [134, 255, 194] }); // [data: its light]
    for (const b of bossList) if (b instanceof Malugaz) for (const f of b.fires) srcs.push({ x: f.x, y: f.y, h: 0.6, r: 2.5, s: 0.8 * Math.min(1, f.t * 2), c: [255, 163, 25] });
      // the light map holds 64: the nearest the middle of the screen
      if (srcs.length > 64) {
        const mx = (-world.x + app.screen.width / 2) / tilePx, my = (-world.y + app.screen.height / 2) / tilePx, d = (s: Src) => (s.own ? -1 : Math.hypot(s.x - mx, s.y - my) - s.r);
        srcs.sort((a, b) => d(a) - d(b));
        srcs.length = 64;
      }

      if (pug.ok) {
        // the game lights a 48 x 32 tile area centered on the camera [indirectLightSize]
        const ax = Math.floor((-world.x + app.screen.width / 2) / tilePx) - AREA_W / 2;
        const ay = Math.floor((-world.y + app.screen.height / 2) / tilePx) - AREA_H / 2;
        const m = (TILES_W - AREA_W) / 2;
        let k = 0, anyGlass = false;
        pugGlass.fill(0);
        for (let y = 0; y < TILES_H; y++)
          for (let x = 0; x < TILES_W; x++) {
            const tx = ax - m + x, ty = ay - m + y;
            const id = peekTile(tx, ty);
            const al = tileAlbedo(tx, ty);
            pugTiles[k] = al[0]; pugTiles[k + 1] = al[1]; pugTiles[k + 2] = al[2];
            // walls stand 2 tall, past the 0.95 blocker threshold; the Core is an object light passes
            pugTiles[k + 3] = id === GREAT_WALL ? (lowering < 0 || lowerLeft(lowering) > 0.5 ? TALL : 255) : isSolid(id) && id !== CORE ? 255 : 0;
            if (isGlass(id)) { anyGlass = true; pugGlass.set(lightTile(id, (dx, dy) => peekTile(tx + dx, ty + dy), wallNotCore), k); }
            k += 4;
          }
        const lights: PugLight[] = srcs.map((s) => ({ x: s.x, y: s.y, range: s.r, intensity: s.s, height: s.h ?? LIGHT_HEIGHT,
          color: [srgbToLinear(s.c[0] / 255), srgbToLinear(s.c[1] / 255), srgbToLinear(s.c[2] / 255)] }));
        // what stands on the floor darkens it through the ambient occlusion, which the game tests against the depth
        // buffer with the sprites in it. Torches, big roots and fences are left out [approximation]
        const standing: PugSprite[] = [];
        const stand = (s: Sprite | null | undefined, row: number, player = false) => {
          if (!s || s.destroyed || !s.visible || s.zIndex <= DEPTH_FLOOR + 1000 || s.blendMode === "add") return;
          const tx = s.texture, src = tx.source, image = src?.resource as TexImageSource | undefined;
          if (!image || tx === Texture.EMPTY || tx === Texture.WHITE) return;
          const w = (tx.width * Math.abs(s.scale.x)) / TILE, h = (tx.height * s.scale.y) / TILE, flip = s.scale.x < 0;
          const x = s.x / TILE - (flip ? 1 - s.anchor.x : s.anchor.x) * w, y = s.y / TILE - s.anchor.y * h;
          if (x > ax + AREA_W || y > ay + AREA_H || x + w < ax || y + h < ay) return;
          standing.push({ src, image, sw: src.pixelWidth, sh: src.pixelHeight, u: tx.frame.x, v: tx.frame.y, uw: tx.frame.width, vh: tx.frame.height, x, y, w, h, row, flip, player });
        };
        for (const c of chunks.values()) {
          if (!c.root || (c.cx + 1) * CHUNK < ax - 4 || c.cx * CHUNK > ax + AREA_W + 4 || (c.cy + 1) * CHUNK < ay - 4 || c.cy * CHUNK > ay + AREA_H + 8) continue;
          for (const [i, p] of c.props) {
            if (c.data[i] === ROOT || c.data[i] === FENCE) continue;
            stand(p, p.zIndex / TILE);
            for (const o of (p as EnvSprite).outlines ?? []) stand(o, p.zIndex / TILE);
          }
        }
        if (pet) stand(petSpr, pet.y);
        for (const l of larvae) { stand(l.spr, l.y / TILE); l.parts?.forEach((s) => stand(s, l.y / TILE)); l.segs?.forEach((s) => stand(s, s.zIndex / TILE)); }
        if (boss.active) stand(boss.spr, boss.y / TILE);
        for (const b of [...bossList, ...merchants]) for (const s of b.sprites) stand(s, s.zIndex / TILE);
        stand(coreTopSpr, coreTopSpr.zIndex / TILE);
        for (const st of statues) for (const b of st.body) stand(b, st.ty + 0.5);
        if (deathT <= 0) stand(playerSpr, playerSpr.zIndex / TILE, true);
        const oreQuads: PugQuad[] = [], boxes: number[][] = [];
        for (const c of chunks.values()) {
          if (!c.root || (c.cx + 1) * CHUNK < ax - 1 || c.cx * CHUNK > ax + AREA_W + 1 || (c.cy + 1) * CHUNK < ay - 1 || c.cy * CHUNK > ay + AREA_H + 2) continue;
          for (const [i, bs] of c.boxes) {
            const at = `${c.cx * CHUNK + (i % CHUNK)},${c.cy * CHUNK + Math.floor(i / CHUNK)}`;
            // an open door or powered gate lets light through [approximation: a gate's slide isn't followed]
            if (!(c.data[i] === WOODDOOR && doorOpen.has(at)) && !(ELEC_GATES.has(c.data[i]) && elecPowered.has(at))) boxes.push(...bs);
          }
          for (const m of c.oreTops.values()) { const q = meshQuad(m, { x: 0, y: 0 }, m.zIndex / TILE, true); if (q) oreQuads.push(q); }
          for (const m of (c.ore?.children ?? []) as MeshSimple[]) { const q = meshQuad(m, c.root, (c.root.y + m.y) / TILE + 0.5); if (q) oreQuads.push(q); }
        }
        pug.bounces = prefs.light > 1 ? 2 : 1;
        pug.aoRadius = prefs.ao / 2;
        // object shadows: High, cast by the light; Low, plain dark patches; Off, none [decompiled: UpdateLightTracingSettings]
        const shades = collectShadows(prefs.shadows !== 1, ax, ay);
        pug.render(pugTiles, [ax, ay], lights, emitList, standing, prefs.shadows === 2 ? shades : [], oreQuads, [(P.x + P.w / 2) / TILE, (P.y + P.h / 2) / TILE], boxes, anyGlass ? pugGlass : null);
        pugTex.source.update();
        // where the lit area lands on screen, for the composite
        const g0 = world.toGlobal({ x: ax * TILE, y: ay * TILE });
        const u = litUniforms.uniforms.uLightRect as Float32Array;
        u[0] = g0.x; u[1] = g0.y; u[2] = AREA_W * TILE * world.scale.x; u[3] = AREA_H * TILE * world.scale.y;
        // filterArea is in litLayer's local space (Pixi applies its world transform), so map the screen into it
        {
          const a = litLayer.toLocal({ x: 0, y: 0 }), b = litLayer.toLocal({ x: app.screen.width, y: app.screen.height });
          const fa = litLayer.filterArea ?? (litLayer.filterArea = new Rectangle());
          fa.x = a.x; fa.y = a.y; fa.width = b.x - a.x; fa.height = b.y - a.y;
        }
        if (litLayer.filters !== litFilters) litLayer.filters = litFilters;
        lightSprite.visible = false;
      } else {

      // Each sample adds up the light reaching it: brightness falls off smoothly to zero at a
      // light's range, and each light keeps its own color. The result multiplies the scene.
      // Walls block light: a wall with walls on all four sides gets none (so no light shows through
      // the gaps between blocks), and a light stops at the first wall between it and the sample.
      const data = L.img.data;
      const gw = cols + 2, gh = rows + 2, gx0 = fx - 1, gy0 = fy - 1;
      const solid = new Uint8Array(gw * gh);
      // the Core is an object, not rock: light passes over it and it is lit like the floor
      const blocksLight = (id: number) => isSolid(id) && id !== CORE;
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) solid[y * gw + x] = blocksLight(peekTile(gx0 + x, gy0 + y)) ? 1 : 0;
      const solidAt = (x: number, y: number) => {
        const ix = x - gx0, iy = y - gy0;
        return ix < 0 || iy < 0 || ix >= gw || iy >= gh ? blocksLight(peekTile(x, y)) : solid[iy * gw + ix] === 1;
      };
      // true when nothing solid lies between the light and the sample (the sample's own wall
      // tile doesn't count, so the faces of walls still catch light)
      const clear = (sx: number, sy: number, tx: number, ty: number, ownX: number, ownY: number) => {
        const dx = tx - sx, dy = ty - sy, n = Math.ceil(Math.hypot(dx, dy) * 2);
        for (let q = 1; q < n; q++) {
          const cx = Math.floor(sx + (dx * q) / n), cy = Math.floor(sy + (dy * q) / n);
          if ((cx !== ownX || cy !== ownY) && solidAt(cx, cy)) return false;
        }
        return true;
      };
      let k = 0;
      for (let j = 0; j < L.rows; j++) {
        const row = fy + (j + 0.5) / LIGHT_SUB;
        for (let i = 0; i < L.cols; i++) {
          const tx = fx + (i + 0.5) / LIGHT_SUB, gx = Math.floor(tx), gy = Math.floor(row);
          const ty = peekTile(gx, gy + 1) === GREAT_WALL || peekTile(gx, gy + 2) === GREAT_WALL ? row + 1 : row; // (two tiles high, see pugLighting.ts)
          let r = LIGHT_AMBIENT, g = LIGHT_AMBIENT, b = LIGHT_AMBIENT;
          const ownX = Math.floor(tx), ownY = Math.floor(ty);
          const inWall = solidAt(ownX, ownY);
          const buried = inWall && solidAt(ownX + 1, ownY) && solidAt(ownX - 1, ownY) && solidAt(ownX, ownY + 1) && solidAt(ownX, ownY - 1);
          if (!buried) for (const s of srcs) {
            const ddx = tx - s.x, ddy = ty - s.y;
            const d2 = ddx * ddx + ddy * ddy;
            if (d2 < s.r * s.r && clear(s.x, s.y, tx, ty, ownX, ownY)) {
              // [PugRP/Deferred light pass, disassembled from the installed game] light =
              // color.linear * intensity * falloffCurve(dist / range) * saturate(N.L); physical
              // attenuation is off in PugRP.asset. The floor's normal points up and the light sits
              // LIGHT_HEIGHT above it, so N.L = h / sqrt(h^2 + d^2).
              const d = Math.sqrt(d2), h = s.h ?? LIGHT_HEIGHT;
              const w = INDIRECT_GAIN * s.s * lightFalloff(d / s.r) * (h / Math.sqrt(h * h + d2));
              r += srgbToLinear(s.c[0] / 255) * w;
              g += srgbToLinear(s.c[1] / 255) * w;
              b += srgbToLinear(s.c[2] / 255) * w;
            }
          }
          // lighting is summed in linear color, tonemapped, and stored as the sRGB factor that
          // multiplies the (sRGB) scene
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          data[k] = Math.round(lightToMap(r, lum) * 255);
          data[k + 1] = Math.round(lightToMap(g, lum) * 255);
          data[k + 2] = Math.round(lightToMap(b, lum) * 255);
          data[k + 3] = 255;
          k += 4;
        }
      }
      L.ctx.putImageData(L.img, 0, 0);
      L.tex.source.update();
      lightSprite.position.set(fx * TILE, fy * TILE);
      }
      // each torch's orange glow, added on top of the light map [data: Torch prefab > Glow]
      torchGlowGfx.clear();
      const glow = ui.torchGlow?.parts[4];
      let gi = 0;
      if (glow) {
        const gs = 256 * 0.3;
        const nextG = (blend: "add" | "normal") => {
          let g = glowPool[gi++];
          if (!g) { g = new Graphics(); glowPool.push(g); glowScene.addChild(g); }
          g.clear(); g.blendMode = blend; g.visible = true;
          return g;
        };
        const jobs: { x: number; y: number; row: number; k: number }[] = [];
        // [data: Torch.prefab] the glow sits 0.25 tile (0.3125 up, 0.0525 back) over the flame, wherever the side of a wall puts it
        for (const tq of torchList)
          jobs.push({ x: (tq.x + 0.5 + (PROPS[tq.t]?.x ?? 0)) * TILE, y: (tq.y + 0.5) * TILE - (PROPS[tq.t] ? PROPS[tq.t].y + PROPS[tq.t].z + 0.26 : 0.625) * TILE, row: tq.y, k: 1 + Math.sin(clock * 9 + tq.x * 1.7 + tq.y * 2.3) * 0.04 });
        if (holdingTorch && heldSpr.visible) jobs.push({ x: heldSpr.x, y: heldSpr.y - 0.625 * TILE, row: Math.floor(P.y / TILE), k: 1 });
        jobs.sort((a, b) => a.row - b.row);
        for (const j of jobs) {
          texA(nextG("add"), glow, 0xff9400, 0.784 * j.k, Math.round(j.x - gs / 2), Math.round(j.y - gs / 2), gs, gs);
          // walls south of the torch: their top (covering the row north of them) and their front face
          const o = nextG("normal");
          const cx = Math.floor(j.x / TILE);
          for (let ty = j.row + 1; ty <= j.row + 4; ty++)
            for (let tx = cx - 3; tx <= cx + 3; tx++) {
              if (!isWallTile(tileAt(tx, ty))) continue;
              o.poly(Array.from(wallTopVerts(tx, ty, tx * TILE, ty * TILE))).fill(0x000000);
              if (!isWallTile(tileAt(tx, ty + 1))) o.poly(Array.from(faceVerts(tx, ty), (p, i) => p + (i % 2 ? ty : tx) * TILE)).fill(0x000000);
            }
        }
      }
      for (let i = gi; i < glowPool.length; i++) glowPool[i].visible = false;
      const gw = cols * TILE, gh = rows * TILE;
      if (!glowRT || glowRT.width !== gw || glowRT.height !== gh) { glowRT?.destroy(true); glowRT = RenderTexture.create({ width: gw, height: gh }); glowRTSpr.texture = glowRT; }
      glowScene.position.set(-fx * TILE, -fy * TILE);
      app.renderer.render({ container: glowScene, target: glowRT, clear: true, clearColor: [0, 0, 0, 0] });
      glowRTSpr.position.set(fx * TILE, fy * TILE);
      if (prefs.reflections) drawMirror(fx * TILE, fy * TILE, gw, gh);
      else if (mirrorRT) { water?.setMirror(Texture.EMPTY, 0, 0); mirrorRT.destroy(true); mirrorRT = null; }
      // Fireflies [data: environment rule Slime/YellowFirefly 1.2% of floor; Firefly.prefab: a
      // particle system (6 particles a second, 5 s life, from a cone of radius 1 tile) in the yellow
      // firefly's particleColor (0.898, 0.656, 0.224), its lights module off]. They glow without
      // lighting anything. How the particles drift is [guess]: a slow wander around the swarm.
      fireflyScan -= dt;
      if (fireflyScan <= 0) {
        fireflyScan = 1;
        fireflyList = [];
        for (let ty = fy - 4; ty < fy + rows + 4; ty++)
          for (let tx = fx - 4; tx < fx + cols + 4; tx++)
            { const id = envMarkerAt(tx, ty); if (id && (FIREFLIES.has(id) && peekTile(tx, ty) === AIR || (id === ENV_FISH || id === ENV_JELLYFISH) && peekTile(tx, ty) === WATER)) fireflyList.push({ x: tx, y: ty, id }); }
        for (const [k, j] of jellies) if (!fireflyList.some((f) => f.id === ENV_JELLYFISH && `${f.x},${f.y}` === k)) { j.spr.destroy(); jellies.delete(k); }
      }
      for (const ff of fireflyList) {
        const seed = ff.x * 7.13 + ff.y * 3.71;
        // A fish shoal: its fish, rings and glints are particle systems (see shoalLoops)
        if (ff.id === ENV_FISH) {
          // the shoal stirs the water in its middle every 0.5 to 4 s, 0.25 wide and 0.25 high [decompiled: FishShoal]
          const bk = `${ff.x},${ff.y}`, bob = shoalBob.get(bk);
          if (bob === undefined || clock > bob) {
            if (bob !== undefined) ripple((ff.x + 0.5) * TILE, (ff.y + 0.5) * TILE, 0.25, 0.25);
            shoalBob.set(bk, clock + 0.5 + Math.random() * 3.5);
          }
          continue;
        }
        // A jelly fish: it hangs 1 to 2.8 tiles down and drifts half a tile up and down from there at 0.15 tiles a second, fainter
        // the deeper it is [decompiled: JellyFish; approximation: its glow is one soft spot, the water over it only fades it]
        if (ff.id === ENV_JELLYFISH) {
          const jk = `${ff.x},${ff.y}`;
          let j = jellies.get(jk);
          if (!j) {
            const tx = envTex[rnd(ff.x * 3 + 1, ff.y * 5 + 2) < 0.5 ? "jellyfish.png" : "jellyfish_2.png"];
            if (!tx) continue;
            const h = -2.8 + Math.random() * 1.8, spr = new Sprite(tx);
            spr.anchor.set(0.5); spr.zIndex = -1e6; entityLayer.addChild(spr);
            jellies.set(jk, (j = { spr, start: h, from: h, to: h, t: 0, dur: 0 }));
          }
          if ((j.t += dt) >= j.dur) { j.from = j.to; j.to = j.start - 0.5 + Math.random(); j.dur = Math.max(0.05, Math.abs(j.to - j.from) / 0.15); j.t = 0; }
          const h = j.from + ((j.to - j.from) * j.t) / j.dur, near = 1 - Math.min(1, Math.max(0, -h / 3)), down = 0.5 - h;
          // (seen past the water's edge, the ground hides it)
          j.spr.visible = peekTile(ff.x, Math.floor(ff.y + 0.5 + down)) === WATER;
          if (!j.spr.visible) continue;
          const jx = Math.round((ff.x + 0.5) * TILE), jy = Math.round((ff.y + 0.5 + down) * TILE), R = near * 1.5 * TILE;
          j.spr.position.set(jx, jy); j.spr.alpha = 0.15 + near * 0.85;
          texA(torchGlowGfx, j.spr.texture, 0xffffff, near * 0.5, jx - Math.floor(j.spr.width / 2), jy - Math.floor(j.spr.height / 2), j.spr.width, j.spr.height);
          if (glow && R > 1) texA(torchGlowGfx, glow, 0x52a1cc, 0.35 * near, jx - R, jy - R, R * 2, R * 2);
          continue;
        }
        const [glowCol, dotCol] = FLY_COLORS[ff.id - 3500];
        // the swarm itself drifts around its spot
        const sx = (ff.x + 0.5 + Math.sin(clock * 0.31 + seed) * 0.8) * TILE, sy = (ff.y + 0.5 + Math.cos(clock * 0.27 + seed * 1.3) * 0.6) * TILE;
        for (let i = 0; i < 30; i++) {
          const age = (clock + i * (5 / 30) + seed) % 5, life = age / 5;
          const born = Math.floor((clock + i * (5 / 30) + seed) / 5);
          const r0 = rnd(i * 13 + born, Math.floor(seed * 10)), r1 = rnd(born * 7 + 3, i + 91);
          const a = r0 * Math.PI * 2, d = Math.sqrt(r1) * TILE;
          const px = sx + Math.cos(a) * d + Math.sin(age * 1.7 + i) * 3, py = sy + Math.sin(a) * d * 0.7 + Math.cos(age * 1.3 + i) * 2 - age * 1.5;
          const alpha = Math.sin(Math.PI * life) * (0.6 + 0.4 * Math.sin(clock * 6 + i * 2.1));
          if (alpha <= 0.02) continue;
          if (glow) texA(torchGlowGfx, glow, glowCol, 0.35 * alpha, Math.round(px - 4), Math.round(py - 4), 8, 8);
          torchGlowGfx.rect(Math.round(px), Math.round(py), 1, 1).fill({ color: dotCol, alpha });
        }
      }
      glowSprite.position.set(fx * TILE, fy * TILE);
      // ceiling holes in view (a beam reaches 9 tiles up, so look further down too), looked up twice a second
      beamScan -= dt;
      if (sunBeams && beamScan <= 0) {
        beamScan = 0.5;
        beamHoles = [];
        const open = (x: number, y: number) => !isSolid(peekTile(x, y)) && roofOpen(x, y);
        for (let ty = fy - 2; ty < fy + rows + 11; ty++)
          for (let tx = fx - 2; tx < fx + cols + 2; tx++)
            if (open(tx, ty)) beamHoles.push({ x: tx, y: ty, left: open(tx - 1, ty), right: open(tx + 1, ty), wallBelow: isSolid(peekTile(tx, ty + 1)) });
      }
      sunBeams?.update(beamHoles, clock);
    } else if (sunBeams) sunBeams.mesh.visible = false;

    // Overlay: mining progress and hover box (in world space)
    overlay.clear();
    // Cracks on every damaged wall, from the wall's own biome template. They lie on the wall's top
    // [data: tileset_main layer 6 (tile 128): TOP face, offset 0, padding 0.005, so 1.005 up;
    // skewInTopVertices 1 and wall adjacency (overrideTileTypeForMeshAdjustments 35) like the wall top,
    // layer 3], so each crack is a quad with the wall top's own corners.
    const seenCracks = new Set<string>();
    for (const [key, wd] of wallDamage) {
      const [tx, ty] = key.split(",").map(Number);
      const id = peekTile(tx, ty);
      if (!isSolid(id) || id === CORE) continue;
      const lvl = crackLevel(1 - wd.dmg / (WALL_HP[id] ?? 135));
      const tex = crackTex[wallSetOf(id)]?.[lvl - 1];
      if (!(lvl > 0 && tex)) continue;
      seenCracks.add(key);
      let m = crackMeshes.get(key);
      if (!m) {
        m = stillMesh({ texture: tex, vertices: wallTopVerts(tx, ty, tx * TILE, ty * TILE), uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
        // the crack is a tile layer drawn with the walls' own lit material [decompiled: TileCrackSystem sets a wallCrack
        // tile in the map], so it sits just over its wall's top in the depth layer and gets the same light
        m.zIndex = depthOfTile(ty) + 0.001;
        depthLayer!.addChild(m);
        crackMeshes.set(key, m);
      }
      m.texture = tex;
      m.vertices = wobbleTopVerts(tx, ty, wallTopVerts(tx, ty, tx * TILE, ty * TILE));
    }
    for (const [key, m] of crackMeshes) if (!seenCracks.has(key)) { m.destroy(); crackMeshes.delete(key); }
    if (!overPanel) {
      // Holding something you place: the game's placement cursor, blue where it can go and red where
      // it can't, inside its 1.375-tile padding frame [data: PlaceObjectSlot]. Otherwise the tile
      // cursor uses the selection border sprite, reddened when out of reach.
      const hid = held();
      const lays = canLay(hid, htx, hty);
      const hung = hangSpot(hid, htx, hty);
      const paints = PAINT_BRUSH[hid ?? ""] !== undefined;
      // which way a thing that can be turned will go: its own picture, faint, at the mouse [approximation of the game's
      // cursor_placement sprites]
      const turns = hid && TURNS.has(ITEM_TO_TILE[hid]) ? (placeDir % 2 ? SIDEWAYS[ITEM_TO_TILE[hid]] : undefined) ?? ITEM_TO_TILE[hid] : undefined;
      const turnTiles = hid ? DIR_TILES[hid] : undefined, turnTile = turns ?? turnTiles?.[placeDir % turnTiles.length], ghostKey = (turnTile ?? 0) * 4 + (turns ? placeDir % 4 : 0);
      ghostSpr.visible = turnTile !== undefined && inReach && openUnder(htx, hty) && !uiOpenNow();
      ghostSpr.scale.x = 1; // (a mirrored one is set below)
      if (ghostSpr.visible && ghostOf !== ghostKey) {
        ghostOf = ghostKey;
        const bedWay = upright(turns ?? AIR) === BED ? BED_LIE[(placeDir + 2) % 4] : null;
        const base = bedWay ? { ...PROPS[GLASS_BENCH], x: placeDir % 2 ? 0.5 : 0, y: 0, z: -0.5, files: [`bedPillow${bedWay.pic}.png`], pivots: [[0.5, 0]] as [number, number][], frames: 1, rect: undefined, parts: undefined } : turns && TURN_ART[turns] ? ONE_PIC[turns] ? { ...PROPS[GLASS_BENCH], x: ((ENV_SIZE[turns]?.[0] ?? 1) - 1) / 2, y: 0, z: -0.5, files: [ONE_PIC[turns]], pivots: [[0.5, 0]] as [number, number][], frames: 1, rect: undefined, parts: undefined } : PROPS[turns] : null;
        const seen = base ? sideArt(turns!, base.files[0], (placeDir + 2) % 4) : null;
        ghostFlip = !!seen?.flip || !!bedWay && bedWay.flip < 0;
        const p = base ? { ...base, files: [seen?.file ?? base.files[0]], pivots: seen ? [seen.pivot] : base.pivots } : turns ? { ...PROPS[turns], files: [faceFile(MACHINE_ART[turns].off, (placeDir + 2) % 4)], frames: 1, rect: undefined }
          : TURRET_TILES.has(turnTile!) ? { ...PROPS[turnTile!], ...ENV_VIEW[turnTile!].parts[0], pivots: [[0.5, 0.5]] as [number, number][], frames: 1 } : PROPS[turnTile!], ad = ARM_TILES.get(turnTile!), arm = ad === undefined ? null : FARM_ARM_TILES.has(turnTile!) ? farmPose(ad, ad, false, false, 9).sheet : armPose(ad, false, 9).sheet;
        const b = arm ? fxTex[arm.file] : envTex[p.files[0]] ?? fxTex[p.files[0]] ?? (base && turns ? propTex[turns] : undefined), r = arm ? undefined : p.rect;
        const w = r ? r[2] : b ? Math.floor(b.width / (arm ? 1 : p.frames ?? 1)) : 1, h = r ? r[3] : b?.height ?? 1;
        ghostSpr.texture = b ? new Texture({ source: b.source, frame: new Rectangle(b.frame.x + (r ? r[0] : 0), b.frame.y + (r ? b.height - r[1] - r[3] : 0), w, h) }) : Texture.EMPTY;
        const [ax, ay] = arm ? (FARM_ARM_TILES.has(turnTile!) ? FARM_ARM_AT : ARM_AT) : [p.x, p.y + p.z], pv = arm ? arm.pivot : p.pivots?.[0] ?? [0.5, 0.5];
        ghostAt = [ax * TILE + (ghostFlip ? pv[0] : -pv[0]) * w, -ay * TILE - (1 - pv[1]) * h];
      }
      if (ghostSpr.visible && ghostFlip) ghostSpr.scale.x = -1;
      if (ghostSpr.visible) ghostSpr.position.set((htx + 0.5) * TILE + ghostAt[0], (hty + 0.5) * TILE + ghostAt[1]);
      const placing = !!hid && (paints || lays !== null || !!HANG_TILES[hid] || ITEM_TO_TILE[hid] !== undefined || SEED_PLANT[hid] !== undefined || (!!BOMBS[hid] && !BOMBS[hid].thrown));
      if (hid === "roofingtool" && ui.placeGood) {
        const [ax, ay] = roofArea(), n = roofSize * TILE, pad = n + 0.375 * TILE, ok = inReach && !!roofChange();
        drawNine(overlay, ok ? "placeGood" : "placeBad", ax * TILE, ay * TILE, n, n, 1);
        drawNine(overlay, ok ? "placePadGood" : "placePadBad", ax * TILE + n / 2 - pad / 2, ay * TILE + n / 2 - pad / 2, pad, pad, 1);
      } else if (hid && (AREA_TOOLS[hid] || hid === BUCKET || BUCKET_WATER[hid] !== undefined) && ui.placeGood) {
        const a = AREA_TOOLS[hid] ? areaOf(hid) : { n: 1, x0: htx, y0: hty }, n = a.n * TILE, pad = n + 0.375 * TILE;
        const ok = inReach && (AREA_TOOLS[hid] ? areaWork(hid).length > 0 : bucketOk(hid, htx, hty));
        drawNine(overlay, ok ? "placeGood" : "placeBad", a.x0 * TILE, a.y0 * TILE, n, n, 1);
        drawNine(overlay, ok ? "placePadGood" : "placePadBad", a.x0 * TILE + n / 2 - pad / 2, a.y0 * TILE + n / 2 - pad / 2, pad, pad, 1);
      } else if (placing && ui.placeGood && bigPlace(hid)) {
        const b = bigPlace(hid)!, ok = inReach && b.ok, [w, h] = b.size.map((v) => v * TILE), pad = 0.375 * TILE;
        const x = b.tiles[0][0] * TILE, y = (b.tiles[0][1] + 1) * TILE - h;
        drawNine(overlay, ok ? "placeGood" : "placeBad", x, y, w, h, 1);
        drawNine(overlay, ok ? "placePadGood" : "placePadBad", x - pad / 2, y - pad / 2, w + pad, h + pad, 1);
      } else if (placing && ui.placeGood) {
        const k = `${htx},${hty}`, cx = hung?.x ?? htx, cy = hung?.y ?? hty;
        const ok = inReach && (paints ? paintable(htx, hty) : hung ? hung.ok : groundOf(hid) >= 0 && isPit(tileHere) ? GROUND_ITEM.includes(hid!) || !isBridge(floors.get(k)) : GROUND_ITEM.includes(hid!) ? false : DOOR_ITEMS[hid!] && doorWay(hid!, htx, hty, 0) < 0 ? false : lays !== null ? lays : ITEM_TO_TILE[hid!] === undefined && HANG_TILES[hid!] ? false : SEED_PLANT[hid!] !== undefined ? tileHere === AIR && tilled.has(k) && !crops.has(k) : (tileHere === AIR || (isHung(tileHere) && ITEM_TO_TILE[hid!] !== undefined && !noneUnder(ITEM_TO_TILE[hid!]))) && !graveAt(htx, hty));
        drawNine(overlay, ok ? "placeGood" : "placeBad", cx * TILE, cy * TILE, TILE, TILE, 1);
        const pad = 1.375 * TILE;
        drawNine(overlay, ok ? "placePadGood" : "placePadBad", (cx + 0.5) * TILE - pad / 2, (cy + 0.5) * TILE - pad / 2, pad, pad, 1);
      } else drawNine(overlay, "selectMarker", htx * TILE, hty * TILE, TILE, TILE, 1, inReach ? 0xffffff : 0xff6060);
    }

    // ----- Minimap -----
    mini.visible = prefs.minimap && !invOpen && !craftOpen; // [decompiled: MapUI: not while any inventory is showing]
    miniTimer -= dt;
    if (miniTimer <= 0) {
      miniTimer = 0.3;
      const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
      const pcx2 = Math.floor(ptx / MINI_TILES), pcy2 = Math.floor(pty / MINI_TILES);
      if (!mapFilled) { mapFilled = true; for (const c of explored) worldMap.touch(c); }
      // what is around you is uncovered, and two rows of it at a time looked at again (you dig and build)
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          // [decompiled: MapUpdateSystem DISTANCE_TO_UPDATE_MAP 7; approximation: whole cells, and dark tiles too (the game leaves those out)]
          if (Math.hypot((pcx2 + dx + 0.5) * MINI_TILES - ptx, (pcy2 + dy + 0.5) * MINI_TILES - pty) > 8.5) continue;
          const c = `${pcx2 + dx},${pcy2 + dy}`;
          if (!explored.has(c) || !worldMap.has(c)) { explored.add(c); worldMap.touch(c); } else if ((dy + 3) % 4 === mapRow) worldMap.touch(c);
        }
      mapRow = (mapRow + 1) % 4;
      const mx = app.screen.width - MINI_W - 40, my = 60;
      mini.clear();
      // frame the map with the game's panel border
      drawNine(mini, "invPanel", mx - 6, my - 6, MINI_W + 12, MINI_H + 12, 1);
      mini.rect(mx, my, MINI_W, MINI_H).fill(0x000000);
      const x0 = ptx - Math.floor(miniView.w / 2), y0 = pty - Math.floor(miniView.h / 2);
      miniView.draw(worldMap, x0, y0, 4);
      mini.texture(miniView.tex, 0xffffff, mx, my, MINI_W, MINI_H);
      // where a tile is on it, if a mark of that size fits
      const onMini = (x: number, y: number, pad: number) => {
        const sx = (x - x0) * MINI_PX, sy = (y - y0) * MINI_PX;
        return sx >= pad && sy >= pad && sx <= MINI_W - pad && sy <= MINI_H - pad ? { x: mx + sx, y: my + sy } : null;
      };
      // the Core (blue) and you (green)
      const coreM = CREATIVE ? null : onMini(0.5, -2.5, 3);
      if (coreM) mini.rect(coreM.x - 3, coreM.y - 3, 6, 6).fill(0x58b8ff);
      for (const b of mapPins()) {
        const m = onMini(b.x, b.y, 5);
        if (m && !pinIcon(mini, b.id, m.x, m.y, false)) mini.rect(m.x - 3, m.y - 3, 6, 6).fill(b.color);
      }
      for (const g of gates.values()) if (isOn(g)) {
        const q = middle(g), m = onMini(q.x, q.y, 4);
        if (m) gateIcon(mini, g, m.x, m.y, false);
      }
      mini.rect(mx + MINI_W / 2 - 1, my + MINI_H / 2 - 1, 5, 5).fill(0x6dff6d);
    }

    // ----- Full map -----
    bigMap.visible = mapOpen;
    if (mapTitle.text !== (pad.on ? "Map" : "Map   (drag to move, wheel to zoom, M or Esc to close)")) mapTitle.text = pad.on ? "Map" : "Map   (drag to move, wheel to zoom, M or Esc to close)";
    mapTitle.visible = mapOpen;
    if (mapOpen) {
      { const over = gateAt(mouse.x, mouse.y); if (over !== gateHover) { gateHover = over; mapTimer = 0; } }
      mapTimer -= dt;
      if (mapTimer <= 0) {
        mapTimer = 0.5;
        const W = app.screen.width, Hh = app.screen.height, cell = mapCell();
        const pcx3 = Math.floor((P.x + P.w / 2) / TILE / MINI_TILES) + mapView.x, pcy3 = Math.floor((P.y + P.h / 2) / TILE / MINI_TILES) + mapView.y;
        bigMap.clear();
        bigMap.rect(0, 0, W, Hh).fill({ color: 0x0b0806, alpha: 0.94 });
        const s = cell / MINI_TILES, vx = W / 2 - pcx3 * cell, vy = Hh / 2 - pcy3 * cell;
        const seen = worldMap.show(-vx / s, -vy / s, (W - vx) / s, (Hh - vy) / s, 8);
        for (const p of seen.list) bigMap.texture(p.tex, 0xffffff, vx + p.x * s, vy + p.y * s, PIECE * s, PIECE * s);
        if (!seen.done) mapTimer = 0;
        const csx = W / 2 + (0 - pcx3) * cell, csy = Hh / 2 + (-1 - pcy3) * cell;
        bigMap.rect(csx - 3, csy - 3, 8, 8).fill(0x58b8ff);
        // what the scanners found; one off the map sits at its edge
        for (const b of mapPins()) {
          const sx = Math.max(16, Math.min(W - 16, W / 2 + (b.x / MINI_TILES - pcx3) * cell)), sy = Math.max(16, Math.min(Hh - 16, Hh / 2 + (b.y / MINI_TILES - pcy3) * cell));
          if (!pinIcon(bigMap, b.id, sx, sy, true)) bigMap.circle(sx, sy, 6).fill(b.color).stroke({ color: 0x2a0a06, width: 2 });
          if (fonts.small) { const h = textWidth(fonts.small, b.name) / 2 + 4; drawText(bigMap, fonts.small, b.name, Math.max(h, Math.min(W - h, sx)), sy + 32 > Hh ? sy - 28 : sy + 18, 1, 0xffd0c0, 0.5, 0); }
        }
        // the waypoints and portals that work
        gateSpots = [...gates.values()].filter(isOn).map((g) => { const m = middle(g); return { g, x: Math.max(14, Math.min(W - 14, W / 2 + (m.x / MINI_TILES - pcx3) * cell)), y: Math.max(14, Math.min(Hh - 14, Hh / 2 + (m.y / MINI_TILES - pcy3) * cell)) }; });
        for (const s of gateSpots) gateIcon(bigMap, s.g, s.x, s.y, true);
        bigMap.rect(W / 2 - mapView.x * cell - 3, Hh / 2 - mapView.y * cell - 3, 7, 7).fill(0x6dff6d);
        const at = gateSpots.find((s) => s.g === gateHover);
        if (at && fonts.small) {
          const lines = [at.g.kind === "portal" ? "Portal" : at.g.kind === "core" ? "The Core's waypoint" : "Waypoint", gateHint(at.g)], f = fonts.small, w = Math.max(...lines.map((l) => textWidth(f, l))) + 12;
          const x = Math.max(4, Math.min(W - w - 4, at.x - w / 2)), y = at.y + 46 > Hh ? at.y - 46 : at.y + 14;
          bigMap.rect(x, y, w, 30).fill({ color: 0x0b0806, alpha: 0.95 }).stroke({ color: 0x3f6fb8, width: 1 });
          lines.forEach((l, i) => drawText(bigMap, f, l, x + 6, y + 4 + i * 12, 1, i ? 0xa8b4c8 : 0xffffff, 0, 0));
        }
      }
      mapTitle.position.set(20, 20);
    }

    // ----- HUD (screen space) -----
    hud.clear();
    uiTextGfx.clear();
    countUsed = 0;
    const K = uiK(), U = uiU();
    // Health and food bars, placed and sized like the game's PlayerHealthBar and HungerBar
    {
      const Hh = L.health, Fh = L.hunger;
      const hr = stats.hp / maxHp(), fr = stats.hunger / MAX_HUNGER;
      const frame = ubox(Hh.x, Hh.y, Hh.frameW, Hh.frameH);
      if (drawNine(hud, "hpFrame", frame.x, frame.y, frame.w, frame.h, K)) {
        const fw = Math.round(Hh.fillW * U * Math.max(0, Math.min(1, hr))), fh = Math.round(Hh.fillH * U);
        const fx = ux(Hh.x - Hh.fillW / 2), fy = uy(Hh.y) - Math.round(fh / 2);
        if (fw > 0) drawNine(hud, "hpFill", fx, fy, fw, fh, K);
        if (fw > 0 && barT > 0) hud.rect(fx, fy, fw, fh).fill({ color: 0xffffff, alpha: barT / 0.15 });
        const div = ui.divider?.parts[4];
        if (div)
          for (let q = 1; q < 4; q++) {
            const dx = Math.round(Hh.fillW * U * (q / 4));
            if (dx < fw) hud.texture(div, 0xffffff, fx + dx, fy, K, fh);
          }
        const br = barrier / Math.max(1, maxBarrier());
        if (barrier > 0) { const bb = ubox(Hh.x, Hh.y, 6.4, 0.505); drawNine(hud, br < 1 ? "barrierPart" : "barrierBar", bb.x, bb.y, Math.round(bb.w * Math.min(1, br)), bb.h, K); }
        // the mana bar, while it matters [decompiled: ShouldShowManaBar]
        manaShown = !!WEAPONS[held() ?? ""]?.mana || maxMana() !== MANA.base || gearStat("manaRegen") !== 0 || mana < maxMana() || !!TOMES[held() ?? ""];
        const down = manaShown ? L.mana.hungerDrop : 0;
        if (manaShown) {
          const M = L.mana, mf = ubox(M.x, M.y, M.frameW, M.frameH), mh = Math.round(M.fillH * U);
          // (shorter by what your minions keep back [decompiled: PlayerManaBarUI])
          drawNine(hud, "hungerFrame", mf.x, mf.y, Math.max(6 * K, Math.round(mf.w * Math.min(1, manaCap() / maxMana()))), mf.h, K);
          if (minions.length) {
            // [data: MinionCountUI: the icon and "1 / 1"]
            const mi = ui.minionIcon?.parts[4], ix = ux(-13.6875), iy = uy(5.0625), mt = fonts.boldSmall;
            if (mi) hud.texture(mi, 0xffffff, ix - 6 * K, iy - 4 * K, 12 * K, 8 * K);
            if (mt) drawText(uiTextGfx, mt, `${minions.length} / ${maxMinions()}`, ix + 10 * K, iy, K, 0xffffff, 0, 0.5, 0x000000);
          }
          const mw = Math.round(M.fillW * U * Math.max(0, Math.min(1, mana / maxMana()))), mx = ux(M.x - M.fillW / 2), my = uy(M.y) - Math.round(mh / 2);
          if (mw > 0) drawNine(hud, "castFill", mx, my, mw, mh, K, manaCastT > 0 ? 0xe6e6e6 : 0xffffff);
          const md = ui.manaDivider?.parts[4];
          if (md) for (let q = 1; q < 4; q++) { const dx = Math.round(M.fillW * U * (q / 4)); if (dx < mw) hud.texture(md, 0xffffff, mx + dx, my, K, mh); }
        }
        const ff = ubox(Fh.x, Fh.y - down + Fh.frameDy, Fh.frameW, Fh.frameH);
        drawNine(hud, "hungerFrame", ff.x, ff.y, ff.w, ff.h, K);
        const gw = Math.round(Fh.fillW * U * Math.max(0, Math.min(1, fr))), gh = Math.round(Fh.fillH * U);
        const gx = ux(Fh.x - Fh.fillW / 2), gy = uy(Fh.y - down + Fh.fillDy) - Math.round(gh / 2);
        if (gw > 0) drawNine(hud, "foodFill", gx, gy, gw, gh, K);
      }
      drawReel(K);
    }
    // Inventory, hotbar and crafting window, built from the game's own UI pieces and layout
    const lay = uiLayout();
    if (lay.open) {
      // character window, in the game's draw order: inactive tabs (order -4) behind the window
      // (-3), the active tab (-1) in front of it
      const C = L.character;
      const tab = ui.tabT0?.parts[4];
      const px = (u: number) => Math.round(u * U);
      // a top tab: its 18x18 sprite hangs from its pivot (9, 14 px from the top-left)
      const topTab = (t: (typeof C.tabs)[number], active: boolean) => {
        if (tab) hud.texture(tab, active ? 0xffffff : C.tabInactive, ux(t.x) - 9 * K, uy(t.y) - 14 * K, 18 * K, 18 * K);
        const ic = ui[t.icon]?.parts[4];
        if (ic) hud.texture(ic, active ? 0xffffff : C.tabInactive, ux(t.iconX) - 6 * K, uy(t.iconY) - 6 * K, 12 * K, 12 * K);
      };
      // a preset tab: the same sprite turned 90 degrees to stick out of the window's left side
      const rot = tabRotTex();
      const presetTab = (i: number, active: boolean) => {
        const p = C.presets[i];
        if (rot) hud.texture(rot, active ? 0xffffff : C.tabInactive, ux(p.x) - 14 * K, uy(p.y) - 9 * K, 18 * K, 18 * K);
        const ic = ui[`gearIcon${i}`]?.parts[4];
        if (ic) hud.texture(ic, active ? 0xffffff : C.tabInactive, ux(p.x + C.presetIconDx) - 5 * K, uy(p.y) - 5 * K, 10 * K, 10 * K);
      };
      if (charShown()) {
      const tabNow = charTabNow();
      C.tabs.forEach((t, j) => { if (j !== tabNow && (j < 2 || soulsKnown())) topTab(t, false); });
      if (tabNow === 0) { presetTab(1, false); presetTab(2, false); }
      const bg = ubox(C.bg.x, C.bg.y, C.bg.w, C.bg.h);
      drawNine(hud, "panel", bg.x, bg.y, bg.w, bg.h, K);
      topTab(C.tabs[tabNow], true);
      if (tabNow === 2) {
        const pic = (name: string, x: number, y: number, tint = 0xffffff) => { const t = ui[name]?.parts[4]; if (t) hud.texture(t, tint, ux(x) - Math.round((t.width * K) / 2), uy(y) - Math.round((t.height * K) / 2), t.width * K, t.height * K); };
        pic("soulLines", C.bg.x, C.bg.y);
        for (const s of SOULS) { pic(`soulSlot_${s.id}`, s.x, s.y); if (souls.has(s.id)) pic(`soulIcon_${s.id}`, s.x, s.iconY ?? s.y, soulOn(s.id) ? 0xffffff : 0x4d4d4d); } // [approximation: darker, the game makes it 30% see-through]
      }
      }
      if (charShown() && charTabNow() === 0) {
      presetTab(0, true);
      // the player preview: a dark box with you standing in it
      const pb = ubox(C.previewBg.x, C.previewBg.y, C.previewBg.w, C.previewBg.h);
      hud.rect(pb.x, pb.y, pb.w, pb.h).fill(C.previewFill);
      drawNine(hud, "slot", pb.x, pb.y, pb.w, pb.h, K);
      const body = standDown;
      hud.texture(body, 0xffffff, ux(C.playerX) - Math.round((body.width * K) / 2), uy(C.playerY + 0.6875) - Math.round((body.height * K) / 2), body.width * K, body.height * K);
      // the stats button on the window's right side
      const sb = ubox(C.stats.x, C.stats.y, C.stats.w, C.stats.h);
      drawNine(hud, "statsTab", sb.x, sb.y, sb.w, sb.h, K);
      const si = ui.statsIcon?.parts[4];
      if (si) hud.texture(si, 0xffffff, ux(C.stats.iconX) - 4 * K, uy(C.stats.y) - 4 * K, 8 * K, 8 * K);
      }
      // trash can: its frame, then the can and lid under the slot
      const T = L.trash;
      const tb = ubox(T.bg.x, T.bg.y, T.bg.w, T.bg.h);
      drawNine(hud, "trashBg", tb.x, tb.y, tb.w, tb.h, K);
      // WobbleTrashcan.anim (keys linearly interpolated): the can squashes to 1.4 x 0.6 and dips
      // 3/16 at 1/12 s; the lid jumps 0.875 up and stretches to 0.85 x 1.6, settling by 0.217 s
      const wt = 0.21667 - trashLidT;
      const lerpKeys = (keys: number[][]) => {
        for (let k = 1; k < keys.length; k++) if (wt <= keys[k][0]) {
          const [t0, ...a] = keys[k - 1], [t1, ...b] = keys[k], f = (wt - t0) / (t1 - t0);
          return a.map((v, j) => v + (b[j] - v) * f);
        }
        return keys[keys.length - 1].slice(1);
      };
      const anim = trashLidT > 0;
      const [canDy] = anim ? lerpKeys([[0, 0], [1 / 12, -0.1875], [1 / 6, 0]]) : [0];
      const [canSx, canSy] = anim ? lerpKeys([[0, 1, 1], [1 / 12, 1.4, 0.6], [1 / 6, 1, 1]]) : [1, 1];
      const [lidDy] = anim ? lerpKeys([[0, 0], [1 / 12, 0.875], [0.1333, 0.4925], [0.2, 0.0417], [0.21667, 0]]) : [0];
      const [lidSx, lidSy] = anim ? lerpKeys([[0, 1, 1], [1 / 12, 0.85, 1.6], [1 / 6, 1, 1]]) : [1, 1];
      const canCx = ux(T.bg.x), canBy = uy(T.iconY + canDy) + 8 * K; // scaled about the can's bottom
      // with something in the slot the can is drawn full (one sprite, no separate lid)
      const full = !!trashStack && !!ui.trashFull;
      const ci = (full ? ui.trashFull : ui.trashIcon)?.parts[4], li = full ? undefined : ui.trashLid?.parts[4];
      if (ci) hud.texture(ci, 0xffffff, canCx - 8 * K * canSx, canBy - 16 * K * canSy, 16 * K * canSx, 16 * K * canSy);
      if (li) {
        const lx = 16 * K * canSx * lidSx, ly = 16 * K * canSy * lidSy;
        hud.texture(li, 0xffffff, canCx - lx / 2, canBy - 16 * K * canSy - (lidDy * K * 16) * canSy + (16 * K * canSy - ly), lx, ly);
      }
      void px;
    }
    for (const pnl of lay.panels) drawNine(hud, pnl.key, pnl.box.x, pnl.box.y, pnl.box.w, pnl.box.h, K);
    // the names you gave your animals [decompiled: ObjectNameTag, at its feet as seen from the camera; not while ridden]
    if (prefs.names && !invOpen && !mapOpen && pet && deathT <= 0) { // [decompiled: PetBase: a pet's name goes with the characters']
      const f = fontFor(6), name = petCard()?.name;
      if (f && name) drawText(uiTextGfx, f, name, Math.round(world.x + pet.x * TILE * zoom), Math.round(world.y + (pet.y * TILE + 9) * zoom), zoom, 0xffffff, 0.5, 0.5, 0x000000);
    }
    if (!invOpen && !mapOpen) for (const l of larvae) if (l.called && l.hp > 0 && l !== mount) {
      const f = fonts.small ?? fonts.tiny;
      if (f) drawText(uiTextGfx, f, l.called, Math.round(world.x + l.x * zoom), Math.round(world.y + (l.y + 6) * zoom), zoom, 0xffffff, 0.5, 0.5, 0x000000);
    }
    // the sign in reach shows what is on it, or what you are typing, above it [decompiled: WorldLabel.UpdateWorldText, state 1]
    if (!invOpen && !mapOpen) {
      const q = writing ? (writing.split(",").map(Number) as [number, number]) : nearTile((t) => t === SIGN), f = fonts.small ?? fonts.tiny;
      const said = q ? signs.get(`${q[0]},${q[1]}`) ?? "" : "", shown = writing ? `${said || "Write here..."}${Math.floor(clock * 2) % 2 ? "|" : " "}` : said;
      if (q && f && shown) {
        const rows = wrapPx(f, shown, 110), lh = 10 * zoom;
        rows.forEach((r, i) => drawText(uiTextGfx, f, r, Math.round(world.x + (q[0] + 0.5) * TILE * zoom), Math.round(world.y + (q[1] - 0.6) * TILE * zoom - (rows.length - i) * lh), zoom, writing && !said ? 0xa8a090 : 0xffffff, 0.5, 0.5, 0x000000));
      }
    }
    if (openCow && lay.slots.some((s) => s.kind === "cowName")) {
      const f = fontFor(6), lines = f ? wrapPx(f, moodOf(cattleOid(openCow.kind)!, openCow.food ?? 1, openCow.called), 76) : [];
      uiText("Cattle", ux(0), uy(4.817), 6 * K, 0.5, 0.5, 0x915b26);
      lines.forEach((s, i) => uiText(s, ux(0), uy(1.75) + Math.round((i - (lines.length - 1) / 2) * 10 * K), 6 * K, 0.5, 0.5, 0x915b26));
    }
    if (optionsShown()) {
      const C = L.creative, O = C.options;
      const ol = optionLayout();
      ol.title.forEach((s, i) => uiText(s, ux(O.x), uy(ol.titleY - (i + 0.5) * ol.lh), 6 * K, 0.5, 0.5, O.titleColor));
      if (!browser.hidden) {
        const c = CREATIVE_CATS[browser.cat];
        uiText((browser.sub >= 0 ? c[1][browser.sub][0] : c[0])[1], ux(C.title.x), uy(C.title.y), 7 * K, 0.5, 0.5, C.title.color);
        hud.rect(ux(C.line.x - C.line.w / 2), uy(C.line.y), Math.round(C.line.w * U), K).fill({ color: C.line.color, alpha: C.line.alpha });
      }
    }
    for (const cw of lay.craftWins) {
      drawNine(hud, "invPanel", cw.panel.x, cw.panel.y, cw.panel.w, cw.panel.h, K);
      const pot = potAt();
      if (pot) {
        // the arrow from the ingredients to the dish fills while it cooks [approximation of its sprite]
        const w = potWork.get(`${pot[0]},${pot[1]}`), px = 14, done = w ? Math.floor((w.t / COOK_TIME) * px) : 0, ax0 = ux(0) - 7 * K, ay0 = uy(2.0625);
        for (let i = 0; i < px; i++) { const h = i < 8 ? 2 : 14 - i; hud.rect(ax0 + i * K, ay0 - h * K, K, h * 2 * K).fill(i < done ? 0xffc15a : 0x8a7a68); }
      }
      drawNine(hud, "panel", cw.title.x, cw.title.y, cw.title.w, cw.title.h, K);
      uiText(cw.text, cw.title.x + cw.title.w / 2, cw.title.y + cw.title.h / 2, 5 * K, 0.5, 0.5);
    }
    if (lay.slots.some((s) => s.kind === "upButton")) {
      const S = UPGRADE_UI, ar = ui.upArrow?.parts[4];
      uiText(say("upgrade", "Upgrade"), ux(S.title.x), uy(S.title.y + 0.0625), 5 * K, 0.5, 0.5);
      if (ar) hud.texture(ar, 0xffffff, Math.round(ux(S.arrow.x) - 4 * K), Math.round(uy(S.arrow.y) - 4 * K), 8 * K, 8 * K);
    }
    if (lay.slots.some((s) => s.kind === "salvButton")) {
      // the station's two panel titles [text: I2Languages Salvaging / RepairButton; title text sits
      // 1/16 above the title background's centre]
      const S = SALVAGE_UI;
      uiText("Salvaging", ux(S.title.x), uy(S.title.y + 0.0625), 5 * K, 0.5, 0.5);
      uiText("Repair", ux(S.repairTitle.x), uy(S.repairTitle.y + 0.0625), 5 * K, 0.5, 0.5);
    }
    let hovered: SlotRef | null = null;
    for (const sl of lay.slots) {
      const b = sl.box;
      const hover = inBox(b, mouse.x, mouse.y);
      if (hover) hovered = sl;
      if (sl.kind === "hotbarArrow") {
        // the up / down arrow (pressed sprite while held down) and its hover marker
        const S = L.hotbarSwap, up = sl.index === 0;
        const t = ui[(up ? "hotbarUp" : "hotbarDown") + (hover && mouse.left ? "Pressed" : "")]?.parts[4];
        // sprite pivot (0.5, 0.4286) of an 8x7 sprite: its centre sits 0.5 px above the anchor
        if (t) hud.texture(t, 0xffffff, ux(S.x) - 4 * K, uy(up ? S.upY : S.downY) - 4 * K, 8 * K, 7 * K);
        if (hover) drawNine(hud, "arrowMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "seasonTab") {
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        if (sl.index === 2) {
          drawNine(hud, "seasonBox", Math.round(cx - 11 * K), Math.round(cy - 26 * K), 21 * K, 52 * K, K);
          const ic = ui[`season${SEASON_TABS[Math.max(0, seasonTab)].season}`]?.parts[4];
          if (ic) hud.texture(ic, 0xffffff, Math.round(cx - 7 * K), Math.round(cy - 7 * K), 14 * K, 14 * K);
        } else {
          const t = ui[(sl.index === 0 ? "seasonUp" : "seasonDown") + (hover && mouse.left ? "Pressed" : "")]?.parts[4];
          if (t) hud.texture(t, 0xffffff, Math.round(cx - 5 * K), Math.round(cy - 4 * K), 10 * K, 8 * K);
          if (hover) drawNine(hud, "arrowMarker", Math.round(cx - 5 * K), Math.round(cy - 4 * K), 10 * K, 10 * K, K);
        }
        continue;
      }
      if (sl.kind === "hint") {
        const h = keyHints().find((x) => x.index === sl.index);
        const t = h && ui[h.icon]?.parts[4];
        if (h && t) {
          // while a hint wants the bag opened its button glows, and bobs up and down [data: flash.anim, 1/8 tile over 2 s]
          const wanted = h.index === 0 && hints.glow().bag, bob = wanted ? Math.round(Math.sin(clock * Math.PI) * 2) * K : 0;
          texA(hud, t, 0xffffff, h.alpha, ux(h.cx) - 12 * K, uy(h.cy) - 12 * K + bob, 24 * K, 24 * K);
          if (wanted) texA(hud, whiteOf(t), 0xffffff, hintGlow(0.5), ux(h.cx) - 12 * K, uy(h.cy) - 12 * K + bob, 24 * K, 24 * K);
          // the key name in the bold font with its outline [data: buttonText / buttonTextOutline]
          if (h.text) {
            const f = fonts.boldSmall ?? fonts.small;
            const gl = f && [...h.text].length === 1 ? f.glyphs.get(h.text) : undefined;
            if (gl && gl.src) {
              // a single button-font glyph (taller than the text line): centred on its own size
              const tx = Math.round(ux(h.cx + L.hints.textDx) - gl.w * K / 2), ty = Math.round(uy(h.cy + L.hints.textDy) - gl.gh * K / 2);
              for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) texA(uiTextGfx, gl.tex, 0x000000, 1, tx + ox * K, ty + oy * K, gl.w * K, gl.gh * K);
              texA(uiTextGfx, gl.tex, 0xffffff, 1, tx, ty, gl.w * K, gl.gh * K);
            } else if (f) drawText(uiTextGfx, f, h.text, ux(h.cx + L.hints.textDx), uy(h.cy + L.hints.textDy), K, 0xffffff, 0.5, 0.5, 0x000000);
          }
        }
        continue;
      }
      if (sl.kind === "cOpt") {
        drawNine(hud, "cButton", b.x, b.y, b.w, b.h, K, hover && mouse.left ? 0xbebebe : 0xffffff);
        const ol = optionLayout(), ls = ol.buttons[sl.index].lines;
        ls.forEach((s, i) => uiText(s, b.x + b.w / 2, Math.round(b.y + b.h / 2 + (i - (ls.length - 1) / 2) * ol.lh * U), 6 * K, 0.5, 0.5, L.creative.options.textColor));
        if (hover) drawNine(hud, "cHover", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "cArrow") {
        const col = sl.index >> 1, down = sl.index & 1, off = down ? browser.scroll[col] >= browserMax(col) : browser.scroll[col] <= 0;
        const t = ui[`c${down ? "Down" : "Up"}${col}${off && col === 2 ? "Off" : ""}`]?.parts[4];
        if (t) texA(hud, t, 0xffffff, off && col < 2 ? 0.384 : 1, Math.round(b.x + b.w / 2) - 4 * K, Math.round(b.y + b.h / 2) - 3 * K, 8 * K, 6 * K);
        continue;
      }
      if (sl.kind === "cCat" || sl.kind === "cSub") {
        const sub = sl.kind === "cSub", c = sub ? CREATIVE_CATS[browser.cat][1][sl.index][0] : CREATIVE_CATS[sl.index][0];
        drawNine(hud, sub ? "slot" : "cCatSlot", b.x, b.y, b.w, b.h, K);
        const t = itemIcons[`cat_${c[0]}`];
        if (t) hud.texture(t, 0xffffff, Math.round(b.x + (b.w - t.width * K) / 2), Math.round(b.y + (b.h - t.height * K) / 2), t.width * K, t.height * K);
        if (sl.index === (sub ? browser.sub : browser.cat)) drawNine(hud, "slotSelected", b.x, b.y, b.w, b.h, K);
        if (hover) drawNine(hud, "hoverBorder", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "cItem") {
        drawNine(hud, "cItemSlot", b.x, b.y, b.w, b.h, K, L.creative.rarity[(GEN_ITEM_INFO[sl.item!]?.rarity ?? 0) + 1]);
        drawItemIcon(hud, sl.item!, b.x, b.y, b.w);
        if (hover) drawNine(hud, "hoverBorder", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "sellButton") {
        drawNine(hud, "sellButton", b.x, b.y, b.w, b.h, K);
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2, coin = ui.sellCoin?.parts[4], fb = fonts.boldSmall;
        if (fb) drawText(uiTextGfx, fb, String(sellTotal()), Math.round(cx + 6 * K), Math.round(cy), K, 0xffffff, 1, 0.5, 0x000000);
        if (coin) hud.texture(coin, 0xffffff, Math.round(cx + 10 * K), Math.round(cy - 4 * K), 8 * K, 8 * K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "charTab" || sl.kind === "soul") continue; // (drawn with the window)
      if (sl.kind === "skill") {
        const [k, , , tint] = SKILL_LIST[sl.index], lvl = skillLevelOf(k), a = skillXpForLevel(k, lvl), z = skillXpForLevel(k, lvl + 1);
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2 - K, done = lvl >= 100 ? 1 : Math.max(0, Math.min(1, (skills[k] - a) / Math.max(1, z - a)));
        drawNine(hud, "skillFrame", b.x, b.y, b.w, b.h, K);
        const ic = ui[`skill${sl.index}`]?.parts[4], f = fontFor(5);
        if (ic) hud.texture(ic, tint, Math.round(cx - 10 * K), Math.round(cy - 6 * K), 12 * K, 12 * K);
        if (f) drawText(uiTextGfx, f, String(lvl), Math.round(cx + 6 * K), Math.round(cy + K), K, 0xffffff, 0.5, 0.5, 0x000000);
        hud.rect(cx - 9 * K, cy + 6 * K, 18 * K, K).fill(0x737373);
        if (done > 0) hud.rect(cx - 9 * K, cy + 6 * K, 18 * K * done, K).fill(0xffffff); // [approximation: white; the game may colour it]
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "upButton") {
        const ready = upReady(), ic = ui.upIcon?.parts[4];
        drawNine(hud, hover && ready && mouse.left ? "upButtonDown" : "upButton", b.x, b.y, b.w, b.h, K);
        if (ic) texA(hud, ic, ready ? 0xffffff : 0x808080, ready ? 1 : 0.6, Math.round(b.x + b.w / 2 - 8 * K), Math.round(b.y + b.h / 2 - 8 * K), 16 * K, 16 * K);
        if (hover && ready) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "upPreview") {
        // what it will be: only a frame and its picture
        drawNine(hud, "upFrame", b.x, b.y, b.w, b.h, K);
        if (sl.item) { drawItemIcon(hud, sl.item, b.x, b.y, b.w); if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K); }
        continue;
      }
      if (sl.kind === "salvButton") {
        // the wide stone button with the salvage icon (24 x 12) [data: SalvageButton]
        drawNine(hud, "salvButton", b.x, b.y, b.w, b.h, K);
        const ic = ui.salvIcon?.parts[4];
        if (ic) hud.texture(ic, 0xffffff, Math.round(b.x + b.w / 2 - 12 * K), Math.round(b.y + b.h / 2 - 6 * K), 24 * K, 12 * K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "repairToggle") {
        // pressed background and the "on" icon while that mode is active [data: RepairToggle]
        const on = repairMode === (sl.index === 0 ? "repair" : "reinforce");
        const bg = sl.index === 0 ? (on ? "toggleDown" : "toggleUp") : (on ? "reinforceDown" : "reinforceUp");
        const ic = sl.index === 0 ? (on ? "repairIconOn" : "repairIcon") : (on ? "reinforceIconOn" : "reinforceIcon");
        drawNine(hud, bg, b.x, b.y, b.w, b.h, K);
        const it = ui[ic]?.parts[4];
        if (it) hud.texture(it, 0xffffff, Math.round(b.x + b.w / 2 - 8 * K), Math.round(b.y + b.h / 2 - 8 * K), 16 * K, 16 * K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "petOpen") {
        drawNine(hud, "statsTab", b.x, b.y, b.w, b.h, K);
        const t = ui.statsIcon?.parts[4];
        if (t) hud.texture(t, petStack() ? 0xffffff : 0x606060, Math.round(b.x + b.w / 2 - 4 * K), Math.round(b.y + b.h / 2 - 4 * K), 8 * K, 8 * K);
        if (hover && petStack()) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "petName") {
        const c = petCard(), name = c?.name ?? "", tx = Math.round(ux(PW.x - 2.125)), f = fontFor(6);
        drawNine(hud, "slot", b.x, b.y, b.w, b.h, K);
        if (petNaming || hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        uiText(name || (petNaming ? "" : "Name..."), tx, b.y + b.h / 2, 6 * K, 0, 0.5, name ? 0xffffff : 0x9a8a78);
        if (petNaming && performance.now() % 1000 < 500) hud.rect(tx + ((f ? textWidth(f, name) : 0) + 1) * K, Math.round(b.y + b.h / 2) - 6 * K, K, 12 * K).fill(0xffffff);
        const left = c ? freePoints(c) : 0;
        uiText("Pet info", ux(PW.x), uy(6.3795), 6 * K, 0.5, 0.5);
        uiText(`Points: ${left}`, ux(PW.x), uy(4.625), 6 * K, 0.5, 0.5, left > 0 ? 0xffd27a : 0xffffff);
        continue;
      }
      if (sl.kind === "petTalent") {
        const s = petStack(), c = s && cardOf(s);
        if (!s || !c) continue;
        const have = hasTalent(c, sl.index), t = ui[`tal${c.talents[sl.index]}${talentType(PET_OF[s.id])}`]?.parts[4];
        hud.rect(b.x + K, b.y + K, b.w - 2 * K, b.h - 2 * K).fill({ color: 0, alpha: 0.46 });
        if (t) hud.texture(t, have || canTake(c, sl.index) ? 0xffffff : 0x4c4c4c, Math.round(b.x + b.w / 2 - 8 * K), Math.round(b.y + b.h / 2 - 8 * K), 16 * K, 16 * K);
        drawNine(hud, have ? "slotSelected" : "slot", b.x, b.y, b.w, b.h, K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "skillTalent") {
        const k = SKILL_LIST[talentTree]?.[0], t = k && SKILL_TALENTS[k][sl.index];
        if (!k || !t) continue;
        const p = talents[k]?.[sl.index] ?? 0, cx = b.x + b.w / 2, cy = b.y + b.h / 2, left = talentPoints(k), full = p >= 5, f = fontFor(5);
        if (sl.index === 0) {
          uiText(SKILL_LIST[talentTree][1], ux(TW.x), uy(5.625), 8 * K, 0.5, 0.5);
          uiText(`Points: ${left}`, ux(TW.x), uy(4.875), 6 * K, 0.5, 0.5, left > 0 ? 0xffeb04 : 0xffffff);
        }
        // the lines down to the ones it opens, lit in the skill's colour once it's full
        const ln = ui[full ? "talLine1" : "talLine0"]?.parts[4];
        if (ln) for (const side of [-1, 1]) if (TALENT_ABOVE.some((a, j) => a.includes(sl.index) && Math.sign(TW.at[j][0] - TW.at[sl.index][0]) === side))
          hud.texture(side < 0 ? ln : mirrored(ln), full ? SKILL_COLOR[k] : 0xffffff, Math.round(cx + side * 8 * K - 4 * K), Math.round(cy + 13 * K - 4 * K), 8 * K, 8 * K);
        hud.rect(b.x + K, b.y + K, b.w - 2 * K, b.h - 2 * K).fill({ color: 0, alpha: 0.46 });
        const ic = ui[`st_${k}${sl.index}`]?.parts[4];
        if (ic) texA(hud, ic, 0xffffff, talentOpen(k, sl.index) && (left > 0 || p > 0) ? 1 : 0.25, Math.round(cx - 8 * K), Math.round(cy - 8 * K), 16 * K, 16 * K);
        drawNine(hud, full ? "slotSelected" : "slot", b.x, b.y, b.w, b.h, K, full ? SKILL_COLOR[k] : 0xffffff);
        if (p > 0 && f) drawText(uiTextGfx, f, String(p), Math.round(cx + 6 * K), Math.round(cy + 5 * K), K, 0xffffff, 0.5, 0.5, 0x000000);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "skillReset") {
        const k = SKILL_LIST[talentTree]?.[0], can = !!k && !!talents[k]?.some((p) => p > 0) && (godMode || countOf(COIN) >= TALENT_RESET);
        uiText("Reset:", b.x + b.w / 2, uy(-1.8125), 6 * K, 0.5, 0.5);
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        uiText(String(TALENT_RESET), b.x + b.w / 2 - 5 * K, b.y + b.h / 2, 6 * K, 0.5, 0.5, can ? 0xffffff : 0x8a7a6a);
        const coin = ui.sellCoin?.parts[4];
        if (coin) texA(hud, coin, 0xffffff, can ? 1 : 0.25, Math.round(b.x + b.w / 2 + 6 * K), Math.round(b.y + b.h / 2 - 4 * K), 8 * K, 8 * K);
        if (hover && can) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "petReset") {
        const c = petCard(), can = !!c && spentPoints(c) > 0 && (godMode || countOf(COIN) >= PET_RESET);
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        uiText("Reset", b.x + b.w / 2, b.y + b.h / 2, 6 * K, 0.5, 0.5, can ? 0xffffff : 0x8a7a6a);
        if (hover && can) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "cowName") {
        drawNine(hud, "cowInput", b.x, b.y, b.w, b.h, K);
        if (naming || hover) drawNine(hud, "cowInputOn", b.x, b.y, b.w, b.h, K);
        const name = openCow?.called ?? "", tx = Math.round(ux(-2.25)), f = fontFor(6);
        uiText(name || (naming ? "" : "Name..."), tx, b.y + b.h / 2, 6 * K, 0, 0.5, name ? 0xffffff : 0xa88b37);
        if (naming && performance.now() % 1000 < 500) hud.rect(tx + ((f ? textWidth(f, name) : 0) + 1) * K, Math.round(b.y + b.h / 2) - 6 * K, K, 12 * K).fill(0xffffff);
        continue;
      }
      if (sl.kind === "cowBreed") {
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        const t = ui[openCow?.noBreed ? "cowBreedOff" : "cowBreedOn"]?.parts[4];
        if (t) hud.texture(t, 0xffffff, Math.round(b.x + b.w / 2 - 8 * K), Math.round(b.y + b.h / 2 - 8 * K), 16 * K, 16 * K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "button" || sl.kind === "chestButton") {
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        drawNine(hud, ["iconSort", "iconStack", "iconLock", "iconTrash"][sl.index], b.x, b.y, b.w, b.h, K);
        if (sl.kind === "button" && bagMode && sl.index === (bagMode === "lock" ? 2 : 3)) drawNine(hud, "slotSelected", b.x, b.y, b.w, b.h, K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "pouchButton") {
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        drawItemIcon(hud, "oreblockpouch", b.x, b.y, b.w);
        if (pouchOpen) drawNine(hud, "slotSelected", b.x, b.y, b.w, b.h, K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      if (sl.kind === "smelt" && sl.index === 0) {
        const t = ui.smeltArrow?.parts[4], pw = ui.powerIcon?.parts[4], at = stationAt(craftStation()), el = !!at && !!ELEC_BY_TILE[peekTile(at.x, at.y)];
        const mid = (p: Texture, tint: number, dy: number) => hud.texture(p, tint, Math.round(b.x + b.w / 2 + 1.0625 * 16 * K - (p.width * K) / 2), Math.round(b.y + b.h / 2 + dy * K - (p.height * K) / 2), p.width * K, p.height * K);
        if (t) mid(t, 0xffffff, el ? 6 : 1);
        // a station on power shows a yellow bolt over a lowered arrow, pulsing from black while it has none
        // [decompiled: ProcessResourcesCraftingUI.UpdateAllCraftingUI; data: its colours]
        if (pw && el) {
          const v = elecPowered.has(`${at!.x},${at!.y}`) ? 1 : (Math.sin((performance.now() / 1000) * 3.5) * 0.5 + 0.5) * 0.9;
          hud.setFillStyle({ color: 0xffffff, alpha: 0.8235 }); // (a picture takes the current fill's alpha)
          mid(pw, (Math.round(251 * v) << 16) | (Math.round(255 * v) << 8), -4);
          hud.setFillStyle({ color: 0xffffff, alpha: 1 });
        }
      }
      const slotStack: Stack | null | undefined = sl.kind === "smelt" ? smeltSlots()?.[sl.index] ?? null : sl.kind === "pot" ? potSlots()?.[sl.index] ?? null : sl.kind === "trash" ? trashStack : sl.kind === "salvage" ? salvageSlots[sl.index] : sl.kind === "upgrade" ? upSlot[0] : sl.kind === "cowMake" ? (sl.item ? { id: sl.item, n: 1 } : null) : sl.kind === "net" ? openNet?.slots[sl.index] ?? null : sl.kind === "vanity" ? (sl.item ? { id: sl.item, n: 1 } : null) : sl.kind === "buy" ? shop?.stock[sl.index] ?? null : sl.kind === "sell" ? sellSlots[sl.index] : sl.kind === "chest" ? chestSlots()?.[sl.index] ?? null : sl.slot !== undefined ? invSlots[sl.slot] : null;
      const count = slotStack?.n ?? 0;
      if (sl.kind === "recipe") {
        const rec = RECIPES[sl.index];
        const ok = canCraft(rec) && nearStation(rec.station);
        drawNine(hud, "slot", b.x, b.y, b.w, b.h, K); // RecipeSlot background
        drawItemIcon(hud, rec.id, b.x, b.y, b.w);
        // recipes you can't make right now are shaded
        if (!ok) hud.rect(b.x + K, b.y + K, b.w - 2 * K, b.h - 2 * K).fill({ color: 0x000000, alpha: 0.55 });
        if (ITEM_FROM_OBJECT[hints.glow().recipe ?? ""] === rec.id) hud.rect(b.x, b.y, b.w, b.h).fill({ color: 0xffffff, alpha: hintGlow(0.3) });
        if (hover) drawNine(hud, "hoverBorder", b.x, b.y, b.w, b.h, K);
        if ((rec.gives ?? 1) > 1) uiText(String(rec.gives), b.x + b.w / 2 + Math.round(L.countDx * U), b.y + b.h / 2 - Math.round(L.countDy * U), 5 * K);
        continue;
      }
      // player inventory / hotbar slot, layered like InventorySlotPlayer: the tinted background
      // square, the tinted frame, the white border on the selected slot, the icon and its count
      if (sl.kind === "salvage" || sl.kind === "upgrade") {
        // the station's slots use the Stone theme: its dark fill and white slot frame
        hud.rect(b.x, b.y, b.w, b.h).fill({ color: 0x0d1f32, alpha: 0.7294 });
        drawNine(hud, "stoneSlot", b.x, b.y, b.w, b.h, K);
      } else {
        // yellow while locking, red while trashing [data: Main Manager inventoryUIStateThemes]
        const mode = (sl.kind === "inv" || sl.kind === "hotbar") && lay.open ? bagMode : "";
        hud.rect(b.x, b.y, b.w, b.h).fill(mode ? { color: mode === "lock" ? 0x5a3112 : 0x5e0d0d, alpha: 1 } : sl.fill ?? L.slotFill);
        drawNine(hud, "invSlotFrame", b.x, b.y, b.w, b.h, K, mode ? (mode === "lock" ? 0x8c5e00 : 0xdb483f) : L.slotFrameTint);
      }
      // empty equipment slots show the game's silhouette of what goes there
      if (sl.kind === "vanity" && (vanity[sl.index]?.n ?? 0) < 0) uiText("Hidden", b.x + b.w / 2, b.y + b.h / 2, 5 * K, 0.5, 0.5, 0xb0a090); // [approximation: the game crosses it out]
      else if ((sl.kind === "equip" || sl.kind === "vanity") && !sl.item) {
        const sil = ui[L.character.slots[sl.index].sil]?.parts[4];
        if (sil) texA(hud, sil, 0xffffff, 1, b.x + Math.round((b.w - 16 * K) / 2), b.y + Math.round((b.h - 16 * K) / 2), 16 * K, 16 * K);
      }
      if (sl.kind === "hotbar" && sl.index === selected) drawNine(hud, "slotSelected", b.x, b.y, b.w, b.h, K);
      if (hover && lay.open) drawNine(hud, sl.kind === "salvage" || sl.kind === "upgrade" ? "selectMarker" : "hoverBorder", b.x, b.y, b.w, b.h, K);
      // the furnace window's second slot is shaded by the time still to go, from the bottom [decompiled: OutputSlotUI; data: its timerOverlay]
      const shade = () => {
        const at = sl.kind === "smelt" && sl.index === 1 ? stationAt(craftStation()) : undefined, j = at && smelting.find((o) => o.at?.x === at.x && o.at.y === at.y);
        const all = j && RECIPES.find((r) => r.id === j.id && r.time)?.time;
        if (!j || !all) return;
        const h = Math.round(((b.h - 2 * K) * Math.max(0, Math.min(1, j.t / all))) / K) * K;
        hud.rect(b.x + K, b.y + b.h - K - h, b.w - 2 * K, h).fill({ color: 0, alpha: 0.596 });
      };
      if (slotStack?.k && (sl.kind === "inv" || sl.kind === "hotbar")) drawNine(hud, "lockedBorder", Math.round(b.x + b.w / 2) - 10 * K, Math.round(b.y + b.h / 2) - 10 * K, 20 * K, 20 * K, K);
      if (!sl.item) shade();
      if (sl.item && count > 0) {
        drawItemIcon(hud, slotStack && PET_OF[sl.item] ? petIcon(slotStack) : sl.item, b.x, b.y, b.w);
        shade();
        if (sl.kind === "buy" && !canAfford(sl.item)) hud.rect(b.x + K, b.y + K, b.w - 2 * K, b.h - 2 * K).fill({ color: L.slotFill.color, alpha: 0.5 }); // you can't pay for it
        if (count > 1) uiText(String(count), b.x + b.w / 2 + Math.round(L.countDx * U), b.y + b.h / 2 - Math.round(L.countDy * U), 5 * K);
        // durability (or the water can's fullness) as a bar [decompiled: InventorySlotUI: value
        // rounded up to 1/16, colour lerped from low to full; water is a fixed blue]
        const st = slotStack;
        // the mark on what was upgraded, in its top left corner [decompiled: SlotUIBase.UpdateUpgradeIcon; data: at (-0.3125, 0.3125)]
        const um = st?.l !== undefined ? ui[st.l >= MAX_LEVEL ? "upMarkMax" : "upMark"]?.parts[4] : undefined;
        if (um) texA(hud, um, 0xffffff, 1, Math.round(b.x + b.w / 2 - 8 * K), Math.round(b.y + b.h / 2 - 8 * K), 6 * K, 6 * K);
        const md = st ? maxDur(st.id) : 0;
        // a reinforced item's extra durability: a second, pink bar one pixel above
        if (st && md && durOf(st) > md) {
          const v2 = Math.min(1, Math.ceil(((durOf(st) - md) / md) * 16) / 16);
          const c3 = DUR_BAR.reinforceLow.map((l, j) => l + (DUR_BAR.reinforceFull[j] - l) * v2);
          const col = (Math.round(c3[0] * 255) << 16) | (Math.round(c3[1] * 255) << 8) | Math.round(c3[2] * 255);
          const cx = Math.round(b.x + b.w / 2), by = Math.round(b.y + b.h / 2 - DUR_BAR.reinforceDy * 16 * K - K / 2);
          hud.rect(cx - 8 * K, by, 16 * K, K).fill(0x000000);
          hud.rect(cx - 8 * K, by, Math.round(v2 * 16) * K, K).fill(col);
        }
        const frac = st && md ? durOf(st) / md : st && CANS[st.id] ? canFill[st.id] / CANS[st.id] : -1;
        if (frac >= 0) {
          const v = Math.min(1, Math.ceil(Math.max(0, frac) * 16) / 16);
          const c3 = st && CANS[st.id] ? DUR_BAR.water : DUR_BAR.low.map((l, j) => l + (DUR_BAR.full[j] - l) * v);
          const col = (Math.round(c3[0] * 255) << 16) | (Math.round(c3[1] * 255) << 8) | Math.round(c3[2] * 255);
          const cx = Math.round(b.x + b.w / 2), by = Math.round(b.y + b.h / 2 - DUR_BAR.dy * 16 * K - K / 2);
          hud.rect(cx - 8 * K, by, 16 * K, K).fill(0x000000);
          if (v > 0) hud.rect(cx - 8 * K, by, Math.round(v * 16) * K, K).fill(col);
        }
      }
      if (sl.kind === "hotbar" && prefs.numbers)
        uiText(String((sl.index + 1) % 10), b.x + b.w / 2 + Math.round(L.numberDx * U), b.y + b.h / 2 - Math.round(L.numberDy * U), 4 * K, 0.5, 0.5, 0xd8cbb5);
    }
    // the hotbar row indicator [decompiled: ItemSlotsBarUI.UpdateHotBarIndicator]: a grey bar two
    // pixels per row with a white pixel on the active row
    if (!lay.open) {
      const S = L.hotbarSwap, rows = hotbarRows(), row = Math.floor(hotbarStart / 10);
      const ind = ui.hotbarIndicator?.parts[4];
      const hPx = rows * 2;
      if (ind) for (let p = 0; p < hPx; p += 2) hud.texture(ind, 0x646464, ux(S.indX) - Math.floor(K / 2), uy(S.indY) - (hPx / 2) * K + p * K, K, 2 * K);
      const wy = S.indY + 1 / 32 - (row * 2) / 16 + (rows - 1) / 16;
      hud.rect(ux(S.indX) - Math.floor(K / 2), uy(wy) - Math.floor(K / 2), K, K).fill(0xffffff);
    }
    for (const t of [...slotIcons, ...slotNums, ...slotCounts]) t.visible = false;
    if (pointerTex) {
      const aiming = pad.on && !uiOpenNow() && !mapOpen, big = prefs.cursorSize ? 2 : 1;
      // no pointer while you play with a controller [decompiled: UIManager.isMouseShowing], but with something that shoots in hand the
      // crosshair 3 units off, the way you aim [decompiled: UpdateCursorAndAimIndicatorRunSystem, AimUI.UpdateAimPosition]
      const id = heldUse() ?? "", aim = aiming && deathT <= 0 && !riding && !mount && (WEAPONS[id]?.ranged || BEAMS[id]) ? aimNow() : null;
      pointerSpr.visible = !paused && waking < 0 && (!aiming || !!aim);
      if (aim) {
        const px = world.x + (P.x + P.w / 2) * zoom, py = world.y + (P.y + P.h / 2) * zoom, l = Math.hypot(mouse.x - px, mouse.y - py) || 1;
        pointerSpr.texture = aim;
        pointerSpr.anchor.set(0.5);
        pointerSpr.position.set(Math.round(px + ((mouse.x - px) / l) * 3 * U), Math.round(py + ((mouse.y - py) / l) * 3 * U));
      } else {
        pointerSpr.texture = pointerTex = pointerNow()!;
        pointerSpr.anchor.set(0);
        pointerSpr.position.set(Math.round(mouse.x), Math.round(mouse.y));
      }
      pointerSpr.scale.set(K * big);
      pointerSpr.tint = mouse.left || mouse.right ? 0xb3b3b3 : 0xffffff;
      app.stage.addChild(pointerSpr); // keep it above everything else
    }
    // the stack carried on the cursor
    if (cursorStack) {
      const cs = 16 * K;
      drawItemIcon(hud, petIcon(cursorStack), mouse.x - cs / 2, mouse.y - cs / 2, cs * 1.25);
      if (cursorStack.n > 1) uiText(String(cursorStack.n), mouse.x + cs / 2 + K, mouse.y + cs / 2, 5 * K);
    }
    // Hover tooltip: the item's name and count, or what a recipe needs
    if (hovered && (hovered.item || (hovered.kind === "upButton" && !!upNeeds()) || hovered.kind === "skill" || hovered.kind === "skillTalent" || hovered.kind === "skillReset" || hovered.kind === "charTab" || (hovered.kind === "soul" && souls.has(SOULS[hovered.index].id)) || hovered.kind === "petOpen" || hovered.kind === "petReset" || hovered.kind === "petTalent" || hovered.kind === "cowBreed" || hovered.kind === "pouchButton" || hovered.kind === "button" || hovered.kind === "chestButton" || hovered.kind === "salvButton" || hovered.kind === "repairToggle" || hovered.kind === "cCat" || hovered.kind === "cSub" || (hovered.kind === "cOpt" && hovered.index === 1))) {
      let tip = "", rich: HoverLine[] | null = null; // rich: lines with colours of their own
      // what it takes: a title, then a row for each: picture, amount (green when you have it, else red), name, and the
      // nearest chest that has some with how many there are in all [decompiled: UIMouse, hoverMaterials]
      let mats: { title: string; st: Station; list: [string, number][] } | null = null;
      const pc = hovered.kind === "petTalent" ? petCard() : null;
      if (hovered.kind === "petOpen") tip = "Pet info";
      if (hovered.kind === "skillReset") tip = `Reset talents\nPrice: ${TALENT_RESET} coins`;
      if (hovered.kind === "skillTalent" && talentTree >= 0) {
        const k = SKILL_LIST[talentTree][0], t = SKILL_TALENTS[k][hovered.index], p = talents[k]?.[hovered.index] ?? 0, f = fontFor(6);
        const lines = [...(p > 0 ? [talentText(t, p)] : []), ...(p < 5 ? ["Next rank:", talentText(t, p + 1)] : []), ...(talentIn(k, t.cond) ? [] : ["(does nothing in this version yet)"])];
        tip = `${t.name} (${p}/5)\n${lines.flatMap((s) => (f ? wrapPx(f, s, 190) : [s])).join("\n")}`;
      }
      if (hovered.kind === "petReset") tip = `Reset talents\nPrice: ${PET_RESET} coins`;
      if (pc) { const n = PET_OF[petStack()!.id], t = pc.talents[hovered.index], f = fontFor(6), d = petEffect(PET_TALENTS[t].cond, talentValue(n, t)); tip = `${PET_TALENTS[t].titles[talentType(n)] ?? t}\n${(f ? wrapPx(f, d, 190) : [d]).join("\n")}`; }
      // (button names from the game's text; the explanations are short versions of its descriptions)
      if (hovered.kind === "pouchButton") tip = "Pouches\nEach holds one kind of thing, in slots of its own";
      else if (hovered.kind === "cowBreed") tip = openCow?.noBreed ? "Breeding is disabled" : "Breeding is enabled";
      else if (hovered.kind === "cCat") tip = CREATIVE_CATS[hovered.index][0][1];
      else if (hovered.kind === "cSub") tip = CREATIVE_CATS[browser.cat][1][hovered.index][0][1];
      else if (hovered.kind === "cOpt") tip = "God mode\nWalk through objects, break them in one hit\n(with no drops), place faster, use nothing up";
      else if (hovered.kind === "charTab") tip = ["Character", "Skills", "Souls"][hovered.index];
      else if (hovered.kind === "soul") { const s = SOULS[hovered.index], f = fontFor(6); tip = [`Soul of ${s.name}`, ...(f ? wrapPx(f, s.text, 190) : [s.text]), ...(f ? wrapPx(f, s.power, 190) : [s.power]), soulOn(s.id) ? "Click to switch it off" : "Click to switch it on"].join("\n"); }
      else if (hovered.kind === "skill") {
        const [k, name, text] = SKILL_LIST[hovered.index], lvl = skillLevelOf(k);
        tip = `${name}\nLevel ${lvl}${lvl < 100 ? ` (${Math.floor(skills[k])}/${skillXpForLevel(k, lvl + 1)})` : ""}\n${text}`;
      }
      else if (hovered.kind === "upButton") { tip = say("upgrade", "Upgrade"); mats = { title: "Materials:", st: "hand", list: upNeeds()! }; }
      else if (hovered.kind === "salvButton") tip = "Salvage\nTurns tools, weapons and armor into scrap parts\nand some of their materials (less when worn)";
      else if (hovered.kind === "repairToggle") tip = hovered.index === 0 ? "Repair\nToggle, then click an item to repair it"
        : "Reinforce\nToggle, then click an item to reinforce it:\ndouble durability";
      if (hovered.kind === "recipe") {
        const rec = RECIPES[hovered.index];

        rich = itemLines(rec.id, null);
        if (!nearStation(rec.station)) rich.push({ text: `Needs ${STATION_NAME[rec.station]} nearby`, color: 0xff3636 });
        if (rec.any) rich.push({ text: say("materials", "Materials:"), color: 0xffffff, gap: 2 }, { text: rec.any.label, color: 0xffffff });
        tip = rich[0].text;
        const ten = keys.has("control") && (!!rec.time || maxStack(rec.id) > 1) ? 10 : 1;
        if (!rec.any) mats = { title: "Materials:", st: rec.station, list: Object.entries(costOf(rec)).map(([id, n]) => [id, n * ten]) };
      } else if (hovered.kind === "button") tip = ["Sort", "Quick stack to nearby chests", "Lock slots", "Quick trash"][hovered.index];
      else if (hovered.kind === "chestButton") tip = ["Sort", "Quick stack"][hovered.index];
      else if (tip) { /* set above */ }
      else if (hovered.item && (hovered.slot !== undefined || hovered.kind === "net" || hovered.kind === "cowMake" || hovered.kind === "buy" || hovered.kind === "sell" || hovered.kind === "salvage" || hovered.kind === "upgrade" || hovered.kind === "upPreview" || hovered.kind === "trash" || hovered.kind === "chest" || hovered.kind === "smelt" || hovered.kind === "pot" || hovered.kind === "cItem") && !cursorStack) {
        const st = hovered.kind === "smelt" ? smeltSlots()?.[hovered.index] ?? null : hovered.kind === "pot" ? potSlots()?.[hovered.index] ?? null : hovered.kind === "salvage" ? salvageSlots[hovered.index] : hovered.kind === "upgrade" ? upSlot[0] : hovered.kind === "upPreview" ? upSlot[0] && { ...upSlot[0], l: levelOf(ITEM_OBJECT[upSlot[0].id] ?? "", upSlot[0].l) + 1 } : hovered.kind === "cowMake" ? { id: hovered.item, n: 1 } : hovered.kind === "net" ? openNet?.slots[hovered.index] ?? null : hovered.kind === "buy" ? shop?.stock[hovered.index] ?? null : hovered.kind === "sell" ? sellSlots[hovered.index] : hovered.kind === "trash" ? trashStack : hovered.kind === "chest" ? chestSlots()?.[hovered.index] ?? null : invSlots[hovered.slot!];
        const id = hovered.item;
        rich = itemLines(id, st);
        if (hovered.kind === "buy") rich.push({ text: `Price: ${coinsFor(id, true)} coins`, color: 0xffffff, gap: 2 });
        else if (shop && st) { const v = coinsFor(id); rich.push({ text: v ? `Sells for ${v * (maxStack(id) > 1 ? st.n : 1)} coins` : "Can't be sold", color: 0xffffff, gap: 2 }); }
        tip = rich[0].text;
        const rc = st && repairMode ? repairCost(st, repairMode === "reinforce") : null;
        if (rc?.length) mats = { title: repairMode === "reinforce" ? "Reinforce cost:" : "Repair cost:", st: "hand", list: rc };
      }
      const f = fonts.small ?? fonts.tiny;
      if (tip && f) {
        // like the game's SlotHoverTooltip: a black tinted square (alpha 0.965) inside the
        // 32x32_map_border frame, the title in the bold font 3 px in, the rest in the thin font
        const bold = fonts.boldSmall ?? f;
        const lines: HoverLine[] = rich ? rich.flatMap((l, i) => wrapPx(i ? f : bold, l.text, HOVER_WIDTH).map((text, j) => ({ text, color: l.color, gap: j ? 0 : l.gap }))) : tip.split("\n").map((text) => ({ text, color: 0xffffff }));
        const titles = rich ? wrapPx(bold, rich[0].text, HOVER_WIDTH).length : 1;
        const lh = (f.h + f.lineSpacing) * K;
        const pad = 3 * K, gaps = lines.reduce((s, l) => s + (l.gap ?? 0), 0) * K;
        const rows = (mats?.list ?? []).map(([id, need]) => {
          const chest = craftChests(mats!.st).find((q) => inChest(q.c, id) > 0), have = haveFor(mats!.st, id), name = labelOf(id), wide = need >= 1000 ? 6 : 0;
          return { id, need, have, name, wide, chest: chest ? TILE_TO_ITEM[chest.tile] : undefined, w: 22 + wide + textWidth(f, name) + (chest ? 55 : 0) };
        });
        const rowH = Math.max(lh, 10 * K) + 2 * K;
        const mark = rich && hoverMark ? hoverMark : ""; // [decompiled: SlotUIBase.GetHoverTitleIconType]
        const w = Math.max(...lines.map((l, i) => textWidth(i < titles ? bold : f, l.text) + (!i && mark ? 12 : 0)), mats ? textWidth(f, mats.title) + 5 : 0, ...rows.map((r) => r.w)) * K + 2 * pad;
        const h = lines.length * lh + gaps + (mats ? 2 * K + lh + rows.length * rowH + 3 * K : 0) + 2 * pad;
        const tx = Math.min(mouse.x + 12 * K, app.screen.width - w - 4), ty = Math.max(4, mouse.y - h - 4 * K);
        uiTextGfx.rect(tx + K, ty + K, w - 2 * K, h - 2 * K).fill({ color: 0x000000, alpha: 0.965 });
        if (!drawNine(uiTextGfx, "tooltipBorder", tx, ty, w, h, K)) drawNine(uiTextGfx, "panel", tx, ty, w, h, K);
        // its middle 8 px in from the corner, grey [data: hoverTitleIcons colour 0.65; decompiled: UIMouse 2260]
        if (mark) { const mw = mark === "hoverKey" ? 4 : 8; drawNine(uiTextGfx, mark, tx + w - (8 + mw / 2) * K, ty + 4 * K, mw * K, 8 * K, K, 0xa6a6a6); }
        let down = 0;
        lines.forEach((l, i) => { down += (l.gap ?? 0) * K; drawText(uiTextGfx, i < titles ? bold : f, l.text, tx + pad, ty + pad + i * lh + down, K, l.color); });
        if (mats) {
          const y0 = ty + pad + lines.length * lh + gaps + 2 * K, num = fonts.tiny ?? f;
          drawText(uiTextGfx, f, mats.title, tx + pad, y0, K, 0xffffff);
          rows.forEach((r, i) => {
            const x = tx + pad + r.wide * K, cy = y0 + lh + i * rowH + rowH / 2;
            const pic = (id: string, px: number) => { const t = smallPic(id); if (t) uiTextGfx.texture(t, 0xffffff, Math.round(px - (t.width * K) / 2), Math.round(cy - (t.height * K) / 2), t.width * K, t.height * K); };
            pic(r.id, x + 13 * K);
            drawText(uiTextGfx, num, String(r.need), x + 20 * K, cy + 4 * K, K, r.have >= r.need ? 0x45ff4d : 0xff3636, 1, 0.5, 0x000000);
            drawText(uiTextGfx, f, r.name, x + 22 * K, cy, K, 0xffffff, 0, 0.5);
            if (r.chest) {
              const cx = x + (22 + textWidth(f, r.name) + 17) * K;
              pic(r.chest, cx);
              drawText(uiTextGfx, num, r.have > 9999 ? "(9999+)" : `(${r.have})`, cx + 7 * K, cy, K, 0xb3b3b3, 0, 0.5, 0x000000);
            }
          });
        }
      }
    }

    // the real game has no stats readout on screen; only short hints are shown under the bars
    statsText.text = "";
    cullFar();
    invUI.visible = false; // the inventory is drawn above, in the games own layout
    if (hintT > 0 && fonts.small) drawText(uiTextGfx, fonts.small, hint, ux(L.health.x - L.health.frameW / 2), uy(L.hunger.y) + Math.round(2 * uiU() / 3), K, 0xe0d6c4, 0, 0, 0x000000);
    // "New item: ..." notices at the bottom left, just above the hotbar (position from the real
    // game's footage). Each shows for 2 s, then fades out over 1 s, and only the oldest one fades at a
    // time [decompiled: ItemDiscoveryTextUI activeTimer 2, fadeTimer 1, fades when it's activeTexts[0]]
    for (const n of [...notices]) {
      n.t += dt;
      if (n.t >= 2 && notices[0] === n) {
        n.fade = (n.fade ?? 0) + dt;
        if (n.fade >= 1) notices.splice(notices.indexOf(n), 1);
      }
    }
    if (fonts.small) notices.forEach((n, i) => drawText(uiTextGfx, fonts.small!, n.text, Math.round(0.625 * U), uy(L.hotbarY + 0.85 + (notices.length - 1 - i) * 0.6), K, 0xffffff, 0, 0.5, 0x000000, 1 - (n.fade ?? 0)));
    // with the inventory open the bars are labeled "Health 100/100" and "Food 69/100"
    if (lay.open && fonts.boldSmall) {
      const hb = ubox(L.health.x, L.health.y, L.health.frameW, L.health.frameH);
      const fb = ubox(L.hunger.x, L.hunger.y - (manaShown ? L.mana.hungerDrop : 0) + L.hunger.frameDy, L.hunger.frameW, L.hunger.frameH);
      const f = fonts.boldSmall;
      if (manaShown) {
        const mb = ubox(L.mana.x, L.mana.y, L.mana.frameW, L.mana.frameH);
        drawText(uiTextGfx, f, "Mana", mb.x + 2 * K, mb.y + mb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
        drawText(uiTextGfx, f, `${Math.floor(mana)}/${maxMana()}`, mb.x + mb.w - 2 * K, mb.y + mb.h / 2, K, 0xffffff, 1, 0.5, 0x000000);
      }
      drawText(uiTextGfx, f, "Health", hb.x + 2 * K, hb.y + hb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
      drawText(uiTextGfx, f, `${Math.ceil(stats.hp)}/${maxHp()}`, hb.x + hb.w - 2 * K, hb.y + hb.h / 2, K, 0xffffff, 1, 0.5, 0x000000);
      if (maxBarrier() > 0) drawText(uiTextGfx, f, `(${barrier}/${maxBarrier()})`, hb.x + hb.w + 2 * K, hb.y + hb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
      drawText(uiTextGfx, f, "Food", fb.x + 2 * K, fb.y + fb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
      drawText(uiTextGfx, f, `${Math.round(stats.hunger)}/${MAX_HUNGER}`, fb.x + fb.w - 2 * K, fb.y + fb.h / 2, K, 0xffffff, 1, 0.5, 0x000000);
    }
    if (uiBits.length) {
      const pics = stripFrames("puffs_dust.png", 3, 10, 9);
      for (const b of uiBits) {
        const at = lay.slots.find((s) => s.kind === b.from)?.box, f = b.t / b.life;
        if (!at) continue;
        const x = at.x + at.w / 2 + b.x * 16 * K, y = at.y + at.h / 2 - b.y * 16 * K;
        if (b.pic >= 0) {
          // (one puff picture is a tile wide; brown from the can, grey from the station)
          const w = 16 * K, h = (w * 9) / 10;
          if (!pics[b.pic]) continue;
          hud.setFillStyle({ color: 0xffffff, alpha: (b.from === "trashCan" ? 0.196 : 0.235) * 0.694 * (1 - f) });
          hud.texture(pics[b.pic], b.from === "trashCan" ? 0xffaf45 : 0xb0b0b0, x - w / 2, y - h / 2, w, h);
        } else {
          const c = BIT_COLORS.find((o) => b.tint <= o[0])!, l = (0.632 - 0.085 * f) * 255, a = f < 0.097 ? f / 0.097 : f < 0.697 ? 1 : (1 - f) / 0.303, w = b.size * 16 * K;
          hud.rect(x - w / 2, y - w / 2, w, w).fill({ color: (Math.round(c[1] * l) << 16) | (Math.round(c[2] * l) << 8) | Math.round(c[3] * l), alpha: a });
        }
      }
      hud.setFillStyle({ color: 0xffffff, alpha: 1 });
    }
    // boss name over its health bar, and the fainted message
    if (barFor && fonts.boldSmall) drawText(uiTextGfx, fonts.boldSmall, barFor.name, app.screen.width / 2, 64 - 3 * K, K, 0xffffff, 0.5, 1, 0x000000);
    // only a hardcore death has words in the game, in its chat, after 1 s [data: TextChatMessageContainer -14.375, -6.125;
    // ChatMessageTextHardcoreDeathText: small font, red, 8.5 wide; approximation: kept on screen when the window is narrow]
    uiTextGfx.alpha = hudAlpha;
    if (deathT > 0 && deathAge >= 1 && charType === "hardcore" && fonts.small) {
      const f = fonts.small, lines = wrapPx(f, "You died. Character has been lost.", 8.5 * 16), x = Math.max(4 * K, ux(-14.375));
      lines.forEach((s, i) => drawText(deathText, f, s, x, uy(-6.125) - (lines.length - 1 - i) * 10 * K, K, 0xff393b, 0, 1, 0x000000));
    }

    // Furnace queue
    for (const done of workingJobs()) {
      done.t -= dt;
      if (done.t <= 0) {
        // what a station made waits in it until you open it or an arm takes it; with something else (or a full stack) still
        // lying there it can't go on [decompiled: PugAutomationCraftingSystem, the furnace window's output slot]
        const made = done.at && isSmelter(peekTile(done.at.x, done.at.y)) ? containerAt(done.at.x, done.at.y, 2) : undefined;
        if (made?.[1] && (made[1].id !== done.id || made[1].n >= maxStack(done.id))) { done.t = 0; continue; }
        smelting.splice(smelting.indexOf(done), 1);
        if (made) { stash(made, { id: done.id, n: 1 }, maxStack(done.id), 1, 2); needsSave = true; continue; }
        inv[done.id] = (inv[done.id] ?? 0) + 1;
        popup(`+1 ${labelOf(done.id)}`, P.x - 10, P.y - 10, 0xffd27a);
        play("pickup", 0.4, 0.05);
        needsSave = true;
      }
    }

    const now = new Set([...workingJobs().filter((j) => j.at).map((j) => `${j.at!.x},${j.at!.y}`), ...potWork.keys(), ...machOn]), was = workingAt;
    workingAt = now;
    for (const k of new Set([...was, ...now])) if (was.has(k) !== now.has(k)) { const [x, y] = k.split(",").map(Number); if (FIRE_STATIONS.has(peekTile(x, y)) || MACHINE_ART[peekTile(x, y)]) refreshNear(x, y); }
    for (const k of now) { const [x, y] = k.split(",").map(Number), sm = STATION_SMOKE[peekTile(x, y)]; if (sm) particles.loop(k, sm[0], (x + 0.5) * TILE, (y + 0.5) * TILE, sm[1]); }
    // the shoals' fish: a kind for each water [decompiled: FishShoal: tileset 6 larva fish, 9 mold fish, else the usual]
    const shoals = new Set<string>();
    for (const f of fireflyList) {
      if (f.id !== ENV_FISH) continue;
      const k = `fish:${f.x},${f.y}`, ts = waterTsAt(f.x, f.y), kind = ts === 6 ? "LarvaFish" : ts === 9 ? "MoldFish" : "NormalFish";
      shoals.add(k);
      particles.loop(k, `FishShoal/${kind}`, (f.x + 0.5) * TILE, (f.y + 0.5) * TILE, [0, kind === "NormalFish" ? 0 : -0.125, 0], true);
    }
    // the kart you drive: dust and smoke behind it, more the faster it goes, and dust while it brakes [data: GoKart.prefab; approximation: from its middle's back]
    const drives = riding?.kart ? riding : null, pull = drives ? Math.min(1, Math.abs(drives.kart!.speed) / 2) : 0;
    if (drives) {
      const a = drives.kart!.ang, x = drives.x - Math.cos(a) * TILE * 0.5, y = drives.y - Math.sin(a) * TILE * 0.35;
      for (const [part, mul] of [["DirtParticles", pull], ["Smoke", 0.3 + 0.7 * pull], ["BrakeDust", kartBraking ? 1 : 0]] as const) {
        particles.loop(`kart:${part}`, `GoKart/${part}`, x, y, [0, 0.1, 0]);
        particles.moveLoop(`kart:${part}`, x, y);
        particles.rate(`kart:${part}`, mul);
      }
    }
    // its tyre tracks: a dark ribbon behind each wheel that stays for 3 s, darker and wider while it brakes at speed
    // [data: GoKart.prefab TrackL / TrackR: 0.35 tiles to each side, 0.6 behind, 0.2 wide, black at 0.5; decompiled: GoKart.UpdateGraphics]
    for (const m of tracks) m.t += dt;
    while (tracks.length && tracks[0].t > 3) tracks.shift();
    if (drives) {
      const q = drives.kart!, c = Math.cos(q.ang), s = Math.sin(q.ang), x = drives.x / TILE - c * 0.6, y = drives.y / TILE - s * 0.6, last = tracks[tracks.length - 1];
      const hard = kartBraking ? Math.min(1, (Math.hypot(q.vx, q.vy) * kartPace()) / TILE / 10) : 0, far = last ? Math.hypot(last.x - x, last.y - y) : 9;
      if (Math.abs(q.speed) > 0.01 && far > 0.08) tracks.push({ x, y, sx: -s * 0.35, sy: c * 0.35, t: 0, a: 0.5 * (0.3 + 0.8 * hard), w: 0.2 * (1 + 0.33 * hard), on: far < 1 });
    }
    if (tracks.length || tracksOn) {
      kartTracks.clear();
      for (let i = 1; i < tracks.length; i++) {
        const p = tracks[i - 1], n = tracks[i];
        if (n.on) for (const e of [-1, 1]) kartTracks.moveTo((p.x + e * p.sx) * TILE, (p.y + e * p.sy) * TILE).lineTo((n.x + e * n.sx) * TILE, (n.y + e * n.sy) * TILE)
          .stroke({ width: n.w * TILE, color: 0, alpha: n.a * (1 - n.t / 3) });
      }
      tracksOn = tracks.length > 0;
    }
    // what hums and roars near you: each sound's nearest maker
    const hums = new Map<string, number>(), hum = (key: string, x: number, y: number) => {
      const d = Math.hypot(P.x + P.w / 2 - (x + 0.5) * TILE, P.y + P.h / 2 - (y + 0.5) * TILE) / TILE;
      if (d < SFX[key][0]) hums.set(key, Math.min(hums.get(key) ?? 99, d));
    };
    for (const k of now) { const [x, y] = k.split(",").map(Number), key = MACHINE_SOUND[peekTile(x, y)]; if (key) hum(key, x, y); }
    for (const [x, y, t] of autoNear) if (t === COLLECTOR.tile && elecPowered.has(`${x},${y}`)) hum("itemCollectorScanSfx", x, y);
    for (const k of burners.keys()) { const [x, y] = k.split(",").map(Number); hum("flamethrowerLoopSfx", x, y); }
    if (--humWait <= 0) {
      humWait = 15; // (the tiles around you are looked at four times a second)
      humTiles.length = 0;
      const px = Math.floor((P.x + P.w / 2) / TILE), py = Math.floor((P.y + P.h / 2) / TILE);
      for (let y = py - 8; y <= py + 8; y++) for (let x = px - 8; x <= px + 8; x++) { const key = TILE_SOUND.get(peekTile(x, y)); if (key) humTiles.push([key, x, y]); }
    }
    for (const [key, x, y] of humTiles) hum(key, x, y);
    // the song of the nearest sheet, while you play
    if (playingInst) {
      const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE;
      let song: string | undefined, bd = SHEET_REACH;
      for (let y = Math.floor(py) - 2; y <= py + 2; y++) for (let x = Math.floor(px) - 2; x <= px + 2; x++) {
        const d = peekTile(x, y) === SHEET_STAND ? Math.hypot(x + 0.5 - px, y + 0.5 - py) : 9, s = d <= bd ? SHEETS[containers.get(`${x},${y}`)?.[0]?.id ?? ""] : undefined;
        if (s) { song = s; bd = d; }
      }
      const key = song && INSTRUMENT_NAME[playingInst] + song;
      if (key && SFX[key]) {
        hums.set(key, 0);
        if ((sheetT -= dt) <= 0) { sheetT = 0.5; particles.puff("NoteRed", P.x + P.w / 2, P.y + P.h / 2 - TILE, 1); }
      }
    }
    for (const b of bossList) b.hum((key, x, y) => hum(key, x - 0.5, y - 0.5));
    for (const l of larvae) if (l.snake) hum("wormDiggingLoop", l.x / TILE - 0.5, l.y / TILE - 0.5); // [decompiled: WormSegment.undergroundDiggingLoop]
    for (const l of larvae) if (l.kind === "CavelingShaman") hum("cavelingShamanIdleSfx", l.x / TILE - 0.5, l.y / TILE - 0.5); // [decompiled: CavelingShaman.OnSpawn]
    // its motor: louder and higher with the speed [decompiled: GoKart.UpdateSounds]
    const how = new Map<string, [number, number]>();
    if (drives) {
      const K = VEHICLES[drives.id].kart!;
      hums.set(K.motor, 0);
      how.set(K.motor, [0.2 + 0.8 * pull, K.low + (1 - K.low) * pull]);
      if (kartBraking) hums.set("gokartBrakeLoopSfx", 0);
    }
    if (casting) hums.set("teleportLoop", 0);
    humming = hums;
    loopSounds(hums, how);
    // the sprinklers' water, turned 10 degrees every 0.3 s [decompiled: Sprinkler.RotateSprinkler]
    const spray = new Set<string>(), turn = (sprinkTurn += dt) >= 0.3;
    if (turn) sprinkTurn = 0;
    for (const [x, y, t] of autoNear) {
      if (t !== SPRINKLER || peekTile(x, y) !== t) continue;
      const k = `spray:${x},${y}`;
      spray.add(k);
      particles.loop(k, "Sprinkler/waterParticles", (x + 0.5) * TILE, (y + 0.5) * TILE, [0, 0, 0]);
      if (turn) particles.turnLoop(k, 10);
    }
    // a lit firework's flame and sparks, and its smoke as it flies, three times the flame then
    for (const [k, o] of rockets) {
      const [x, y] = k.split(",").map(Number), flying = o.t >= o.spec.burn, pf = o.spec.big ? "FireworkBig" : "Firework", at = [0.03125, o.spec.big ? 0.4375 : 0.5625, -0.1875];
      const up = Math.max(0, (o.t - o.spec.burn) / o.spec.fly) * o.spec.high;
      for (const part of flying ? ["Fire", o.spec.big ? "Trail" : "Smoke"] : ["Fire", "Sparks"]) {
        const key = `fw:${k}:${part}:${flying}`;
        spray.add(key);
        particles.loop(key, `${pf}/${part}`, (x + 0.5) * TILE, (y + 0.5) * TILE, at, false, (s) => (s.render?.mat && s.emit ? (part === "Fire" ? { ...s, emit: { ...s.emit, rate: flying ? 90 : 30 } } : s) : null));
        particles.lift(key, at[1] + up);
      }
    }
    // the flame turrets' flames, each particle living long enough to reach the end [decompiled: FlamethrowerFX.UpdatePosition]
    for (const [k, f] of burners) {
      if (f.t < FLAMER.intro) continue;
      const [x, y] = k.split(",").map(Number), [fx, fy] = DIRS[f.dir], key = `flame:${k}:${f.dir}:${f.len}`;
      spray.add(key);
      particles.loop(key, "FlamethrowerTurret/FlamethrowerTurretFX", (x + 0.5 + fx * FLAMER.from) * TILE, (y + 0.5 + fy * FLAMER.from) * TILE, [0, 0.35, 0], false, (s) =>
        s.name !== "Flames_new" ? null : { ...s, main: { ...s.main, life: [3, 0.22 * f.len, 0.18 * f.len] }, tf: { pos: [0, 0, 0], rot: [0, [0, 90, 180, 270][f.dir], 0], scale: [1, 1, 1] } });
    }
    const snowing = tal(208) > 0 && deathT <= 0;
    if (snowing) { const x = P.x + P.w / 2, y = P.y + P.h / 2; particles.loop("snow", "SnowEffect/SnowEffect", x, y, [0, 0, 0]); particles.moveLoop("snow", x, y); }
    particles.stopLoops((k) => (k === "snow" && snowing) || (!!drives && k.startsWith("kart:")) || now.has(k) || shoals.has(k) || spray.has(k) || glints.has(k) || bossFx.has(k));
    bossFx.clear();

    craftUI.visible = false; // the crafting window is drawn above, in the games own layout

    // Autosave
    saveTimer += dt;
    // health and hunger change all the time, so save on every interval
    // (after mining, crafting or picking things up, save within a second)
    if (saveTimer >= AUTOSAVE_SECONDS || (needsSave && saveTimer >= 1)) {
      saveTimer = 0;
      needsSave = false;
      writeSave();
    }
  });
  onBitmap.f = null;
  loading.done();
}
main().catch((err) => { console.error(err); loading?.fail(); });
