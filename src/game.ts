import { Application, Container, Filter, GlProgram, Graphics, MeshSimple, Rectangle, Sprite, Text, Texture, TilingSprite, UniformGroup } from "pixi.js";
import { LATER_ORE, NAT_MASTER, COVER_TILESETS, NAT_ARTS, NAT_ART0, ELEC_BY_TILE, ACTION_DELAY, AIR, ANVIL, ARMOR, DURABILITY, DUR_BAR, SALVAGE, GEAR_LEVEL, SALVAGE_RECIPES, SALVAGE_UI, ASSETS_KEY, AUTOSAVE_SECONDS, BASE_MAX_HP, BASE_SPEED, BOSS_AGGRO_TILES, BOSS_AGGRO_HURT_TILES, BOSS_CALM, BOSS_HOME_REST, BOSS_JUMP, BOSS_LEASH_TILES, BOSS_ENRAGE, BOSS_HP, BOSS_LEAP_DAMAGE, BOSS_LOOT, BOSS_REGEN, CHEST, CHUNK, CHUNK_PX, CORE, ENEMY, ENEMY_HEAL_DELAY, ENEMY_REGEN, type EnemyKind, FIST_DAMAGE, FLECK, FLOOR_TINT, FOOD, FURNACE, GROUND_SLIME_SLOW, FONTS, STATUES, STATUE_BASE_OFFSET, STATUE_GROUND_OFFSET, CORE_WAYPOINT, BODY_OFFSET_Y, PLACE_ITEM_OFFSET, PLAYER_ANIM, keyAt, ITEM_FROM_OBJECT, ITEM_ICONS, ITEM_LABEL, UI_LAYOUT, UI_SPRITES, ITEM_TO_TILE, LOOT, MAX_ENEMIES, MAX_HUNGER, MINING_XP_MIN_DAMAGE, MUSHROOM, NO_SPAWN_NEAR_CORE, PICKAXES, PICKUP_TILES, PLAZA_TINT, REACH, RECIPES, REGEN, RESPAWN_SECONDS, ROOT, ROOT_HP, WALL_REDUCTION, WATER, type Recipe, START_FOOD, STARVING_BELOW, STARVING_MOVE_PER_POINT, SWING_TIME, SWORD_INTERVAL, STATUE_GLOW_SECONDS, SLOW_ON_HIT, SLOW_ON_HIT_SECONDS, HIT_DELAY, MELEE_HITBOX, FIST_BOX, type MeleeHitbox, AIM_MAX, AIM_DEFAULT, AIM_ANGLE, BOSS_BODY_R,type Station, TILE, TILE_BASE_DAMAGE, TILES_PER_FOOD, TILE_TO_ITEM, TINBENCH, TORCH, WALL_HP, WANDER, WELL_FED_AT, WELL_FED_MOVE, WELL_FED_MOVE_AT, WORKBENCH, armorReduce, isBlocking, isSolid, rollDamage, rollSpread, skillLevelFromXp, wallSetOf, ROOT_SEED_CHANCE, SHROOM_CHARGE, PLACED_HP, WALL_REGEN_DELAY, CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL, CRATES, HEARTBERRY_PLANT, TULIP_PLANT, PEPPER_PLANT, PLANTS, COPPER_BOULDER, GIANT_MUSHROOM, ENV_FILL, ENV_SIZE, ENV_FILES, COPPERBENCH, WEAPON_DAMAGE, HOES, HOE_COOLDOWN, WATER_CAN_COOLDOWN, WATER_CAN_MAX, WATER_PER_USE, WATERED_SECONDS, SEED_STAGE_SECONDS, PLANT_STAGE_SECONDS, PLANT_HIGHEST_STAGE, SEED_PLANT,
  COOKINGPOT, ALCHEMY, STATIONS, STORAGE, TINANVIL, GLURCH_CHEST, CHEST_KINDS, type CondKind, type Cond, WEAPONS, BOMBS, BOMB_FUSE, GRENADE_FLIGHT, GRENADE_RANGE, STUN_SECONDS, PROJECTILE_LIFE, CRIT_MULT,
  POTIONS, POTION_COOLDOWN, consumeConds, COOK_INGREDIENTS, COOK_TIME, ITEM_OBJECT, firstIsPrimary, labelOf, iconKeyOf,
  HOLE, WOODDOOR, FENCE, WOODSPIKES, SPIKES, BED, DIGSPOT, FLOOR_WOOD, BRIDGE_WOOD, FLOOR_ITEM, GROUND_HP, GROUND_ITEM, SHOVELS,
  SPIKE_DAMAGE, SPIKE_COOLDOWN, DIGSPOT_LOOT, SCENE_SPAWNS, type EnemySpec } from "./config";
import type { CreatureAnim, CreatureStrip } from "./creaturesData";
import { loadLootTables, loadObjectIds, lootLoaded, objectIdOf, rollLoot } from "./loot";
import { type BitFont, drawText, loadFont, texA, textWidth } from "./font";
import { BOSS_POS, WORLD_SEED, setSeed, generate, setWorldGenData, setEnvTable, wallGrassAt, envMarkerAt, ENV_FIREFLY, usingGameGenerator, territoryKindAt, territoryRoll, inStartRoom, isGroundSlime, isPlaza, rnd, roomAt, setStartScene, setupWorld, startCell, START, zoneOf, setScenes, SCENES, scenesNear, sceneAt, dungeonEnemyAt, dungeonCount, envCreatureAt, ENV_BLUE_FIREFLY, ENV_FISH } from "./worldgen";
import { CREATURE_BY_ID, GEN_TILE_BY_ENTITY, PROPS, PROP_FILES, SCENE_FILES, SCENE_OBJECT_TILES, BUILD_SET_NAMES, emissiveOf } from "./config";
import { natOreAt, territoryCover, gameTopAt, gameBiomeAt, genCell, sceneGround, isChrysalis, sceneLootAt, missingObjects, wireAt } from "./worldgen";
import { respawnRules, ruleMatches } from "./envspawn";
import { update as elecUpdate, connFor, newConn, powered as elecPoweredConn, BY_DIR, type Conn } from "./electricity";
import { propLook } from "./scenes";
import { parseAddress, parseStartScene, TILESET_ALIEN, TILESET_STONE } from "./startscene";
import { type SaveData, dbDelete, dbGet, dbSet } from "./db";
import { bitmapOf, ensureAssets } from "./assets";
import { showMenu } from "./menu";
import { initSound, play, sound, startSound, toggleMusic } from "./sound";
import { buildCharacter } from "./character";
import { type SigTable, type TileSet, buildTileSet, pickTile, sliceSheet, tileSignature } from "./tiles";
import { type LayerLut, lutTexture, maskOf, parseTilesetLayers, quadRand } from "./tilesetLayers";
import { AREA_H, AREA_W, LIGHT_RANGE, PugLighting, type PugLight, TILES_H, TILES_W } from "./pugLighting";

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
// albedo of a tile as drawn: its floor or wall art times its tint, with water's 0.9-alpha color over it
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
  if (c.data[i] === WATER) { r = r * 0.1; g = g * 0.1 + 0x41 * 0.9; b = b * 0.1 + 0x7d * 0.9; }
  return [r, g, b];
}

let SAVE_KEY = "world:default"; // set when you pick a world in the menu
let CHAR_KEY = "char:default", CHAR_ID = "default"; // set when you pick a character
// ---------- Editable chunk store ----------
type Chunk = {
  key: string;
  cx: number;
  cy: number;
  data: Uint16Array;
  root: Container | null;
  sprites: Sprite[];
  ore: Graphics | null;
  decor: Graphics | null;
  faces: Graphics | null;
  props: Map<number, Sprite>;
  overlays: Map<number, Sprite>; // ground slime drawn over the floor
  torches: Map<number, { base: Sprite; flame: Sprite }>;
  topMeshes: Map<number, MeshSimple>; // this chunk's wall tops, inside depthLayer
  water?: { runs: TilingSprite[] } | null; // moving caustic light over its water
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
    } else {
      data = new Uint16Array(CHUNK * CHUNK);
      for (let y = 0; y < CHUNK; y++)
        for (let x = 0; x < CHUNK; x++)
          data[y * CHUNK + x] = generate(cx * CHUNK + x, cy * CHUNK + y);
    }
    seedSceneGround(cx, cy);
    c = { key, cx, cy, data, root: null, sprites: [], ore: null, decor: null, faces: null, props: new Map(), overlays: new Map(), torches: new Map(), topMeshes: new Map() };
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
const floors = new Map<string, number>();
// doors standing open ("tx,ty"); a door is closed until used [decompiled: TriggerSetVariationSystem toggles
// the door's variation to variationToToggleTo (WoodDoorEntity 0 -> 1) on the use interaction]; saved
const doorOpen = new Set<string>();
// Enemies stay in the world when you walk away [decompiled: enemies are ordinary entities saved with
// the world, not despawned]: an enemy whose chunk unloads is kept here ("cx,cy" -> enemies) and put
// back when the chunk loads again. Saved with the world.
type StashedEnemy = { kind: EnemyKind; x: number; y: number; hp: number; aggro: boolean };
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
const rugs = new Map<string, number>();
const rugSheets = new Map<number, Texture>();
let rugLut: LayerLut | null = null;
// a room's fences that aren't wood ("tx,ty" -> building tileset: 7 stone, 20 brown), saved with the world;
// every other fence is wood (set 5)
const fenceSets = new Map<string, number>();
const fenceSetAt = (x: number, y: number) => fenceSets.get(`${x},${y}`) ?? 5;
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
      if (g.fence !== undefined && g.fence !== 5) fenceSets.set(k, g.fence);
    }
}
// each character's bed (where they come back when they die), saved with the world
const beds: Record<string, [number, number]> = {};
// ground slime changed since generation ("tx,ty" -> has slime), saved with the world
const slimeEdits = new Map<string, boolean>();
// boss crystals offered to the Core's statues (by crystal item id) [decompiled: LarvaBossStatue, BossStatueSystem]
const statueCrystals = new Set<string>();
const hasGroundSlime = (tx: number, ty: number) => slimeEdits.get(`${tx},${ty}`) ?? isGroundSlime(tx, ty);
// chrysalis tiles broken since generation ("tx,ty"), saved with the world
const chrysBroken = new Set<string>();
const hasChrysalis = (tx: number, ty: number) => !chrysBroken.has(`${tx},${ty}`) && isChrysalis(tx, ty);
// levers switched on ("tx,ty"), saved with the world; tiles with power now (see updateElectricity)
const leverOn = new Set<string>();
const elecPowered = new Set<string>();
// electric doors and drop gates open while powered [decompiled: ElectricalDoor / ElectricalDropGate follow
// SwapColliderCD.swap, set by ActivatedByElectricity]
const ELEC_GATES = new Set(["ElectricalDoorHorizontalEntity", "ElectricalDoorVerticalEntity", "ElectricalDropGateEntity"].map((e) => GEN_TILE_BY_ENTITY[e]).filter((t) => t !== undefined));
// no ground to stand on: water, chasms and dug-out holes
// tiles that light up like a torch: the torch, and the rooms' wall torches [approximation: same light as the torch]
const LIGHT_TILES = new Set([TORCH, ...["TorchLeftWallEntity", "TorchRightWallEntity"].map((e) => GEN_TILE_BY_ENTITY[e]).filter((t) => t !== undefined)]);
const isPit = (t: number) => t === WATER || t === HOLE;
// The player walks over bridges and through doors (a door opens for players; enemies can't use it)
function blocksPlayer(tx: number, ty: number): boolean {
  const t = getTile(tx, ty);
  // a closed door's collider blocks; an open one's doesn't [data: DoorAuthoring changesColliderByVariation]
  if (t === WOODDOOR) return !doorOpen.has(`${tx},${ty}`);
  if (ELEC_GATES.has(t)) return !elecPowered.has(`${tx},${ty}`);
  if (isPit(t) && isBridge(floors.get(`${tx},${ty}`))) return false;
  return isBlocking(t);
}
// what stops an enemy (it only reads loaded chunks): walls, closed doors, fences, beds, and water or
// holes without a bridge
function blocksEnemy(tx: number, ty: number): boolean {
  const t = peekTile(tx, ty);
  if (isSolid(t) || (t === WOODDOOR && !doorOpen.has(`${tx},${ty}`)) || t === FENCE || t === BED) return true;
  if (ELEC_GATES.has(t)) return !elecPowered.has(`${tx},${ty}`);
  return isPit(t) && !isBridge(floors.get(`${tx},${ty}`));
}
// The anchor (south-west) tile of the big object covering an ENV_FILL tile; null for other tiles
function envAnchorOf(tx: number, ty: number): [number, number] | null {
  if (getTile(tx, ty) !== ENV_FILL) return null;
  for (let i = 0; i <= 1; i++)
    for (let j = 0; j <= 1; j++) {
      const s = ENV_SIZE[getTile(tx - i, ty + j)];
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
function cliffTexture(sheet: Texture, rnd: number): Texture | null {
  if (!cliffLut) return null;
  const n = cliffLut.len[0] ?? 0;
  if (n <= 0) return null;
  const idx = cliffLut.start[0] + (n === 1 ? 0 : rnd % n);
  const key = `${sheet.source.uid}:${idx}`;
  let t = cliffCache.get(key);
  if (!t) {
    const r = cliffLut.rects[idx];
    const W = sheet.source.width, H = sheet.source.height;
    t = new Texture({ source: sheet.source, frame: new Rectangle(Math.floor(r.x * W + 0.01), Math.floor(H * (1 - r.y - r.h) + 0.01), 16, Math.round(64 / 3)) });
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
  frames?: number; rect?: [number, number, number, number]; emissive?: boolean };
type EnvSprite = Sprite & { envId?: number; envStage?: string; outlines?: Sprite[] };
const SMALL_CRATES = ["woodenDestructible_small.png", "woodenDestructible_small_2.png", "woodenDestructible_small_3.png",
  "woodenDestructible_small_4.png", "woodenDestructible_small_5.png", "woodenDestructible_small_6.png"];
// a ripe plant: the SpriteObject at (0, 1/64, -5/16), its "ripe" animation's first 16x16 frame
// [data: Plant.prefab; Plant.cs plays stage1/stage2/stage3/ripe by growth stage]
const plantPart = (file: string): EnvPart => ({ files: [file], x: 0, y: 0.015625, z: -0.3125, pivot: [0.5, 0.5], frameW: 16 });
type EnvView = { parts: EnvPart[]; flip?: boolean; look?: (tx: number, ty: number) => { variant: number; flip: boolean }; emissive?: boolean };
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
  // the heart berry uses the plant's default sheet (plant_ripe) [data: SpriteAsset/plant.asset; every
  // other crop has a SpriteAssetSkin (plant_bombPepper, plant_glowTulip, ...) and the heart berry has none]
  [HEARTBERRY_PLANT]: { parts: [plantPart("plant_ripe.png")] },
  [TULIP_PLANT]: { parts: [plantPart("plant_glowTulip_ripe.png")] },
  [PEPPER_PLANT]: { parts: [plantPart("plant_bombPepper_ripe.png")] },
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
for (const [id, p] of Object.entries(PROPS)) {
  ENV_VIEW[Number(id)] = {
    look: (tx, ty) => propLook(tx, 1 - ty, p.files.length - 1, !!p.randomVariant, !!p.randomFlip),
    emissive: p.emissive,
    parts: [p, ...(p.parts ?? [])].map((q) => ({ files: q.files, x: q.x, y: q.y, z: q.z, pivot: q.pivots[0], pivots: Object.fromEntries(q.files.map((f, i) => [f, q.pivots[i] ?? q.pivots[0]])),
      flat: q.flat, frames: q.frames, rect: q.rect, emissive: q.emissive })),
  };
}
const envTex: Record<string, Texture> = {};
const PLANT_PREFIX: Record<number, string> = { [HEARTBERRY_PLANT]: "plant", [TULIP_PLANT]: "plant_glowTulip", [PEPPER_PLANT]: "plant_bombPepper" };
const PLANT_GM: Record<string, string> = { plant: "gm_heartberry.asset", plant_glowTulip: "gm_plant_glowTulip.asset", plant_bombPepper: "gm_plant_bombPepper.asset" };
const PLANT_GRADIENT: Record<string, string> = Object.fromEntries(Object.entries(PLANT_GM).flatMap(([p, gm]) =>
  ["ripe", "stage1", "stage2", "stage3"].map((s) => [`${p}_${s}.png`, gm])));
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
  return { set: tileSets[zoneOf(tx, ty)], rank: 0, tint: FLOOR_TINT };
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
// the corners of a wall's top quad (south-west, north-west, north-east, south-east), with the tile's
// south-west corner at (x0, yS)
function wallTopVerts(tx: number, ty: number, x0: number, yS: number): Float32Array {
  const w = (dx: number, dy: number) => isWallTile(tileAt(tx + dx, ty + dy));
  const N = w(0, -1), S = w(0, 1), W = w(-1, 0), E = w(1, 0);
  const NW = w(-1, -1), NE = w(1, -1), SW = w(-1, 1), SE = w(1, 1);
  const k = TOP_SKEW * TILE;
  const x1 = x0 + TILE, yN = yS - TILE;
  return new Float32Array([
    x0, yS + (!W && S && SW ? k : 0), // south-west
    x0, yN + (!N || (N && W && !NW) ? k : 0), // north-west
    x1, yN + (!N || (N && E && !NE) ? k : 0), // north-east
    x1, yS + (!E && S && SE ? k : 0), // south-east
  ]);
}
function updateWallTop(c: Chunk, tx: number, ty: number, lx: number, ly: number, i: number, sheet: Texture) {
  const old = c.topMeshes.get(i);
  if (old) { old.destroy(); c.topMeshes.delete(i); }
  if (!c.root || !depthLayer || !wallLut) return;
  const w = (dx: number, dy: number) => isWallTile(tileAt(tx + dx, ty + dy));
  const mask = maskOf(w);
  if (mask === 255) return; // inside the roof: plain black, same as the background
  const tex = lutTexture(wallLut, sheet, mask, quadRand(tx, ty));
  if (!tex) return;
  const vertices = wallTopVerts(tx, ty, lx * TILE, ly * TILE);
  const m = new MeshSimple({ texture: tex, vertices, uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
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

function refreshCell(c: Chunk, tx: number, ty: number) {
  if (!c.root) return;
  const lx = tx - c.cx * CHUNK, ly = ty - c.cy * CHUNK;
  const i = ly * CHUNK + lx;
  const id = c.data[i];
  // walls use the art of what they are made of; floors use the biome's floor
  const set = tileSets[isSolid(id) && id !== CORE ? wallSetOf(id) : zoneOf(tx, ty)];
  const sp = c.sprites[i];
  const h = rnd(tx + 11, ty + 17);

  if (isSolid(id) && id !== CORE && wallLut) {
    // the cell itself shows the wall's face (drawn by redrawFaces) or the top of the wall south of it;
    // underneath goes the plain roof piece (walls all round)
    sp.texture = lutTexture(wallLut, set.wall[0], 255, quadRand(tx, ty)) ?? Texture.EMPTY;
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
    const tm = c.topMeshes.get(i);
    if (tm) { tm.destroy(); c.topMeshes.delete(i); }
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

  // ground slime lies on top of the floor; water is drawn over its floor in the water material's
  // deep color [data: DirtWater.mat _ReflectionColor2 (0, 0.26, 0.49); the game's water shader
  // with its reflections and foam isn't reproduced, so this is an approximation]
  const ov = c.overlays.get(i);
  const isWater = id === WATER;
  const wantSlime = isWater || (!isSolid(id) && slimeFloorTex !== null && hasGroundSlime(tx, ty));
  if (ov && (ov.texture === Texture.WHITE) !== isWater) { ov.destroy(); c.overlays.delete(i); }
  if (wantSlime && !c.overlays.get(i)) {
    const o = new Sprite(isWater ? Texture.WHITE : (slimeFloorTex as Texture));
    o.position.set(lx * TILE, ly * TILE);
    if (isWater) { o.width = o.height = TILE; o.tint = 0x00417d; o.alpha = 0.55; } // [approximation: the ground shows through]
    c.root.addChild(o);
    c.overlays.set(i, o);
  }
  // the ground's cliff into the water: tileset_main layer 9 (ground, extruded downward, front faces)
  // picks one of six 16x64 strips from the master sheet; on a water tile with ground to its north its
  // top shows under the translucent water [data: layer 9 front face from height offset.y -3 up to
  // -3 + 1 + heightStretch 2 = 0 (decompiled PugMapLayer2._BuildMeshSingle), so 3 tiles deep; on screen
  // it runs from the water tile's north edge down 3 tiles. Only the part under the water tile itself is
  // drawn: the rest lies under the next water tiles, behind the water's 0.9 alpha.]
  const ck = i + 2 * CHUNK * CHUNK;
  const cliff = c.overlays.get(ck);
  const zoneN = zoneOf(tx, ty - 1);
  const cliffWanted = isPit(id) && cliffLut !== null && masterTex[zoneN] && !isPit(tileAt(tx, ty - 1));
  if (cliffWanted) {
    const t = cliffTexture(masterTex[zoneN]!, quadRand(tx, ty));
    if (t) {
      const s = cliff ?? new Sprite(t);
      s.texture = t;
      s.height = TILE;
      if (!cliff) {
        s.position.set(lx * TILE, ly * TILE);
        const w = c.overlays.get(i);
        c.root.addChildAt(s, w ? c.root.getChildIndex(w) : c.root.children.length);
        c.overlays.set(ck, s);
      }
    }
  } else if (cliff) { cliff.destroy(); c.overlays.delete(ck); }
  // shoreline foam: the water layer (layer 10) of tileset_Dirt_water.png is a white outline where water
  // meets anything else, chosen by the game's table from which neighbors are water
  const fk = i + CHUNK * CHUNK;
  const foam = c.overlays.get(fk);
  const ft = isWater && waterLut && waterSheet
    ? lutTexture(waterLut, tsSheet(waterSheets, genCell(tx, ty)?.waterTs, waterSheet)!, maskOf((dx, dy) => tileAt(tx + dx, ty + dy) === WATER), quadRand(tx, ty)) : null;
  if (ft) {
    const f = foam ?? new Sprite(ft);
    if (!foam) { f.position.set(lx * TILE, ly * TILE); c.root.addChild(f); c.overlays.set(fk, f); }
    f.texture = ft;
  } else if (foam) { foam.destroy(); c.overlays.delete(fk); }
  // slime pieces join up with neighboring slime
  const so = c.overlays.get(i);
  if (so && !isWater && slimeSet) {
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
      const s = cur ?? new Sprite(t);
      s.texture = t;
      if (!cur) { s.position.set(lx * TILE, ly * TILE); c.root.addChild(s); c.overlays.set(ok, s); }
    } else if (cur) { cur.destroy(); c.overlays.delete(ok); }
  }
  // laid floors and bridges (layers 28 / 29, full-adaptive, joining with the same kind next door) and
  // the fence's shadow on the ground (layer 48)
  {
    const fk = floors.get(`${tx},${ty}`) ?? 0;
    const rk = rugs.get(`${tx},${ty}`) ?? -1;
    const fs = fenceSetAt(tx, ty);
    const cov = isSolid(id) ? null : territoryCover(tx, ty);
    const layers: [number, LayerLut | null, Texture | null, (x: number, y: number) => boolean][] = [
      [5, isBridge(fk) ? bridgeLut : floorLut, floorSheets.get(fk) ?? null,
        (x, y) => fk !== 0 && (floors.get(`${x},${y}`) ?? 0) === fk],
      [6, fenceShadowLut, fenceShadowSheets.get(fs) ?? fenceShadowSheet, (x, y) => tileAt(x, y) === FENCE && fenceSetAt(x, y) === fs],
      // a rug lies just above the floor [data: layer 32 TOP face, offset y -1, padding 0.012, so height
      // 0.012 over the floor's 0.009; it joins with the same rug on all 8 sides, ignoreDiagonalQuads 0]
      [7, rugLut, rugSheets.get(rk) ?? null, (x, y) => rk >= 0 && rugs.get(`${x},${y}`) === rk],
      // the chrysalis cover [data: layer 21 ignoreDiagonalQuads 0: joins on all 8 sides]
      [8, chrysLut, chrysSheet, (x, y) => hasChrysalis(x, y) && !isSolid(tileAt(x, y))],
      // wires [data: tileset_extras layer 33 ignoreDiagonalQuads 1: joins on its 4 sides]
      [9, wireLut, wireSheet, (x, y) => wireAt(x, y)],
      // the later territories' chrysalis and ground slime, in their own tileset's sheet (see territoryCover)
      [10, chrysLut, cov?.type === 134 ? coverSheets.get(`c${cov.ts}`) ?? null : null, (x, y) => { const o = territoryCover(x, y); return !!o && !!cov && o.type === 134 && o.ts === cov.ts; }],
      [11, slimeLut, cov?.type === 132 ? coverSheets.get(`s${cov.ts}`) ?? null : null, (x, y) => { const o = territoryCover(x, y); return !!o && !!cov && o.type === 132 && o.ts === cov.ts; }],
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
        const s = cur ?? new Sprite(t);
        s.texture = t;
        // a wire glows while it carries power [approximation of the emissive wire]
        if (k === 9) s.tint = elecPowered.has(`${tx},${ty}`) ? 0xffffff : 0x9a9a9a;
        if (!cur) { s.position.set(lx * TILE, ly * TILE); c.root.addChild(s); c.overlays.set(ok, s); }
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
  const cropFile = crop && PLANTS.has(id) ? `${PLANT_PREFIX[id]}_stage${crop.stage + 2}.png` : null;
  const env: EnvView | undefined = cropFile && envTex[cropFile] ? { parts: [plantPart(cropFile)] } : ENV_VIEW[id];
  const stageKey = cropFile ?? "";
  const old = c.props.get(i);
  if (old && (old as EnvSprite).envId !== undefined && ((old as EnvSprite).envId !== id || ((old as EnvSprite).envStage ?? "") !== stageKey)) {
    // a different environment object (or none) now stands here
    (old as EnvSprite).outlines?.forEach((o) => o.destroy());
    old.destroy();
    c.props.delete(i);
  }
  if (env && !c.props.get(i) && env.parts.every((p) => envTex[p.files[0]])) {
    // [data: graphical prefab] each part sits at its local position from the object's south-west
    // tile center (x east, z north, y up; one tile of height shows as one tile up the screen),
    // placed by its sprite's pivot
    const lk = env.look?.(tx, ty);
    const flip = lk ? lk.flip : env.flip && rnd(tx * 7 + 11, ty * 3 + 5) < 0.5;
    const made: Sprite[] = [], emis: Sprite[] = [];
    for (const p of env.parts) {
      const file = lk ? p.files[lk.variant] ?? p.files[0] : p.files[Math.floor(rnd(tx + 31, ty + 17) * p.files.length) % p.files.length];
      const base = envTex[file];
      // a strip of animation frames shows its first; an atlas sprite its rectangle (y counted from the bottom)
      const fw = p.rect ? p.rect[2] : p.frameW ?? (p.frames ? Math.floor(base.width / p.frames) : base.width), fh = p.rect ? p.rect[3] : base.height;
      const tex = p.rect ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x + p.rect[0], base.frame.y + base.height - p.rect[1] - p.rect[3], fw, fh) })
        : fw !== base.width ? new Texture({ source: base.source, frame: new Rectangle(base.frame.x, base.frame.y, fw, fh) }) : base;
      const s = new Sprite(tex);
      const pv = p.pivots?.[file] ?? p.pivot;
      const cxp = c.root.x + lx * TILE + 8 + p.x * TILE, cyp = c.root.y + ly * TILE + 8 - (p.y + p.z) * TILE;
      // whole pixels, as the game's pixel-snapped sprites; a flipped sprite mirrors about its pivot
      const left = Math.round(flip ? cxp - (1 - pv[0]) * fw : cxp - pv[0] * fw), top = Math.round(cyp - (1 - pv[1]) * fh);
      if (flip) s.scale.x = -1;
      s.position.set(flip ? left + fw : left, top);
      s.zIndex = p.flat ? DEPTH_FLOOR + 5 : depthOfTile(ty) + made.length * 0.001;
      (depthLayer ?? c.root).addChild(s);
      made.push(s);
      const et = (p.emissive ?? env.emissive) ? envTex[emissiveOf(file)] : undefined;
      if (et) {
        // emissiveColor (1, 1, 1): the emissive sprite added as it is
        const e = new Sprite(et);
        e.scale.x = s.scale.x;
        e.position.copyFrom(s.position);
        e.blendMode = "add";
        propEmisLayer.addChild(e);
        emis.push(e);
      }
    }
    const main = made.find((_, k) => !env.parts[k].flat) ?? made[0];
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
  if (isProp && !prop) {
    const tex = bigRoot
      ? bigRoot
      : id === CHEST
      ? (chestTex as Texture)
      : id === MUSHROOM
      ? mushroomTex[Math.floor(rnd(tx + 5, ty + 9) * mushroomTex.length) % mushroomTex.length]
      : id === DIGSPOT
      ? digSpotTex[Math.min(2, zoneOf(tx, ty))] ?? propTex[id]
      : propTex[id];
    const m = new Sprite(tex);
    m.anchor.set(0.5, 1);
    // objects wider than a tile are centred on their footprint (it runs east of the anchor)
    const wide = (ENV_SIZE[id]?.[0] ?? 1) * TILE;
    m.position.set(c.root.x + lx * TILE + wide / 2, c.root.y + ly * TILE + (id === MUSHROOM ? 14 : 16));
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
    c.props.set(i, m);
  } else if (!isProp && prop) {
    (prop as Sprite & { outlines?: Sprite[] }).outlines?.forEach((o) => o.destroy());
    prop.destroy();
    c.props.delete(i);
  }
}

function redrawOre(c: Chunk) {
  if (!c.ore) return;
  const g = c.ore;
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      // the later ores sit in the biome's own walls (see natOreAt)
      if (isSolid(id) && !FLECK[id]) {
        const ore = natOreAt(tx, ty), lc = ore >= 0 ? laterOreTex.get(ore) : undefined;
        if (lc && lc.length) g.texture(lc[Math.floor(rnd(tx * 3 + 7, ty * 5 + 1) * lc.length) % lc.length], 0xffffff, x * TILE, y * TILE, TILE, TILE);
        continue;
      }
      const color = FLECK[id];
      if (!color) continue;
      // ore chunks from the biome's master template, on the whole wall (roof and face), as in the game
      const chunks = oreTex[wallSetOf(id)];
      if (chunks && chunks.length)
        g.texture(chunks[Math.floor(rnd(tx * 3 + 7, ty * 5 + 1) * chunks.length) % chunks.length], 0xffffff, x * TILE, y * TILE, TILE, TILE);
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
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      if (!isSolid(id) || id === CORE) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      if (isSolid(tileAt(tx, ty + 1))) continue;
      const zone = wallSetOf(id); // the face matches what the wall is made of
      const px = x * TILE, py = y * TILE;
      const faces = faceTex[zone];
      // the game's wall face layer (layer 4): a 16x16 piece from the master sheet, with end pieces
      // where the wall row stops to the east or west
      // wood walls use the base-building table's face layer on their own master sheet
      const fLut = zone === 3 || zone === 4 ? bbFaceLut ?? faceLut : faceLut;
      const ft = fLut && masterTex[zone] &&
        lutTexture(fLut, masterTex[zone], maskOf((dx, dy) => dy === 0 && isSolid(tileAt(tx + dx, ty)) && tileAt(tx + dx, ty) !== CORE), quadRand(tx, ty));
      if (ft) g.texture(ft, 0xffffff, px, py, TILE, TILE);
      else if (faces && faces.length) {
        // neighboring walls take neighboring columns, so the cobbles run on across a wall
        const col = ((tx % 5) + 5) % 5;
        g.texture(faces[col], 0xffffff, px, py, TILE, FACE_H);
      }
      // wall grass hangs on the front face [data: tileset_main layer wallGrass, tileFaces FRONT,
      // its 6 sprites picked per tile]; the game's environment rules put it on dirt walls
      const wg = wallGrassTex[zone];
      if (wg && wg.length && wallGrassAt(tx, ty)) g.texture(wg[quadRand(tx, ty) % wg.length], 0xffffff, px, py, TILE, TILE);
    }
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
  c.root = root;
  c.sprites = [];
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const sp = new Sprite();
      sp.position.set(x * TILE, y * TILE);
      root.addChild(sp);
      c.sprites.push(sp);
    }
  c.decor = new Graphics();
  c.faces = new Graphics();
  c.ore = new Graphics();
  root.addChild(c.decor, c.faces, c.ore);
  layer.addChild(root);
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) refreshCell(c, c.cx * CHUNK + x, c.cy * CHUNK + y);
  redrawDecor(c);
  redrawFaces(c);
  redrawOre(c);
  updateWaterFx(c);
  onChunkBuilt?.(c);
}
// Water light [data: WaterAmplify.mat: _CausticsTex caustics_1.png, _CausticsColor (0.116, 0.297, 0.462,
// a 0.376), _ReflectionColor1 (0.428, 0.714, 1); the Amplify_Water shader's code isn't in the export, so
// the caustics are drawn added over the water and drift, and a second faint layer moving the other way
// stands in for its warped reflections [approximation]]
let causticsTex: Texture | null = null;
const laterOreTex = new Map<number, Texture[]>();
function updateWaterFx(c: Chunk) {
  if (!c.root || !causticsTex) return;
  for (const s of c.water?.runs ?? []) s.destroy({ children: true });
  c.water = null;
  // one strip per run of water tiles in a row (no masks)
  const runs: TilingSprite[] = [];
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; ) {
      if (c.data[y * CHUNK + x] !== WATER) { x++; continue; }
      let x1 = x;
      while (x1 < CHUNK && c.data[y * CHUNK + x1] === WATER) x1++;
      const fx = new TilingSprite({ texture: causticsTex, width: (x1 - x) * TILE, height: TILE });
      fx.position.set(x * TILE, y * TILE);
      fx.blendMode = "add";
      fx.tint = 0x1d4c76;
      fx.alpha = 0.376;
      const refl = new TilingSprite({ texture: causticsTex, width: (x1 - x) * TILE, height: TILE });
      refl.blendMode = "add";
      refl.tint = 0x6db6ff;
      refl.alpha = 0.32; // (relative to its parent's 0.376)
      refl.tileScale.set(2);
      fx.addChild(refl);
      c.root.addChild(fx);
      runs.push(fx);
      x = x1;
    }
  if (runs.length) c.water = { runs };
}
function animateWater(time: number) {
  for (const c of chunks.values()) {
    if (!c.water) continue;
    for (const fx of c.water.runs) {
      const ox = -(c.cx * CHUNK_PX + fx.x), oy = -(c.cy * CHUNK_PX + fx.y);
      fx.tilePosition.set(ox + time * 6, oy + time * 4);
      (fx.children[0] as TilingSprite).tilePosition.set(ox - time * 9, oy + Math.sin(time * 0.7) * 6);
    }
  }
}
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
  c.overlays.clear();
  for (const m of c.topMeshes.values()) m.destroy();
  c.topMeshes.clear();
  c.root?.destroy({ children: true });
  c.root = null;
  c.sprites = [];
  c.ore = null;
  c.decor = null;
  c.faces = null;
}

function setTile(tx: number, ty: number, v: number) {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = getChunk(cx, cy);
  c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)] = v;
  edited.add(c.key);
  // a room's stone or brown fence that is taken down is gone; a fence built there later is wood
  if (v !== FENCE) fenceSets.delete(`${tx},${ty}`);
  // The tile and its 8 neighbors may need a different sprite now
  // (two rows up: a wall's roof rim depends on whether the wall below it shows a face)
  for (let dy = -2; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      const nc = chunks.get(`${Math.floor(nx / CHUNK)},${Math.floor(ny / CHUNK)}`);
      if (nc) refreshCell(nc, nx, ny);
    }
  redrawDecor(c);
  redrawFaces(c);
  redrawOre(c);
  // The wall above a changed tile may gain or lose its face; it can sit in the chunk above
  const above = chunks.get(`${cx},${Math.floor((ty - 1) / CHUNK)}`);
  if (above && above !== c) {
    redrawFaces(above);
    redrawOre(above);
  }
}

// redraw a tile and its neighbors (for layers that join up, like dug-up ground)
function refreshNear(tx: number, ty: number) {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      const nc = chunks.get(`${Math.floor(nx / CHUNK)},${Math.floor(ny / CHUNK)}`);
      if (nc) refreshCell(nc, nx, ny);
    }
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
type Stack = { id: string; n: number; d?: number };
const maxDur = (id: string) => DURABILITY[id] ?? 0;
const durOf = (s: Stack) => s.d ?? maxDur(s.id);
const isBroken = (s: Stack | null | undefined) => !!s && maxDur(s.id) > 0 && durOf(s) <= 0;
// slots 0-9 hotbar, 10-29 bag (2 rows, like the game's starting inventory), 50-52 helm/chest/pants.
// Slots 30-49 are kept empty so older saves (which had 4 bag rows) keep the same layout; anything
// found there on load is moved into free slots or dropped at your feet.
// Equipment slots 50-59, in the character window's order: helm, chest, pants, necklace, ring,
// ring, offhand, lantern, bag, pet
const BAG_SLOTS = 30, EQUIP_FIRST = 50, EQUIP_COUNT = 10;
const slots: (Stack | null)[] = Array(EQUIP_FIRST + EQUIP_COUNT).fill(null);
const invSlots = slots; // (another name for use where a local list is also called slots)
const UNSTACKABLE = new Set(["woodpick", "pickaxe", "tinpickaxe", "sword", "tinsword", "slimesword", "woodsword", "woodhoe", "copperhoe", "watercan",
  "tinhoe", ...Object.keys(SHOVELS), ...Object.keys(ARMOR), ...Object.keys(WEAPONS)]);
const STACK_MAX = 9999;
const maxStack = (id: string) => (UNSTACKABLE.has(id) ? 1 : STACK_MAX);
const countOf = (id: string) => slots.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0);
// room left for an item in the hotbar and bag
const roomFor = (id: string) => {
  let r = 0;
  for (let i = 0; i < BAG_SLOTS; i++) {
    const s = slots[i];
    if (!s) r += maxStack(id);
    else if (s.id === id) r += maxStack(id) - s.n;
  }
  return r;
};
// add items: first onto stacks you already have, then into the first empty slot (hotbar first,
// like the game). Returns how many didn't fit.
function addItem(id: string, n: number): number {
  for (let i = 0; i < BAG_SLOTS && n > 0; i++) {
    const s = slots[i];
    if (s && s.id === id && s.n < maxStack(id)) {
      const k = Math.min(n, maxStack(id) - s.n);
      s.n += k;
      n -= k;
    }
  }
  for (let i = 0; i < BAG_SLOTS && n > 0; i++)
    if (!slots[i]) {
      const k = Math.min(n, maxStack(id));
      slots[i] = { id, n: k };
      n -= k;
    }
  return n;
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
const pendingDrops: { id: string; n: number }[] = [];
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
  return c;
};
// items this character has ever had (for the "New item" notice), and the notices on screen
const seenItems = new Set<string>();
const notices: { text: string; t: number; fade?: number }[] = [];
const coreRootsGone: number[] = []; // which of the Core's 4 root sprites have been broken off
let selected = 0;
const stats = { hp: BASE_MAX_HP, hunger: START_FOOD, regenRate: 0, regenT: 0, walked: 0 };
// armor only counts while worn in an equipment slot, like the game
// broken gear gives no stats
const wornIds = () => { const out: string[] = []; for (let j = 0; j < EQUIP_COUNT; j++) { const s = slots[EQUIP_FIRST + j]; if (s && !isBroken(s)) out.push(s.id); } return out; };
// Timed conditions from food and potions (a new one of the same kind replaces the old one)
const buffs = new Map<CondKind, { value: number; t: number }>();
const buffOf = (k: CondKind) => buffs.get(k)?.value ?? 0;
// A stat from everything worn plus the timed conditions
type GearStat = "crit" | "dodge" | "melee" | "range" | "magic" | "rangeSpd" | "critDmg" | "speed" | "mining";
const gearStat = (k: GearStat) => {
  let v = 0;
  for (const id of wornIds()) v += (ARMOR[id]?.[k] as number | undefined) ?? 0;
  if (k === "crit" || k === "melee" || k === "range" || k === "speed") v += buffOf(k);
  return v;
};
// Farming state (saved with the world): dug-up ground, watered ground (seconds of water left) and
// growing crops (kind = the plant tile it becomes; stage -1 is the seed, then the plant's stages
// 0-1; at the plant's highest stage it is an ordinary ripe plant and leaves this map)
const tilled = new Set<string>();
const watered = new Map<string, number>();
type Crop = { kind: number; stage: number; t: number };
const crops = new Map<string, Crop>();
let waterCanFill = WATER_CAN_MAX; // the water can's fullness (saved with the character)
// Max health: base + worn armor, +5% while well fed [wiki]
const maxHp = () => {
  let m = BASE_MAX_HP + buffOf("maxhp");
  for (const id of wornIds()) m += ARMOR[id]?.hp ?? 0;
  return Math.round(m * foodMultiplier());
};
const armorTotal = () => wornIds().reduce((n, id) => n + (ARMOR[id]?.armor ?? 0), 0);
// Armor blocks 75% of its value from each hit, at most 75% of the hit [decompiled]
const afterArmor = (dmg: number) => armorReduce(dmg, armorTotal());
// Starving (food under 25) lowers damage and max health 1% per point; well fed (75+) adds 5% [wiki]
const foodMultiplier = () =>
  stats.hunger >= WELL_FED_AT ? 1.05 : stats.hunger < STARVING_BELOW ? 1 - (STARVING_BELOW - stats.hunger) / 100 : 1;
// The hotbar is a row of 10 slots of the inventory: the first row, or another one picked with the
// hotbar arrows [decompiled: ItemSlotsBarUI hotbarStartIndex]
let hotbarStart = 0;
const hotbarRows = () => Math.ceil(BAG_SLOTS / 10);
const hotbar = { get length() { return 10; } } as unknown as (string | null)[];
for (let i = 0; i < 10; i++) Object.defineProperty(hotbar, i, { get: () => slots[hotbarStart + i]?.id ?? null });
const heldSlot = () => hotbarStart + selected;
const held = () => slots[heldSlot()]?.id ?? null;
// the held item as far as using it goes: a broken tool or weapon works like an empty hand
const heldUse = () => { const s = slots[heldSlot()]; return s && !isBroken(s) ? s.id : null; };
function syncHotbar() {}
// Skills grow as you use them: mining speeds up digging, melee adds damage
const skills = { mining: 0, melee: 0 }; // experience points
let bossDefeated = false;
// skill level from XP, with the game's own curve [decompiled: SkillExtensions]
const skillLevelOf = (k: "mining" | "melee") => skillLevelFromXp(k, skills[k]);

// The player's body is a circle of radius 0.2 tiles at its position [data: PlayerGhostEntity.prefab
// PhysicsShape sphere r 0.2, colliding with categories 4/5]; walls are 1x1 tile boxes [decompiled:
// CreateMapPhysicsSystem BoxGeometry size (1, 2, 1)]. P's box is centered on that position.
const PLAYER_R = 0.2 * TILE;
// Move the player's circle and push it out of walls along the contact normal, so it slides along
// walls and rounds corners the way a sphere does in Unity Physics
function movePlayer(dx: number, dy: number) {
  let cx = P.x + P.w / 2 + dx, cy = P.y + P.h / 2 + dy;
  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    const x0 = Math.floor((cx - PLAYER_R) / TILE), x1 = Math.floor((cx + PLAYER_R) / TILE);
    const y0 = Math.floor((cy - PLAYER_R) / TILE), y1 = Math.floor((cy + PLAYER_R) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        if (!blocksPlayer(tx, ty)) continue;
        const nx = Math.max(tx * TILE, Math.min(cx, (tx + 1) * TILE)), ny = Math.max(ty * TILE, Math.min(cy, (ty + 1) * TILE));
        let ex = cx - nx, ey = cy - ny;
        const d = Math.hypot(ex, ey);
        if (d >= PLAYER_R) continue;
        if (d < 1e-6) {
          // center inside the box: push out the shortest way
          const l = cx - tx * TILE, r = (tx + 1) * TILE - cx, u = cy - ty * TILE, b = (ty + 1) * TILE - cy;
          const m = Math.min(l, r, u, b);
          if (m === l) cx = tx * TILE - PLAYER_R; else if (m === r) cx = (tx + 1) * TILE + PLAYER_R;
          else if (m === u) cy = ty * TILE - PLAYER_R; else cy = (ty + 1) * TILE + PLAYER_R;
        } else {
          ex /= d; ey /= d;
          cx = nx + ex * PLAYER_R;
          cy = ny + ey * PLAYER_R;
        }
        moved = true;
      }
    if (!moved) break;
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
// own and goes with you into any world; the world (dug tiles, map, gravestones, the boss, where
// each character stands) is saved with the world.
type CharSave = { slots: ({ id: string; n: number; d?: number } | null)[]; skills: { mining: number; melee: number }; hp: number; hunger: number; seen?: string[]; water?: number };
async function loadSave() {
  let ch: CharSave | undefined;
  try {
    ch = await dbGet(CHAR_KEY);
    if (ch) {
      ch.slots.forEach((v, i) => { if (i < slots.length) slots[i] = v && v.n > 0 ? { id: v.id, n: v.n, ...(typeof v.d === "number" ? { d: v.d } : {}) } : null; });
      Object.assign(skills, ch.skills);
      stats.hp = ch.hp;
      stats.hunger = ch.hunger;
      for (const id of ch.seen ?? []) seenItems.add(id);
      if (typeof ch.water === "number") waterCanFill = ch.water;
    }
  } catch (err) {
    console.warn("Could not load character:", err);
  }
  try {
    const s: SaveData | undefined = await dbGet(SAVE_KEY);
    if (!s) return;
    const pos = s.positions?.[CHAR_ID] ?? (s.positions ? null : s.player);
    if (pos) { P.x = pos.x; P.y = pos.y; }
    if (!ch) {
      // a world saved before characters existed: its inventory and skills become this character's
      if (typeof s.player.hp === "number") stats.hp = s.player.hp;
      if (typeof s.player.hunger === "number") stats.hunger = s.player.hunger;
      if (s.slots) s.slots.forEach((v, i) => { if (i < slots.length) slots[i] = v && v.n > 0 ? { id: v.id, n: v.n, ...(typeof v.d === "number" ? { d: v.d } : {}) } : null; });
      else if (s.inv) {
        for (const id of (s.hotbar ?? []).filter((x): x is string => !!x)) if (s.inv[id] > 0) { addItem(id, s.inv[id]); s.inv[id] = 0; }
        for (const k of Object.keys(s.inv)) if (s.inv[k] > 0) addItem(k, s.inv[k]);
      }
      if (s.skills) Object.assign(skills, s.skills);
    }
    savedChunks = s.chunks ?? {};
    for (const e of s.explored ?? []) explored.add(e);
    bossDefeated = !!s.bossDefeated;
    if (s.graves) graves.push(...s.graves);
    if (s.coreRootsGone) coreRootsGone.push(...s.coreRootsGone);
    for (const k of s.tilled ?? []) tilled.add(k);
    for (const [k, v] of s.watered ?? []) watered.set(k, v);
    for (const [k, v] of s.crops ?? []) crops.set(k, { ...v });
    for (const [k, v] of s.containers ?? []) containers.set(k, v.map((x) => (x && x.n > 0 ? { id: x.id, n: x.n, ...(typeof x.d === "number" ? { d: x.d } : {}) } : null)));
    for (const [k, v] of s.floors ?? []) floors.set(k, v);
    for (const k of s.groundSeeded ?? []) groundSeeded.add(k);
    for (const [k, v] of s.rugs ?? []) rugs.set(k, v);
    for (const [k, v] of s.fenceSets ?? []) fenceSets.set(k, v);
    for (const k of s.doorOpen ?? []) doorOpen.add(k);
    for (const [k, v] of s.enemyStash ?? []) enemyStash.set(k, v.map((e) => ({ ...e, kind: e.kind as EnemyKind })));
    for (const k of s.enemyPopulated ?? []) enemyPopulated.add(k);
    for (const [k, v] of s.areaLastNear ?? []) areaLastNear.set(k, v);
    for (const [k, v] of s.areaPending ?? []) areaPending.set(k, v);
    worldTime = s.worldTime ?? 0;
    for (const [k, v] of s.slimeEdits ?? []) slimeEdits.set(k, v);
    for (const k of s.chrysBroken ?? []) chrysBroken.add(k);
    for (const k of s.leverOn ?? []) leverOn.add(k);
    for (const c of s.statueCrystals ?? []) statueCrystals.add(c);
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
    const left = addItem(st.id, st.n);
    if (left > 0) pendingDrops.push({ id: st.id, n: left });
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
async function writeSave() {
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
    explored: [...explored],
    bossDefeated,
    tilled: [...tilled],
    watered: [...watered],
    crops: [...crops].map(([k, v]) => [k, { ...v }]),
    // (empty ones aren't kept)
    containers: [...containers].filter(([, v]) => v.some((x) => x)).map(([k, v]) => [k, v.map((x) => (x ? { ...x } : null))]),
    floors: [...floors],
    groundSeeded: [...groundSeeded],
    rugs: [...rugs],
    fenceSets: [...fenceSets],
    doorOpen: [...doorOpen],
    enemyStash: stashWithLive(),
    enemyPopulated: [...enemyPopulated],
    areaLastNear: [...areaLastNear],
    areaPending: [...areaPending],
    worldTime,
    beds: { ...beds },
    slimeEdits: [...slimeEdits],
    chrysBroken: [...chrysBroken],
    leverOn: [...leverOn],
    statueCrystals: [...statueCrystals],
  };
  const ch: CharSave = { slots: slots.map((v) => (v ? { ...v } : null)), skills: { ...skills }, hp: stats.hp, hunger: stats.hunger, seen: [...seenItems], water: waterCanFill };
  try {
    await dbSet(SAVE_KEY, data);
    await dbSet(CHAR_KEY, ch);
  } catch (err) {
    console.warn("Could not save:", err);
  }
}

// ---------- Crafting ----------
// The cooking pot's meals: every pair of ingredients (the same one twice too). Which one leads
// (and so which dish it becomes) follows CookedFoodCD.GetPrimaryIngredient with the game's object
// ids; without ObjectID.json the first of the pair leads [fallback].
function cookRecipes() {
  if (RECIPES.some((r) => r.station === "cookingpot")) return;
  COOK_INGREDIENTS.forEach((a, i) => COOK_INGREDIENTS.slice(i).forEach((b) => {
    const ia = objectIdOf(ITEM_OBJECT[a]), ib = objectIdOf(ITEM_OBJECT[b]);
    const aFirst = ia === undefined || ib === undefined || a === b ? true : firstIsPrimary(ia, ib);
    const [p, s] = aFirst ? [a, b] : [b, a];
    const dish = FOOD[p]?.dish;
    if (!dish) return;
    const id = `cooked:${dish}:${p}:${s}`;
    RECIPES.push({ id, name: labelOf(id), desc: "Cooks in 10 sec", cost: a === b ? { [a]: 2 } : { [a]: 1, [b]: 1 }, station: "cookingpot", time: COOK_TIME });
  }));
}
function canCraft(r: Recipe): boolean {
  if (r.unique && (inv[r.id] ?? 0) > 0) return false;
  return Object.entries(r.cost).every(([item, n]) => (inv[item] ?? 0) >= n);
}
function costText(r: Recipe): string {
  return Object.entries(r.cost)
    .map(([item, n]) => `${n} ${labelOf(item)}`)
    .join(", ");
}

// ---------- HUD drawing helpers ----------
// Item icons cut from the player's own loot sprite sheets (positions in ITEM_ICONS come from the
// game's data). Tool and weapon icons point at a 40x40 animation frame where the tool fills only
// part of it, so those are trimmed to the tool itself.
const itemIcons: Record<string, Texture> = {};
// the game's pixel fonts (see FONTS in config.ts), loaded once the player's files are read
const fonts: Record<string, BitFont | null> = {};
async function buildItemIcons(assets: Record<string, ArrayBuffer>) {
  const sheets = new Map<string, { canvas: HTMLCanvasElement; tex: Texture } | null>();
  for (const [item, [sheet, x, y, w, h]] of Object.entries(ITEM_ICONS)) {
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
    const sh = sheets.get(sheet);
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
const MINI_W = 210, MINI_H = 120, MINI_PX = 3, MINI_TILES = 4;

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

async function main() {
  const assets = await ensureAssets();
  const picked = await showMenu(assets);
  const chosen = picked.world;
  SAVE_KEY = `world:${chosen.id}`;
  CHAR_ID = picked.character.id;
  CHAR_KEY = `char:${CHAR_ID}`;
  setSeed(chosen.seed);
  // the start room comes from the game's own StartScene data in the player's files
  const text = (n: string) => (assets[n] ? new TextDecoder().decode(assets[n]) : undefined);
  const sceneText = text("StartScene.asset");
  const scene = sceneText ? parseStartScene(sceneText) : null;
  if (!scene) console.warn("StartScene.asset not found or not readable; using the simple start area.");
  setStartScene(scene, text("MushroomEntity.asset"));
  // loot tables and the object list they use, from the player's own files
  loadObjectIds(text("ObjectID.json"));
  cookRecipes();
  loadLootTables(text("LootTableBank.asset"));
  if (!lootLoaded()) console.warn("LootTableBank.asset not found; drops use simple fallbacks.");
  setupWorld();
  // the game's own world generator (its compute shader, run with WebGL2) and tile rules
  setWorldGenData(text("CoreKeeper World Default Parameters.asset"), text("TileTypeMapping.asset"));
  setEnvTable(text("EnvironmentSpawnObjectsTable.asset"));
  // the game's rooms, placed through the world with its own rules (see scenes.ts)
  setScenes(SCENE_FILES.map(text), Object.fromEntries([...Object.keys(SCENE_OBJECT_TILES), ...Object.keys(SCENE_SPAWNS)].map((n) => [n, text(`${n}.asset`)])), text);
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
  const coreCanvas = await bitmapOf(assets["coreBase.png"]);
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
  initSound(assets);
  const nearestTex = async (file: string) => {
    const t = Texture.from(await bitmapOf(assets[file]));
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
  void (async () => {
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
  for (const [set, name] of Object.entries(BUILD_SET_NAMES))
    if (assets[`tileset_${name}_rug.png`]) rugSheets.set(Number(set), await nearestTex(`tileset_${name}_rug.png`));
  if (assets["tileset_BaseBuildingWood_fenceShadow.png"]) fenceShadowSheet = await nearestTex("tileset_BaseBuildingWood_fenceShadow.png");
  for (const [set, master, name] of [[5, "decoration.png", "Wood"], [7, "decoration2.png", "Stone"], [20, "paintable_brown_tileset.png", "Brown"]] as const) {
    if (assets[master]) fenceMaster.set(set, await nearestTex(master));
    const sh = `tileset_BaseBuilding${name}_fenceShadow.png`;
    if (assets[sh]) fenceShadowSheets.set(set, await nearestTex(sh));
  }
  for (const f of ["woodDoor_horizontal_closed.png", "woodDoor_horizontal_open.png", "woodDoor_vertical_closed.png", "woodDoor_vertical_open_top.png"])
    if (assets[f]) doorTex[f] = await nearestTex(f);
  if (doorTex["woodDoor_horizontal_closed.png"]) propTex[WOODDOOR] = doorTex["woodDoor_horizontal_closed.png"];
  if (assets["wood_spike_Trap_base.png"]) propTex[WOODSPIKES] = await nearestTex("wood_spike_Trap_base.png");
  if (assets["spikeTrapBase.png"]) propTex[SPIKES] = await nearestTex("spikeTrapBase.png");
  for (const f of ["spikeTrapWood_attack.png", "spikeTrapSpike_attack.png", "spikeTrapWood_idle.png", "spikeTrapSpike_idle.png"])
    if (assets[f]) fxTex[f] = await nearestTex(f);
  if (assets["bed.png"]) propTex[BED] = await nearestTex("bed.png");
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
  for (const f of ["bomb.png", "dynamitePack.png", "grenadeProjectile.png", "slingshotProjectile.png", "musketProjectile.png", "bolt_projectile.png", "wood_arrow_projectile.png", "explodeDecal 1_0.png", "puffs_dust.png"])
    if (assets[f]) fxTex[f] = await nearestTex(f);
  if (assets["tileset_Dirt_chrysalis.png"]) chrysSheet = await nearestTex("tileset_Dirt_chrysalis.png");
  if (assets["hartcore_special_tileset.png"]) wireSheet = await nearestTex("hartcore_special_tileset.png");
  if (assets["caustics_1.png"]) { causticsTex = await nearestTex("caustics_1.png"); causticsTex.source.addressMode = "repeat"; causticsTex.source.scaleMode = "linear"; }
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
  for (const f of [...ENV_FILES, ...PROP_FILES]) {
    if (!f.endsWith(".png") || !assets[f] || envTex[f]) continue;
    const gm = PLANT_GRADIENT[f] && text(PLANT_GRADIENT[f]);
    if (!gm) { envTex[f] = await nearestTex(f); continue; }
    // [data: GradientMapDataBlock] a gradient-mapped sprite is drawn in grays; the gray picks one of
    // the map's N colors (N gray steps of 256/N), so the same plant art becomes each crop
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
    envTex[f] = t;
  }
  // The mouse pointer: cursor_inv from the UI atlas, recoloured by the default cursor skin's gradient
  // map (CursorBlue: the arrow's grays become blues) [data: CursorSkins -> cursor_inv_BlueCursor]
  {
    const atlas = "sactx-0-256x128-Uncompressed-ui";
    const gm = text("CursorBlue.asset");
    if (assets[atlas]) {
      const src = await bitmapOf(assets[atlas]);
      const cv = document.createElement("canvas");
      cv.width = cv.height = 8;
      const ctx = cv.getContext("2d")!;
      ctx.drawImage(src, 147, 94, 8, 8, 0, 0, 8, 8);
      if (gm) {
        const cols = [...gm.matchAll(/rgba: (\d+)/g)].map((m) => Number(m[1]));
        const img = ctx.getImageData(0, 0, 8, 8), d = img.data;
        for (let k = 0; k < d.length; k += 4) {
          if (!d[k + 3]) continue;
          const v = cols[Math.min(cols.length - 1, Math.floor((d[k] * cols.length) / 256))];
          d[k] = v & 255; d[k + 1] = (v >>> 8) & 255; d[k + 2] = (v >>> 16) & 255;
        }
        ctx.putImageData(img, 0, 0);
      }
      pointerTex = Texture.from(cv);
      pointerTex.source.scaleMode = "nearest";
    }
  }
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
  // Orange slime: one 10-frame strip of 16x13
  const slimeSheet = await nearestTex("slimeBlob_orange_move.png");
  const slimeFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: slimeSheet.source, frame: new Rectangle(i * 16, 0, 16, 13) }));
  // Red slime: 10 frames of 23x18; shrooman: 9 frames of 19x17 (one strip, flipped for left)
  const redSheet = await nearestTex("slimeBlob_red_move.png");
  const redFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: redSheet.source, frame: new Rectangle(i * 23, 0, 23, 18) }));
  const shroomSheet = await nearestTex("shrooman_move.png");
  const shroomFrames = Array.from({ length: 9 }, (_, i) =>
    new Texture({ source: shroomSheet.source, frame: new Rectangle(i * 19, 0, 19, 17) }));
  // The read creatures (see creaturesData.ts): each animation's down / side / up strip, cut into its
  // frame count [data: sprite asset srcFrameCount, fps, loop, pivot]
  type CStrip = { frames: Texture[]; pivot: [number, number] };
  type CAnim = { fps: number; loop: boolean; down?: CStrip; side?: CStrip; up?: CStrip };
  // [data: GradientMapDataBlock] a gray sprite's gray picks one of its gradient map's N colors
  const gradientTex = async (file: string, gm: string) => {
    const cols = [...gm.matchAll(/rgba: (\d+)/g)].map((m) => Number(m[1]));
    const cv = await bitmapOf(assets[file]);
    const ctx = cv.getContext("2d")!;
    const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
    for (let k = 0; k < d.length; k += 4) {
      if (!d[k + 3]) continue;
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
    const gmText = gm && text(gm);
    const t = gmText ? await gradientTex(s.file, gmText) : await nearestTex(s.file);
    const fw = Math.floor(t.width / n);
    return { frames: Array.from({ length: n }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(t.frame.x + i * fw, t.frame.y, fw, t.height) })), pivot: s.pivot };
  };
  const creatureAnim = async (a: CreatureAnim, gm?: string): Promise<CAnim> =>
    ({ fps: a.fps, loop: a.loop, down: await creatureStrip(a.down, a.frames, gm), side: await creatureStrip(a.side, a.frames, gm), up: await creatureStrip(a.up, a.frames, gm) });
  const creatureAnims: Record<string, Record<string, CAnim>> = {};
  const creatureShot: Record<string, CAnim> = {};
  // the extra parts (an animal's head, a goat's horns): per part, its animations and depth
  const creatureParts: Record<string, { anims: Record<string, CAnim>; z: number }[]> = {};
  for (const [kind, spec] of Object.entries(ENEMY)) {
    if (!spec.gen) continue;
    const m: Record<string, CAnim> = {};
    for (const a of spec.gen.anims) { const ca = await creatureAnim(a, spec.gen.gm); if (ca.down || ca.side || ca.up) m[a.name] = ca; }
    if (Object.keys(m).length) creatureAnims[kind] = m;
    for (const p of spec.gen.parts ?? []) {
      const pm: Record<string, CAnim> = {};
      for (const a of p.anims) { const ca = await creatureAnim(a, p.gm); if (ca.down || ca.side || ca.up) pm[a.name] = ca; }
      if (Object.keys(pm).length) (creatureParts[kind] ??= []).push({ anims: pm, z: p.z });
    }
    if (spec.gen.ranged?.sprite) creatureShot[kind] = await creatureAnim(spec.gen.ranged.sprite, spec.gen.ranged.gm);
  }
  // The clay worm's head, body and tail, drawn turned in 18 degree steps [data: starGrubHead / Body /
  // Tail _<angle>.png; reading 0 as facing up and 180 as facing down: guess]
  const wormTex: Record<"head" | "body" | "tail", (Texture | undefined)[]> = { head: [], body: [], tail: [] };
  for (const [part, max] of [["head", 180], ["body", 90], ["tail", 180]] as const)
    for (let a = 0; a <= max; a += 18) {
      const f = `starGrub${part[0].toUpperCase()}${part.slice(1)}${a ? "_" + a : ""}.png`;
      wormTex[part].push(assets[f] ? await nearestTex(f) : undefined);
    }
  // fish shoals' blinking stars [data: star_blinking sprites 0, 1, 3: 7x7 at x 0 / 7 / 21, y 56 from the bottom]
  const starFrames: Texture[] = [];
  if (assets["star_blinking_0.png"]) {
    const t = await nearestTex("star_blinking_0.png");
    for (const sx of [0, 7, 21]) starFrames.push(new Texture({ source: t.source, frame: new Rectangle(t.frame.x + sx, t.frame.y + t.height - 56 - 7, 7, 7) }));
  }
  // Giant slime boss: 4 columns x 5 rows of 100x95 frames
  const bossSheet = await nearestTex("boss_slime.png");
  const bf = (c: number, r: number) => new Texture({ source: bossSheet.source, frame: new Rectangle(c * 100, r * 95, 100, 95) });
  const bossIdle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bf(i % 4, Math.floor(i / 4)));
  const bossSquash = [0, 1, 2, 3].map((i) => bf(i, 2));
  const bossAir = bf(2, 3);
  const bossLand = [bf(0, 4), bf(1, 4), bf(2, 4), bf(3, 3)];

  const minerCanvas = await buildCharacter(assets, picked.character.look);
  const minerBase = Texture.from(minerCanvas);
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
  // wall cracks, over the light map like the hover box (a wall's top is often unlit here, which would
  // hide them), placed on the wall's top quad
  const crackLayer = new Container();
  const playerSpr = new Sprite(standDown);
  playerSpr.anchor.set(0.5, 0.5); // the body sprite's pivot is its center [data: Miner_* sprites]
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
  const coreEmisTex = await nearestTex("core_idle_emissive.png");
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
  plazaSpr.visible = !START; // with the real start room loaded, its alien floor is the platform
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
    const r = new Sprite(await nearestTex(file));
    placeOnCore(r, x, ROOTS_HEIGHT + y, z, ax, ay);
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
  };
  const statueLights: { x: number; y: number; statue: StatueObj }[] = [];
  // each statue in the start room: where it stands (tile), what it takes, and its emissive layers
  type StatueObj = { tx: number; ty: number; crystal?: string; station?: Station; glow: number; emis: Sprite[] };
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
        place(new Sprite(await nearestTex(st.base)), o.x, o.y, STATUE_BASE_OFFSET, 0.5, 0.5);
        place(new Sprite(await nearestTex(st.top)), o.x, o.y, st.topOffset, 0.5, 0, depthOfTile(o.y) + 0.01);
        const so: StatueObj = { tx: o.x, ty: o.y, crystal: "crystal" in st ? st.crystal : undefined, station: "station" in st ? st.station : undefined, glow: 99, emis: [] };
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
      play("dirtHit", 0.6, 0.1, 0.8);
    });
  }
  for (const i of coreRootsGone) if (coreRootSprs[i]) coreRootSprs[i].visible = false;
  rebuildCoreEmission();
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
  const pugTiles = new Uint8Array(TILES_W * TILES_H * 4);
  const entityLayer = depthLayer;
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
  for (const [id, file] of Object.entries(HELD_SHEETS)) {
    if (!assets[file]) continue;
    const base = await nearestTex(file);
    heldFrames[id] = [0, 1, 2].map((c) => [0, 1, 2].map((r) => new Texture({ source: base.source, frame: new Rectangle(c * 40, r * 40, 40, 40) })));
  }
  let swingAnim = 99; // time since the last swing started (counts up; large = idle)
  let swingHeld = false; // the button is being held for another swing
  const popupGfx = new Graphics(); // floating combat text, in world space
  const torchGlowGfx = new Graphics(); // torches' glow sprites, added over the light map
  torchGlowGfx.blendMode = "add";
  // Everything lit goes in litLayer. With the WebGL2 pipeline it is drawn through litFilter, the
  // game's final steps per pixel: [PugRP/Deferred screen pass] color = albedo x light, then
  // [ColorResolve, Filmic] the tonemap on that color. Emission and effects are added after.
  const litLayer = new Container();
  depthLayer.addChild(playerSpr, heldSpr);
  litLayer.addChild(chunkLayer, depthLayer);
  pug.rawOut = true;
  const litUniforms = new UniformGroup({ uLightRect: { value: new Float32Array([0, 0, 1, 1]), type: "vec4<f32>" } });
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
uniform sampler2D uTexture; uniform sampler2D uLight; uniform vec4 uLightRect;
vec3 toLin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 aces(vec3 x){ return x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14); }
void main(void){
  vec4 c = texture(uTexture, vTextureCoord);
  if(c.a <= 0.0){ finalColor = vec4(0.0); return; }
  vec3 alb = toLin(c.rgb / c.a);
  vec2 uv = (vScreen - uLightRect.xy) / uLightRect.zw;
  vec3 enc = (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? vec3(0.0) : texture(uLight, uv).rgb;
  vec3 x = alb * enc * enc * ${LIGHT_RANGE}.0;
  float lum = dot(x, vec3(0.2126, 0.7152, 0.0722));
  vec3 a = aces(x);
  vec3 t = clamp(a + (x - a) * exp(-lum * 3.0), 0.0, 1.0);
  finalColor = vec4(toSrgb(t) * c.a, c.a);
}`,
    }),
    resources: { litUniforms, uLight: pugTex.source, uLightSampler: pugTex.source.style },
  });
  const litFilters = [litFilter];
  world.addChild(litLayer, glowSprite, lightSprite, pugSprite, coreGlowSpr, coreEmisSpr, statueEmisLayer, propEmisLayer, torchGlowGfx, crackLayer, overlay, popupGfx);

  // ----- Enemies, pickups -----
  type Larva = {
    kind: EnemyKind;
    aggro: boolean;
    lastHit: number;
    x: number; y: number; hp: number; spr: Sprite; dir: "down" | "up" | "side";
    anim: number; hurtT: number; atkCd: number; wanderT: number; wx: number; wy: number; kbx: number; kby: number;
    // mushroom charge: idle -> wind-up -> charge in a straight line -> stunned after a collision
    charge?: { state: "idle" | "windup" | "charge" | "stun"; t: number; dx: number; dy: number; hit: boolean };
    stunT?: number;
    // slowed (movement per mille, seconds left), e.g. by the slime sword
    slow?: number; slowT?: number;
    // a read creature: the animation it plays once (attack...) and its time left; ranged cooldown;
    // a trap's cooldown; an acid larva's pre-chase wind-up; fleeing (animals that were hit)
    act?: string; actT?: number; actHit?: boolean; shotCd?: number; trapCd?: number; preT?: number; animName?: string;
    // the clay worm: where its head has been, and its body / tail sprites
    trail?: { x: number; y: number }[]; segs?: Sprite[]; parts?: Sprite[];
  };
  const larvae: Larva[] = [];
  const LW = 10, LH = 8; // larva hitbox
  const larvaHits = (x: number, y: number) => {
    const x0 = Math.floor((x - LW / 2) / TILE), x1 = Math.floor((x + LW / 2 - 0.001) / TILE);
    const y0 = Math.floor((y - LH / 2) / TILE), y1 = Math.floor((y + LH / 2 - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) if (blocksEnemy(tx, ty) || !chunkLoaded(tx, ty)) return true;
    return false;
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
    else spr.anchor.set(0.5, kind === "larva" ? 0.7 : 0.8);
    entityLayer.addChild(spr);
    larvae.push({ kind, aggro: ENEMY[kind].aggressive, lastHit: 0, x, y, hp: ENEMY[kind].hp, spr, dir: "down", anim: Math.random() * 10, hurtT: 0, atkCd: 0.5, wanderT: 0, wx: 0, wy: 0, kbx: 0, kby: 0 });
  };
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
        l.hp = e.hp;
        l.aggro = e.aggro;
      }
    }
    if (enemyPopulated.has(c.key)) return;
    enemyPopulated.add(c.key);
    for (let y = 0; y < CHUNK; y++)
      for (let x = 0; x < CHUNK; x++) {
        if (c.data[y * CHUNK + x] !== AIR) continue;
        const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
        if (Math.hypot(tx, ty) < NO_SPAWN_NEAR_CORE || inStartRoom(tx, ty)) continue;
        const px = (tx + 0.5) * TILE, py = (ty + 0.5) * TILE;
        // a dungeon's own enemies (see worldgen/dungeons.ts)
        const de = dungeonEnemyAt(tx, ty);
        // an item lying there (caveling skulls)
        if (de?.startsWith("item:")) { pickups.push({ item: de.slice(5), x: px, y: py, vx: 0, vy: 0, t: 0, z: 0, vz: 0, wait: 0 }); continue; }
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
  liveEnemies = () => larvae.map((l) => ({ kind: l.kind, x: l.x, y: l.y, hp: l.hp, aggro: l.aggro }));
  // keep an enemy whose chunk is unloading, to put back when it loads
  const stashLarva = (l: Larva) => {
    const k = `${Math.floor(l.x / CHUNK_PX)},${Math.floor(l.y / CHUNK_PX)}`;
    enemyStash.set(k, [...(enemyStash.get(k) ?? []), { kind: l.kind, x: l.x, y: l.y, hp: l.hp, aggro: l.aggro }]);
    removeLarva(l);
  };  // Dropped items pop out with a little hop, then lie on the ground until you walk close; then
  // they are pulled in. z is the height of the hop; wait is how long before it can be picked up.
  type Pickup = { item: string; x: number; y: number; vx: number; vy: number; t: number; z: number; vz: number; wait: number };
  const pickups: Pickup[] = [];
  const drop = (item: string, x: number, y: number, wait = 0.35) => {
    const a = Math.random() * Math.PI * 2, sp = 10 + Math.random() * 30;
    pickups.push({ item, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, z: 0, vz: 70 + Math.random() * 30, wait });
  };
  // thrown items wait longer so you don't grab them straight back
  const dropLater = (item: string, x: number, y: number) => drop(item, x, y, 1.5);
  const PICKUP_RANGE = PICKUP_TILES * TILE; // [decompiled: PickUpItemSystem 1.4 tiles]
  // Roll one of the game's loot tables and drop what it gives (items the web edition doesn't have
  // yet are skipped). Returns false when the loot tables aren't loaded, so callers can fall back.
  const dropLoot = (table: number, x: number, y: number): boolean => {
    if (!lootLoaded()) return false;
    for (const [name, n] of rollLoot(table)) {
      const item = ITEM_FROM_OBJECT[name];
      if (!item) continue;
      for (let k = 0; k < Math.min(n, 200); k++) drop(item, x, y);
    }
    return true;
  };
  // Breaking a crate, a wild plant or a giant mushroom: what it drops, then its whole footprint
  // is cleared
  const breakEnvObject = (tx: number, ty: number, id: number) => {
    const [sx, sy] = ENV_SIZE[id] ?? [1, 1];
    // the drop point is the middle of the object (its footprint runs east and north of the anchor)
    const cx = (tx + sx / 2) * TILE, cy = (ty + 1 - sy / 2) * TILE;
    if (CRATES.has(id)) {
      // [data: WoodenDestructibleEntity loot table 42, LargeWoodenDestructibleEntity1-3 table 43,
      // plus customLoot: 20% one wood]
      dropLoot(id === CRATE ? 42 : 43, cx, cy);
      if (Math.random() < 0.2) drop("wood", cx, cy);
      play("dirtHit", 0.6, 0.1, 1.4);
    } else if (PLANTS.has(id)) {
      // [data: *PlantEntity objectToDropWhenHarvested (the crop), and a 75% chance of its seed]
      const [crop, seed] = id === HEARTBERRY_PLANT ? ["heartberry", "heartberryseed"] : id === TULIP_PLANT ? ["glowtulip", "glowtulipseed"] : ["bombpepper", "bombpepperseed"];
      const k = `${tx},${ty}`;
      if (crops.has(k)) {
        // a crop that hasn't ripened gives back just its seed [data: a growing crop is the seed's own
        // entity (HeartBerrySeedEntity objectID 8001, turnsIntoPlantID 8002), so breaking it drops the seed]
        crops.delete(k);
        drop(seed, cx, cy);
      } else {
        drop(crop, cx, cy);
        if (Math.random() < 0.75) drop(seed, cx, cy);
      }
      play("dirtHit", 0.4, 0.1, 1.6);
    } else if (id === GIANT_MUSHROOM) {
      drop("giantmushroom", cx, cy); // [data: GiantMushroomEntity loot drop 5502 GiantMushroom2, chance 1]
      play("dirtHit", 0.5, 0.1, 1.2);
    } else if (PROPS[id]) {
      // a room's prop: its loot table [data: lootTableID], if it has one
      if (PROPS[id].loot !== undefined) dropLoot(PROPS[id].loot!, cx, cy);
      play("dirtHit", 0.5, 0.1, 1.3);
    }
    for (let i = 0; i < sx; i++) for (let j = 0; j < sy; j++) setTile(tx + i, ty - j, AIR);
  };

  // ----- Boss -----
  const boss = {
    active: false, x: (BOSS_POS.x + 0.5) * TILE, y: (BOSS_POS.y + 0.5) * TILE, hp: BOSS_HP, aggro: false,
    state: "idle" as "idle" | "squash" | "air" | "land" | "rest", t: 0, sx: 0, sy: 0, ex: 0, ey: 0,
    hurtT: 0, touchCd: 0, anim: 0, spr: null as Sprite | null, lastHit: 0,
    enraged: false, restT: 0, airT: 0.4, slow: 0, slowT: 0,
  };
  const bossBar = new Graphics();
  const bossName = new Text({
    text: "Glurch the Abominous Mass",
    style: { fill: 0xffe0c0, fontSize: 18, fontFamily: "monospace", fontWeight: "bold" },
  });
  bossBar.visible = false;
  bossName.visible = false;
  const startBoss = () => {
    boss.active = true;
    boss.hp = BOSS_HP;
    boss.state = "idle";
    boss.t = 0;
    boss.aggro = false;
    boss.enraged = false;
    boss.restT = 0;
    boss.x = (BOSS_POS.x + 0.5) * TILE;
    boss.y = (BOSS_POS.y + 0.5) * TILE;
    const spr = new Sprite(bossIdle[0]);
    spr.anchor.set(0.5, 0.82);
    entityLayer.addChild(spr);
    boss.spr = spr;
  };
  const endBoss = (killed: boolean) => {
    boss.active = false;
    boss.spr?.destroy();
    boss.spr = null;
    if (killed) {
      bossDefeated = true;
      play("bossDeath", 0.8, 0);
      // [data: SlimeBossEntity customLoot (chance 1): SlimeBossCrystal "Glurch Eye" and SlimeOil
      // "Slime Oil Idol", then lootTableID 11; BossAuthoring chestToSpawn GlurchChest 171, offset 0]
      // [decompiled: DropLootSystem.DropBossChestJob] the loot goes into a Glurch chest placed where
      // the boss died (rounded to its tile). If something already stands there, the chest drops
      // as an item instead, and so does the loot.
      const loot: [string, number][] = [["glurcheye", 1], ["slimeoil", 1]];
      if (lootLoaded()) for (const [name, n] of rollLoot(BOSS_LOOT)) { const it = ITEM_FROM_OBJECT[name]; if (it) loot.push([it, n]); }
      else loot.push(["slime", 9], ["copper", 3], ["tin", 2]);
      const ctx = Math.floor(boss.x / TILE), cty = Math.floor(boss.y / TILE);
      const free = getTile(ctx, cty) === AIR && getTile(ctx + 1, cty) === AIR && !overlapsPlayer(ctx, cty) && !overlapsPlayer(ctx + 1, cty);
      if (free) {
        setTile(ctx, cty, GLURCH_CHEST);
        setTile(ctx + 1, cty, ENV_FILL);
        const c = containerAt(ctx, cty, CHEST_KINDS[GLURCH_CHEST].slots);
        for (const [item, n] of loot) moveInto({ id: item, n }, c, c.map((_, j) => j));
      } else {
        drop("glurchchest", boss.x, boss.y - 10);
        for (const [item, n] of loot) for (let j = 0; j < Math.min(n, 200); j++) drop(item, boss.x, boss.y - 10);
      }
      popup("Glurch defeated!", boss.x - 30, boss.y - 50, 0xffd27a);
      needsSave = true;
    }
  };

  // [decompiled: SlimeBossSystem, on FinishLanding] the tiles within 1.5 of where Glurch lands lose
  // their dug-up / watered ground, water and pits fill in with ground, and each gets ground slime
  // again at 70% (rng.NextFloat() > 0.3) or loses it; "immune" tiles (the Core) are skipped
  const bossSlimeTrail = () => {
    const bx = boss.x / TILE - 0.5, by = boss.y / TILE - 0.5;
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
        slimeEdits.set(k, Math.random() > 0.3);
        refreshNear(tx2, ty2);
      }
    needsSave = true;
  };

  const deathText = new Text({
    text: "You fainted...",
    style: { fill: 0xf0e0c8, fontSize: 40, fontFamily: "monospace", fontWeight: "bold" },
  });
  deathText.visible = false;
  // Floating combat text, drawn in the world with the game's own font [decompiled: CombatText]:
  // numbers use the tiny font (other messages the small one), start up to 1/3 tile from the hit,
  // pop in over 1/6 s and rise along the "FloatUp" clip, stay 5/6 s, then fade for 1/8 s.
  // Colors from the CombatText prefab: white, red (you were hurt), green, all at 70% opacity.
  type Popup = { text: string; wx: number; wy: number; age: number; color: number; number: boolean };
  const popups: Popup[] = [];
  const popupLayer = new Container();
  const popup =(text: string, wx: number, wy: number, color: number) => {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.33 * TILE;
    const number = /^-?\d+$/.test(text);
    // the game's palette for damage numbers [data: CombatText prefab]
    const c = !number ? color : color === 0xff5a4a ? 0xff0000 : color === 0x8fe08f ? 0x00ff00 : 0xffffff;
    popups.push({ text, wx: Math.round(wx + Math.cos(a) * r), wy: Math.round(wy + Math.sin(a) * r), age: 0, color: c, number });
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

  const gainSkill = (k: "mining" | "melee", xp: number) => {
    const before = skillLevelOf(k);
    skills[k] += xp;
    const after = skillLevelOf(k);
    if (after > before) {
      // the real game shows "+1 mining" above you when a skill goes up
      popup(`+${after - before} ${k}`, P.x + P.w / 2, P.y - 6, 0xffffff);
      play("craft", 0.4, 0);
    }
  };

  // ----- Durability [decompiled: ChangeDurabilitySystem, PlayerController.PlayEquipmentBreakSound,
  // InventoryUtility.TryReplaceBrokenObject] -----
  // what counts as "the same kind" when a broken tool is swapped for another (the game's ObjectType)
  const toolKind = (id: string) => PICKAXES.some((p) => p.id === id) ? "pick" : HOES.has(id) ? "hoe"
    : WEAPONS[id]?.ranged ? "ranged" : id === "coppersledge" ? "sledge" : WEAPONS[id] || WEAPON_DAMAGE[id] ? "melee" : id;
  const equipmentBreak = () => {
    play("anvil", 0.5, 0.1, 2);
    play("toolBreak", 1, 0.1);
    popup("Broken!", P.x + P.w / 2, P.y - 8, 0xe53d3d);
  };
  // the held item loses 1 (a pickaxe swing that hits a wall, a weapon swing that hits an enemy,
  // a shot, a hoe dig). At 0 it breaks and the first unbroken item of its kind swaps into its slot.
  function wearHeld() {
    const i = heldSlot(), s = slots[i];
    if (!s || !maxDur(s.id) || isBroken(s)) return;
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
    if (dmg < mh * 0.03) return;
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
  const hurtPlayer = (dmg: number) => {
    // dodge chance (whole percent) from gear [decompiled: EntityUtility]
    if (Math.random() * 100 < gearStat("dodge")) { popup("Dodge", P.x + P.w / 2, P.y - 8, 0xffffff); return; }
    const d = afterArmor(dmg);
    wearArmor(d);
    stats.hp -= d;
    P.hurtT = 0.3;
    P.sinceHit = 0;
    popup(String(d), P.x + P.w / 2, P.y - 8, 0xff5a4a);
    play("playerHurt", 0.7);
  };

  // Full map (M)
  let mapOpen = false;
  let mapTimer = 0;
  const bigMap = new Graphics();
  bigMap.visible = false;
  const mapTitle = new Text({
    text: "Map   (M or Esc to close)",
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

  let deathT = 0;
  // handy for debugging from the browser console
  (window as any).__cavekit = { floors, beds, save: writeSave, editedN: () => edited.size, buildDbg: () => ({ floorLut: floorLut && { bits: floorLut.bits, n: floorLut.rects.length }, floorSheet: !!floorSheet, bridgeLut: !!bridgeLut, fenceLut: fenceLut && { bits: fenceLut.bits, n: fenceLut.rects.length }, fenceFrontLut: fenceFrontLut && { bits: fenceFrontLut.bits, n: fenceFrontLut.rects.length }, master3: !!masterTex[3], bbFace: !!bbFaceLut,
    floorLen: floorLut && floorLut.len.slice(0, 256).map((n, m) => n > 0 ? m : -1).filter((m) => m >= 0),
    floorFrame0: floorLut && floorSheet && (() => { const t = lutTexture(floorLut, floorSheet, 0, 0); return t && [t.frame.x, t.frame.y, t.frame.width, t.frame.height, floorSheet.source.width, floorSheet.source.height]; })(),
    floorHere: (() => { const tx = Math.floor(P.x / TILE), ty = Math.floor(P.y / TILE); const c = getChunk(Math.floor(tx / CHUNK), Math.floor(ty / CHUNK)); const i = (ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK); const s = c.overlays.get(i + 5 * CHUNK * CHUNK); return s && c.root ? { vis: s.visible, idx: c.root.getChildIndex(s), n: c.root.children.length, alpha: s.alpha, w: s.width } : null; })() }), crops, tilled, watered, larvae, pickups, P, stats, inv, world, spawnLarva, zoom, sound, setTile, getTile, boss, seed: WORLD_SEED, saveKey: SAVE_KEY,
    craft: (id: string) => doCraft(RECIPES.find((r) => r.id === id)!), smelting: () => smelting, bossPos: () => BOSS_POS, hotbar,
    crackMeshes: () => crackMeshes,
    enemies: { larvae, enemyStash, enemyPopulated, areaLastNear, areaPending, time: () => worldTime, setTime: (t: number) => { worldTime = t; }, respawnArea, turnsBetween },
    rollLoot, lootLoaded, skills, skillLevelOf, wg: { gameTopAt, gameBiomeAt, respawnRules, genCell, territoryKindAt, isGroundSlime, hasChrysalis, missingObjects, wireAt, elecPowered, usingGameGenerator, zoneOf, scenesNear, sceneAt, dungeonEnemyAt, envCreatureAt, envMarkerAt, SCENES: () => SCENES }, wallDamage: () => wallDamage, mouse: () => mouse,
    // dev: advance the game by n frames of ms each (for testing while the browser tab is hidden)
    step: (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) app.ticker.update(app.ticker.lastTime + ms); },
    // dev: render the current frame to a PNG blob (for testing without a visible browser tab)
    pug,
    snap: async () => {
      app.renderer.render(app.stage);
      const c = app.renderer.extract.canvas({ target: app.stage, frame: new Rectangle(0, 0, app.screen.width, app.screen.height) }) as HTMLCanvasElement;
      return await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
    } };
  let spawnTimer = 2;
  let shake = 0; // screen shake near Glurch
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
  let eatCd = 0;
  const potionCd = new Map<string, number>();
  let farmCd = 0;
  // what eating or drinking does: food points, instant heals and losses, healing over time
  // (value / 10 a second) and timed conditions
  const applyConds = (list: Cond[]) => {
    for (const k of list) {
      if (k.id === "food") stats.hunger = Math.min(MAX_HUNGER, stats.hunger + k.value);
      else if (k.id === "healPct") {
        const h = Math.round((maxHp() * k.value) / 100);
        stats.hp = Math.min(maxHp(), stats.hp + h);
        popup(`+${h}`, P.x + P.w / 2, P.y - 8, 0x5aff6a);
      } else if (k.id === "hurt") {
        stats.hp -= k.value;
        P.hurtT = 0.3;
        popup(String(k.value), P.x + P.w / 2, P.y - 8, 0xff5a4a);
        play("playerHurt", 0.7);
      } else if (k.id === "regen") { stats.regenRate = k.value / 10; stats.regenT = k.dur; }
      else if (k.dur > 0) buffs.set(k.id, { value: k.value, t: k.dur });
    }
  };
  let lowHpWarned = false;
  app.stage.addChild(world);

  // HUD
  const hud = new Graphics();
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
  app.stage.addChild(hud, mini, helpText, statsText, ...slotIcons, ...slotNums, ...slotCounts, bossBar, bossName, popupLayer, deathText, invUI, bigMap, mapTitle);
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
  let torchList: { x: number; y: number }[] = [];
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
  const CRAFT_COLS = 3;
  // the station whose recipes the crafting window shows: the best one in reach, else bare hands
  const STATION_ORDER: Station[] = ["glurchstatue", "salvage", "alchemy", "cookingpot", "tinanvil", "tinbench", "anvil", "copperbench", "furnace", "workbench"];
  const craftStation = (): Station => STATION_ORDER.find((x) => nearStation(x)) ?? "hand";
  // Where every slot and panel is right now (used both to draw and to work out clicks)
  // slot = which inventory slot it shows (hotbar 0-9, bag 10-49, equipment 50-52)
  type SlotRef = { box: Box; kind: "hotbar" | "inv" | "equip" | "recipe" | "button" | "trash" | "trashCan" | "hotbarArrow" | "hint" | "salvage" | "salvButton" | "repairToggle" | "chest" | "chestButton"; index: number; item: string | null; slot?: number };
  // the stack you are carrying on the mouse cursor while moving items around, like the game
  let cursorStack: Stack | null = null;
  // the trash can's slot is a plain 1-slot inventory: items put in stay there (and can be taken
  // back) until the can under it is clicked, which destroys them [decompiled: TrashCanHandler,
  // TrashCanInventoryUI.TrashItemInSlot, wired to the TrashCanButton's onLeftClick]
  let trashStack: Stack | null = null;
  let trashLidT = 0; // the can's lid-bounce animation timer
  function trashClick() {
    play("select", 0.35, 0.05);
    if (cursorStack && trashStack && cursorStack.id === trashStack.id) { trashStack.n += cursorStack.n; cursorStack = null; }
    else [cursorStack, trashStack] = [trashStack, cursorStack];
    needsSave = true;
  }
  function trashDestroy() {
    trashLidT = 0.25;
    play("metalSmall", 0.7, 0.1, 0.6);
    if (trashStack) { play("woodBreak", 0.9, 0.1, 0.9); trashStack = null; needsSave = true; }
  }
  // ----- Salvage and Repair Station [decompiled: SalvageAndRepairUI, InventoryUtility.TrySalvageObject,
  // RepairOrReinforce, GetCraftingMaterialInfosForRecipe, GetScrapPartsValue; UIMouse repair mode] -----
  // the slots of the nearest station (its own stored inventory, kept when you leave)
  let salvageSlots: (Stack | null)[] = Array(6).fill(null);
  const bindSalvage = () => {
    const t = nearestTileOf(SALVAGE);
    if (t) salvageSlots = containerAt(t[0], t[1], 6);
  };
  // ----- Chests [decompiled: Chest.Use, ItemSlotsUIContainer, InventoryUtility.QuickStack / Sort /
  // QuickStackToNearbyChests] -----
  let openChest: [number, number] | null = null;
  // the open chest's kind (slot count and columns), from the tile it stands on
  const chestKind = () => (openChest ? CHEST_KINDS[peekTile(openChest[0], openChest[1])] ?? CHEST_KINDS[STORAGE] : CHEST_KINDS[STORAGE]);
  const chestSlots = () => (openChest ? containerAt(openChest[0], openChest[1], chestKind().slots) : null);
  function openChestAt(tx: number, ty: number) {
    openChest = [tx, ty];
    invOpen = true;
    craftOpen = false;
    play("chest", 0.6, 0);
  }
  // put the cursor stack in / take it from a container slot (left: all, right: half or one)
  function containerClick(c: (Stack | null)[], k: number, right: boolean) {
    play("select", 0.35, 0.05);
    needsSave = true;
    const here = c[k];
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
  const moveInto = (st: Stack, slotsOf: (Stack | null)[], idx: number[], fits: (i: number) => boolean = () => true) => {
    if (maxStack(st.id) > 1)
      for (const i of idx) {
        const t = slotsOf[i];
        if (t && t.id === st.id && t.n < maxStack(st.id)) { const n = Math.min(st.n, maxStack(st.id) - t.n); t.n += n; st.n -= n; }
        if (st.n <= 0) return;
      }
    for (const i of idx) if (!slotsOf[i] && fits(i)) { slotsOf[i] = { ...st }; st.n = 0; return; }
  };
  // shift-click in the chest: the stack goes to your bag (hotbar first, like the game's MoveOrDrop)
  function chestShiftClick(k: number) {
    const c = chestSlots(), st = c?.[k];
    if (!c || !st) return;
    play("select", 0.35, 0.05);
    moveInto(st, invSlots, Array.from({ length: BAG_SLOTS }, (_, i) => i));
    if (st.n <= 0) c[k] = null;
    needsSave = true;
  }
  // the stackable items you carry that the chest already has go into it
  function quickStackInto(c: (Stack | null)[]) {
    let moved = false;
    for (let i = 0; i < BAG_SLOTS; i++) {
      const st = invSlots[i];
      if (!st || maxStack(st.id) <= 1 || !c.some((x) => x?.id === st.id)) continue;
      const before = st.n;
      moveInto(st, c, c.map((_, j) => j));
      if (st.n !== before) moved = true;
      if (st.n <= 0) invSlots[i] = null;
    }
    return moved;
  }
  // QuickStackToNearbyChests: everything you carry (unstackable items too) goes into nearby chests
  // that already hold that item [decompiled: InventoryUtility.GetNearbyChestsByDistance(ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦, 10f, 20):
  // chests within 10 tiles, nearest first, at most 20]
  function quickStackNearby() {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    const found: { d: number; c: (Stack | null)[] }[] = [];
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 10) continue;
      const k = CHEST_KINDS[peekTile(ptx + dx, pty + dy)];
      if (k) found.push({ d, c: containerAt(ptx + dx, pty + dy, k.slots) });
    }
    const near = found.sort((a, b) => a.d - b.d).slice(0, 20).map((f) => f.c);
    if (!near.length) return false;
    let moved = false;
    for (let i = 0; i < BAG_SLOTS; i++) {
      for (const c of near) {
        const st = invSlots[i];
        if (!st || !c.some((x) => x?.id === st.id)) continue;
        const before = st.n;
        moveInto(st, c, c.map((_, j) => j));
        if (st.n !== before) moved = true;
        if (st.n <= 0) invSlots[i] = null;
      }
    }
    if (moved) { play("chest", 0.5, 0.05); needsSave = true; }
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
    const k = `${tx},${ty}`, c = containers.get(k);
    if (!c) return;
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    for (const st of c) if (st) {
      if (maxStack(st.id) === 1) { const free = invSlots.findIndex((o, i) => i < BAG_SLOTS && !o); if (free >= 0) { invSlots[free] = st; continue; } }
      for (let j = 0; j < Math.min(st.n, 200); j++) drop(st.id, cx, cy);
    }
    containers.delete(k);
    if (openChest && openChest[0] === tx && openChest[1] === ty) openChest = null;
  }
  let repairMode: "" | "repair" | "reinforce" = "";
  const scrapValue = (id: string, salvaging: boolean) => {
    const g = GEAR_LEVEL[id];
    return g ? Math.max(1, Math.round(g[0] * 2 * g[1] * (salvaging ? 2 : 1))) : 1;
  };
  const recipeOf = (id: string): Record<string, number> => RECIPES.find((r) => r.id === id)?.cost ?? SALVAGE_RECIPES[id] ?? {};
  // what repairing / reinforcing an item costs: scrap scaled by how worn it is; reinforcing also
  // takes one of its recipe materials (the first; the game prefers a "prioritized repair material")
  const repairCost = (s: Stack, reinforce: boolean): [string, number][] | null => {
    const md = maxDur(s.id);
    if (!md || !GEAR_LEVEL[s.id]) return null;
    const amt = durOf(s);
    if (reinforce ? amt >= md * 2 : amt >= md) return null;
    const out: [string, number][] = [];
    const scrap = Math.ceil(scrapValue(s.id, false) * Math.max(0, 1 - amt / md));
    if (scrap > 0) out.push(["scrap", scrap]);
    if (reinforce) {
      const first = Object.entries(recipeOf(s.id))[0];
      const t2 = Math.max(amt, md) / (md * 2);
      if (first) out.push([first[0], Math.max(1, Math.ceil(first[1] * 0.5 * (1 - t2)))]);
    }
    return out;
  };
  function repairSlot(i: number) {
    const s = slots[i];
    if (!s || !repairMode) return false;
    const cost = repairCost(s, repairMode === "reinforce");
    if (!cost) return false;
    if (cost.some(([id, n]) => countOf(id) < n)) { play("select", 0.3, 0, 0.5); return true; }
    for (const [id, n] of cost) removeItem(id, n);
    s.d = repairMode === "reinforce" ? Math.round(maxDur(s.id) * 2) : maxDur(s.id);
    play("metalSmall", 0.7, 0.1, 0.6);
    needsSave = true;
    return true;
  }
  function salvageClick(k: number) {
    play("select", 0.35, 0.05);
    const here = salvageSlots[k];
    if (cursorStack && here && cursorStack.id === here.id && here.n < maxStack(here.id)) { here.n += cursorStack.n; cursorStack = null; }
    else [cursorStack, salvageSlots[k]] = [here, cursorStack];
  }
  // Salvage: every leveled, unstackable item in the slots becomes scrap (level x 4 x repair
  // multiplier) plus 30-49% of its recipe (more the less worn it is; fractions are rolled)
  function salvageAll() {
    let any = false;
    for (let k = 0; k < 6; k++) {
      const s = salvageSlots[k];
      if (!s || !GEAR_LEVEL[s.id]) continue;
      any = true;
      salvageSlots[k] = null;
      const gains: Record<string, number> = { scrap: scrapValue(s.id, true) };
      const t = maxDur(s.id) ? Math.min(1, durOf(s) / maxDur(s.id)) : 1;
      const f = 0.3 + (0.49 - 0.3) * t;
      for (const [id, n] of Object.entries(recipeOf(s.id))) {
        const v = n * f, whole = Math.floor(v) + (Math.random() < v % 1 ? 1 : 0);
        if (whole > 0) gains[id] = (gains[id] ?? 0) + whole;
      }
      for (const [id, n] of Object.entries(gains)) {
        const left = addItem(id, n);
        for (let j = 0; j < left; j++) drop(id, P.x + P.w / 2, P.y + P.h / 2);
        popup(`+${n} ${labelOf(id)}`, P.x + P.w / 2, P.y - 8 - Object.keys(gains).indexOf(id) * 8, 0xffffff);
      }
    }
    if (!any) return;
    play("toolBreak", 1.2, 0.1, 0.75);
    play("woodBreak", 0.9, 0.1, 0.5);
    needsSave = true;
  }
  // leaving the station ends repair mode (what's in its slots stays there, in the station)
  function closeSalvage() {
    repairMode = "";
  }
  const uiOpenNow = () => invOpen || craftOpen;
  // the tab sprite turned a quarter turn counter-clockwise (the preset tabs are rotated 90 degrees)
  let tabRot: Texture | null = null;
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
    const g = ARMOR[id]?.slot, j = slot - EQUIP_FIRST;
    return g === j || (g === 4 && j === 5);
  };
  function slotClick(slot: number, right: boolean, shift: boolean) {
    const here = invSlots[slot];
    play("select", 0.35, 0.05);
    needsSave = true;
    if (shift && here && !cursorStack) {
      // quick move: armor to its equipment slot, equipment back to the bag, hotbar <-> bag
      const eq = ARMOR[here.id]?.slot ?? -1;
      let targets: number[];
      if (slot >= EQUIP_FIRST) targets = Array.from({ length: BAG_SLOTS }, (_, i) => i);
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
      for (const t of targets) if (here.n > 0 && !invSlots[t] && fitsSlot(t, here.id)) { invSlots[t] = { id: here.id, n: here.n }; here.n = 0; }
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
  // the buttons beside the bag: sort, quick stack (no chests to stack into yet), lock, quick trash
  function inventoryButton(i: number) {
    play("select", 0.4, 0);
    if (i === 0) {
      // sort the bag (not the hotbar): merge stacks, then order by item
      const items = new Map<string, number>();
      for (let k = 10; k < BAG_SLOTS; k++) { const st = invSlots[k]; if (st) items.set(st.id, (items.get(st.id) ?? 0) + st.n); invSlots[k] = null; }
      let k = 10;
      for (const id of INV_ORDER.filter((x) => items.has(x)).concat([...items.keys()].filter((x) => !INV_ORDER.includes(x)))) {
        let n = items.get(id)!;
        while (n > 0 && k < BAG_SLOTS) { const m = Math.min(n, maxStack(id)); invSlots[k++] = { id, n: m }; n -= m; }
      }
      needsSave = true;
    } else if (i === 3 && cursorStack) {
      // quick trash: destroys the stack on the cursor
      cursorStack = null;
      needsSave = true;
    } else if (i === 1) { if (!quickStackNearby()) popup("No chests nearby", P.x - 20, P.y - 16, 0xb0a090); }
    else popup("Not available yet", P.x - 20, P.y - 16, 0xb0a090);
  }
  // drop a stack on the ground in front of you, where it can be picked up again
  function throwStack(st: Stack) {
    const ang = Math.atan2(mouse.y - app.screen.height / 2, mouse.x - app.screen.width / 2);
    const x = P.x + P.w / 2 + Math.cos(ang) * 14, y = P.y + P.h / 2 + Math.sin(ang) * 14;
    for (let k = 0; k < Math.min(st.n, 200); k++) dropLater(st.id, x, y);
    if (st.n > 200) pendingDrops.push({ id: st.id, n: st.n - 200 });
    play("select", 0.3, 0);
    needsSave = true;
  }
  // Hotbar rows [decompiled: ItemSlotsBarUI.MoveToNextHotBar / MoveToPreviousHotBar]: the up
  // arrow goes to the row before (wrapping), the down arrow to the next one
  const swapHotbar = (d: number) => {
    const rows = hotbarRows();
    hotbarStart = ((Math.floor(hotbarStart / 10) + d + rows) % rows) * 10;
    play("select", 0.4, 0);
  };
  // What a right click does with the held item, as the right-click hint shows it
  // [decompiled: RightClickActionButton.GetSpriteForEquipmentSlotType]
  const rightClickHint = (): string | null => {
    const id = held();
    if (!id) return null;
    if (consumeConds(id)) return "hintEat";
    if (id === "watercan") return waterCanFill < WATER_CAN_MAX ? "hintPickUp" : "hintPlace";
    if (HOES.has(id)) return "hintPlace";
    if (ITEM_TO_TILE[id] !== undefined || SEED_PLANT[id] !== undefined || (BOMBS[id] && !BOMBS[id].thrown)) return "hintPlace";
    return null;
  };
  // something to interact with in reach (a crafting station or a chest)
  const interactable = () => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) { const t = peekTile(ptx + dx, pty + dy); if (STATIONS.has(t) || t === CHEST || CHEST_KINDS[t] || t === WOODDOOR) return true; }
    const s = nearStatue();
    return !!s && !!s.crystal;
  };
  // The key hints [decompiled: InGameButtonHintsUI and its buttons]: top row bag (Tab) and map (M);
  // bottom row interact (dimmed when there's nothing to use), close (Esc) while a window or the map
  // is open, and the held item's right-click action. Visible buttons line up from the right.
  type Hint = { index: number; icon: string; text: string; alpha: number; box: Box; cx: number; cy: number };
  const keyHints = (): Hint[] => {
    const H = L.hints, U = uiU();
    const right = app.screen.width / 2 / U; // the screen's right edge in UI units
    const windows = invOpen || craftOpen || mapOpen;
    const rows: { x: number; y: number; items: { index: number; icon: string; text: string; alpha: number }[] }[] = [
      { x: right - (15 - H.topX), y: H.topY, items: [{ index: 0, icon: "hintBag", text: "Tab", alpha: 1 }, { index: 1, icon: "hintMap", text: "M", alpha: 1 }] },
      { x: right - (15 - H.bottomX), y: H.bottomY, items: [] },
    ];
    if (deathT > 0) rows[0].items = [];
    if (!windows && deathT <= 0) {
      // 10% alpha in the game's linear colour space shows as about 30% on screen
      const on = interactable();
      rows[1].items.push({ index: 2, icon: "hintInteract", text: on ? "E" : "", alpha: on ? 1 : 0.3 });
    }
    if (windows) rows[1].items.push({ index: 3, icon: "hintClose", text: "Esc", alpha: 1 });
    const rc = !windows && deathT <= 0 ? rightClickHint() : null;
    // its text is the button-font glyph ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â (right mouse button) [data: RightClickAction buttonText,
    // GameSecondInteract, PC keyboard text "ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â"]
    if (rc) rows[1].items.push({ index: 4, icon: rc, text: "ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚ÂÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â", alpha: 1 });
    const out: Hint[] = [];
    for (const r of rows)
      r.items.forEach((it, n) => {
        const x = r.x + n * H.step;
        out.push({ ...it, box: ubox(x, r.y, H.size, H.size), cx: x, cy: r.y });
      });
    return out;
  };
  const hintClick = (index: number) => {
    play("select", 0.4, 0);
    if (index === 0) invOpen = !invOpen;
    else if (index === 1) { mapOpen = !mapOpen; mapTimer = 0; }
    else if (index === 3) { invOpen = false; craftOpen = false; mapOpen = false; }
  };
  function uiLayout() {
    const open = invOpen || craftOpen;
    const I = L.inventory;
    const slots: SlotRef[] = [];
    const panels: { key: string; box: Box }[] = [];
    // the hotbar sits at the bottom of the screen, and moves into the inventory's top row when it opens
    const hotY = open ? I.y : L.hotbarY;
    // (with the inventory open its top row is always the first 10 slots; closed, the bar shows the
    // row picked with the arrows)
    const hs = open ? 0 : hotbarStart;
    for (let i = 0; i < 10; i++) slots.push({ box: ubox((i - 4.5) * L.slotStep, hotY, L.slotSize, L.slotSize), kind: "hotbar", index: i, item: invSlots[hs + i]?.id ?? null, slot: hs + i });
    if (!open) {
      // the row arrows left of the bar
      const S = L.hotbarSwap;
      slots.push({ box: ubox(S.x, S.upMarkY, S.markW, S.markH), kind: "hotbarArrow", index: 0, item: null });
      slots.push({ box: ubox(S.x, S.downMarkY, S.markW, S.markH), kind: "hotbarArrow", index: 1, item: null });
    }
    // the key hints in the bottom-right corner (clickable like the game's)
    for (const h of keyHints()) slots.push({ box: h.box, kind: "hint", index: h.index, item: null });
    let craftPanel: Box | null = null, craftTitleBox: Box | null = null;
    if (open) {
      panels.push({ key: "invPanel", box: ubox(0, I.y, I.w, I.topRowH) });
      panels.push({ key: "invPanel", box: ubox(0, I.y + I.bodyDy, I.w, I.bodyH) });
      for (let n = 0; n < I.rows * 10; n++) {
        const y = I.y + I.firstRowDy - Math.floor(n / 10) * L.slotStep;
        slots.push({ box: ubox(((n % 10) - 4.5) * L.slotStep, y, L.slotSize, L.slotSize), kind: "inv", index: n, item: (invSlots[10 + n]?.id) ?? null, slot: 10 + n });
      }
      // the character window's equipment slots: helm, chest, pants, necklace, two rings, offhand,
      // lantern, bag and pet
      // (an open chest hides the character window and the crafting window [decompiled:
      // UIManager.OnPlayerInventoryOpen])
      const C = L.character;
      if (!openChest) C.slots.forEach((s, j) => slots.push({ box: ubox(s.x, s.y, L.slotSize, L.slotSize), kind: "equip", index: j,
        item: invSlots[EQUIP_FIRST + j]?.id ?? null, slot: EQUIP_FIRST + j }));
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
      slots.push({ box: ubox(bx, cy - 0.0625, 1, 1), kind: "chestButton", index: 0, item: null });
      slots.push({ box: ubox(bx, cy - 1.3125, 1, 1), kind: "chestButton", index: 1, item: null });
      return { open, slots, panels, craftPanel, craftTitleBox };
    }
    if (craftOpen || invOpen) {
      // Like the game, the crafting window opens with the inventory and lists only what the current station makes (the bare-hand
      // list when no station is near): a 3-wide grid at the left above the bag, its "Crafting"
      // title tab on top (placement from the real game's footage).
      // (the cooking pot lists only the meals you have the ingredients for)
      const st = craftStation();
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
        return { open, slots, panels, craftPanel, craftTitleBox };
      }
      const list = RECIPES.map((r, i) => [r, i] as const).filter(([r]) => r.station === st && (st !== "cookingpot" || canCraft(r)));
      const rows = Math.max(1, Math.ceil(list.length / CRAFT_COLS));
      const T = L.craftTitle;
      const w = CRAFT_COLS * L.slotStep + 0.375, h = rows * L.slotStep + 0.375;
      const cx = L.craftX, bottom = L.craftBottom;
      craftPanel = ubox(cx, bottom + h / 2, w, h);
      craftTitleBox = ubox(cx, bottom + h + T.h / 2 - 0.0625, T.w, T.h);
      list.forEach(([rec, i], n) => {
        const x = cx + ((n % CRAFT_COLS) - (CRAFT_COLS - 1) / 2) * L.slotStep;
        const y = bottom + h - 0.1875 - L.slotSize / 2 - Math.floor(n / CRAFT_COLS) * L.slotStep;
        slots.push({ box: ubox(x, y, L.slotSize, L.slotSize), kind: "recipe", index: i, item: rec.id });
      });
    }
    return { open, slots, panels, craftPanel, craftTitleBox };
  }
  const uiOverMouse = () => {
    const lay = uiLayout();
    if (lay.slots.some((sl) => (sl.kind === "hint" || sl.kind === "hotbarArrow") && inBox(sl.box, mouse.x, mouse.y))) return true;
    if (!lay.open) return false;
    return lay.panels.some((p) => inBox(p.box, mouse.x, mouse.y)) || (!!lay.craftPanel && inBox(lay.craftPanel, mouse.x, mouse.y)) ||
      (!!lay.craftTitleBox && inBox(lay.craftTitleBox, mouse.x, mouse.y)) || lay.slots.some((sl) => inBox(sl.box, mouse.x, mouse.y));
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
    cookingpot: COOKINGPOT, alchemy: ALCHEMY, salvage: SALVAGE, tinanvil: TINANVIL, glurchstatue: AIR };
  const STATION_NAME: Record<Station, string> = { hand: "", workbench: "Basic workbench", copperbench: "Copper workbench", anvil: "Copper anvil", furnace: "Furnace", tinbench: "Tin workbench",
    cookingpot: "Cooking pot", alchemy: "Alchemy table", salvage: "Salvage and Repair Station", tinanvil: "Tin Anvil", glurchstatue: "Glurch Statue" };
  // the nearest tile of a kind within the station range (3 tiles each way), or null
  const nearestTileOf = (tile: number): [number, number] | null => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (peekTile(ptx + dx, pty + dy) === tile && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = [ptx + dx, pty + dy]; }
    return best;
  };
  // the start room statue you stand by (within the station range), if any
  const nearStatue = (): StatueObj | null => {
    const px = (P.x + P.w / 2) / TILE, py = (P.y + P.h / 2) / TILE;
    let best: StatueObj | null = null, bd = 3.5;
    for (const s of statues) { const d = Math.hypot(px - (s.tx + 1), py - (s.ty + 0.5)); if (d < bd) { bd = d; best = s; } }
    return best;
  };
  const nearStation = (st: Station) => {
    if (st === "hand") return true;
    // a statue crafts only with its crystal in [decompiled: BossStatueRecipeSlotUI]
    if (st === "glurchstatue") { const s = nearStatue(); return !!s && s.station === st && statueOn(s); }
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (peekTile(ptx + dx, pty + dy) === STATION_TILE[st]) return true;
    return false;
  };
  // Using a statue [decompiled: LarvaBossStatue.Use opens its window: one slot that only takes its
  // crystal (acceptsCrystalID) and its recipes, which work only with the crystal in]. Here E puts the
  // crystal in from your bag; once it's in, E opens the inventory with the statue's recipes.
  // [simplified: the slot isn't drawn and the crystal can't be taken back out]
  const useStatue = (s: StatueObj) => {
    if (!s.crystal) return;
    if (statueOn(s)) { invOpen = !invOpen; play("select", 0.4, 0); return; }
    const cx = (s.tx + 1) * TILE, cy = s.ty * TILE;
    if (countOf(s.crystal) <= 0) { popup(`Needs ${labelOf(s.crystal)}`, cx, cy - 16, 0xffffff); play("select", 0.3, 0, 0.6); return; }
    removeItem(s.crystal, 1);
    statueCrystals.add(s.crystal);
    s.glow = 0;
    play("craft", 0.7);
    needsSave = true;
  };
  // Furnace smelting takes time; bars arrive one after another
  const smelting: { id: string; t: number }[] = [];
  const doCraft = (r: Recipe) => {
    if (!canCraft(r) || !nearStation(r.station)) return;
    for (const [item, n] of Object.entries(r.cost)) inv[item] -= n;
    if (r.time) smelting.push({ id: r.id, t: r.time });
    else {
      inv[r.id] = (inv[r.id] ?? 0) + (r.gives ?? 1);
    if (r.id === "watercan") waterCanFill = WATER_CAN_MAX; // [data: the workbench makes FullWaterCan]
      syncHotbar();
    }
    play("craft", 0.6);
    needsSave = true;
  };

  // ----- Input -----
  const keys = new Set<string>();
  // ----- Pause menu (Esc when nothing else is open) -----
  let paused = false;
  const pauseEl = document.createElement("div");
  pauseEl.style.cssText =
    "position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;" +
    "background:rgba(3,5,10,0.72);font-family:monospace;color:#d8e6ff;z-index:5";
  const pauseBtn = (text: string, onClick: () => void) => {
    const b = document.createElement("div");
    b.textContent = text;
    b.style.cssText =
      "padding:10px 22px;min-width:280px;text-align:center;background:#111722;border:2px solid #3f6fb8;" +
      "border-radius:6px;cursor:pointer;font-size:18px";
    b.onmouseenter = () => (b.style.background = "#1b2738");
    b.onmouseleave = () => (b.style.background = "#111722");
    b.onclick = onClick;
    return b;
  };
  const pauseTitle = document.createElement("div");
  pauseTitle.textContent = "Paused";
  pauseTitle.style.cssText = "font-size:34px;font-weight:bold;letter-spacing:4px;text-shadow:0 0 14px #3b8cff";
  const setPaused = (v: boolean) => {
    paused = v;
    pauseEl.style.display = v ? "flex" : "none";
    mouse.left = mouse.right = false;
    keys.clear();
  };
  pauseEl.append(
    pauseTitle,
    pauseBtn("Resume", () => setPaused(false)),
    pauseBtn("Save and quit to menu", async () => {
      await writeSave();
      location.reload();
    })
  );
  document.body.appendChild(pauseEl);

  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "escape" && !invOpen && !mapOpen && !craftOpen) {
      setPaused(!paused);
      return;
    }
    if (paused) return;
    keys.add(k);
    startSound();
    if (k.length === 1 && k >= "0" && k <= "9") {
      selected = k === "0" ? 9 : parseInt(k, 10) - 1;
      play("select", 0.4, 0);
    }
    if (k === "n" && !e.repeat) toggleMusic();
    if (k === "c" && !e.repeat) craftOpen = !craftOpen;
    // Interact: opens the nearest chest (or closes the open one); next to a station it opens the
    // inventory with that station's window
    if (k === "e" && !e.repeat) {
      if (openChest) { openChest = null; invOpen = false; }
      else {
        const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
        let best: [number, number] | null = null, bd = Infinity, station = false;
        let door: [number, number] | null = null, dd = Infinity;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const t = peekTile(ptx + dx, pty + dy);
          if (CHEST_KINDS[t] && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = [ptx + dx, pty + dy]; }
          if (t === WOODDOOR && dx * dx + dy * dy < dd) { dd = dx * dx + dy * dy; door = [ptx + dx, pty + dy]; }
          if (STATIONS.has(t)) station = true;
        }
        const statue = nearStatue();
        if (best) openChestAt(best[0], best[1]);
        else if (station) { invOpen = !invOpen; play("select", 0.4, 0); }
        else if (statue) useStatue(statue);
        else if (door) useDoor(door[0], door[1]);
      }
    }
    if (k === "tab") {
      e.preventDefault();
      if (!e.repeat) {
        invOpen = !invOpen;
        play("select", 0.4, 0);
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
    if (k === "f9") dbDelete(SAVE_KEY).then(() => location.reload());
    if (k === "f8") dbDelete(ASSETS_KEY).then(() => location.reload());
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  const mouse = { x: 0, y: 0, left: false, right: false };
  app.canvas.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  app.canvas.addEventListener("pointerdown", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    startSound();
    // Clicks on the game UI, handled like the game: left click picks up a stack or puts down the
    // one on your cursor (swapping or merging), right click picks up half or puts down one,
    // shift-click moves a stack between the hotbar and the bag (armor goes onto you), recipe slots
    // craft, and clicking outside the windows with a stack on the cursor throws it on the ground.
    const lay = uiLayout();
    // the hotbar arrows and the key hints work as buttons whether or not a window is open
    const btn = lay.slots.find((sl) => (sl.kind === "hint" || sl.kind === "hotbarArrow") && inBox(sl.box, mouse.x, mouse.y));
    if (btn) {
      if (e.button === 0) { if (btn.kind === "hint") hintClick(btn.index); else swapHotbar(btn.index === 0 ? -1 : 1); }
      return;
    }
    if (lay.open && (e.button === 0 || e.button === 2)) {
      const hit = lay.slots.find((sl) => inBox(sl.box, mouse.x, mouse.y));
      if (hit) {
        if (hit.kind === "recipe") { if (e.button === 0) doCraft(RECIPES[hit.index]); }
        else if (hit.kind === "button") { if (e.button === 0) inventoryButton(hit.index); }
        else if (hit.kind === "trash") trashClick();
        else if (hit.kind === "trashCan") { if (e.button === 0) trashDestroy(); }
        else if (hit.kind === "salvage") salvageClick(hit.index);
        else if (hit.kind === "chest") {
          const c = chestSlots();
          if (c) { if (e.shiftKey && !cursorStack) chestShiftClick(hit.index); else containerClick(c, hit.index, e.button === 2); }
        } else if (hit.kind === "chestButton") {
          const c = chestSlots();
          if (c && e.button === 0) {
            play("select", 0.4, 0);
            if (hit.index === 0) sortContainer(c);
            else if (quickStackInto(c)) { play("chest", 0.5, 0.05); needsSave = true; }
          }
        }
        // shift-click in your inventory while a chest is open moves the stack into the chest
        else if (openChest && e.shiftKey && !cursorStack && hit.slot !== undefined && hit.slot < BAG_SLOTS && invSlots[hit.slot]) {
          const c = chestSlots()!, st = invSlots[hit.slot]!;
          play("select", 0.35, 0.05);
          moveInto(st, c, c.map((_, j) => j));
          if (st.n <= 0) invSlots[hit.slot] = null;
          needsSave = true;
        }
        else if (hit.kind === "salvButton") { if (e.button === 0) salvageAll(); }
        else if (hit.kind === "repairToggle") {
          if (e.button === 0) {
            const m = hit.index === 0 ? "repair" : "reinforce";
            repairMode = repairMode === m ? "" : m;
            play("select", 0.4, 0.05, repairMode ? 1.1 : 0.8);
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
    selected = (selected + (e.deltaY > 0 ? 1 : -1) + 10) % 10;
  });

  // Save when the tab is hidden or closed (hidden fires earlier and more reliably than unload)
  addEventListener("beforeunload", () => {
    writeSave();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") writeSave();
  });

  // ----- Tooltip lines for gear, weapons, food and explosives -----
  const COND_TEXT: Record<CondKind, (v: number) => string> = {
    food: (v) => `+${v} food`, healPct: (v) => `Heals ${v}% health`, hurt: (v) => `-${v} health`, regen: (v) => `+${v} health over time`,
    maxhp: (v) => `+${v} max health`, glow: () => "Glow", speed: (v) => `+${v / 10}% movement speed`, crit: (v) => `+${v}% critical hit chance`,
    melee: (v) => `+${v / 10}% melee damage`, range: (v) => `+${v / 10}% range damage`, mana: (v) => `+${v} mana regeneration`,
  };
  const gearText = (id: string, wearing: boolean) => {
    const g = ARMOR[id];
    if (!g) return "";
    const parts: string[] = [];
    if (g.armor) parts.push(`+${g.armor} armor`);
    if (g.hp) parts.push(`+${g.hp} max health`);
    if (g.crit) parts.push(`+${g.crit}% critical hit chance`);
    if (g.dodge) parts.push(`+${g.dodge}% dodge chance`);
    if (g.melee) parts.push(`+${g.melee / 10}% melee damage`);
    if (g.range) parts.push(`+${g.range / 10}% range damage`);
    if (g.magic) parts.push(`+${g.magic / 10}% magic damage`);
    if (g.rangeSpd) parts.push(`+${g.rangeSpd / 10}% range attack speed`);
    if (g.critDmg) parts.push(`+${g.critDmg}% critical damage`);
    if (g.speed) parts.push(`+${g.speed / 10}% movement speed`);
    return (parts.length ? "\n" + parts.join("\n") : "") + (wearing ? "" : "\nShift-click to wear");
  };
  const useText = (id: string) => {
    const w = WEAPONS[id], b = BOMBS[id], conds = consumeConds(id);
    if (w) return `\n${w.damage} ${w.magic ? "magic" : w.ranged ? "range" : "melee"} damage` + (w.crit ? `\n+${w.crit}% critical hit chance` : "") +
      (w.mining ? `\n+${w.mining} mining damage` : "");
    if (b) return `\n${b.damage} damage\n${b.thrown ? "Left click: throw" : "Right click: place"}`;
    if (conds) return conds.map((k) => "\n" + COND_TEXT[k.id](k.value) + (k.dur && k.id !== "regen" ? ` for ${k.dur} sec` : "")).join("") +
      `\nRight click: ${POTIONS[id] ? "drink" : "eat"}`;
    return "";
  };

  // ----- Combat helpers, explosives and projectiles -----
  let critHit = false; // whether the last damage rolled was a crit (shown in yellow)
  // well fed +5% damage, starving -1% a point (per mille)
  const foodPct = () => (stats.hunger >= WELL_FED_AT ? 50 : stats.hunger < STARVING_BELOW ? -10 * (STARVING_BELOW - stats.hunger) : 0);
  const withCrit = (dmg: number, extraCrit: number) => {
    critHit = Math.floor(Math.random() * 100) < gearStat("crit") + extraCrit;
    return critHit ? Math.round(dmg * (CRIT_MULT + gearStat("critDmg") / 100)) : dmg;
  };
  const damageEnemy = (l: Larva, dmg: number, fromX: number, fromY: number, push = 200) => {
    if (!larvae.includes(l)) return;
    l.hp -= dmg;
    l.hurtT = 0.2;
    l.aggro = true; // [wiki] orange slimes only fight back once hit
    l.lastHit = clock;
    popup(String(dmg), l.x, l.y - 10, critHit ? 0xffd040 : 0xffffff);
    const d = Math.max(1, Math.hypot(l.x - fromX, l.y - fromY));
    l.kbx = ((l.x - fromX) / d) * push;
    l.kby = ((l.y - fromY) / d) * push;
    const spec = ENEMY[l.kind];
    if (l.hp <= 0) {
      play(spec.death, 0.7);
      // each enemy's own loot table [data: lootTableID on the enemy prefab]
      if (!(spec.loot && dropLoot(spec.loot, l.x, l.y)) && !spec.gen) {
        const r = Math.random();
        if (l.kind === "slime" || l.kind === "redslime") { if (r < 0.585) drop("slime", l.x, l.y); else if (r < 0.70) drop("scrap", l.x, l.y); }
        else if (l.kind === "larva") { if (r < 0.06) drop("meat", l.x, l.y); else if (r < 0.30) drop("slime", l.x, l.y); }
        else if (r < 0.46) drop("mushroom", l.x, l.y);
      }
      // [data: CocoonEntity objectToSpawn 3001, 3-9] a cocoon lets its larvae out
      const so = spec.spawnOnDeath;
      if (so) for (let k = so.min + Math.floor(Math.random() * (so.max - so.min + 1)); k > 0; k--) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 6;
        spawnLarva(l.x + Math.cos(a) * r, l.y + Math.sin(a) * r, so.kind);
      }
      removeLarva(l);
    } else play(spec.hurt, 0.6);
  };
  const damageBoss = (dmg: number) => {
    if (!boss.active) return;
    boss.hp -= dmg;
    boss.hurtT = 0.15;
    boss.aggro = true;
    boss.lastHit = clock;
    popup(String(dmg), boss.x, boss.y - 38, critHit ? 0xffd040 : 0xffffff);
    play("slimeHurt", 0.7, 0.05, 0.7);
    if (boss.hp <= 0) endBoss(true);
  };
  // Damage to a tile from a swing or an explosion: walls lose their damage reduction, plants and
  // placed objects take at most 1 a hit; at 0 health the tile breaks and drops what it gives
  const DRILL_ONLY = new Set([COPPER_BOULDER, ...["TinOreBoulderEntity", "IronOreBoulderEntity", "GoldOreBoulderEntity"].map((e) => GEN_TILE_BY_ENTITY[e]).filter((t) => t !== undefined)]);
  const damageTile = (htx: number, hty: number, tileHere: number, tileDmg: number, explosion: boolean) => {
    // a chrysalis on open ground [data: ChrysalisEntity objectID 5511, health 2, no reduction, no loot]
    if (tileHere === AIR && hasChrysalis(htx, hty)) {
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
    if (tileHere === DIGSPOT) return;
    const key = `${htx},${hty}`;
    const cx = (htx + 0.5) * TILE, cy = (hty + 0.5) * TILE;
    let hp: number, dmg: number;
    if (isSolid(tileHere)) {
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
    } else if (DRILL_ONLY.has(tileHere)) {
      // [data: Copper/Tin/Iron/GoldOreBoulderEntity requiresDrill 1, damage reduction 99999999]:
      // only a drill mines ore boulders
      hp = 1;
      dmg = 0;
    } else if (PROPS[tileHere]) {
      // the rooms' props [data: maxHealth]; without health they can't be broken
      if (PROPS[tileHere].hp === undefined) return;
      hp = PROPS[tileHere].hp!;
      dmg = tileDmg;
    } else if (PLANTS.has(tileHere)) {
      // [data: *PlantEntity health 3, maxDamagePerHit 1]: three hits
      hp = 3;
      dmg = 1;
    } else if (tileHere === FENCE) {
      hp = 10; // [data: WoodFenceEntity health 10, no damage cap]
      dmg = tileDmg;
    } else {
      // placed objects (torches, workbenches, furnaces, anvils) [data: health 2, at most 1
      // damage per hit], so they always take 2 hits
      hp = PLACED_HP;
      dmg = 1;
    }
    if (dmg <= 0) {
      if (explosion) return;
      // the game shows its "needs a drill" / "need a better pickaxe" emote here
      popup(DRILL_ONLY.has(tileHere) ? "Needs a drill" : "Need a better pickaxe", cx, cy - 6, 0xffffff);
      play("dirtHit", 0.25, 0.05, 0.6);
      return;
    }
    const w = wallDamage.get(key) ?? { dmg: 0, last: clock };
    w.dmg += dmg;
    w.last = clock;
    wallDamage.set(key, w);
    if (!explosion) {
      play(w.dmg === dmg ? "digStart" : "dirtHit", 0.3, 0.15);
      // mining XP: 1 per wall hit that deals at least 12 damage [decompiled: OnDamagingTile]
      if (isSolid(tileHere) && dmg >= MINING_XP_MIN_DAMAGE) gainSkill("mining", 1);
    }
    if (w.dmg < hp) return;
    if (tileHere === ROOT) {
      // the big root is the Wood object itself, so it always drops 1 wood (as a dirt wall
      // drops dirt), then rolls the WoodRoot loot table [data: WoodEntity lootTableID 150]:
      // about a third of the time another wood, sometimes a root seed
      drop("wood", cx, cy);
      if (!dropLoot(LOOT.root, cx, cy)) {
        if (Math.random() < 0.3246) drop("wood", cx, cy);
        else if (Math.random() < ROOT_SEED_CHANCE) drop("rootseed", cx, cy);
      }
      if (!explosion) play("dirtHit", 0.5, 0.1, 1.3);
      detachCoreRoots(htx, hty);
    } else if (CRATES.has(tileHere) || PLANTS.has(tileHere) || tileHere === GIANT_MUSHROOM || PROPS[tileHere]) {
      breakEnvObject(htx, hty, tileHere);
    } else {
      const item = TILE_TO_ITEM[tileHere];
      if (item) drop(item, cx, cy);
      // a later ore in the wall drops its ore [approximation: the game's ore loot amounts aren't read; one ore]
      const lo = isSolid(tileHere) && !FLECK[tileHere] ? natOreAt(htx, hty) : -1;
      const loItem = lo >= 0 ? ITEM_FROM_OBJECT[LATER_ORE[lo].obj] : undefined;
      if (loItem) drop(loItem, cx, cy);
      // a chest or station spills what it held
      if (CHEST_KINDS[tileHere] || tileHere === SALVAGE) spillContainer(htx, hty);
      if (!explosion) play(FLECK[tileHere] ? "ore" : "dirtHit", 0.6);
    }
    wallDamage.delete(key);
    setTile(htx, hty, AIR);
    if (tileHere === GLURCH_CHEST && getTile(htx + 1, hty) === ENV_FILL) setTile(htx + 1, hty, AIR); // its east half
    if (tileHere === BED) {
      if (getTile(htx, hty - 1) === ENV_FILL) setTile(htx, hty - 1, AIR); // its head end
      for (const [k, b] of Object.entries(beds)) if (b[0] === htx && b[1] === hty) delete beds[k];
    }
    if (LIGHT_TILES.has(tileHere)) torchScan = 0;
    needsSave = true;
  };
  // Breaking your gravestone (2 hits) gives back everything you had when you died
  const hitGrave = (grave: (typeof graves)[number], tx: number, ty: number) => {
    graveHits.set(grave, (graveHits.get(grave) ?? 0) + 1);
    play("dirtHit", 0.5, 0.1, 0.8);
    if ((graveHits.get(grave) ?? 0) < PLACED_HP) return;
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    for (const st of grave.items) {
      // put the stacks straight back where there's room, the rest spills on the ground
      const left = addItem(st.id, st.n);
      for (let k = 0; k < Math.min(left, 200); k++) drop(st.id, cx, cy);
    }
    graves.splice(graves.indexOf(grave), 1);
    play("chest", 0.6, 0);
    needsSave = true;
  };
  // A melee hit [decompiled: PlayerController.TryDealDamageToAnyEntity, TryDamageAnyEnemies,
  // CalculateTargetHitPosition, FigureOutWhichObjectToDamage; EquipmentSlot.GetHitCollider]:
  // - every enemy whose body overlaps the hit area takes its own damage roll; if any was hit, no
  //   object is hit by this swing
  // - otherwise, of the walls and objects the area overlaps, the one whose tile centre is nearest the
  //   aim point is hit (a sledgehammer hits all of them); a melee weapon only hits roots, plants,
  //   crates and graves
  let pendingHit: { t: number; box: MeleeHitbox; interval: number } | null = null;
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
    let hitEnemy = false;
    const slow = SLOW_ON_HIT[heldUse() ?? ""];
    for (const l of [...larvae]) {
      if (!touchesRect(l.x, l.y, LW / 2, LH / 2)) continue;
      damageEnemy(l, rollDmg(), px, py);
      if (slow) { l.slow = slow; l.slowT = SLOW_ON_HIT_SECONDS; }
      hitEnemy = true;
    }
    if (boss.active && boss.state !== "air" && gap(boss.x, boss.y, 0, 0) < BOSS_BODY_R * TILE) {
      damageBoss(rollDmg());
      // half as strong on bosses
      if (slow) { boss.slow = Math.round(slow * 0.5); boss.slowT = SLOW_ON_HIT_SECONDS; }
      hitEnemy = true;
    }
    if (hitEnemy) {
      gainSkill("melee", 1);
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
    type Cand = { tx: number; ty: number; t: number; d: number; grave?: (typeof graves)[number] };
    const cands = new Map<string, Cand>();
    for (let ty = Math.floor((cy - ext) / TILE); ty <= Math.floor((cy + ext) / TILE); ty++)
      for (let tx = Math.floor((cx - ext) / TILE); tx <= Math.floor((cx + ext) / TILE); tx++) {
        const tcx = (tx + 0.5) * TILE, tcy = (ty + 0.5) * TILE;
        if (!touchesRect(tcx, tcy, TILE / 2, TILE / 2)) continue;
        const d = Math.hypot(tcx - tpx, tcy - tpy);
        const gr = graveAt(tx, ty);
        let ox = tx, oy = ty, t = getTile(tx, ty);
        if (t === ENV_FILL) {
          const a = envAnchorOf(tx, ty);
          if (!a) continue;
          [ox, oy] = a;
          t = getTile(ox, oy);
        }
        if (!gr) {
          const chrys = t === AIR && hasChrysalis(tx, ty); // a chrysalis on the ground breaks like an object
          if ((t === AIR && !chrys) || t === CORE || t === CHEST || t === DIGSPOT || isPit(t)) continue;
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
    const pick = PICKAXES.find((p) => p.id === held) ?? null;
    // a hit on a wall, root or plant deals 20 + the pickaxe's mining + the sledge's mining + gear +
    // your mining level [decompiled: CalculateDamage]
    const tileDmg = TILE_BASE_DAMAGE + (pick ? pick.mining : 0) + (WEAPONS[held ?? ""]?.mining ?? 0) + gearStat("mining") + skillLevelOf("mining");
    let wore = false;
    for (const c of targets) {
      if (c.grave) { hitGrave(c.grave, c.tx, c.ty); continue; }
      damageTile(c.tx, c.ty, c.t, tileDmg, false);
      // a pickaxe or sledgehammer wears on every swing that hits a wall
      if (!wore && (pick || held === "coppersledge") && isSolid(c.t)) { wearHeld(); wore = true; }
    }
  };
  // A shovel dig at a tile [decompiled: PlayerAttackSystem.DamageFromShovel]: it hits the floor or bridge
  // laid there first (health 2, 1 a hit), a digging spot, or else the ground itself, with only the
  // shovel's Digging value. Ground that breaks drops its ground block and leaves a hole.
  const digAt = (tx: number, ty: number, digging: number): boolean => {
    const k = `${tx},${ty}`, t = getTile(tx, ty);
    const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
    const fl = floors.get(k);
    let hp: number, dmg: number;
    if (fl) { hp = 2; dmg = 1; }
    else if (t === DIGSPOT) { hp = 1; dmg = 1; }
    else if (t === AIR && !isPlaza(tx, ty) && !inStartRoom(tx, ty) && !overlapsPlayer(tx, ty) && !graveAt(tx, ty)) {
      hp = GROUND_HP[zoneOf(tx, ty)] ?? GROUND_HP[2];
      dmg = digging;
    } else return false;
    const dk = `g:${k}`;
    const w = wallDamage.get(dk) ?? { dmg: 0, last: clock };
    w.dmg += dmg;
    w.last = clock;
    wallDamage.set(dk, w);
    popup(String(dmg), cx, cy - 6, 0xffffff);
    play(w.dmg === dmg ? "digStart" : "dirtHit", 0.35, 0.15, 0.9);
    if (w.dmg < hp) return true;
    wallDamage.delete(dk);
    if (fl) {
      floors.delete(k);
      if (FLOOR_ITEM[fl]) drop(FLOOR_ITEM[fl], cx, cy); // a room's stone or painted floor has no item here yet
      refreshNear(tx, ty);
    } else if (t === DIGSPOT) {
      // [data: DiggingSpotEntity lootTableID 50]
      if (!dropLoot(DIGSPOT_LOOT, cx, cy)) drop("scrap", cx, cy);
      setTile(tx, ty, AIR);
      play("chest", 0.5, 0.1, 1.2);
    } else {
      drop(GROUND_ITEM[zoneOf(tx, ty)] ?? GROUND_ITEM[2], cx, cy);
      tilled.delete(k);
      watered.delete(k);
      setTile(tx, ty, HOLE);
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
  type Bomb = { kind: string; x: number; y: number; t: number; spr: Sprite; frames: Texture[] };
  type Thrown = { kind: string; x0: number; y0: number; x1: number; y1: number; t: number; dur: number; spr: Sprite; frames: Texture[] };
  // foe: an enemy's shot (hurts you, not enemies); frames: its animation
  type Shot = { x: number; y: number; vx: number; vy: number; t: number; dmg: number; crit: number; spr: Sprite; foe?: boolean; frames?: Texture[]; fps?: number };
  type Fx = { spr: Sprite; t: number; life: number; frames?: Texture[] };
  const bombs: Bomb[] = [], thrown: Thrown[] = [], shots: Shot[] = [], fxs: Fx[] = [];
  const bombSprite = (kind: string) => {
    const b = BOMBS[kind];
    const frames = stripFrames(b.sheet, b.frames, b.fw, b.fh);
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
    bombs.push({ kind, x, y, t: BOMB_FUSE, spr, frames });
    play("fuse", 0.5, 0);
  };
  const throwGrenade = (kind: string, x0: number, y0: number, x1: number, y1: number) => {
    const { spr, frames } = bombSprite(kind);
    const dist = Math.hypot(x1 - x0, y1 - y0) / TILE;
    thrown.push({ kind, x0, y0, x1, y1, t: 0, dur: GRENADE_FLIGHT * Math.max(0.3, dist / GRENADE_RANGE), spr, frames });
  };
  const fireProjectile = (x: number, y: number, ang: number, r: { speed: number; sheet: string; frame: [number, number, number, number] }, dmg: number, crit: number) => {
    const base = r.sheet ? fxTex[r.sheet] : undefined;
    let spr: Sprite;
    if (base) {
      const [fx, fy, fw, fh] = r.frame;
      spr = new Sprite(new Texture({ source: base.source, frame: new Rectangle(fx, fy, fw, fh) }));
      spr.anchor.set(0.5);
    } else spr = dotSprite(0x9fd0ff, 3);
    spr.rotation = ang;
    spr.position.set(x, y);
    entityLayer.addChild(spr);
    const v = r.speed * TILE;
    shots.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: PROJECTILE_LIFE, dmg, crit, spr });
  };
  // An enemy's shot: flies at you, hurts you on touch [data: the creature's projectileID and its
  // MovementSpeed (taken as tiles a second: guess), rangeDamage x damageMultiplier]
  const fireFoeShot = (kind: string, x: number, y: number, ang: number, dmg: number) => {
    const a = creatureShot[kind], st = a?.side ?? a?.down;
    const spr = st ? new Sprite(st.frames[0]) : dotSprite(0xffa040, 3);
    if (st) spr.anchor.set(0.5);
    spr.rotation = st && a?.side ? ang : 0;
    spr.position.set(x, y);
    entityLayer.addChild(spr);
    const v = (ENEMY[kind].gen?.ranged?.speed ?? 10) * TILE;
    shots.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t: PROJECTILE_LIFE, dmg, crit: 0, spr, foe: true, frames: st?.frames, fps: a?.fps });
  };
  // A read creature's turn (see creaturesData.ts and ENEMY's mode). dx/dy/dp: toward the player.
  const updateCreature = (l: Larva, spec: EnemySpec, dt: number, dx: number, dy: number, dp: number, kbDecay: number) => {
    const g = spec.gen!;
    const mode = spec.mode ?? "walk";
    let vx = 0, vy = 0;
    const alive = deathT <= 0;
    const near = l.aggro && alive && dp < spec.aggro * TILE;
    if (l.actT !== undefined) l.actT -= dt;
    const acting = l.act !== undefined && (l.actT ?? 0) > 0;
    if (!acting) l.act = undefined;
    const startAct = (name: string) => {
      const a = creatureAnims[l.kind]?.[name];
      l.act = name;
      l.actT = a ? (creatureFrames(l.kind, name, l.dir)!.s.frames.length / a.fps) : 0.5;
      l.actHit = false;
      l.anim = 0;
    };
    const face = (x: number, y: number) => {
      if (Math.abs(y) > Math.abs(x)) l.dir = y > 0 ? "down" : "up";
      else { l.dir = "side"; l.spr.scale.x = x < 0 ? -1 : 1; }
    };
    const wander = () => {
      l.wanderT -= dt;
      if (l.wanderT <= 0) {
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
    const hitPlayer = (dmg: number, push = 180) => {
      hurtPlayer(rollDamage(dmg));
      const d = Math.max(1, dp);
      P.kbx = (dx / d) * push;
      P.kby = (dy / d) * push;
    };
    if (mode === "still" || mode === "trap") {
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
        if (!c.hit && touching && alive) { c.hit = true; hitPlayer(spec.damage, 240); }
        if (blocked || c.t <= 0 || c.hit) { c.state = "stun"; c.t = blocked || c.hit ? ch.collide : 0; vx = vy = 0; }
      } else if (c.t <= 0) { c.state = "idle"; c.t = ch.cooldown; }
    } else if (mode === "explode") {
      // [data: AcidLarvaEntity preChaseDuration 1, distanceToExplode 1, explodeRadius 2, explodeDamage 64]
      const ex = spec.explode!;
      if (near) {
        if (l.preT === undefined) { l.preT = 1; startAct("preChase"); }
        l.preT -= dt;
        if (l.preT <= 0) { vx = (dx / dp) * spec.chase * TILE; vy = (dy / dp) * spec.chase * TILE; }
        if (dp < ex.at * TILE) {
          play("explode", 0.6, 0.05);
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
          dropLoot(spec.loot, l.x, l.y);
          removeLarva(l);
          return;
        }
      } else { l.preT = undefined; wander(); }
    } else {
      // walk: wander; hostile ones chase within their distance and hit (melee) or shoot (ranged);
      // creatures with no attack run from you for a while once hit [guess]
      const r = g.ranged;
      const fleeing = spec.damage <= 0 && clock - l.lastHit < 3 && l.lastHit > 0;
      if (acting) {
        // attacks stand still; a melee hit lands early in the swing [data: durationBeforeDamageDeal 0.05]
        if (!l.actHit && l.act === "attack" && inReach) { l.actHit = true; hitPlayer(spec.damage); }
        if (!l.actHit && l.act === "rangedAttack" && (l.actT ?? 0) < 0.5 * (creatureFrames(l.kind, "rangedAttack", l.dir)!.s.frames.length / (creatureAnims[l.kind]?.rangedAttack?.fps ?? 10))) {
          l.actHit = true;
          fireFoeShot(l.kind, l.x, l.y - 6, Math.atan2(dy, dx), r?.damage ?? spec.damage);
        }
      } else if (fleeing) {
        vx = (-dx / Math.max(1, dp)) * spec.chase * TILE; vy = (-dy / Math.max(1, dp)) * spec.chase * TILE;
      } else if (near && spec.damage > 0) {
        l.shotCd = (l.shotCd ?? 0) - dt;
        const keepMax = (g.keep[1] ?? 0) * TILE, keepMin = (g.keep[0] ?? 0) * TILE;
        if (r && dp < (r.range ?? 8) * TILE && l.shotCd <= 0 && creatureAnims[l.kind]?.rangedAttack) {
          l.shotCd = (r.cd[0] ?? 2) + Math.random() * ((r.cd[1] ?? 3) - (r.cd[0] ?? 2));
          face(dx, dy);
          startAct("rangedAttack");
        } else if (!r && inReach && l.atkCd <= 0) {
          const [c0, c1] = spec.cd ?? [1, 1];
          l.atkCd = c0 + Math.random() * (c1 - c0);
          face(dx, dy);
          if (creatureAnims[l.kind]?.attack) startAct("attack"); else hitPlayer(spec.damage);
        } else if (r && dp < keepMin) { vx = (-dx / dp) * spec.chase * TILE; vy = (-dy / dp) * spec.chase * TILE; }
        else if (!r || dp > keepMax) { vx = (dx / dp) * spec.chase * TILE; vy = (dy / dp) * spec.chase * TILE; }
      } else wander();
      // creatures without an attack animation (wingling, worm) hurt on touch
      if (spec.damage > 0 && l.aggro && alive && touching && l.atkCd <= 0 && !creatureAnims[l.kind]?.attack && !r) {
        const [c0, c1] = spec.cd ?? [1, 1];
        l.atkCd = c0 + Math.random() * (c1 - c0);
        hitPlayer(spec.damage);
      }
    }
    l.atkCd -= dt;
    if (l.slowT && l.slowT > 0) { l.slowT -= dt; const m = Math.max(0, 1 + (l.slow ?? 0) / 1000); vx *= m; vy *= m; }
    const mx = (vx + l.kbx) * dt, my = (vy + l.kby) * dt;
    if (mx || my) {
      if (!larvaHits(l.x + mx, l.y)) l.x += mx; else l.wx = -l.wx;
      if (!larvaHits(l.x, l.y + my)) l.y += my; else l.wy = -l.wy;
    }
    l.kbx *= kbDecay;
    l.kby *= kbDecay;
    // animation: what it's doing now, facing where it moves
    const moving = Math.abs(vx) + Math.abs(vy) > 1;
    if (moving && !l.act) face(vx, vy);
    const name = l.act ?? (mode === "charge" && l.charge ? ({ windup: "chargeAnticipation", charge: "charge", stun: "collide", idle: moving ? "move" : "idle" } as Record<string, string>)[l.charge.state]
      : moving ? "move" : "idle");
    if (name !== l.animName) { l.animName = name; if (!l.act) l.anim = 0; }
    const cf = creatureFrames(l.kind, name, l.dir);
    if (cf) {
      l.anim += dt * cf.a.fps;
      const n = cf.s.frames.length;
      l.spr.texture = cf.s.frames[cf.a.loop || !l.act ? Math.floor(l.anim) % n : Math.min(n - 1, Math.floor(l.anim))];
      l.spr.anchor.set(cf.s.pivot[0], 1 - cf.s.pivot[1]);
      if (l.dir !== "side") l.spr.scale.x = 1;
    }
    l.spr.position.set(Math.round(l.x), Math.round(l.y + LH / 2));
    l.spr.zIndex = l.y;
    l.hurtT -= dt;
    l.spr.tint = l.hurtT > 0 ? 0xff6060 : 0xffffff;
    if (l.kind === "ClayWormSegment") updateWorm(l, vx, vy);
    // the extra parts play the same animation frame, at the same spot, just in front of the body
    // (z < 0) or behind it [data: graphical prefab sprite objects, local z]
    const parts = creatureParts[l.kind];
    if (parts) {
      l.parts ??= parts.map(() => { const s = new Sprite(Texture.EMPTY); entityLayer.addChild(s); return s; });
      parts.forEach((p, k) => {
        const s = l.parts![k];
        const pa = p.anims[name] ?? p.anims.idle ?? p.anims.move;
        const st = pa && (pa[l.dir] ?? pa.down ?? pa.side ?? pa.up);
        s.visible = !!st && l.spr.visible;
        if (!st) return;
        const n = st.frames.length;
        s.texture = st.frames[pa.loop || !l.act ? Math.floor(l.anim) % n : Math.min(n - 1, Math.floor(l.anim))];
        s.anchor.set(st.pivot[0], 1 - st.pivot[1]);
        s.scale.x = l.spr.scale.x;
        s.position.copyFrom(l.spr.position);
        s.zIndex = l.spr.zIndex + (p.z < 0 ? 0.01 : -0.01);
        s.tint = l.spr.tint;
        s.alpha = l.spr.alpha;
      });
    }
  };
  // [data: ClayWormSegmentEntity initialLength 12, collider radius 0.7] the head drags 10 body pieces
  // and a tail along the path it took; each piece shows the sprite turned closest to its heading
  const WORM_PIECES = 11, WORM_GAP = 0.55 * TILE; // gap between pieces: guess
  const wormSprite = (part: "head" | "body" | "tail", ang: number, spr: Sprite) => {
    // ang: 0 up .. 180 down; left of that is the mirror image
    const deg = ((ang * 180) / Math.PI + 360) % 360; // 0 = right, 90 = down
    const fromUp = (deg + 90) % 360; // 0 = up, 90 = right, 180 = down, 270 = left
    const right = fromUp <= 180, a = right ? fromUp : 360 - fromUp;
    const list = wormTex[part];
    const step = part === "body" ? Math.min(a, 180 - a) : a;
    const t = list[Math.min(list.length - 1, Math.round(step / 18))];
    if (t) spr.texture = t;
    spr.scale.x = right ? 1 : -1;
  };
  const updateWorm = (l: Larva, vx: number, vy: number) => {
    const tr = (l.trail ??= [{ x: l.x, y: l.y }]);
    if (Math.hypot(tr[0].x - l.x, tr[0].y - l.y) > 2) tr.unshift({ x: l.x, y: l.y });
    if (tr.length > 400) tr.length = 400;
    if (!l.segs) {
      l.segs = [];
      for (let i = 0; i < WORM_PIECES; i++) { const s = new Sprite(); s.anchor.set(0.5, 0.6); entityLayer.addChild(s); l.segs.push(s); }
    }
    if (Math.abs(vx) + Math.abs(vy) > 1) wormSprite("head", Math.atan2(vy, vx), l.spr);
    l.spr.anchor.set(0.5, 0.6);
    l.spr.position.set(Math.round(l.x), Math.round(l.y));
    // walk back along the trail, one gap at a time
    let k = 0, prev = { x: l.x, y: l.y };
    for (let i = 0; i < WORM_PIECES; i++) {
      let need = WORM_GAP, at = prev;
      while (k < tr.length - 1) {
        const d = Math.hypot(tr[k + 1].x - at.x, tr[k + 1].y - at.y);
        if (d >= need) { const f = need / d; at = { x: at.x + (tr[k + 1].x - at.x) * f, y: at.y + (tr[k + 1].y - at.y) * f }; need = 0; break; }
        need -= d; at = tr[++k];
      }
      const s = l.segs[i];
      wormSprite(i === WORM_PIECES - 1 ? "tail" : "body", Math.atan2(prev.y - at.y, prev.x - at.x), s);
      s.position.set(Math.round(at.x), Math.round(at.y));
      s.zIndex = at.y - 0.01 * (i + 1);
      s.tint = l.spr.tint;
      prev = at;
    }
  };
  // An explosion [decompiled: ExplosionDamageSystem]: everything within the radius takes the
  // bomb's damage (you too), every tile in it takes the bomb's mining damage, and bare floor it
  // reaches is left dug up
  const explode = (x: number, y: number, kind: string) => {
    const b = BOMBS[kind];
    const r = b.radius * TILE;
    play("explode", 0.8, 0.05);
    shake = Math.max(shake, 3);
    const decal = fxTex["explodeDecal 1_0.png"];
    if (decal) {
      const s = new Sprite(decal);
      s.anchor.set(0.5);
      s.width = s.height = r * 2;
      s.position.set(x, y);
      s.zIndex = -1e9;
      entityLayer.addChild(s);
      fxs.push({ spr: s, t: 0, life: 1.5 });
    }
    const puffs = stripFrames("puffs_dust.png", 3, 10, 9);
    if (puffs.length)
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const s = new Sprite(puffs[0]);
        s.anchor.set(0.5);
        s.position.set(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
        s.zIndex = y + 100;
        entityLayer.addChild(s);
        fxs.push({ spr: s, t: 0, life: 0.45, frames: puffs });
      }
    critHit = false;
    for (const l of [...larvae])
      if (Math.hypot(l.x - x, l.y - y) <= r) {
        damageEnemy(l, rollSpread(b.damage), x, y, 300);
        if (b.stun && larvae.includes(l)) l.stunT = STUN_SECONDS;
      }
    if (boss.active && Math.hypot(boss.x - x, boss.y - 18 - y) <= r + 18) damageBoss(rollSpread(b.damage));
    const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
    const pd = Math.hypot(pcx - x, pcy - y);
    if (deathT <= 0 && pd <= r) {
      hurtPlayer(rollSpread(b.damage));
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
    const k = `${tx},${ty}`;
    if (doorOpen.has(k)) {
      if (overlapsPlayer(tx, ty) || larvae.some((l) => Math.floor(l.x / TILE) === tx && Math.floor(l.y / TILE) === ty)) return;
      doorOpen.delete(k);
    } else doorOpen.add(k);
    play("woodBreak", 0.15, 0.1, 1.6);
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
  const toggleLever = (tx: number, ty: number) => {
    const k = `${tx},${ty}`;
    if (leverOn.has(k)) leverOn.delete(k); else leverOn.add(k);
    play("select", 0.4, 0.05, leverOn.has(k) ? 1.1 : 0.9);
    elecTick = 0;
    needsSave = true;
  };
  const updateElectricity = (dt: number) => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    elecScan -= dt;
    if (elecScan <= 0) {
      elecScan = 1;
      const next = new Map<string, Conn>();
      elecAt.clear();
      for (let ty = pty - 30; ty <= pty + 30; ty++)
        for (let tx = ptx - 40; tx <= ptx + 40; tx++) {
          const t = peekTile(tx, ty), e = ELEC_BY_TILE[t];
          const k = `${tx},${1 - ty}`;
          if (e) { next.set(k, elecConns.get(k) ?? connFor(e)); elecAt.set(k, { tx, ty, tile: t }); }
          // a wire carries power even under a wall [decompiled: every wire entity is a connection]
          else if (wireAt(tx, ty)) next.set(k, elecConns.get(k) ?? newConn({ mode: BY_DIR }));
        }
      elecConns = next;
    }
    elecTick -= dt;
    if (elecTick > 0 || !elecConns.size) return;
    elecTick = 0.05;
    const pcx = (P.x + P.w / 2) / TILE, pcy = (P.y + P.h / 2) / TILE;
    for (const [k, o] of elecAt) {
      const e = ELEC_BY_TILE[o.tile], c = elecConns.get(k)!;
      if (e.circuit || e.source <= 0) continue;
      const near = (r: number) => Math.hypot(pcx - (o.tx + 0.5), pcy - (o.ty + 0.5)) <= r;
      let on = false;
      if (e.entity === "UndergroundElectricityGeneratorEntity") on = true;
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
      if (was === now) continue;
      if (now) elecPowered.add(tk); else elecPowered.delete(tk);
      if (wireAt(x, 1 - z)) refreshNear(x, 1 - z);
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
  const trapCd = new Map<string, number>();
  const updateBuildings = (dt: number) => {
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    buildScan -= dt;
    if (buildScan <= 0) {
      buildScan = 0.25;
      doorsNear = [];
      trapsNear = [];
      for (let ty = pty - 18; ty <= pty + 18; ty++)
        for (let tx = ptx - 24; tx <= ptx + 24; tx++) {
          const t = peekTile(tx, ty);
          if (t === WOODDOOR) doorsNear.push([tx, ty]);
          else if (t === WOODSPIKES || t === SPIKES) trapsNear.push([tx, ty, t]);
        }
    }
    for (const [tx, ty] of doorsNear) {
      const c = chunks.get(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
      const spr = c?.props.get((ty - c.cy * CHUNK) * CHUNK + (tx - c.cx * CHUNK));
      if (!spr) continue;
      const vertical = isSolid(peekTile(tx, ty - 1)) && isSolid(peekTile(tx, ty + 1)) && !(isSolid(peekTile(tx - 1, ty)) && isSolid(peekTile(tx + 1, ty)));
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
      if (b.frames.length) b.spr.texture = b.frames[Math.min(b.frames.length - 1, Math.floor((1 - b.t / BOMB_FUSE) * b.frames.length))];
      if (b.t <= 0) { b.spr.destroy(); bombs.splice(bombs.indexOf(b), 1); explode(b.x, b.y, b.kind); }
    }
    for (const g of [...thrown]) {
      g.t += dt;
      const k = Math.min(1, g.t / g.dur);
      const x = g.x0 + (g.x1 - g.x0) * k, y = g.y0 + (g.y1 - g.y0) * k;
      g.spr.position.set(x, y - Math.sin(k * Math.PI) * 12);
      g.spr.zIndex = y;
      if (g.frames.length) g.spr.texture = g.frames[Math.floor(g.t * 15) % g.frames.length];
      if (k >= 1) { g.spr.destroy(); thrown.splice(thrown.indexOf(g), 1); explode(x, y, g.kind); }
    }
    for (const s of [...shots]) {
      s.t -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.spr.position.set(s.x, s.y);
      s.spr.zIndex = s.y + 6;
      let hit = s.t <= 0;
      const tt = peekTile(Math.floor(s.x / TILE), Math.floor((s.y + 6) / TILE));
      if (!hit && isBlocking(tt) && !isPit(tt)) hit = true; // shots fly over water and holes
      if (s.frames) s.spr.texture = s.frames[Math.floor((PROJECTILE_LIFE - s.t) * (s.fps ?? 10)) % s.frames.length];
      if (s.foe) {
        // an enemy's shot hits you
        if (!hit && deathT <= 0 && Math.hypot(P.x + P.w / 2 - s.x, P.y + P.h / 2 - s.y) < 8) {
          hurtPlayer(rollDamage(s.dmg));
          P.kbx = (s.vx / Math.max(1, Math.hypot(s.vx, s.vy))) * 120;
          P.kby = (s.vy / Math.max(1, Math.hypot(s.vx, s.vy))) * 120;
          hit = true;
        }
      } else if (!hit)
        for (const l of larvae)
          if (Math.hypot(l.x - s.x, l.y - (s.y + 6)) < 8) {
            damageEnemy(l, withCrit(rollSpread(s.dmg), s.crit), s.x - s.vx * 0.05, s.y - s.vy * 0.05, 120);
            hit = true;
            break;
          }
      if (!hit && boss.active && boss.state !== "air" && Math.hypot(boss.x - s.x, boss.y - 18 - s.y) < 22) {
        damageBoss(withCrit(rollSpread(s.dmg), s.crit));
        hit = true;
      }
      if (hit) { s.spr.destroy(); shots.splice(shots.indexOf(s), 1); }
    }
    for (const f of [...fxs]) {
      f.t += dt;
      const k = f.t / f.life;
      if (f.frames) f.spr.texture = f.frames[Math.min(f.frames.length - 1, Math.floor(k * f.frames.length))];
      else f.spr.alpha = Math.max(0, 1 - k);
      if (k >= 1) { f.spr.destroy(); fxs.splice(fxs.indexOf(f), 1); }
    }
  };
  Object.assign((window as any).__cavekit, { buffs, bombs, shots, explode, placeBomb, gearStat, slots, maxHp, armorTotal,
    select: (i: number) => { selected = i; }, recipes: RECIPES,
    containers, slimeEdits, hasGroundSlime, startBoss, endBoss, openChestAt, chestSlots, chestKind,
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
  if (new URLSearchParams(location.search).has("check"))
    setTimeout(async () => { const r = await check(); (window as any).__check = r; console.log("CAVEKIT CHECK " + JSON.stringify(r)); }, 3000);

  app.ticker.add((t) => {
    animateWater(performance.now() / 1000);
    if (paused) return;
    const dt = Math.min(t.deltaMS / 1000, 0.05);
    clock += dt;
    hintT = Math.max(0, hintT - dt);
    trashLidT = Math.max(0, trashLidT - dt);
    // the station's window closed (or you walked away): give its items back, end repair mode
    bindSalvage();
    if (repairMode && !((invOpen || craftOpen) && craftStation() === "salvage")) closeSalvage();
    // a chest closes with the inventory, when you walk out of reach, or when it's gone
    if (openChest) {
      const [ctx, cty] = openChest;
      const far = Math.hypot((ctx + 0.5) * TILE - (P.x + P.w / 2), (cty + 0.5) * TILE - (P.y + P.h / 2)) > REACH + TILE;
      if (!invOpen || far || !CHEST_KINDS[peekTile(ctx, cty)]) { openChest = null; if (far) invOpen = false; }
    }
    if (zoomFor() !== zoom) { zoom = zoomFor(); world.scale.set(zoom); }
    const tilePx = TILE * zoom;

    // ground slime slows you 50%; food over 95 adds 5%, starving takes 1.2% per point [decompiled]
    const onSlime = hasGroundSlime(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h - 2) / TILE));
    const foodMove = stats.hunger >= WELL_FED_MOVE_AT ? WELL_FED_MOVE : stats.hunger < STARVING_BELOW ? -STARVING_MOVE_PER_POINT * (STARVING_BELOW - stats.hunger) : 0;
    // turning to a new facing while standing still slows the first steps: speed * progress^2 over
    // 1/15 s [decompiled: Walk.UpdateState / CalculateSpeedMultiplier; data: PlayerGhostEntity
    // walkingReorientationDelay 0.0667]
    reorientT += dt;
    const reorient = Math.min(1, reorientT / WALK_REORIENT_DELAY) ** 2;
    const speed = BASE_SPEED * (1 + foodMove + gearStat("speed") / 1000) * (onSlime ? 1 - GROUND_SLIME_SLOW : 1) * reorient;

    // Movement with collision (each axis separately)
    let ax = 0, ay = 0;
    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if (keys.has("d") || keys.has("arrowright")) ax += 1;
    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;
    if (ax !== 0 && ay !== 0) { ax *= Math.SQRT1_2; ay *= Math.SQRT1_2; }
    if (deathT > 0) { ax = 0; ay = 0; }
    const dx = (ax * speed + P.kbx) * dt, dy = (ay * speed + P.kby) * dt;
    const ox = P.x, oy = P.y;
    movePlayer(dx, dy);
    // food goes down with distance walked [wiki]
    if (deathT <= 0) {
      stats.walked += Math.hypot(P.x - ox, P.y - oy) / TILE;
      while (stats.walked >= TILES_PER_FOOD) {
        stats.walked -= TILES_PER_FOOD;
        stats.hunger = Math.max(0, stats.hunger - 1);
      }
    }
    const kbDecay = Math.pow(0.002, dt);
    P.kbx *= kbDecay;
    P.kby *= kbDecay;
    const moving = ax !== 0 || ay !== 0;
    if (moving) needsSave = true;

    // Footsteps
    stepT -= dt;
    if (moving && stepT <= 0) {
      stepT = 0.33;
      const z = zoneOf(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h) / TILE));
      play(z === 0 ? "stepDirt" : "stepClay", 0.25, 0.15);
    }

    // Camera follows the player
    world.position.set(
      Math.round(app.screen.width / 2 - (P.x + P.w / 2) * zoom + (Math.random() - 0.5) * shake * 2),
      Math.round(app.screen.height / 2 - (P.y + P.h / 2) * zoom + (Math.random() - 0.5) * shake * 2)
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
    {
      const fdx = mouse.x - app.screen.width / 2, fdy = mouse.y - app.screen.height / 2;
      if (Math.abs(fdy) > Math.abs(fdx)) facing = fdy > 0 ? "down" : "up";
      else {
        facing = "side";
        playerSpr.scale.x = fdx < 0 ? -1 : 1;
      }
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
    if (swingAnim < PLAYER_ANIM.swing[dir].length) { clip = PLAYER_ANIM.swing[dir]; ct = swingAnim; }
    else if (swingHeld && swingAnim < SWING_TIME) { clip = PLAYER_ANIM.windup[dir]; ct = swingAnim - PLAYER_ANIM.swing[dir].length; }
    const [bc, br] = keyAt(clip.body, ct, [0, 0] as [number, number]);
    playerSpr.texture = mframe(bc, br);
    const bob = keyAt(clip.bob, ct, 0);
    // the body's center sits 11 px above the player's position, plus the walk bob
    const side = facing === "side" ? playerSpr.scale.x : 1;
    const bodyX = Math.round(P.x + P.w / 2), bodyY = Math.round(P.y + P.h / 2 - BODY_OFFSET_Y - bob);
    playerSpr.position.set(bodyX, bodyY);
    // held item at the clip's carry point; tools show the clip's cell of their swing sheet
    {
      const id = held() ?? "";
      const frames = heldFrames[id];
      // (other items without a swing sheet, such as bombs, potions, food and ranged weapons, are
      // held as their icon too)
      const icon = !frames && id ? itemIcons[iconKeyOf(id)] : undefined;
      heldSpr.visible = (!!frames || !!icon) && deathT <= 0;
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
    }
    // the player's depth is where they stand; the held item is behind you when facing up, in front otherwise
    playerSpr.zIndex = P.y + P.h / 2;
    heldSpr.zIndex = playerSpr.zIndex + (facing === "up" ? -0.01 : 0.01);

    // Hovered tile
    const wx = (mouse.x - world.x) / zoom, wy = (mouse.y - world.y) / zoom;
    let htx = Math.floor(wx / TILE), hty = Math.floor(wy / TILE);
    // any tile of a big object (a large crate, a boulder) means the object itself
    const anchorHere = envAnchorOf(htx, hty);
    if (anchorHere) [htx, hty] = anchorHere;
    const pcxPx = P.x + P.w / 2, pcyPx = P.y + P.h / 2;
    const dist = Math.hypot((htx + 0.5) * TILE - pcxPx, (hty + 0.5) * TILE - pcyPx);
    const inReach = dist <= REACH;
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
    // Melee damage [decompiled: EntityUtility.CalculateDamage]: the held weapon's damage (a pickaxe
    // hits with its own weapon damage, bare hands with 10), times the damage-percent conditions
    // (melee skill +0.5% a level, well fed +5%, starving -1% a point), then a +-10% roll.
    // Gear and potions add their melee damage per mille; a crit (whole-percent chance) does 1.5x
    // plus the critical damage bonus.
    const meleeDamage = () => {
      const heldW = heldUse();
      const pick = PICKAXES.find((p) => p.id === heldW);
      const base = (heldW && (WEAPON_DAMAGE[heldW] ?? WEAPONS[heldW]?.damage)) || (pick ? pick.melee : FIST_DAMAGE);
      const pct = Math.ceil(skillLevelOf("melee") / 0.2) + foodPct() + gearStat("melee");
      return withCrit(rollSpread(Math.round(base * Math.max(0, 1 + pct / 1000))), (heldW && WEAPONS[heldW]?.crit) || 0);
    };
    // every melee swing, punch or pickaxe swing waits 0.4 s [decompiled]; daggers and sledges have
    // their own cooldown
    const heldWeapon = WEAPONS[heldUse() ?? ""];
    const attackInterval = heldWeapon?.cooldown ?? SWORD_INTERVAL;
    // Ranged weapons fire at the cursor; grenades are thrown there
    const heldBomb = BOMBS[hotbar[selected] ?? ""];
    if (!overPanel && mouse.left && deathT <= 0 && (heldWeapon?.ranged || heldBomb?.thrown)) {
      if (attackCd <= 0) {
        const ang = Math.atan2(wy - pcyPx, wx - pcxPx);
        if (heldWeapon?.ranged) {
          attackCd = heldWeapon.cooldown / (1 + gearStat("rangeSpd") / 1000);
          const pct = heldWeapon.magic ? gearStat("magic") : foodPct() + gearStat("range");
          const dmg = Math.round(heldWeapon.damage * Math.max(0, 1 + pct / 1000));
          fireProjectile(pcxPx, pcyPx - 6, ang, heldWeapon.ranged, dmg, heldWeapon.crit ?? 0);
          wearHeld();
          play(heldWeapon.ranged.sound ?? "select", 0.5, 0.1, heldWeapon.ranged.sound ? 1 : 0.6);
        } else {
          attackCd = SWING_TIME;
          const dist = Math.min(Math.hypot(wx - pcxPx, wy - pcyPx), GRENADE_RANGE * TILE);
          throwGrenade(hotbar[selected]!, pcxPx, pcyPx, pcxPx + Math.cos(ang) * dist, pcyPx + Math.sin(ang) * dist);
          removeItem(hotbar[selected]!, 1);
          needsSave = true;
        }
        swingAnim = 0;
      }
    } else if (!overPanel && mouse.left && deathT <= 0 && !SHOVELS[heldUse() ?? ""] && !(tileHere === CHEST && inReach)) {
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
        if (deathT <= 0) meleeHit(h.box, wx, wy, meleeDamage);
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
    const shovelDig = SHOVELS[heldUse() ?? ""];
    if (shovelDig) {
      if (!grave && !overPanel && mouse.left && inReach && deathT <= 0 && swingT <= 0) {
        if (digAt(htx, hty, shovelDig)) {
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
            for (let k = 0; k < n; k++) drop(item, cx, cy);
          }
        }
        play("chest", 0.7, 0);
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
      removeItem(heldId, 1);
      applyConds(conds);
      play(isPotion ? "drink" : "eat", 0.6);
      eatCd = 0.6;
      // each potion has its own cooldown [data: cooldown 5 on each potion]
      if (isPotion) potionCd.set(heldId, POTION_COOLDOWN);
      needsSave = true;
    }
    // Bombs: right click puts one down on an empty floor tile in reach
    if (!overPanel && !uiOpenNow() && mouse.right && heldId && BOMBS[heldId] && !BOMBS[heldId].thrown && eatCd <= 0 && deathT <= 0 &&
      inReach && tileHere === AIR && !bombs.some((b) => Math.floor(b.x / TILE) === htx && Math.floor(b.y / TILE) === hty)) {
      removeItem(heldId, 1);
      placeBomb(heldId, htx, hty);
      eatCd = ACTION_DELAY;
      needsSave = true;
    }
    updateExplosives(dt);
    updateBuildings(dt);
    updateElectricity(dt);

    // ----- Enemies -----
    worldTime += dt;
    updateRespawns(dt);
    spawnTimer -= dt;
    // with the game's generator, enemies come from territories and spawn rules (see onChunkBuilt)
    if (spawnTimer <= 0 && deathT <= 0 && !usingGameGenerator()) {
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
    for (const l of [...larvae]) {
      const ddx = pcxPx - l.x, ddy = pcyPx - l.y;
      const dp = Math.hypot(ddx, ddy);
      // its chunk unloaded: it waits there until the chunk loads again
      if (!chunks.get(`${Math.floor(l.x / CHUNK_PX)},${Math.floor(l.y / CHUNK_PX)}`)?.root) { stashLarva(l); continue; }
      let vx = 0, vy = 0;
      const spec = ENEMY[l.kind];
      // heal 50% every 5 s once out of combat for 5 s [data]
      if (l.hp < spec.hp && clock - l.lastHit >= ENEMY_HEAL_DELAY) {
        l.hp = Math.min(spec.hp, l.hp + spec.hp * ENEMY_REGEN);
        l.lastHit = clock;
      }
      // stunned by a stun grenade: stands still
      if (l.stunT && l.stunT > 0) { l.stunT -= dt; continue; }
      // the creatures read from the export have their own turn
      if (spec.gen) { updateCreature(l, spec, dt, ddx, ddy, Math.max(1, dp), kbDecay); continue; }
      if (l.kind === "shrooman") {
        // Mushrooms only attack with a charge [data: MushroomEnemyEntity charge behaviour]: a 1 s
        // wind-up, then a straight rush at 8x walking speed for up to 3 s that doesn't steer; hitting
        // you or a wall stops it for 1 s, then a 1 s cooldown before it can charge again.
        const c = (l.charge ??= { state: "idle", t: 0, dx: 0, dy: 0, hit: false });
        c.t -= dt;
        if (c.state === "idle") {
          if (l.aggro && dp < spec.aggro * TILE && c.t <= 0 && deathT <= 0) { c.state = "windup"; c.t = SHROOM_CHARGE.windup; }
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
      } else if (l.aggro && dp < spec.aggro * TILE && deathT <= 0) {
        // chase at the chase speed [data]; slimes close the last few tiles with a jump at their
        // jump speed (jumpMoveSpeed 100 = 10 tiles/s) in short bursts
        let sp = spec.chase;
        if (spec.hops && spec.jump) sp = Math.sin((l.anim / 10) * Math.PI * 2) > 0.6 && dp < 3 * TILE ? spec.jump : spec.chase;
        vx = (ddx / dp) * sp * TILE;
        vy = (ddy / dp) * sp * TILE;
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
      if (l.slowT && l.slowT > 0) { l.slowT -= dt; const m = Math.max(0, 1 + (l.slow ?? 0) / 1000); vx *= m; vy *= m; }
      const mx = (vx + l.kbx) * dt, my = (vy + l.kby) * dt;
      if (!larvaHits(l.x + mx, l.y)) l.x += mx; else l.wx = -l.wx;
      if (!larvaHits(l.x, l.y + my)) l.y += my; else l.wy = -l.wy;
      l.kbx *= kbDecay;
      l.kby *= kbDecay;
      // contact damage
      l.atkCd -= dt;
      // the player's hit area: a capsule 0.7 tiles wide and 0.4 tall [data: PlayerGhostEntity.prefab's
      // second PhysicsShape, capsule r 0.2 h 0.7 turned along x; that it is the hurt area is our reading]
      const touching = Math.abs(l.x - pcxPx) < LW / 2 + 0.35 * TILE && Math.abs(l.y - pcyPx) < LH / 2 + 0.2 * TILE;
      const charging = l.kind === "shrooman" && l.charge?.state === "charge" && !l.charge.hit;
      if (touching && l.aggro && deathT <= 0 && (l.kind === "shrooman" ? charging : l.atkCd <= 0)) {
        // larvae wait 0.1-2 s between bites [data: LarvaEntity melee min/max cooldown]; a slime's jump
        // attack takes 1 s: anticipation 0.55 + air 0.45, cooldown 0 [data: SlimeBlobEntity JumpAttackState]
        l.atkCd = l.kind === "larva" ? 0.1 + Math.random() * 1.9 + 0.4 : 1;
        if (l.charge && charging) { l.charge.hit = true; l.charge.state = "stun"; l.charge.t = SHROOM_CHARGE.collide; }
        hurtPlayer(rollDamage(spec.damage));
        const d = Math.max(1, dp);
        P.kbx = (ddx / d) * 180;
        P.kby = (ddy / d) * 180;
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
        const frames = l.dir === "down" ? larvaDown : l.dir === "up" ? larvaUp : larvaSide;
        l.spr.texture = frames[Math.floor(l.anim) % 4];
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
    if (!boss.active && !bossDefeated && toBoss < 22 && deathT <= 0) startBoss();
    if (boss.active && (Math.hypot(pcxPx - boss.x, pcyPx - boss.y) > 45 * TILE || deathT > 0)) endBoss(false); // resets if you leave or faint
    shake = 0;
    if (!bossDefeated) {
      const dShake = boss.active ? Math.hypot(pcxPx - boss.x, pcyPx - boss.y) / TILE : toBoss;
      if (dShake < 30) shake = (1 - dShake / 30) * (boss.state === "land" && boss.t < 0.2 ? 9 : 3);
    }
    if (boss.active && boss.spr) {
      boss.t += dt;
      boss.anim += dt;
      // enrage below 30% health, calm again above 50% [data]
      if (!boss.enraged && boss.hp < BOSS_HP * BOSS_ENRAGE) boss.enraged = true;
      else if (boss.enraged && boss.hp > BOSS_HP * BOSS_CALM) boss.enraged = false;
      const enraged = boss.enraged;
      if (boss.hp < BOSS_HP && clock - boss.lastHit >= 5) {
        boss.hp = Math.min(BOSS_HP, boss.hp + BOSS_HP * BOSS_REGEN); // heals 15% when left alone [data]
        boss.lastHit = clock;
      }
      const distP = Math.hypot(pcxPx - boss.x, pcyPx - boss.y);
      const homeX = (BOSS_POS.x + 0.5) * TILE, homeY = (BOSS_POS.y + 0.5) * TILE;
      // it notices you within 6 tiles while unhurt, 20 once hurt, and won't follow you more than
      // 25 tiles from home [decompiled]
      const notice = (boss.hp < BOSS_HP ? BOSS_AGGRO_HURT_TILES : BOSS_AGGRO_TILES) * TILE;
      const youFromHome = Math.hypot(pcxPx - homeX, pcyPx - homeY);
      boss.aggro = distP < notice && youFromHome <= BOSS_LEASH_TILES * TILE && deathT <= 0;
      let lift = 0;
      const J = BOSS_JUMP;
      if (boss.state === "idle") {
        boss.spr.texture = bossIdle[Math.floor(boss.anim * 8) % bossIdle.length];
        boss.restT = Math.max(0, boss.restT - dt);
        // with nobody to jump at it goes home, then rests there for 10 s
        const atHome = Math.hypot(boss.x - homeX, boss.y - homeY) < 2 * TILE;
        if (boss.aggro || (!atHome && boss.restT <= 0)) { boss.state = "squash"; boss.t = 0; }
        else if (atHome && boss.restT <= 0) boss.restT = BOSS_HOME_REST;
      } else if (boss.state === "squash") {
        // wind-up [data: anticipationTime 0.65, enraged 0.43]
        const wind = enraged ? J.windupEnraged : J.windup;
        boss.spr.texture = bossSquash[Math.min(3, Math.floor((boss.t / wind) * 4))];
        if (boss.t > wind) {
          boss.state = "air";
          boss.t = 0;
          boss.sx = boss.x; boss.sy = boss.y;
          // jump at you, or back home; how far it gets is its jump speed times its longest air time
          const tx = boss.aggro ? pcxPx : homeX, ty = boss.aggro ? pcyPx : homeY;
          const dx = tx - boss.x, dy = ty - boss.y, dd = Math.hypot(dx, dy);
          // (a slime sword's slow shortens its jumps)
          const slowMul = boss.slowT > 0 ? Math.max(0, 1 + boss.slow / 1000) : 1;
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
          play("dirtHit", 1, 0.05, 0.5);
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
            hurtPlayer(rollDamage(BOSS_LEAP_DAMAGE));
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
      if (boss.state === "air" || boss.state === "land") {
        const btx = Math.round(boss.x / TILE - 0.5), bty = Math.round(boss.y / TILE - 0.5);
        const bx = boss.x / TILE - 0.5, by = boss.y / TILE - 0.5;
        for (let yy = -4; yy <= 4; yy++)
          for (let xx = -4; xx <= 4; xx++) {
            const tx2 = btx + xx, ty2 = bty + yy;
            if ((tx2 - bx) ** 2 + (ty2 - by) ** 2 > 12.25) continue;
            const t2 = getTile(tx2, ty2);
            if ((isSolid(t2) && t2 !== CORE) || t2 === ROOT) { setTile(tx2, ty2, AIR); wallDamage.delete(`${tx2},${ty2}`); }
          }
      }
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
    bossBar.visible = boss.active;
    bossName.visible = false; // drawn with the game's font in the HUD text pass
    if (boss.active) {
      // the boss bar uses the game's own bar frame and fill pieces, centered at the top
      const K = uiK(), U = uiU();
      const bw = Math.round(12 * U), bh = Math.round(0.469 * U), bx = Math.round((app.screen.width - bw) / 2), by = 64;
      bossBar.clear();
      if (drawNine(bossBar, "hpFrame", bx, by, bw, bh, K)) {
        const iw = Math.round(bw - 0.125 * U), ih = Math.round(0.375 * U);
        const fw = Math.round(iw * Math.max(0, boss.hp / BOSS_HP));
        if (fw > 0) drawNine(bossBar, "hpFill", bx + Math.round((bw - iw) / 2), by + Math.round((bh - ih) / 2), fw, ih, K);
      }
      bossName.position.set(bx, by - 26);
    }

    // ----- Pickups fly to the player -----
    pickupUsed = 0;
    // gravestones
    for (const g of graves) {
      const gt = ui.grave?.parts[4];
      if (gt) pickupSpr(gt, g.tx * TILE + 3, g.ty * TILE + 1, 10, 13, depthOfTile(g.ty));
    }
    // closing the inventory puts a carried stack back in your bags
    if (cursorStack && !uiOpenNow()) {
      const left = addItem(cursorStack.id, cursorStack.n);
      if (left > 0) pendingDrops.push({ id: cursorStack.id, n: left });
      cursorStack = null;
    }
    // items that didn't fit in your bags fall at your feet
    while (pendingDrops.length) {
      const pd = pendingDrops.pop()!;
      for (let k = 0; k < Math.min(pd.n, 200); k++) drop(pd.id, pcxPx, pcyPx + 4, 1.5);
    }
    for (const p of [...pickups]) {
      p.t += dt;
      p.wait -= dt;
      // the hop
      if (p.z > 0 || p.vz > 0) {
        p.vz -= 400 * dt;
        p.z = Math.max(0, p.z + p.vz * dt);
        if (p.z === 0) p.vz = p.vz < -40 ? -p.vz * 0.3 : 0;
      }
      const ddx = pcxPx - p.x, ddy = pcyPx - p.y, d = Math.max(1, Math.hypot(ddx, ddy));
      if (p.wait <= 0 && deathT <= 0 && d < PICKUP_RANGE && roomFor(p.item) > 0) {
        const sp = 140;
        p.vx = (ddx / d) * sp;
        p.vy = (ddy / d) * sp;
        if (d < 6) {
          addItem(p.item, 1);
          // the first time you ever get an item the game says "New item: <name>" at the bottom left
          if (!seenItems.has(p.item)) { seenItems.add(p.item); notices.push({ text: `New item: ${labelOf(p.item)}`, t: 0 }); }
          pickups.splice(pickups.indexOf(p), 1);
          play("pickup", 0.3, 0.1);
          needsSave = true;
          continue;
        }
      } else if (p.z === 0) {
        p.vx *= Math.pow(0.02, dt);
        p.vy *= Math.pow(0.02, dt);
      }
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (!isSolid(peekTile(Math.floor(nx / TILE), Math.floor(p.y / TILE)))) p.x = nx; else p.vx = 0;
      if (!isSolid(peekTile(Math.floor(p.x / TILE), Math.floor(ny / TILE)))) p.y = ny; else p.vy = 0;
      // dropped items show their real icon, drawn at its own pixel size like in the game
      const pic = itemIcons[iconKeyOf(p.item)];
      if (pic) {
        const k = Math.min(1, 16 / Math.max(pic.width, pic.height));
        pickupSpr(pic, Math.round(p.x - (pic.width * k) / 2), Math.round(p.y - p.z - (pic.height * k) / 2), pic.width * k, pic.height * k, p.y);
      }
    }
    for (let k = pickupUsed; k < pickupSprs.length; k++) pickupSprs[k].visible = false;

    // ----- Survival -----
    if (deathT <= 0) {
      P.sinceHit += dt;
      const mh = maxHp();
      if (REGEN > 0 && stats.hunger >= STARVING_BELOW && P.sinceHit > 4) stats.hp = Math.min(mh, stats.hp + REGEN * dt);
      // healing over time from food
      if (stats.regenT > 0) {
        stats.regenT -= dt;
        stats.hp = Math.min(mh, stats.hp + stats.regenRate * dt);
      }
      // timed conditions run out
      for (const [k, b] of buffs) { b.t -= dt; if (b.t <= 0) buffs.delete(k); }
      if (stats.hp > mh) stats.hp = mh;
      if (stats.hp < mh * 0.25 && !lowHpWarned) {
        lowHpWarned = true;
        play("lowHealth", 0.6, 0);
      }
      if (stats.hp > mh * 0.4) lowHpWarned = false;
      if (stats.hp <= 0) {
        stats.hp = 0;
        deathT = RESPAWN_SECONDS;
        // everything you carried (and wore) stays behind in a gravestone where you fell
        const items: Stack[] = [];
        for (let i = 0; i < invSlots.length; i++) { const st = invSlots[i]; if (st) items.push({ ...st }); invSlots[i] = null; }
        if (cursorStack) { items.push(cursorStack); cursorStack = null; }
        if (items.length) {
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
      if (deathT <= 0) {
        // back at your bed if it still stands, else at the Core
        const bed = beds[CHAR_ID];
        if (bed && getTile(bed[0], bed[1]) === BED) {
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
      }
    }
    // Combat text floats up and fades (drawn in world space, at the world's pixel scale)
    popupGfx.clear();
    for (const p of [...popups]) {
      p.age += dt;
      const LIFE = 5 / 6, FADE = 0.125;
      if (p.age > LIFE + FADE) { popups.splice(popups.indexOf(p), 1); continue; }
      const f = p.number ? fonts.tiny : fonts.small;
      if (!f) continue;
      const alpha = 0.7 * (p.age > LIFE ? 1 - (p.age - LIFE) / FADE : 1);
      const y = Math.round(p.wy - floatHeight(p.age) * TILE);
      // pops in from nothing over the first 1/6 s (drawn as a growing outline-free text)
      if (p.age < 1 / 12) continue;
      drawText(popupGfx, f, p.text, p.wx, y, 1, p.color, 0.5, 1, null, alpha);
    }

    deathText.visible = false; // drawn with the game's font in the HUD text pass
    P.hurtT -= dt;
    playerSpr.tint = P.hurtT > 0 ? 0xff7070 : 0xffffff;
    playerSpr.alpha = deathT > 0 ? 0.4 : 1;

    // ----- Farming -----
    // [decompiled: HoeSlot / WaterCanSlot / PlacementHandlerSeeder] all on the right button, held
    farmCd -= dt;
    const fkey = `${htx},${hty}`;
    const heldF = heldUse();
    if (!overPanel && !uiOpenNow() && mouse.right && inReach && deathT <= 0 && farmCd <= 0 && heldF && !graveAt(htx, hty)) {
      if (HOES.has(heldF)) {
        // HoeSlot.Dig: a ripe plant (or a mushroom) is harvested; bare ground is dug up; dug-up
        // ground is flattened again, destroying whatever grows on it
        let did = true;
        if ((PLANTS.has(tileHere) && !crops.has(fkey)) || tileHere === MUSHROOM) {
          if (tileHere === MUSHROOM) { drop("mushroom", (htx + 0.5) * TILE, (hty + 0.5) * TILE); setTile(htx, hty, AIR); }
          else breakEnvObject(htx, hty, tileHere);
        } else if (tilled.has(fkey) && (tileHere === AIR || PLANTS.has(tileHere))) {
          if (PLANTS.has(tileHere)) breakEnvObject(htx, hty, tileHere);
          tilled.delete(fkey);
          watered.delete(fkey);
        } else if (tileHere === AIR && !isPlaza(htx, hty)) {
          tilled.add(fkey);
        } else did = false;
        if (did) {
          farmCd = HOE_COOLDOWN;
          swingAnim = 0;
          wearHeld();
          play("dirtHit", 0.45, 0.15, 0.9);
          refreshNear(htx, hty);
          const hc = chunks.get(`${Math.floor(htx / CHUNK)},${Math.floor(hty / CHUNK)}`);
          if (hc) redrawDecor(hc);
          needsSave = true;
        }
      } else if (heldF === "watercan") {
        // WaterCanSlot.PlaceItem: water refills the can; otherwise dug-up ground under the cursor
        // becomes watered ground and the can loses 5
        if (tileHere === WATER && waterCanFill < WATER_CAN_MAX) {
          waterCanFill = WATER_CAN_MAX;
          farmCd = WATER_CAN_COOLDOWN;
          popup("Refilled", (htx + 0.5) * TILE, hty * TILE, 0xffffff);
          needsSave = true;
        } else if (tilled.has(fkey) && !isSolid(tileHere) && waterCanFill > 0) {
          const was = watered.has(fkey);
          watered.set(fkey, WATERED_SECONDS);
          waterCanFill = Math.max(0, waterCanFill - WATER_PER_USE);
          farmCd = WATER_CAN_COOLDOWN;
          if (!was) refreshNear(htx, hty);
          needsSave = true;
        }
      } else if (SEED_PLANT[heldF] && tileHere === AIR && tilled.has(fkey) && (inv[heldF] ?? 0) > 0) {
        // seeds go on dug-up or watered ground only [data: seed canBePlacedOnObjects]
        removeItem(heldF, 1);
        crops.set(fkey, { kind: SEED_PLANT[heldF], stage: -1, t: 0 });
        setTile(htx, hty, SEED_PLANT[heldF]);
        farmCd = ACTION_DELAY;
        needsSave = true;
      }
    }
    // watered ground dries out; crops on watered ground grow a stage at a time
    for (const [k, v] of watered) {
      if (v - dt <= 0) { watered.delete(k); refreshKey(k); } else watered.set(k, v - dt);
    }
    for (const [k, cr] of crops) {
      if (!watered.has(k)) continue;
      cr.t += dt;
      const need = cr.stage < 0 ? SEED_STAGE_SECONDS : PLANT_STAGE_SECONDS;
      if (cr.t < need) continue;
      cr.t -= need;
      cr.stage++;
      if (cr.stage >= PLANT_HIGHEST_STAGE) crops.delete(k);
      refreshKey(k);
      needsSave = true;
    }

    // Placing (uses the selected hotbar slot)
    cooldown -= dt;
    // a right click on a chest opens it [decompiled: Chest.Use]
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && CHEST_KINDS[tileHere] && deathT <= 0) {
      openChestAt(htx, hty);
      cooldown = ACTION_DELAY;
    }
    // a right click on a lever switches it [decompiled: Lever; data: LeverEntity sourceEnergy 13]
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && ELEC_BY_TILE[tileHere]?.entity === "LeverEntity" && deathT <= 0) {
      toggleLever(htx, hty);
      cooldown = 0.3;
    }
    // a right click on a door opens or closes it
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && tileHere === WOODDOOR && deathT <= 0) {
      useDoor(htx, hty);
      cooldown = 0.3;
    }
    // a right click on your bed makes it where you come back [decompiled: Bed.OnUse sets the spawn point]
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && tileHere === BED && deathT <= 0) {
      beds[CHAR_ID] = [htx, hty];
      popup("Spawn point set", (htx + 0.5) * TILE, hty * TILE - 8, 0xffffff);
      play("select", 0.5);
      cooldown = 0.5;
      needsSave = true;
    }
    // floors, bridges and ground blocks [data: WoodFloor / WoodBridge / Ground*Block placement]: a floor
    // goes on bare ground, a bridge over water or a hole, and a ground block fills water or a hole
    {
      const item = hotbar[selected];
      const fkey2 = `${htx},${hty}`;
      if (item && !overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && deathT <= 0 && (inv[item] ?? 0) > 0) {
        let did = false;
        if (item === "woodfloor" && !isSolid(tileHere) && !isPit(tileHere) && !floors.has(fkey2)) { floors.set(fkey2, FLOOR_WOOD); did = true; }
        else if (item === "woodbridge" && isPit(tileHere) && !floors.has(fkey2)) { floors.set(fkey2, BRIDGE_WOOD); did = true; }
        else if (GROUND_ITEM.includes(item) && isPit(tileHere)) {
          floors.delete(fkey2);
          setTile(htx, hty, AIR);
          did = true;
        }
        if (did) {
          removeItem(item, 1);
          refreshNear(htx, hty);
          play("dirtHit", 0.3, 0.1, 1.1);
          cooldown = ACTION_DELAY;
          needsSave = true;
        }
      }
    }
    if (!overPanel && !uiOpenNow() && cooldown <= 0 && inReach && mouse.right && tileHere === AIR && deathT <= 0 && !graveAt(htx, hty)) {
      const item = hotbar[selected];
      const newTile = item ? ITEM_TO_TILE[item] : undefined;
      // the bed is 1 x 2: its head end takes the tile north of where you place it
      const bedOk = newTile !== BED || (getTile(htx, hty - 1) === AIR && !overlapsPlayer(htx, hty - 1));
      // the Glurch chest is 2 x 1: its east half takes the tile east of where you place it
      const wideOk = newTile !== GLURCH_CHEST || (getTile(htx + 1, hty) === AIR && !overlapsPlayer(htx + 1, hty));
      if (item && newTile !== undefined && bedOk && wideOk && (inv[item] ?? 0) > 0 && !(isBlocking(newTile) && overlapsPlayer(htx, hty))) {
        if (newTile === BED) setTile(htx, hty - 1, ENV_FILL);
        if (newTile === GLURCH_CHEST) setTile(htx + 1, hty, ENV_FILL);
        removeItem(item, 1);
        setTile(htx, hty, newTile);
        if (newTile === TORCH) torchScan = 0;
        cooldown = ACTION_DELAY;
        needsSave = true;
      }
    }

    // ----- Lighting -----
    const cols = Math.ceil(app.screen.width / tilePx) + 3;
    const rows = Math.ceil(app.screen.height / tilePx) + 3;
    lightSprite.visible = darkness;
    pugSprite.visible = false;
    if (!darkness || !pug.ok) litLayer.filters = null;
    torchGlowGfx.visible = darkness;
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
        // covers the whole lit area (48 x 32 tiles) plus a torch's reach
        for (let ty = fy - 16; ty < fy + rows + 16; ty++)
          for (let tx = fx - 20; tx < fx + cols + 20; tx++)
            if (LIGHT_TILES.has(peekTile(tx, ty))) torchList.push({ x: tx, y: ty });
      }

      type Src = { x: number; y: number; r: number; s: number; c: number[]; h?: number };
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
        { x: 0.5, y: -2.5 + 1.69, h: 1.952, r: 5.5, s: 1 + Math.sin(clock * 5.3) * 0.06 + Math.sin(clock * 13.1) * 0.04, c: [79, 221, 255] },
      ];
      // a worn lantern's OrangeGlow: the glow light's range is the condition's value; the lights are
      // combined by the largest range [decompiled: ConditionsEffectsHandler.CombineLightSources]
      // [data: Global Objects (Main Manager) glowColors: OrangeGlow (45) = (1, 0.725, 0.412)]; each
      // source's colour is weighted by its range squared, then normalised [decompiled:
      // ConditionsEffectsHandler.CombineLightSources]
      const lightSrcs: [number[], number][] = [];
      if (holdingTorch) lightSrcs.push([[1, 0.93, 0.8], 6]);
      for (const id of wornIds()) if (ARMOR[id]?.glow) lightSrcs.push([[1, 0.7254902, 0.4117647], ARMOR[id]!.glow!]);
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
            c: rad.map((v) => Math.round(Math.min(1, v) * 255)) as [number, number, number], h: HELD_LIGHT_HEIGHT });
      }
      // [decompiled LarvaBossStatue.ManagedLateUpdate] a statue's light is on only while a boss item
      // sits in its slot (the Glurch Eye in Glurch's statue; the other bosses aren't in yet)
      for (const sl of statueLights) {
        if (!statueOn(sl.statue)) continue;
        const fl = 0.65 + Math.sin(clock * 5.1 + sl.x) * 0.03 + Math.sin(clock * 12.7 + sl.y) * 0.02;
        srcs.push({ x: sl.x, y: sl.y, r: 3, s: fl, c: [79, 221, 255], h: 0.75 });
      }
      for (const tq of torchList) {
        // gentle flicker, different for each torch
        const fl = 1 + Math.sin(clock * 9 + tq.x * 1.7 + tq.y * 2.3) * 0.04 + Math.sin(clock * 23 + tq.x) * 0.03;
        // torch light from the torch's data: range 5 tiles, color (1, 0.93, 0.8), brightness
        // flickering between 0.5 and 0.65
        srcs.push({ x: tq.x + 0.5, y: tq.y + 0.5, r: 5, s: 0.575 + (fl - 1) * 1.07, c: TORCH_LIGHT });
      }

      if (pug.ok) {
        // the game lights a 48 x 32 tile area centered on the camera [indirectLightSize]
        const ax = Math.floor((-world.x + app.screen.width / 2) / tilePx) - AREA_W / 2;
        const ay = Math.floor((-world.y + app.screen.height / 2) / tilePx) - AREA_H / 2;
        const m = (TILES_W - AREA_W) / 2;
        let k = 0;
        for (let y = 0; y < TILES_H; y++)
          for (let x = 0; x < TILES_W; x++) {
            const tx = ax - m + x, ty = ay - m + y;
            const id = peekTile(tx, ty);
            const al = tileAlbedo(tx, ty);
            pugTiles[k] = al[0]; pugTiles[k + 1] = al[1]; pugTiles[k + 2] = al[2];
            // walls stand 2 tall, past the 0.95 blocker threshold; the Core is an object light passes
            pugTiles[k + 3] = isSolid(id) && id !== CORE ? 255 : 0;
            k += 4;
          }
        const lights: PugLight[] = srcs.map((s) => ({ x: s.x, y: s.y, range: s.r, intensity: s.s, height: s.h ?? LIGHT_HEIGHT,
          color: [srgbToLinear(s.c[0] / 255), srgbToLinear(s.c[1] / 255), srgbToLinear(s.c[2] / 255)] }));
        pug.render(pugTiles, [ax, ay], lights);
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
        const ty = fy + (j + 0.5) / LIGHT_SUB;
        for (let i = 0; i < L.cols; i++) {
          const tx = fx + (i + 0.5) / LIGHT_SUB;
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
      if (glow) {
        const gs = 256 * 0.3;
        const glowAt = (x: number, y: number, k: number) =>
          texA(torchGlowGfx, glow, 0xff9400, 0.784 * k, Math.round(x - gs / 2), Math.round(y - gs / 2), gs, gs);
        for (const tq of torchList) {
          const fl = 1 + Math.sin(clock * 9 + tq.x * 1.7 + tq.y * 2.3) * 0.04;
          glowAt((tq.x + 0.5) * TILE, (tq.y + 0.5) * TILE - 0.625 * TILE, fl);
        }
        if (holdingTorch && heldSpr.visible) glowAt(heldSpr.x, heldSpr.y - 0.625 * TILE, 1);
      }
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
            { const id = envMarkerAt(tx, ty); if ((id === ENV_FIREFLY || id === ENV_BLUE_FIREFLY) && peekTile(tx, ty) === AIR || id === ENV_FISH && peekTile(tx, ty) === WATER) fireflyList.push({ x: tx, y: ty, id }); }
      }
      for (const ff of fireflyList) {
        const seed = ff.x * 7.13 + ff.y * 3.71;
        // A fish shoal [data: FishShoal.prefab: particle systems of blinking stars (star_blinking
        // sprites 0, 1 and 3) over the water; how many, where and how fast they blink: guess]
        if (ff.id === ENV_FISH) {
          if (!starFrames.length) continue;
          for (let i = 0; i < 4; i++) {
            const cyc = (((clock * 1.3 + i * 0.37 + seed) % 1.6) + 1.6) % 1.6;
            if (cyc > starFrames.length * 0.12) continue;
            const born = Math.floor((clock * 1.3 + i * 0.37 + seed) / 1.6);
            const px = (ff.x + 0.15 + rnd(born * 5 + i, Math.floor(seed)) * 0.7) * TILE, py = (ff.y + 0.15 + rnd(born * 3 + i, Math.floor(seed) + 7) * 0.7) * TILE;
            texA(torchGlowGfx, starFrames[Math.min(starFrames.length - 1, Math.floor(cyc / 0.12))], 0xffffff, 1, Math.round(px - 3), Math.round(py - 3), 7, 7);
          }
          continue;
        }
        // [data: Firefly.prefab fireFlyColors: 3500 particle (0.898, 0.656, 0.224), 3501 (0.333, 0.898, 0.818)]
        const blue = ff.id === ENV_BLUE_FIREFLY;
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
          if (glow) texA(torchGlowGfx, glow, blue ? 0x55e5d1 : 0xe5a739, 0.35 * alpha, Math.round(px - 4), Math.round(py - 4), 8, 8);
          torchGlowGfx.rect(Math.round(px), Math.round(py), 1, 1).fill({ color: blue ? 0xa8f5ec : 0xffd27a, alpha });
        }
      }
      glowSprite.position.set(fx * TILE, fy * TILE);
    }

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
        m = new MeshSimple({ texture: tex, vertices: wallTopVerts(tx, ty, tx * TILE, ty * TILE), uvs: new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
        crackLayer.addChild(m);
        crackMeshes.set(key, m);
      }
      m.texture = tex;
      m.vertices = wallTopVerts(tx, ty, tx * TILE, ty * TILE);
    }
    for (const [key, m] of crackMeshes) if (!seenCracks.has(key)) { m.destroy(); crackMeshes.delete(key); }
    if (!overPanel) {
      // Holding something you place: the game's placement cursor, blue where it can go and red where
      // it can't, inside its 1.375-tile padding frame [data: PlaceObjectSlot]. Otherwise the tile
      // cursor uses the selection border sprite, reddened when out of reach.
      const hid = held();
      const placing = !!hid && (ITEM_TO_TILE[hid] !== undefined || SEED_PLANT[hid] !== undefined || (!!BOMBS[hid] && !BOMBS[hid].thrown));
      if (placing && ui.placeGood) {
        const k = `${htx},${hty}`;
        const ok = inReach && (SEED_PLANT[hid!] !== undefined ? tileHere === AIR && tilled.has(k) && !crops.has(k) : tileHere === AIR && !graveAt(htx, hty));
        drawNine(overlay, ok ? "placeGood" : "placeBad", htx * TILE, hty * TILE, TILE, TILE, 1);
        const pad = 1.375 * TILE;
        drawNine(overlay, ok ? "placePadGood" : "placePadBad", (htx + 0.5) * TILE - pad / 2, (hty + 0.5) * TILE - pad / 2, pad, pad, 1);
      } else drawNine(overlay, "selectMarker", htx * TILE, hty * TILE, TILE, TILE, 1, inReach ? 0xffffff : 0xff6060);
    }

    // ----- Minimap -----
    miniTimer -= dt;
    if (miniTimer <= 0) {
      miniTimer = 0.3;
      const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
      const pcx2 = Math.floor(ptx / MINI_TILES), pcy2 = Math.floor(pty / MINI_TILES);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) explored.add(`${pcx2 + dx},${pcy2 + dy}`);
      const mx = app.screen.width - MINI_W - 40, my = 60;
      mini.clear();
      // frame the map with the game's panel border
      drawNine(mini, "invPanel", mx - 6, my - 6, MINI_W + 12, MINI_H + 12, 1);
      mini.rect(mx, my, MINI_W, MINI_H).fill(0x000000);
      const halfX = Math.floor(MINI_W / MINI_PX / 2), halfY = Math.floor(MINI_H / MINI_PX / 2);
      for (let dy = -halfY; dy < halfY; dy++)
        for (let dx = -halfX; dx < halfX; dx++) {
          const ccx = pcx2 + dx, ccy = pcy2 + dy;
          if (!explored.has(`${ccx},${ccy}`)) continue;
          const t = tileAt(ccx * MINI_TILES + 2, ccy * MINI_TILES + 2);
          mini
            .rect(mx + (dx + halfX) * MINI_PX, my + (dy + halfY) * MINI_PX, MINI_PX, MINI_PX)
            .fill(isSolid(t) ? 0x3a2a1e : ([0xa8683a, 0x9a7f76, 0x8a8f99][zoneOf(ccx * MINI_TILES, ccy * MINI_TILES)] ?? 0x6f8a6a));
        }
      // the Core (blue) and you (green)
      const coreDx = Math.floor(0 / MINI_TILES) - pcx2, coreDy = Math.floor(-3 / MINI_TILES) - pcy2;
      if (Math.abs(coreDx) < halfX && Math.abs(coreDy) < halfY)
        mini.rect(mx + (coreDx + halfX) * MINI_PX - 1, my + (coreDy + halfY) * MINI_PX - 1, 6, 6).fill(0x58b8ff);
      mini.rect(mx + halfX * MINI_PX - 1, my + halfY * MINI_PX - 1, 5, 5).fill(0x6dff6d);
    }

    // ----- Full map -----
    bigMap.visible = mapOpen;
    mapTitle.visible = mapOpen;
    if (mapOpen) {
      mapTimer -= dt;
      if (mapTimer <= 0) {
        mapTimer = 0.5;
        const W = app.screen.width, Hh = app.screen.height, cell = 6;
        const pcx3 = Math.floor((P.x + P.w / 2) / TILE / MINI_TILES), pcy3 = Math.floor((P.y + P.h / 2) / TILE / MINI_TILES);
        bigMap.clear();
        bigMap.rect(0, 0, W, Hh).fill({ color: 0x0b0806, alpha: 0.94 });
        for (const key of explored) {
          const [ex, ey] = key.split(",").map(Number);
          const sx = W / 2 + (ex - pcx3) * cell, sy = Hh / 2 + (ey - pcy3) * cell;
          if (sx < 0 || sy < 0 || sx > W || sy > Hh) continue;
          const t = tileAt(ex * MINI_TILES + 2, ey * MINI_TILES + 2);
          bigMap.rect(sx, sy, cell, cell).fill(isSolid(t) ? 0x3a2a1e : ([0xa8683a, 0x9a7f76, 0x8a8f99][zoneOf(ex * MINI_TILES, ey * MINI_TILES)] ?? 0x6f8a6a));
        }
        const csx = W / 2 + (0 - pcx3) * cell, csy = Hh / 2 + (-1 - pcy3) * cell;
        bigMap.rect(csx - 3, csy - 3, 8, 8).fill(0x58b8ff);
        bigMap.rect(W / 2 - 3, Hh / 2 - 3, 7, 7).fill(0x6dff6d);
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
        const div = ui.divider?.parts[4];
        if (div)
          for (let q = 1; q < 4; q++) {
            const dx = Math.round(Hh.fillW * U * (q / 4));
            if (dx < fw) hud.texture(div, 0xffffff, fx + dx, fy, K, fh);
          }
        const ff = ubox(Fh.x, Fh.y + Fh.frameDy, Fh.frameW, Fh.frameH);
        drawNine(hud, "hungerFrame", ff.x, ff.y, ff.w, ff.h, K);
        const gw = Math.round(Fh.fillW * U * Math.max(0, Math.min(1, fr))), gh = Math.round(Fh.fillH * U);
        const gx = ux(Fh.x - Fh.fillW / 2), gy = uy(Fh.y + Fh.fillDy) - Math.round(gh / 2);
        if (gw > 0) drawNine(hud, "foodFill", gx, gy, gw, gh, K);
      }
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
      if (!openChest) {
      topTab(C.tabs[1], false);
      presetTab(1, false);
      presetTab(2, false);
      const bg = ubox(C.bg.x, C.bg.y, C.bg.w, C.bg.h);
      drawNine(hud, "panel", bg.x, bg.y, bg.w, bg.h, K);
      topTab(C.tabs[0], true);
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
    if (lay.craftPanel && lay.craftTitleBox) {
      drawNine(hud, "invPanel", lay.craftPanel.x, lay.craftPanel.y, lay.craftPanel.w, lay.craftPanel.h, K);
      drawNine(hud, "panel", lay.craftTitleBox.x, lay.craftTitleBox.y, lay.craftTitleBox.w, lay.craftTitleBox.h, K);
      // the title names the crafting station you are using
      const st = STATION_ORDER.find((x) => nearStation(x));
      uiText(st ? STATION_NAME[st] : "Crafting", lay.craftTitleBox.x + lay.craftTitleBox.w / 2, lay.craftTitleBox.y + lay.craftTitleBox.h / 2, 5 * K, 0.5, 0.5);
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
      if (sl.kind === "hint") {
        const h = keyHints().find((x) => x.index === sl.index);
        const t = h && ui[h.icon]?.parts[4];
        if (h && t) {
          texA(hud, t, 0xffffff, h.alpha, ux(h.cx) - 12 * K, uy(h.cy) - 12 * K, 24 * K, 24 * K);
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
      if (sl.kind === "button" || sl.kind === "chestButton") {
        drawNine(hud, "buttonBg", b.x, b.y, b.w, b.h, K);
        drawNine(hud, ["iconSort", "iconStack", "iconLock", "iconTrash"][sl.index], b.x, b.y, b.w, b.h, K);
        if (hover) drawNine(hud, "selectMarker", b.x, b.y, b.w, b.h, K);
        continue;
      }
      const slotStack = sl.kind === "trash" ? trashStack : sl.kind === "salvage" ? salvageSlots[sl.index] : sl.kind === "chest" ? chestSlots()?.[sl.index] ?? null : sl.slot !== undefined ? invSlots[sl.slot] : null;
      const count = slotStack?.n ?? 0;
      if (sl.kind === "recipe") {
        const rec = RECIPES[sl.index];
        const ok = canCraft(rec) && nearStation(rec.station);
        drawNine(hud, "slot", b.x, b.y, b.w, b.h, K); // RecipeSlot background
        drawItemIcon(hud, rec.id, b.x, b.y, b.w);
        // recipes you can't make right now are shaded
        if (!ok) hud.rect(b.x + K, b.y + K, b.w - 2 * K, b.h - 2 * K).fill({ color: 0x000000, alpha: 0.55 });
        if (hover) drawNine(hud, "hoverBorder", b.x, b.y, b.w, b.h, K);
        if ((rec.gives ?? 1) > 1) uiText(String(rec.gives), b.x + b.w / 2 + Math.round(L.countDx * U), b.y + b.h / 2 - Math.round(L.countDy * U), 5 * K);
        continue;
      }
      // player inventory / hotbar slot, layered like InventorySlotPlayer: the tinted background
      // square, the tinted frame, the white border on the selected slot, the icon and its count
      if (sl.kind === "salvage") {
        // the station's slots use the Stone theme: its dark fill and white slot frame
        hud.rect(b.x, b.y, b.w, b.h).fill({ color: 0x0d1f32, alpha: 0.7294 });
        drawNine(hud, "stoneSlot", b.x, b.y, b.w, b.h, K);
      } else {
        hud.rect(b.x, b.y, b.w, b.h).fill(L.slotFill);
        drawNine(hud, "invSlotFrame", b.x, b.y, b.w, b.h, K, L.slotFrameTint);
      }
      // empty equipment slots show the game's silhouette of what goes there
      if (sl.kind === "equip" && !sl.item) {
        const sil = ui[L.character.slots[sl.index].sil]?.parts[4];
        if (sil) texA(hud, sil, 0xffffff, 1, b.x + Math.round((b.w - 16 * K) / 2), b.y + Math.round((b.h - 16 * K) / 2), 16 * K, 16 * K);
      }
      if (sl.kind === "hotbar" && sl.index === selected) drawNine(hud, "slotSelected", b.x, b.y, b.w, b.h, K);
      if (hover && lay.open) drawNine(hud, sl.kind === "salvage" ? "selectMarker" : "hoverBorder", b.x, b.y, b.w, b.h, K);
      if (sl.item && count > 0) {
        drawItemIcon(hud, sl.item, b.x, b.y, b.w);
        if (count > 1) uiText(String(count), b.x + b.w / 2 + Math.round(L.countDx * U), b.y + b.h / 2 - Math.round(L.countDy * U), 5 * K);
        // durability (or the water can's fullness) as a bar [decompiled: InventorySlotUI: value
        // rounded up to 1/16, colour lerped from low to full; water is a fixed blue]
        const st = slotStack;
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
        const frac = st && md ? durOf(st) / md : st?.id === "watercan" ? waterCanFill / WATER_CAN_MAX : -1;
        if (frac >= 0) {
          const v = Math.min(1, Math.ceil(Math.max(0, frac) * 16) / 16);
          const c3 = st?.id === "watercan" ? DUR_BAR.water : DUR_BAR.low.map((l, j) => l + (DUR_BAR.full[j] - l) * v);
          const col = (Math.round(c3[0] * 255) << 16) | (Math.round(c3[1] * 255) << 8) | Math.round(c3[2] * 255);
          const cx = Math.round(b.x + b.w / 2), by = Math.round(b.y + b.h / 2 - DUR_BAR.dy * 16 * K - K / 2);
          hud.rect(cx - 8 * K, by, 16 * K, K).fill(0x000000);
          if (v > 0) hud.rect(cx - 8 * K, by, Math.round(v * 16) * K, K).fill(col);
        }
      }
      if (sl.kind === "hotbar")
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
      pointerSpr.visible = !paused;
      pointerSpr.position.set(Math.round(mouse.x), Math.round(mouse.y));
      pointerSpr.scale.set(K);
      pointerSpr.tint = mouse.left || mouse.right ? 0xb3b3b3 : 0xffffff;
      app.stage.addChild(pointerSpr); // keep it above everything else
    }
    // the stack carried on the cursor
    if (cursorStack) {
      const cs = 16 * K;
      drawItemIcon(hud, cursorStack.id, mouse.x - cs / 2, mouse.y - cs / 2, cs * 1.25);
      if (cursorStack.n > 1) uiText(String(cursorStack.n), mouse.x + cs / 2 + K, mouse.y + cs / 2, 5 * K);
    }
    // Hover tooltip: the item's name and count, or what a recipe needs
    if (hovered && (hovered.item || hovered.kind === "button" || hovered.kind === "chestButton" || hovered.kind === "salvButton" || hovered.kind === "repairToggle")) {
      let tip = "";
      // (button names from the game's text; the explanations are short versions of its descriptions)
      if (hovered.kind === "salvButton") tip = "Salvage\nTurns tools, weapons and armor into scrap parts\nand some of their materials (less when worn)";
      else if (hovered.kind === "repairToggle") tip = hovered.index === 0 ? "Repair\nToggle, then click an item to repair it"
        : "Reinforce\nToggle, then click an item to reinforce it:\ndouble durability";
      if (hovered.kind === "recipe") {
        const rec = RECIPES[hovered.index];
        const owned = !!rec.unique && (inv[rec.id] ?? 0) > 0;
        tip = `${rec.name}\n${rec.desc}\nCost: ${costText(rec)}\n` +
          (owned ? "Already owned" : !nearStation(rec.station) ? `Needs ${STATION_NAME[rec.station]} nearby` : canCraft(rec) ? "Click to craft" : "Not enough materials");
      } else if (hovered.kind === "button") tip = ["Sort", "Quick stack to nearby chests", "Lock slots", "Quick trash"][hovered.index];
      else if (hovered.kind === "chestButton") tip = ["Sort", "Quick stack"][hovered.index];
      else if (tip) { /* set above */ }
      else if (hovered.item && (hovered.slot !== undefined || hovered.kind === "salvage" || hovered.kind === "trash" || hovered.kind === "chest") && !cursorStack) {
        const st = hovered.kind === "salvage" ? salvageSlots[hovered.index] : hovered.kind === "trash" ? trashStack : hovered.kind === "chest" ? chestSlots()?.[hovered.index] ?? null : invSlots[hovered.slot!];
        const id = hovered.item;
        tip = `${labelOf(id)}` + (st && st.n > 1 ? ` x${st.n}` : "") + gearText(id, hovered.kind === "equip") + useText(id) +
          (PICKAXES.find((pk) => pk.id === hovered!.item) ? `\nMining damage ${PICKAXES.find((pk) => pk.id === hovered!.item)!.mining}` : "") +
          (WEAPON_DAMAGE[hovered.item] ? `\n${WEAPON_DAMAGE[hovered.item]} melee damage` : "") +
          (hovered.item === "watercan" ? `\nWater ${waterCanFill}/${WATER_CAN_MAX}` : "") +
          // [text: I2Languages durability "Durability: {0}/{1}", repairCost "Repair cost:"]
          (st && maxDur(st.id) ? `\nDurability: ${durOf(st)}/${maxDur(st.id)}` : "");
        const rc = st && repairMode ? repairCost(st, repairMode === "reinforce") : null;
        if (rc) tip += `\nRepair cost: ${rc.map(([id, n]) => `${n} ${labelOf(id)}`).join(", ") || "free"}`;
      }
      const f = fonts.small ?? fonts.tiny;
      if (tip && f) {
        // like the game's SlotHoverTooltip: a black tinted square (alpha 0.965) inside the
        // 32x32_map_border frame, the title in the bold font 3 px in, the rest in the thin font
        const lines = tip.split("\n");
        const bold = fonts.boldSmall ?? f;
        const lh = (f.h + f.lineSpacing) * K;
        const pad = 3 * K;
        const w = Math.max(textWidth(bold, lines[0]), ...lines.slice(1).map((l) => textWidth(f, l))) * K + 2 * pad;
        const h = lines.length * lh + 2 * pad;
        const tx = Math.min(mouse.x + 12 * K, app.screen.width - w - 4), ty = Math.max(4, mouse.y - h - 4 * K);
        uiTextGfx.rect(tx + K, ty + K, w - 2 * K, h - 2 * K).fill({ color: 0x000000, alpha: 0.965 });
        if (!drawNine(uiTextGfx, "tooltipBorder", tx, ty, w, h, K)) drawNine(uiTextGfx, "panel", tx, ty, w, h, K);
        drawText(uiTextGfx, bold, lines[0], tx + pad, ty + pad, K, 0xffffff);
        lines.slice(1).forEach((l, i) => drawText(uiTextGfx, f, l, tx + pad, ty + pad + (i + 1) * lh, K, 0xffffff));
      }
    }

    // the real game has no stats readout on screen; only short hints are shown under the bars
    statsText.text = "";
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
      const fb = ubox(L.hunger.x, L.hunger.y + L.hunger.frameDy, L.hunger.frameW, L.hunger.frameH);
      const f = fonts.boldSmall;
      drawText(uiTextGfx, f, "Health", hb.x + 2 * K, hb.y + hb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
      drawText(uiTextGfx, f, `${Math.ceil(stats.hp)}/${maxHp()}`, hb.x + hb.w - 2 * K, hb.y + hb.h / 2, K, 0xffffff, 1, 0.5, 0x000000);
      drawText(uiTextGfx, f, "Food", fb.x + 2 * K, fb.y + fb.h / 2, K, 0xffffff, 0, 0.5, 0x000000);
      drawText(uiTextGfx, f, `${Math.round(stats.hunger)}/${MAX_HUNGER}`, fb.x + fb.w - 2 * K, fb.y + fb.h / 2, K, 0xffffff, 1, 0.5, 0x000000);
    }
    // boss name over its health bar, and the fainted message
    if (boss.active && fonts.boldSmall) drawText(uiTextGfx, fonts.boldSmall, "Glurch the Abominous Mass", app.screen.width / 2, 64 - 3 * K, K, 0xffffff, 0.5, 1, 0x000000);
    if (deathT > 0 && fonts.boldLarge) drawText(uiTextGfx, fonts.boldLarge, "You fainted...", app.screen.width / 2, app.screen.height / 2 - 4 * U, K * 2, 0xffffff, 0.5, 0.5, 0x000000);

    // Furnace queue
    if (smelting.length) {
      smelting[0].t -= dt;
      if (smelting[0].t <= 0) {
        const done = smelting.shift()!;
        inv[done.id] = (inv[done.id] ?? 0) + 1;
        popup(`+1 ${labelOf(done.id)}`, P.x - 10, P.y - 10, 0xffd27a);
        play("pickup", 0.4, 0.05);
        needsSave = true;
      }
    }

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
}
main();
