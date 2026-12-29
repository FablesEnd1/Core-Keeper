import { GEN_PROPS } from "./propsData";
import { type StartScene, parseAddress, sceneCellAt, TILESET_ALIEN, TILESET_STONE } from "./startscene";
import {
  LATE_KARTS, LATE_SHELL, RUIN_KART, ITEM_FROM_OBJECT, AIR, HOLDER_OF, mirroredFace, mirroredTile, SIDEWAYS, BOSS_ARENA_R, BOSS_DISTANCE, CHEST, CHEST_CHANCE, CLAY, COPPER, COPPER_BOULDER, CORE, CRATE, CRATE_LARGE, CRATE_LONG,
  CRATE_TALL, DIRT, ENV_FILL, ENV_FILL_SOFT, isBlocking, GIANT_MUSHROOM, HEARTBERRY_PLANT, IRON, MUSHROOM, MUSHROOM_CHANCE, ORE_THRESHOLD, PEPPER_PLANT,
  ROOT, STONE, TIN, TULIP_PLANT, ANCIENT_POT, CAVELING_POT, WATER, DIGSPOT, HOLE, DEEP, ENV_SIZE, SCENE_OBJECT_SIZE, SCENE_OBJECT_TILES, DUNGEON_TABLES,
  START_SCENE_RADIUS, GEN_PROP0, ROOM_SPAWNS, ROOM_MERCHANTS, BOSS_SITES, BUNDLE_SITES, BOSS_KEYS, GLURCH_SCENE_RADIUS, BOSS_LARVA_RING, WOODWALL, STONEWALL, FENCE, GATES, SHORT_WALL0, SHORT_WALL_PIECES,
  GEN_TILE_BY_OBJECT, GEN_TILE_MADE, TILE_CORNER, PROPS, SCENE_SPAWNS, DUNGEON_ITEMS, CREATURE_BY_ID, DUNGEON_NAMES, DUNGEON_SCENE_FILES, DUNGEON_TEMPLATES, DUNGEON_LAYERS, DUNGEON_OBJECTS, DUNGEON_OBJECT_SIZE, DUNGEON_ENEMIES,
  OVER_ON, ART_OF_TILESET, BIOME_ART, NAT_ART0, NAT_WALL0, EXPLOSIVE_OF_TILESET, GREAT_WALL,
} from "./config";
import { FINDS, LATER_ALIASES, ZONES } from "./laterData";
import { dungeonSteps, hashFloat3, parseDungeon, parseTemplate, type DungeonDef } from "./worldgen/dungeons";
import { envRulesLoaded, loadEnvTable, ROOF_HOLE, spawnArea, type Top } from "./envspawn";
import { WorldGpu, parseWorldParams, type WorldParams } from "./worldgen/gpu";
import { ScenePlacer, parseCustomScene, stamp, type CustomScene, type PlacedArea } from "./scenes";
import { applySettings } from "./worldgen/settings";
import { BIOME_INDEX, parseRules, tilesFor } from "./worldgen/mapping";
import { territoryAt, tileRoll, type Territory, type TerritoryKind } from "./worldgen/territories";
import { hashInt2, xorshift } from "./tilesetLayers";

// ---------- World generation (deterministic) ----------
export let WORLD_SEED = 0; // every world has its own seed, so its caves, ore and loot are different
export function setSeed(s: number) {
  WORLD_SEED = s;
  forgetKnown();
}
// A creative world is flat: dirt ground less than 20 tiles from the middle and pit past it, with no Core,
// rooms, bosses or creatures [decompiled: LegacySpawnProceduralTextureSystem, WorldGenerationType.Creative]
export let CREATIVE = false;
export function setCreative(on: boolean) { CREATIVE = on; forgetKnown(); }
let leftOut = new Set<string>();
// what rooms only hold in worlds made since we have it, so that older worlds stay the same
let roomsRev = 0;
export function setRoomsRev(n = 0) { roomsRev = n; }
const ROOM_REV = new Map(["SpeakerLegendaryScepterEntity", "AFPortalEntity"].map((e) => [GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === e), 1]));
const inRooms = (t: number | undefined) => (t !== undefined && (ROOM_REV.get(t) ?? 0) > roomsRev ? undefined : t);
const LATE_ROOM = new Set([...LATE_KARTS, LATE_SHELL]);
const notYet = (address: string) => roomsRev < 2 && LATE_ROOM.has(address);
// the content bundles switched off when the world was made; call it before setScenes
export const siteLeftOut = (key: string) => leftOut.has(key);
export function setBundlesOff(ids: string[] = []) { leftOut = new Set(ids.flatMap((id) => BUNDLE_SITES[id] ?? [])); }
export const rnd = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(WORLD_SEED, 0x27d4eb2d);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
export const smooth = (t: number) => t * t * (3 - 2 * t);
export function noise(x: number, y: number) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = smooth(x - x0), fy = smooth(y - y0);
  const a = rnd(x0, y0), b = rnd(x0 + 1, y0);
  const c = rnd(x0, y0 + 1), d = rnd(x0 + 1, y0 + 1);
  const top = a + (b - a) * fx;
  const bot = c + (d - c) * fx;
  return top + (bot - top) * fy;
}
// Biomes [data: CoreKeeper World Default Parameters]: the Core sits in the Underground (dirt),
// which reaches ring1Size = 150 tiles out, with its edge pushed in and out by up to ring1Chaos =
// 100 tiles. Past it, the Clay Caves (tin) and the Forgotten Ruins (stone, iron) [wiki] lie on
// opposite sides, out to ring2Size = 400.
export const UNDERGROUND_R = 150;
export const RING1_CHAOS = 100;
export let CLAY_ANGLE = 0; // direction of the Clay Caves, chosen from the seed
export let BOSS_POS = { x: 0, y: 65 }; // Glurch's arena, chosen from the seed
export function setupWorld() {
  forgetKnown();
  CLAY_ANGLE = rnd(1031, 2029) * Math.PI * 2;
  const a = rnd(733, 911) * Math.PI * 2;
  BOSS_POS = { x: Math.round(Math.cos(a) * BOSS_DISTANCE), y: Math.round(Math.sin(a) * BOSS_DISTANCE) };
}
// ---------- The game's own generator (see worldgen/gpu.ts) ----------
// Our tile (tx, ty) is the game's (x = tx, z = 1 - ty): the same mapping the start scene uses.
let gpu: WorldGpu | null = null;
let PARAMS: WorldParams = {};
let rules: ReturnType<typeof parseRules> = [];
const BLOCK = 64;
const blocks = new Map<string, Uint32Array>();
// PERF: pieces of the world made before they're needed (see warmWorld) — every piece follows from its place and the seed alone, and
// is kept apart until the game asks for it, so whatever looks at what is loaded already sees no difference
let warming = false;
const soonBlocks = new Map<string, Uint32Array>(), soonRoots = new Map<string, Set<string>>(), soonAreas = new Map<string, ReturnType<typeof spawnArea>>();
const forgetSoon = () => { soonBlocks.clear(); soonRoots.clear(); soonAreas.clear(); };
let lastBlock: Uint32Array | null = null, lastBx = 0, lastBz = 0;
// PERF: what was worked out about single tiles, kept by 64x64 block — each follows from its place and the world's settings alone, and
// everything that sets those forgets it. Nothing is kept while warming, so the first real question still loads what it always loaded
type Known = { tile: Int32Array; zone: Int16Array; scene: (SceneCell | null | undefined)[]; kind: (TerritoryKind | null | undefined)[]; cover: (Top | null | undefined)[] };
const known = new Map<number, Known>();
let lastKnown: Known | null = null, lastKx = 0, lastKy = 0;
function forgetKnown() { known.clear(); lastKnown = null; }
function knownBlock(tx: number, ty: number): Known {
  const bx = tx >> 6, by = ty >> 6;
  if (lastKnown && lastKx === bx && lastKy === by) return lastKnown;
  const key = bx * 1048576 + by;
  let b = known.get(key);
  if (!b) {
    if (known.size >= 96) known.clear();
    known.set(key, (b = { tile: new Int32Array(4096).fill(-1), zone: new Int16Array(4096).fill(-1), scene: new Array(4096), kind: new Array(4096), cover: new Array(4096) }));
  }
  lastKnown = b; lastKx = bx; lastKy = by;
  return b;
}
const knownIndex = (tx: number, ty: number) => ((ty & 63) << 6) | (tx & 63);
const whole = (tx: number, ty: number) => tx === (tx | 0) && ty === (ty | 0);
export function setWorldGenData(paramsText: string | undefined, rulesText: string | undefined, levels: number[] = []) {
  forgetKnown();
  genCells.clear();
  gpu = null;
  blocks.clear();
  forgetSoon();
  lastBlock = null;
  if (!paramsText || !rulesText) return;
  try {
    rules = parseRules(rulesText);
    PARAMS = applySettings(parseWorldParams(paramsText), levels);
    gpu = new WorldGpu(PARAMS, WORLD_SEED);
  } catch (err) {
    console.warn("The game's world generator couldn't run here (needs WebGL2); using the simple generator.", err);
    gpu = null;
  }
}
export const usingGameGenerator = () => gpu !== null;
function packedAt(tx: number, ty: number): number {
  const x = tx, z = 1 - ty;
  const bx = Math.floor(x / BLOCK), bz = Math.floor(z / BLOCK);
  // PERF: remembers the last block asked for — blocks never change once made
  if (lastBlock && lastBx === bx && lastBz === bz) return lastBlock[(z - bz * BLOCK) * BLOCK + (x - bx * BLOCK)];
  const k = `${bx},${bz}`;
  let b = blocks.get(k);
  if (!b) {
    b = soonBlocks.get(k) ?? gpu!.generate(bx * BLOCK, bz * BLOCK, BLOCK);
    if (warming) soonBlocks.set(k, b);
    else { blocks.set(k, b); soonBlocks.delete(k); }
  }
  if (!warming) { lastBlock = b; lastBx = bx; lastBz = bz; }
  return b[(z - bz * BLOCK) * BLOCK + (x - bx * BLOCK)];
}
// what the game puts on a tile: its ground and wall tilesets, its ore, water or pit
// the Great Wall stands until it's lowered (see greatWall.ts)
let wallDown = false;
export const setWallDown = (v: boolean) => { if (v !== wallDown) { forgetSoon(); forgetKnown(); } wallDown = v; };
export type GenCell = { great?: boolean; ground: number; wall: number; ore: number; water: boolean; pit: boolean; hole: boolean; biome: number; waterTs?: number };
// PERF: one cell for each packed value (the bits tilesFor reads) instead of a new one a call — nothing writes to a cell, and the block is still asked for
const genCells = new Map<number, GenCell>();
export function genCell(tx: number, ty: number): GenCell | null {
  if (!gpu) return null;
  const packed = packedAt(tx, ty), key = packed & 0xe00fffff, made = genCells.get(key);
  if (made) return made;
  const cell: GenCell = { ground: -1, wall: -1, ore: -1, water: false, pit: false, hole: false, biome: (packed >>> 8) & 255 };
  for (const t of tilesFor(rules, packed)) {
    if (t.tileType === TT_GROUND) cell.ground = t.tileset;
    else if (t.tileType === TT_WALL) cell.wall = t.tileset;
    else if (t.tileType === TT_GREAT_WALL) cell.great = true;
    else if (t.tileType === TT_ORE) cell.ore = t.tileset;
    else if (t.tileType === TT_WATER) { cell.water = true; cell.waterTs = t.tileset; }
    else if (t.tileType === TT_PIT) cell.pit = true;
    else if (t.tileType === TT_ROOF_HOLE) cell.hole = true;
  }
  genCells.set(key, cell);
  return cell;
}
// PugTilemap tile types and tilesets used here [data: PugTilemap.TileType.json / Tileset.json]
const TT_GREAT_WALL = 74, TT_PIT = 33, TT_ROOF_HOLE = 37, TT_WALL = 35, TT_GROUND = 46, TT_WATER = 126, TT_ORE = 129;
const TS = { Dirt: 0, Stone: 1, LarvaHive: 6, Clay: 11 };
// which of our three wall/floor art sets a game tileset uses (others fall back to the biome's)
const artOf = (tileset: number, biome: number) =>
  ART_OF_TILESET[tileset] ?? (tileset === TS.Dirt || tileset === TS.Clay || tileset === TS.LarvaHive || tileset === TS.Stone ? undefined : BIOME_ART[biome]) ?? (tileset === TS.Dirt ? 0 : tileset === TS.Clay || tileset === TS.LarvaHive ? 1 : tileset === TS.Stone ? 2 : biome === BIOME_INDEX.Clay ? 1 : biome === BIOME_INDEX.Stone ? 2 : 0);

// Big roots, ported from SpawnRootsInNewAreasSystem [decompiled from the installed game's WorldGen.dll].
// The game handles new terrain in 64x64 areas. Each ground tile rolls 1.7% (0.85% on Crystal) and, if
// its ground is Dirt/Turf/Clay/Nature/Sea/Crystal, starts a root that floods outward: each placed
// root queues each of its 4 neighbors at 80%, at most 20 tiles are examined, and a tile takes a root
// only if it lies in the area, is growable ground or a wall that isn't Obsidian (the wall is removed),
// its tileset is Dirt/Turf/Nature/Sea/Clay/Crystal, and at most one of its 4 neighbors is a root.
// The game's RNG is seeded from an entity id we can't know, so the layout is the same kind but not
// the same tiles [the per-area seed is ours].
// the top tile at a game position (x, z), as the game's spawn systems see it
// the game's top tile and biome at a game position (for the respawn rules)
export const gameTopAt = (x: number, z: number) => gameTop(x, z);
export const gameBiomeAt = (x: number, z: number) => GAME_BIOME[genCell(x, 1 - z)?.biome ?? 0]; // the game's Biome enum
function gameTop(x: number, z: number): Top {
  const c = genCell(x, 1 - z)!;
  if (c.great && !wallDown) return { type: TT_GREAT_WALL, ts: 4 };
  if (c.wall >= 0) return { type: TT_WALL, ts: c.wall };
  // water has its own tileset (what the fish shoal rules check)
  if (c.water) return { type: TT_WATER, ts: c.waterTs ?? c.ground };
  if (c.pit) return { type: TT_PIT, ts: -1 };
  return territoryCover(x, 1 - z) ?? { type: TT_GROUND, ts: c.ground };
}
// (the rooms placed through the world keep their own contents too)
const gameBlocked = (x: number, z: number) => inStartRoom(x, 1 - z) || isCore(x, 1 - z) ||
  Math.hypot(x - BOSS_POS.x, 1 - z - BOSS_POS.y) < BOSS_ARENA_R || !!sceneAt(x, 1 - z);

// ---------- Environment objects (see envspawn.ts) ----------
// Which of the placed objects this port has, and the tile each becomes
const ENV_TILE: Record<number, (v: number) => number> = {
  5611: (v) => [CRATE, CRATE_LONG, CRATE_LARGE, CRATE_TALL][v] ?? CRATE, // WoodenDestructible
  8002: () => HEARTBERRY_PLANT, 8005: () => TULIP_PLANT, 8008: () => PEPPER_PLANT,
  5501: () => GIANT_MUSHROOM, 5500: () => MUSHROOM, 2200: () => COPPER_BOULDER,
  5530: () => DIGSPOT, // DiggingSpot (dug up with a shovel)
  5520: () => ANCIENT_POT, 5702: () => CAVELING_POT, // AncientDestructible, CavelingPot (the rooms' props)
};
const GEN_OBJECT_IDS = new Set(Object.keys(GEN_TILE_BY_OBJECT).map((k) => Number(k.split(":")[0])));
// the props read by tools/extract-props.cjs, by object id and variation
const genTile = (id: number, v: number) => GEN_TILE_BY_OBJECT[`${id}:${v}`];
const envTileOf = (id: number, v: number) => ENV_TILE[id]?.(v) ?? genTile(id, v);
const envSize = (id: number, v: number): [number, number] =>
  id === 5611 ? ([[1, 1], [2, 1], [2, 2], [1, 2]][v] as [number, number]) ?? [1, 1] : id === 2200 || id === 5501 ? [2, 2]
    : PROPS[genTile(id, v)]?.size ?? [1, 1];
const envAreas = new Map<string, Map<string, number>>();
const envHoles = new Set<string>(); // "x,z" of the ceiling holes the rules made (Desert, Nature and Sea)
// what covers a big object's other tiles: you walk over the ones of a thing you can walk over
const fillOf = (tile: number) => (isBlocking(tile) ? ENV_FILL : ENV_FILL_SOFT);
// tiles placed by one 16x16 area: "x,z" -> our tile id (ENV_FILL over a big object's other tiles)
function envArea(ax: number, az: number): Map<string, number> {
  const key = `${ax},${az}`;
  let m = envAreas.get(key);
  if (m) return m;
  m = new Map();
  envAreas.set(key, m);
  const placed = soonAreas.get(key) ?? placedIn(ax, az);
  soonAreas.delete(key);
  for (const p of placed) {
    if (p.objectID === ROOF_HOLE) { envHoles.add(`${p.x},${p.z}`); continue; }
    // things that aren't floor tiles here (wall grass on a wall, fireflies) are kept as -objectID
    if (ENV_MARKERS.has(p.objectID)) { m.set(`${p.x},${p.z}`, -p.objectID); continue; }
    const [sx, sz] = envSize(p.objectID, p.variation);
    const tile = envTileOf(p.objectID, p.variation);
    if (tile === undefined) continue;
    for (let i = 0; i < sx; i++) for (let j = 0; j < sz; j++) m.set(`${p.x + i},${p.z + j}`, i === 0 && j === 0 ? tile : fillOf(tile));
  }
  return m;
}
const placedIn = (ax: number, az: number) => spawnArea(ax, az, {
    top: gameTop, biome: (x, z) => GAME_BIOME[genCell(x, 1 - z)!.biome] /* the rules use the game's Biome enum */, blocked: (x, z) => gameBlocked(x, z) || isGameRoot(x, 1 - z),
    size: envSize, spawns: (id) => id === ROOF_HOLE || id in ENV_TILE || ENV_MARKERS.has(id) || GEN_OBJECT_IDS.has(id), seed: WORLD_SEED >>> 0,
  });
// Makes one small piece of the world between two of our tiles ready; false when there's nothing left to do for now. [ours]
// (px, py): how far the player is through their chunk, 0 to 1, so the side they will step over first is ready first
export function warmWorld(tx0: number, ty0: number, tx1: number, ty1: number, px = 0.5, py = 0.5): boolean {
  if (!gpu || !placer || CREATIVE || !envRulesLoaded()) return false;
  const span = (a: number, b: number, size: number, f: (i: number) => boolean) => { for (let i = Math.floor(a / size); i <= Math.floor(b / size); i++) if (f(i)) return true; return false; };
  const over = (x0: number, z0: number, x1: number, z1: number, size: number, f: (i: number, j: number) => boolean) => span(z0, z1, size, (j) => span(x0, x1, size, (i) => f(i, j)));
  const block = (bx: number, bz: number) => {
    const k = `${bx},${bz}`;
    if (blocks.has(k) || soonBlocks.has(k)) return false;
    soonBlocks.set(k, gpu!.generate(bx * BLOCK, bz * BLOCK, BLOCK));
    return true;
  };
  warming = true;
  try {
    // (two areas further out: a chunk's edge looks at the tiles past it, and big objects and clusters reach over an area's edge)
    const round = (x0: number, y0: number, x1: number, y1: number) => over(x0, 1 - y1, x1, 1 - y0, 16, (ax, az) => {
      const k = `${ax},${az}`;
      if (envAreas.has(k) || soonAreas.has(k)) return false;
      const x = ax * 16, z = az * 16, m = 20, r = m + ROOT_AREA + 2;
      // only where the rooms are in place already: placing them has its own turn (see prepareWorld)
      if (over(x - r + 128, z - r + 128, x + 15 + r + 128, z + 15 + r + 128, 256, (i, j) => !stamps.has(`${i},${j}`))) return false;
      if (over(x - m + 128, z - m + 128, x + 15 + m + 128, z + 15 + m + 128, 256, (i, j) => over(i * 256 - 128, j * 256 - 128, i * 256 + 127, j * 256 + 127, BLOCK, block))) return true;
      if (over(x - m, z - m, x + 15 + m, z + 15 + m, ROOT_AREA, (i, j) => {
        const q = `${i},${j}`;
        if (rootAreas.has(q) || soonRoots.has(q)) return false;
        if (!over(i * ROOT_AREA - 1, j * ROOT_AREA - 1, (i + 1) * ROOT_AREA, (j + 1) * ROOT_AREA, BLOCK, block)) rootsInArea(i, j);
        return true;
      })) return true;
      soonAreas.set(k, placedIn(ax, az));
      return true;
    });
    const m = 32, reach = 64, dx = Math.min(px, 1 - px), dy = Math.min(py, 1 - py);
    const side = () => (px < 0.5 ? round(tx0 - m, ty0, tx0 + reach, ty1) : round(tx1 - reach, ty0, tx1 + m, ty1));
    const end = () => (py < 0.5 ? round(tx0, ty0 - m, tx1, ty0 + reach) : round(tx0, ty1 - reach, tx1, ty1 + m));
    return (dx <= dy ? side() || end() : end() || side()) || round(tx0 - m, ty0 - m, tx1 + m, ty1 + m);
  } finally { warming = false; }
}
// the environment object on a tile (its own area first, then the areas around, whose clusters and
// big objects can reach over the edge)
function envRaw(tx: number, ty: number): number {
  if (!envRulesLoaded() || !gpu) return 0;
  const x = tx, z = 1 - ty, ax = Math.floor(x / 16), az = Math.floor(z / 16), k = `${x},${z}`;
  const own = envArea(ax, az).get(k);
  if (own !== undefined) return own;
  for (let oz = -1; oz <= 1; oz++)
    for (let ox = -1; ox <= 1; ox++) {
      if (!ox && !oz) continue;
      const v = envArea(ax + ox, az + oz).get(k);
      if (v !== undefined) return v;
    }
  return 0;
}
const envObjectAt = (tx: number, ty: number) => Math.max(0, envRaw(tx, ty));
// whether the ceiling is open over a tile: from the generator, the environment rules or, in a room, the room itself
export function roofHoleAt(tx: number, ty: number): boolean {
  const sc = sceneAt(tx, ty);
  if (sc?.layers.length) return sc.layers.some((l) => l.type === TT_ROOF_HOLE);
  if (gameBlocked(tx, 1 - ty)) return false;
  if (genCell(tx, ty)?.hole) return true;
  envRaw(tx, ty); // makes sure the areas around are placed
  return envHoles.has(`${tx},${1 - ty}`);
}
// the non-tile environment object the rules put at a tile (an objectID, or 0)
export const envMarkerAt = (tx: number, ty: number) => (placer && cellStamp(tx, 1 - ty).seen.get(`${tx},${1 - ty}`)) || Math.max(0, -envRaw(tx, ty));
export const ENV_WALL_GRASS = 5542, ENV_FISH = 2060, ENV_JELLYFISH = 3510;
// yellow, blue, green, red and purple [data: YellowFirefly 3500 ... PurpleFireFly 3504]
export const FIREFLIES = new Set([3500, 3501, 3502, 3503, 3504]);
// the creatures the environment rules place (the read ones; slimes and larvae come from territories)
const ENV_MARKERS = new Set([ENV_WALL_GRASS, ...FIREFLIES, ENV_JELLYFISH, ENV_FISH, ...Object.keys(CREATURE_BY_ID).map(Number)]);
// the creature the environment rules put at a tile, if any
export const envCreatureAt = (tx: number, ty: number) => CREATURE_BY_ID[envMarkerAt(tx, ty)];
export const wallGrassAt = (tx: number, ty: number) => {
  const sc = sceneAt(tx, ty);
  if (sc?.layers.length) return sc.layers.some((l) => l.type === TT_WALL_GRASS);
  return envMarkerAt(tx, ty) === ENV_WALL_GRASS;
};
export function setEnvTable(text: string | undefined, levels: number[] = []) {
  loadEnvTable(text, levels);
  forgetKnown();
  envAreas.clear();
  forgetSoon();
}

const ROOT_AREA = 64;
const rootAreas = new Map<string, Set<string>>();
const ROOT_SEED_SETS = new Set([0, 13, 11, 8, 10, 55]); // Dirt, Turf, Clay, Nature, Sea, Crystal
const ROOT_GROW_SETS = new Set([0, 13, 8, 10, 11, 55]);
function rootsInArea(ax: number, az: number): Set<string> {
  const key = `${ax},${az}`;
  let set = rootAreas.get(key) ?? soonRoots.get(key);
  if (set) { if (!warming && soonRoots.delete(key)) rootAreas.set(key, set); return set; }
  set = new Set();
  (warming ? soonRoots : rootAreas).set(key, set);
  // Unity.Mathematics.Random: xorshift32; NextFloat = asfloat(0x3f800000 | state >>> 9) - 1
  let s = xorshift(hashInt2(ax, az) ^ (WORLD_SEED >>> 0)) || 1;
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  const next = () => {
    const r = s;
    s = xorshift(s);
    u32[0] = 0x3f800000 | (r >>> 9);
    return f32[0] - 1;
  };
  const x0 = ax * ROOT_AREA, z0 = az * ROOT_AREA;
  const top = gameTop;
  const blocked = gameBlocked;
  const isRoot = (x: number, z: number) => set!.has(`${x},${z}`);
  const canPlace = (x: number, z: number) => {
    const t = top(x, z);
    const wallOk = t.type === TT_WALL && t.ts !== 2;
    if ((!wallOk && t.type !== TT_GROUND) || !ROOT_GROW_SETS.has(t.ts)) return false;
    if (isRoot(x, z)) return false;
    let n = 0;
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) if (isRoot(x + dx, z + dz)) n++;
    return n <= 1;
  };
  for (let j = 0; j < ROOT_AREA; j++)
    for (let i = 0; i < ROOT_AREA; i++) {
      const x = x0 + i, z = z0 + j;
      const t = top(x, z);
      const chance = t.ts === 55 ? 0.0085 : 0.017;
      if (!(next() < chance) || t.type !== TT_GROUND) continue;
      if (!ROOT_SEED_SETS.has(t.ts) || blocked(x, z)) continue;
      const queue: [number, number][] = [[x, z]];
      let examined = 0;
      while (queue.length) {
        const [qx, qz] = queue.shift()!;
        if (canPlace(qx, qz) && qx >= x0 && qx < x0 + ROOT_AREA && qz >= z0 && qz < z0 + ROOT_AREA && !blocked(qx, qz)) {
          set.add(`${qx},${qz}`);
          if (next() < 0.8) queue.push([qx - 1, qz]);
          if (next() < 0.8) queue.push([qx + 1, qz]);
          if (next() < 0.8) queue.push([qx, qz + 1]);
          if (next() < 0.8) queue.push([qx, qz - 1]);
        }
        if (++examined > 20) break;
      }
    }
  return set;
}
function isGameRoot(tx: number, ty: number): boolean {
  const x = tx, z = 1 - ty;
  return rootsInArea(Math.floor(x / ROOT_AREA), Math.floor(z / ROOT_AREA)).has(`${x},${z}`);
}

// ---------- Rooms placed through the world (see scenes.ts) ----------
let placer: ScenePlacer | null = null;
const objTile = new Map<string, number>(); // data address -> our tile
const objSpawn = new Map<string, string>(); // data address -> a creature kind or "item:<id>"
const objSize = new Map<string, { size: [number, number]; corner: [number, number] }>();
type Layer = { type: number; set: number };
// at: how far off its tile a room's object stands, in tiles east and north, and which object that is [data: prefabPositions; 45 of 20515]
export type SceneLook = { face?: number; paint?: number; at?: [number, number, number] };
const offTile = (dx: number | undefined, dz: number | undefined, tile: number): SceneLook["at"] => (Math.abs(dx ?? 0) > 0.02 || Math.abs(dz ?? 0) > 0.02 ? [dx ?? 0, dz ?? 0, tile] : undefined);
type CellStamp = { tiles: Map<string, Layer[]>; objs: Map<string, number>; loot: Map<string, number>; items: Map<string, [number, number][]>; looks: Map<string, SceneLook>; finds: Map<string, (typeof FINDS)[string]>; under: Map<string, number>; enemies: Map<string, string>; wires: Set<string>; marks: { what: string; x: number; z: number }[]; seen: Map<string, number>; zones: Map<string, number[]>; nests: Territory[] };
const stamps = new Map<string, CellStamp>();
// our biome index (worldgen/mapping BIOME_INDEX) -> the game's Biome enum
const GAME_BIOME = [0, 1, 2, 3, 5, 8, 7, 9, 10, 11];
export let SCENES: CustomScene[] = [];
// the dungeons (see worldgen/dungeons.ts), by name, and the hand-built rooms they use, by data address
const DUNGEONS = new Map<string, DungeonDef>();
const dungeonScenes = new Map<string, CustomScene>();
// a dungeon tile layer -> the object id that lays it (what later template entries check they spawn on)
const layerId = new Map<string, number>();
export function setScenes(sceneTexts: (string | undefined)[], entityTexts: Record<string, string | undefined>, dungeonText: (file: string) => string | undefined = () => undefined) {
  placer = null;
  forgetKnown();
  stamps.clear();
  lastStamp = undefined;
  forgetSoon();
  stampJobs.clear();
  objTile.clear();
  objSize.clear();
  DUNGEONS.clear();
  dungeonScenes.clear();
  SCENES = sceneTexts.flatMap((t) => { const s = t ? parseCustomScene(t) : null; return s ? [s] : []; });
  const templates = new Map<string, ReturnType<typeof parseTemplate> | undefined>();
  const templateOf = (guid: string) => {
    if (!templates.has(guid)) {
      const t = DUNGEON_TEMPLATES[guid] ? dungeonText(`${DUNGEON_TEMPLATES[guid]}.asset`) : undefined;
      templates.set(guid, t ? parseTemplate(t) : undefined);
    }
    return templates.get(guid);
  };
  // the room files by their own m_address
  const sceneFile = new Map<string, string>();
  for (const f of DUNGEON_SCENE_FILES) { const t = dungeonText(f), a = t ? parseAddress(t) : null; if (a && !sceneFile.has(a)) sceneFile.set(a, t!); }
  for (const name of DUNGEON_NAMES) {
    const t = dungeonText(`${name}.prefab`);
    const d = t ? parseDungeon(name, t, templateOf) : null;
    if (!d) continue;
    DUNGEONS.set(name, d);
    for (const g of d.sceneGroups)
      for (const a of g.scenes) {
        if (dungeonScenes.has(a)) continue;
        const st = sceneFile.get(a), s = st ? parseCustomScene(st) : null;
        if (s) dungeonScenes.set(a, s);
      }
  }
  layerId.clear();
  for (const [id, f] of Object.entries(DUNGEON_LAYERS))
    for (let v = 0; v < 16; v++) { const l = f(v); if (l && !layerId.has(`${l[0]},${l[1]}`)) layerId.set(`${l[0]},${l[1]}`, Number(id)); }
  objSpawn.clear();
  for (const [name, what] of Object.entries(SCENE_SPAWNS)) {
    const a = entityTexts[name] ? parseAddress(entityTexts[name]!) : null;
    if (a) objSpawn.set(a, what);
  }
  for (const [name, tile] of Object.entries(SCENE_OBJECT_TILES)) {
    const t = entityTexts[name];
    const a = t ? parseAddress(t) : null;
    if (!a) continue;
    objTile.set(a, tile);
    if (SCENE_OBJECT_SIZE[name]) objSize.set(a, SCENE_OBJECT_SIZE[name]);
  }
  for (const [a, name] of Object.entries(LATER_ALIASES)) {
    if (objTile.has(a) || objSpawn.has(a)) continue;
    if (SCENE_SPAWNS[name]) objSpawn.set(a, SCENE_SPAWNS[name]);
    else if (SCENE_OBJECT_TILES[name] !== undefined) {
      objTile.set(a, SCENE_OBJECT_TILES[name]);
      if (SCENE_OBJECT_SIZE[name]) objSize.set(a, SCENE_OBJECT_SIZE[name]);
    }
  }
  for (const [a, name] of ROOM_MERCHANTS) objSpawn.set(a, `boss:${name}`);
  for (const [a, what] of ROOM_SPAWNS) objSpawn.set(a, what);
  for (const a of LATE_KARTS) objTile.set(a, RUIN_KART);
  objSpawn.set(LATE_SHELL, `item:${ITEM_FROM_OBJECT.MoldShell}`);
  glurchRoom = undefined;
  { const t = dungeonText("WaypointRoomDirt.asset"); glurchScene = t ? parseCustomScene(t) : null; }
  if (!gpu) return;
  // the fixed bands kept clear [decompiled: StaticallyBlockedAreas]: the ring2-4 borders (half their
  // chaos wide) and the larva boss's roaming ring; distance to a band = |distance to center - radius| - width
  const bands: [number, number][] = [2, 3, 4].map((i) => [Math.round(Number(PARAMS[`_Ring${i}Size`] ?? 0)), Math.round(Number(PARAMS[`_Ring${i}Chaos`] ?? 0) / 2)]);
  bands.push([BOSS_LARVA_RING[0], BOSS_LARVA_RING[1]]);
  placeBosses(bands, (n) => { const t = dungeonText(`${n}.asset`); return t ? parseCustomScene(t) : null; });
  // Glurch's arena: its walls, pools and floor, a sixth of it slime [data: SlimeBossScene]. A world from before it keeps its bare round one,
  // with the slime where the scene has it
  { const t = dungeonText("SlimeBossScene.asset"), sc = t ? parseCustomScene(t) : null; arena = sc ? { x: BOSS_POS.x, z: 1 - BOSS_POS.y, r: GLURCH_SCENE_RADIUS, scene: sc, fx: 1, fz: 1 } : null; }
  arenaSlime.clear();
  if (arena) for (const [k, q] of stamp(arena, () => ({ size: [1, 1], corner: [0, 0] })).tiles) if (q.layers.some((l) => l.type === TT_GROUND_SLIME)) arenaSlime.add(k);
  forgetKnown();
  if (!SCENES.length) return;
  const glurch = { x: BOSS_POS.x, z: 1 - BOSS_POS.y };
  placer = new ScenePlacer(SCENES, {
    seed: WORLD_SEED >>> 0,
    biomeAt: (x, z) => GAME_BIOME[loneBiomeAt(x, z)] ?? 0,
    staticDistance: (x, z) => {
      const d = Math.hypot(x, z);
      let m = Infinity;
      for (const [r, w] of bands) if (r > 0) m = Math.min(m, Math.abs(d - r) - w);
      return m;
    },
    dungeons: (b) => DUNGEON_TABLES[b] ?? [],
    // the start room and Glurch's arena are placed before anything else and keep their space
    initialBlockers: (cx, cz) => [...[{ x: 0, z: 0, r: START_SCENE_RADIUS }, { ...glurch, r: GLURCH_SCENE_RADIUS }]
      .filter((b) => Math.floor((b.x + 128) / 256) === cx && Math.floor((b.z + 128) / 256) === cz), ...areasIn(cx, cz)],
  });
}
// Glurch's arena, placed like the game's unique scenes [decompiled: SpawnUniqueDungeonInitSystem; data:
// MainAuthoringData "SlimeBoss": biome Slime, placementType 0 (best candidate), positionSampling 0 (inside ring 4),
// targetDistanceFromCore 65, sortIndex 1 (after the StartRoom), SlimeBossDungeon radius 25]:
// - the Halton sequence starts at Random(seed).NextInt(100000) and every entry ahead in the queue uses up
//   10000 of it (only the StartRoom comes first)
// - up to 500 points of it inside the ring-4 square ((ring4Size + ring4Chaos) * worldScale + 32 each way) are
//   candidates if their biome isn't None, the circle of the radius misses the statically blocked bands and the
//   StartRoom's circle
// - each scores (biome matches at the centre and the 4 corners ±radius, unexplored, 1 - |65 - distance| / 200),
//   compared in that order; the first best wins
// [approximation: the biomes are read from a map sampled every 8 tiles, not the game's exact points; the
// seed is our world seed]
const GLURCH = { radius: 25, target: 65, biome: 1, sortIndex: 1, startRoomRadius: START_SCENE_RADIUS };
// The other bosses follow the same way (BOSS_SITES), each keeping clear of the ones before and inside one spawn
// cell [data: allowOverlappingSpawnCellBorders 0]: a point is squeezed into its 256-tile cell so the whole circle fits
// [decompiled: RestrictToCell].
export const toCell = (v: number, r: number) => { const p = v + 128, c = Math.floor(p / 256) * 256; return c + r + Math.round(((p - c) / 256) * (256 - 2 * r)) - 128; };
let bossAreas: (PlacedArea & { key: string; wide?: boolean })[] = [];
// the unique places in a spawn cell; a wide one (the few allowed over the cells' borders) is in each it touches
const areasIn = (cx: number, cz: number) => bossAreas.filter((b) => {
  if (!b.wide) return Math.floor((b.x + 128) / 256) === cx && Math.floor((b.z + 128) / 256) === cz;
  const nx = Math.max(cx * 256 - 128, Math.min(b.x, cx * 256 + 127)), nz = Math.max(cz * 256 - 128, Math.min(b.z, cz * 256 + 127));
  return Math.hypot(b.x - nx, b.z - nz) <= b.r;
});
// Glurch's dungeon also has a small room with a waypoint, to the north of the arena [data: SlimeBossDungeon: a room at 45 to 135 degrees,
// scene WaypointRoomDirt]. Ours has only the arena, so the room stands by it, where it is in no other place's way [approximation]
let arena: PlacedArea | null = null;
const arenaSlime = new Set<string>(), arenaWhole = () => (roomsRev >= 3 && placer ? arena : null);
let glurchScene: CustomScene | null = null, glurchRoom: PlacedArea | null | undefined;
const touches = (a: PlacedArea, cx: number, cz: number) =>
  Math.hypot(a.x - Math.max(cx * 256 - 128, Math.min(a.x, cx * 256 + 127)), a.z - Math.max(cz * 256 - 128, Math.min(a.z, cz * 256 + 127))) <= a.r;
export function glurchWaypoint(): PlacedArea | null {
  if (glurchRoom !== undefined) return glurchRoom;
  glurchRoom = null;
  if (!glurchScene || !placer) return null;
  const r = 10, far = BOSS_ARENA_R + r + 1, first = xorshift((WORLD_SEED >>> 0) || 1) % 19;
  let best = -Infinity;
  for (let i = 0; i < 19; i++) {
    const a = ((45 + ((first + i) % 19) * 5) * Math.PI) / 180;
    const at: PlacedArea = { x: BOSS_POS.x + Math.round(Math.cos(a) * far), z: 1 - BOSS_POS.y + Math.round(Math.sin(a) * far), r, scene: glurchScene, fx: 1, fz: 1 };
    let room = Math.hypot(at.x, at.z) - r - START_SCENE_RADIUS;
    for (const cx of new Set([at.x - r, at.x + r].map((v) => Math.floor((v + 128) / 256)))) for (const cz of new Set([at.z - r, at.z + r].map((v) => Math.floor((v + 128) / 256))))
      for (const b of [...areasIn(cx, cz), ...placer.cell(cx, cz)]) room = Math.min(room, Math.hypot(at.x - b.x, at.z - b.z) - r - b.r);
    if (room > best) { best = room; glurchRoom = at; }
    if (room >= 0) break;
  }
  return glurchRoom;
}
let coarse: { map: Uint32Array; n: number; from: number; step: number } | null = null; // a rough map of the whole world
function placeBosses(bands: [number, number][], sceneOf: (name: string) => CustomScene | null) {
  bossAreas = [];
  if (!gpu) return;
  const scale = Number(PARAMS._WorldScale ?? 1) || 1;
  const num = Math.ceil((Number(PARAMS._Ring4Size ?? 0) + Number(PARAMS._Ring4Chaos ?? 0)) * scale) + 32;
  // (the map reaches past ring 4: the Passage and the Excavation lie north of it)
  const STEP = 8, NORTH = 2560, n = Math.ceil((num + NORTH) / STEP) + 1;
  const map = gpu.generate(-num, -num, n, STEP);
  coarse = { map, n, from: -num, step: STEP };
  const biomeAt = (x: number, z: number) => {
    const i = Math.round((x + num) / STEP), j = Math.round((z + num) / STEP);
    if (i < 0 || j < 0 || i >= n || j >= n) return 0;
    return GAME_BIOME[(map[j * n + i] >>> 8) & 255] ?? 0;
  };
  // [decompiled: ComputeBiomeBounds] the box each biome's samples fill
  const bounds = new Map<number, [number, number, number, number]>();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const b = GAME_BIOME[(map[j * n + i] >>> 8) & 255] ?? 0, x = -num + i * STEP, z = -num + j * STEP, q = bounds.get(b);
    if (!q) bounds.set(b, [x, z, x, z]);
    else { q[0] = Math.min(q[0], x); q[1] = Math.min(q[1], z); q[2] = Math.max(q[2], x); q[3] = Math.max(q[3], z); }
  }
  const halton = (b: number, i: number) => { let r = 0, f = 1; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const find = (site: { radius: number; target: number; biome: number; sortIndex: number; inBiome?: number }, blocked: { x: number; z: number; r: number }[], oneCell: boolean) => {
  const [bx0, bz0, bx1, bz1] = (site.inBiome && bounds.get(site.biome)) || [-num, -num, num, num];
  let h = Math.floor((xorshift((WORLD_SEED >>> 0) || 1) * 100000) / 4294967296) + 10000 * site.sortIndex;
  const R = site.radius;
  let best: { x: number; z: number; s: [number, number, number] } | null = null;
  let found = 0;
  for (let j = 0; j < 10000 && found < 500; j++, h++) {
    let x = Math.round(bx0 + Math.fround(halton(2, h)) * (bx1 - bx0)), z = Math.round(bz0 + Math.fround(halton(3, h)) * (bz1 - bz0));
    if (oneCell) { x = toCell(x, R); z = toCell(z, R); }
    if (biomeAt(x, z) === 0) continue;
    const d = Math.hypot(x / scale, z / scale);
    if (bands.some(([r, w]) => r > 0 && Math.abs(d - r) - w < R)) continue;
    if (blocked.some((b) => Math.hypot(x - b.x, z - b.z) < R + b.r)) continue;

    found++;
    let match = 0;
    for (const [dx, dz] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (biomeAt(x + 0.5 + dx * R, z + 0.5 + dz * R) === site.biome) match++;
    const s: [number, number, number] = [match, 1, 1 - Math.min(Math.abs(site.target - Math.hypot(x, z) / scale) / 200, 1)];
    if (!best || s[0] > best.s[0] || (s[0] === best.s[0] && (s[1] > best.s[1] || (s[1] === best.s[1] && s[2] > best.s[2])))) best = { x, z, s };
  }
  return best as { x: number; z: number } | null;
  };
  const blocked = [{ x: 0, z: 0, r: GLURCH.startRoomRadius }];
  const glurch = find(GLURCH, blocked, false);
  if (glurch) { BOSS_POS = { x: glurch.x, y: 1 - glurch.z }; blocked.push({ ...glurch, r: GLURCH.radius }); }
  // the places with an exact spot are set before the search begins [decompiled: UniqueScenePlacementType.ExactPosition]
  for (const exact of [true, false]) for (const site of BOSS_SITES) {
    if ((site.place === 2) !== exact || leftOut.has(site.key)) continue;
    const scene = site.scene ? sceneOf(site.scene) : null;
    if (!scene && !(site.dungeon && DUNGEONS.has(site.dungeon))) continue;
    const at = exact ? { x: site.x!, z: site.z! } : find(site, blocked, !site.anyCell);
    if (!at) { console.warn(`No room for ${site.key}`); continue; }
    blocked.push({ x: at.x, z: at.z, r: site.radius });
    bossAreas.push({ key: site.key, x: at.x, z: at.z, r: site.radius, fx: 1, fz: 1, wide: exact || !!site.anyCell, ...(scene ? { scene } : { dungeon: site.dungeon }) });
  }
}
// what the bosses' rooms mark, by name ("ghorm", "hive", "egg", "malugaz"...), in tiles
export function bossSpots(keys: Set<string> = BOSS_KEYS): Record<string, { x: number; y: number }[]> {
  const out: Record<string, { x: number; y: number }[]> = {};
  if (!placer) return out;
  for (const a of bossAreas) if (keys.has(a.key)) for (const m of cellStamp(a.x, a.z).marks) {
    const l = (out[m.what] ??= []);
    if (!l.some((p) => p.x === m.x && p.y === 1 - m.z)) l.push({ x: m.x, y: 1 - m.z });
  }
  return out;
}
export const bossSites = () => bossAreas.map((a) => ({ key: a.key, x: a.x, y: 1 - a.z, r: a.r }));
// room / dungeon objects this edition has nothing for, counted (for finding what to add next)
// the tile a dungeon's object becomes
const dungeonTile = (id: number, v: number): number | undefined =>
  DUNGEON_OBJECTS[id]?.(v) ?? GEN_TILE_BY_OBJECT[`${id}:${v}`] ?? GEN_TILE_MADE[`${id}:${v}`] ?? GEN_TILE_BY_OBJECT[`${id}:0`] ?? GEN_TILE_MADE[`${id}:0`];
export const missingObjects = new Map<string, number>();
const noteMissing = (k: string) => missingObjects.set(k, (missingObjects.get(k) ?? 0) + 1);
// rooms bury things under others: a dig spot beneath a chest, a rug or a stone comes to light when that is gone
const isSpot = (t: number) => t === DIGSPOT || (!!PROPS[t]?.oid && PROPS[t].oid! >= 5530 && PROPS[t].oid! <= 5536);
const lay = (st: CellStamp, k: string, v: number) => { const had = st.objs.get(k); if (had !== undefined && DEEP.has(v)) return; if (had !== undefined && isSpot(had)) st.under.set(k, had); st.objs.set(k, v); };
export const sceneUnderAt = (tx: number, ty: number) => (placer ? cellStamp(tx, 1 - ty).under.get(`${tx},${1 - ty}`) : undefined);
// PERF: remembers the last finished cell asked for — a cell's stamp stays the same object until all are dropped
let lastStamp: CellStamp | undefined, lastCx = 0, lastCz = 0;
function cellStamp(x: number, z: number): CellStamp {
  const cx = Math.floor((x + 128) / 256), cz = Math.floor((z + 128) / 256);
  if (lastStamp && lastCx === cx && lastCz === cz) return lastStamp;
  const key = `${cx},${cz}`;
  const st = stamps.get(key);
  if (st) { lastStamp = st; lastCx = cx; lastCz = cz; return st; }
  const job = jobOf(cx, cz);
  for (;;) { const r = job.next(); if (r.done) return r.value; }
}
// cells being stamped ahead of time, one place at a time (see prepareWorld)
const stampJobs = new Map<string, Generator<undefined, CellStamp>>();
function jobOf(cx: number, cz: number) {
  const key = `${cx},${cz}`;
  let j = stampJobs.get(key);
  if (!j) stampJobs.set(key, (j = stampCell(cx, cz)));
  return j;
}
// One small piece of getting the world around a tile ready before the player reaches it: places the next cell's rooms, or
// stamps one more place of a cell nearby. False when there's nothing left to do. [ours]
export function prepareWorld(tx: number, ty: number): boolean {
  if (!placer) return false;
  const x = tx + 128, z = 1 - ty + 128, cx = Math.floor(x / 256), cz = Math.floor(z / 256);
  // the cells beside it first, the nearest side before the others
  const near: [number, number, number][] = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if (stamps.has(`${cx + i},${cz + j}`)) continue;
    const fx = x - cx * 256, fz = z - cz * 256;
    near.push([Math.max(i < 0 ? fx : i > 0 ? 256 - fx : 0, j < 0 ? fz : j > 0 ? 256 - fz : 0), cx + i, cz + j]);
  }
  near.sort((a, b) => a[0] - b[0]);
  const ring = Math.max(Math.abs(cx), Math.abs(cz)) + 1;
  if (placer.ahead(ring)) return true;
  if (near.length) {
    const job = jobOf(near[0][1], near[0][2]), until = performance.now() + 3;
    while (!job.next().done && performance.now() < until);
    return true;
  }
  return placer.ahead(ring + 1);
}
function* stampCell(cx: number, cz: number): Generator<undefined, CellStamp> {
  const key = `${cx},${cz}`;
  const st: CellStamp = { tiles: new Map(), objs: new Map(), loot: new Map(), items: new Map(), looks: new Map(), finds: new Map(), under: new Map(), enemies: new Map(), wires: new Set(), marks: [], seen: new Map(), zones: new Map(), nests: [] };
  const by = glurchWaypoint(), own = arenaWhole();
  for (const area of [...areasIn(cx, cz), ...(own && touches(own, cx, cz) ? [own] : []), ...placer!.cell(cx, cz), ...(by && touches(by, cx, cz) ? [by] : [])]) {
    yield undefined;
    if (area.dungeon) { yield* stampDungeon(st, area.dungeon, area.x, area.z); continue; }
    if (!area.scene) continue;
    const { tiles, objects } = stamp(area, (a) => objSize.get(a) ?? { size: [1, 1], corner: [0, 0] });
    for (const [k, t] of tiles) st.tiles.set(k, t.layers);
    for (const o of objects) {
      // a creature or an item the room puts here (spawned when its chunk is first made)
      if (notYet(o.address)) continue;
      const spawn = objSpawn.get(o.address);
      if (spawn === "wire") { st.wires.add(`${o.x},${o.z}`); continue; }
      if (spawn?.startsWith("boss:")) { st.marks.push({ what: spawn.slice(5), x: o.x, z: o.z }); continue; }
      if (spawn?.startsWith("see:")) { st.seen.set(`${o.x},${o.z}`, Number(spawn.slice(4))); continue; }
      if (spawn?.startsWith("nest:")) { const [, kind, size] = spawn.split(":"); st.nests.push({ kind: kind as TerritoryKind, x: o.x, z: o.z, size: Number(size) }); continue; }
      if (spawn === "AFPestElectric" && roomsRev < 1) continue; // (as inRooms)
        if (spawn) { st.enemies.set(`${o.x},${o.z}`, spawn); continue; }
      let tile = inRooms(objTile.get(o.address));
      if (ZONES[o.address]) st.zones.set(`${o.x},${o.z}`, ZONES[o.address]); // (these rooms are never mirrored)
      if (tile === undefined) { noteMissing(`a${o.address}`); continue; }
      // a mirrored room mirrors its wall pieces too [decompiled: ApplyCustomScene,
      // DirectionBasedOnVariationCD.GetFlippedVariation]: left <-> right, top <-> bottom
      if (tile >= SHORT_WALL0 && tile < SHORT_WALL0 + 8) {
        let piece: string = SHORT_WALL_PIECES[tile - SHORT_WALL0];
        if (o.fx < 0) piece = piece.replace(/L|R/, (c) => (c === "L" ? "R" : "L"));
        if (o.fz < 0) piece = piece.replace(/T|B/, (c) => (c === "T" ? "B" : "T"));
        tile = SHORT_WALL0 + SHORT_WALL_PIECES.indexOf(piece as (typeof SHORT_WALL_PIECES)[number]);
      }
      if (FINDS[o.address]) { st.finds.set(`${o.x},${o.z}`, FINDS[o.address]); if (FINDS[o.address].loot) o.loot ??= FINDS[o.address].loot; }
      const face = mirroredFace(tile, o.face, o.fx, o.fz);
      tile = mirroredTile(tile, o.fx, o.fz);
      if (face !== undefined && face % 2) tile = SIDEWAYS[tile] ?? tile;
      if (isSpot(tile) && st.objs.has(`${o.x},${o.z}`)) { st.under.set(`${o.x},${o.z}`, tile); continue; }
      const [sx, sz] = ENV_SIZE[tile] ?? [1, 1], [ox, oz] = TILE_CORNER[tile] ?? [0, 0];
      for (let i = 0; i < sx; i++) for (let j = 0; j < sz; j++) lay(st, `${o.x + ox + i},${o.z + oz + j}`, i === 0 && j === 0 ? tile : OVER_ON[tile] ? -tile : fillOf(tile));
      if (o.loot !== undefined) st.loot.set(`${o.x + ox},${o.z + oz}`, o.loot);
      const put = o.items ?? HOLDER_OF[tile]?.has;
      const at = offTile(o.dx, o.dz, tile);
      if (face !== undefined || o.paint || at) st.looks.set(`${o.x + ox},${o.z + oz}`, { face, paint: o.paint, at }); else st.looks.delete(`${o.x + ox},${o.z + oz}`);
      if (put) st.items.set(`${o.x + ox},${o.z + oz}`, put); else st.items.delete(`${o.x + ox},${o.z + oz}`);
    }
  }
  stamps.set(key, st);
  stampJobs.delete(key);
  return st;
}
// A dungeon at its spot (see worldgen/dungeons.ts). Every tile it touches loses the cave's own tiles
// [decompiled: DungeonApplySpawnedObjectsSystem clears the tiles at each spawned position], then gets
// the dungeon's tile layers and the objects this edition has.
function* stampDungeon(st: CellStamp, name: string, x: number, z: number): Generator<undefined, void> {
  const def = DUNGEONS.get(name);
  if (!def) return;
  // [decompiled: DungeonAssignSeedSystem] the prefab's seed ^ hash(position) ^ the world's seed
  const seed = (def.seed ^ hashFloat3(x, 0, z) ^ (WORLD_SEED >>> 0)) >>> 0;
  const { spawned } = yield* dungeonSteps(def, x, z, seed, {
    sizeOf: (id, v) => { const t = dungeonTile(id, v) ?? -1; return { size: DUNGEON_OBJECT_SIZE[id]?.(v) ?? PROPS[t]?.size ?? [1, 1], corner: TILE_CORNER[t] ?? [0, 0] }; },
    addressSize: (a) => objSize.get(a) ?? { size: [1, 1], corner: [0, 0] },
    scene: (a) => dungeonScenes.get(a),
    keeps: (s) => !!s.address && (GATES.has(objTile.get(s.address) ?? -1) || KEPT.test(objSpawn.get(s.address) ?? "")),
    tileId: (type, set) => layerId.get(`${type},${set}`) ?? -1,
  });
  const layersAt = (k: string) => { let l = st.tiles.get(k); if (!l) st.tiles.set(k, (l = [])); return l; };
  for (const s of spawned) layersAt(`${s.x},${s.z}`);
  const putObj = (tile: number, x0: number, z0: number, loot: number, items = HOLDER_OF[tile]?.has, look?: SceneLook) => {
    const [sx, sz] = ENV_SIZE[tile] ?? [1, 1], [cox, coz] = TILE_CORNER[tile] ?? [0, 0], ox = x0 + cox, oz = z0 + coz;
    if (isSpot(tile) && st.objs.has(`${ox},${oz}`)) { st.under.set(`${ox},${oz}`, tile); return; }
    for (let i = 0; i < sx; i++) for (let j = 0; j < sz; j++) { const k = `${ox + i},${oz + j}`; layersAt(k); lay(st, k, i === 0 && j === 0 ? tile : OVER_ON[tile] ? -tile : fillOf(tile)); }
    if (loot > 0) st.loot.set(`${ox},${oz}`, loot);
    if (items) st.items.set(`${ox},${oz}`, items);
    if (look && (look.face !== undefined || look.paint || look.at)) st.looks.set(`${ox},${oz}`, look);
  };
  for (const s of spawned) {
    const k = `${s.x},${s.z}`;
    if (s.layer) { layersAt(k).push(s.layer); continue; }
    if (s.address) {
      // a hand-built room's object (mirrored wall pieces swap sides, as in cellStamp below)
      const spawn = objSpawn.get(s.address);
      if (spawn === "wire") { st.wires.add(k); continue; }
      if (spawn?.startsWith("boss:")) { st.marks.push({ what: spawn.slice(5), x: s.x, z: s.z }); continue; }
      if (spawn?.startsWith("see:")) { st.seen.set(k, Number(spawn.slice(4))); continue; }
      if (spawn === "AFPestElectric" && roomsRev < 1) continue; // (as inRooms)
        if (spawn) { st.enemies.set(k, spawn); continue; }
      let tile = inRooms(objTile.get(s.address));
      if (ZONES[s.address]) st.zones.set(k, ZONES[s.address]);
      if (tile === undefined) noteMissing(`a${s.address}`);
      if (tile === undefined) continue;
      if (tile >= SHORT_WALL0 && tile < SHORT_WALL0 + 8) {
        let piece: string = SHORT_WALL_PIECES[tile - SHORT_WALL0];
        if ((s.fx ?? 1) < 0) piece = piece.replace(/L|R/, (c) => (c === "L" ? "R" : "L"));
        if ((s.fz ?? 1) < 0) piece = piece.replace(/T|B/, (c) => (c === "T" ? "B" : "T"));
        tile = SHORT_WALL0 + SHORT_WALL_PIECES.indexOf(piece as (typeof SHORT_WALL_PIECES)[number]);
      }
      if (FINDS[s.address]) st.finds.set(k, FINDS[s.address]);
      // (in dungeons only belts, arms and turrets are mirrored [decompiled: DungeonGenerateRoomsSystem.SpawnCustomScene])
      tile = mirroredTile(tile, s.fx ?? 1, s.fz ?? 1, false);
      if (s.face !== undefined && s.face % 2) tile = SIDEWAYS[tile] ?? tile;
      putObj(tile, s.x, s.z, s.loot, s.items, { face: s.face, paint: s.paint, at: offTile(s.dx, s.dz, tile) });
      continue;
    }
    const layer = DUNGEON_LAYERS[s.id]?.(s.variation);
    if (layer) { layersAt(k).push({ type: layer[0], set: layer[1] }); continue; }
    // (the props read by tools/extract-props.cjs, by object id and variation)
    const tile = dungeonTile(s.id, s.variation);
    if (tile !== undefined && tile >= 0) { putObj(tile, s.x, s.z, s.loot); continue; }
    if (s.id === 3900) { st.marks.push({ what: "cloaked", x: s.x, z: s.z }); continue; } // the Cloaked Merchant's own room
    if (s.id === 3091) { st.marks.push({ what: "azeos", x: s.x, z: s.z }); continue; } // [data: BirdBossSpawnLocation]
    const enemy = DUNGEON_ENEMIES[s.id];
    if (enemy) st.enemies.set(k, enemy);
    else if (DUNGEON_ITEMS[s.id]) st.enemies.set(k, `item:${DUNGEON_ITEMS[s.id]}`);
    else noteMissing(`${s.id}:${s.variation}`);
  }
}
// the bosses and the places that summon them; the rest of the marks can be built over, like anything
const KEPT = /^boss:(?!(cloaked|egg|omorothpool|azeos|omoroth|raakar|nimruza|\w+Merchant)$)/;
export const dungeonCount = () => DUNGEONS.size;
// the enemy a dungeon puts on a tile, if any (spawned when its chunk is first made)
export function dungeonEnemyAt(tx: number, ty: number): string | undefined {
  if (!placer) return undefined;
  const x = tx, z = 1 - ty;
  return cellStamp(x, z).enemies.get(`${x},${z}`);
}
// the ground a room's emitter at this tile protects (see ZONES), if it has its own
export const zoneOfEmitter = (tx: number, ty: number) => (placer ? cellStamp(tx, 1 - ty).zones.get(`${tx},${1 - ty}`) : undefined);
// what a room puts on a tile: its tile layers (empty when the room doesn't list the tile) and the
// object standing there; null outside rooms
// (over: it is, or is part of, something that can stand in water, lava or a pit)
type SceneCell = { layers: Layer[]; obj: number; over?: boolean };
export function sceneAt(tx: number, ty: number): SceneCell | null {
  if (!placer) return null;
  if (!whole(tx, ty)) return sceneFound(tx, ty);
  const b = knownBlock(tx, ty), i = knownIndex(tx, ty), had = b.scene[i];
  return had !== undefined ? had : (b.scene[i] = sceneFound(tx, ty));
}
function sceneFound(tx: number, ty: number): SceneCell | null {
  const x = tx, z = 1 - ty, k = `${x},${z}`;
  const st = cellStamp(x, z);
  const layers = st.tiles.get(k), obj = st.objs.get(k);
  if (!layers && obj === undefined) return null;
  return { layers: layers ?? [], obj: obj === undefined ? 0 : obj < 0 ? fillOf(-obj) : obj, over: obj !== undefined && OVER_ON[Math.abs(obj)] !== undefined };
}
// the water or pit at a tile, whatever stands in it; 0 on land
export function wetAt(tx: number, ty: number, L = sceneAt(tx, ty)?.layers ?? []): number {
  if (L.some((l) => l.type === TT_WATER)) return WATER;
  if (L.some((l) => l.type === TT_PIT)) return HOLE;
  const gc = L.length || !gpu ? null : genCell(tx, ty);
  return !gc || gc.wall >= 0 ? 0 : gc.water ? WATER : gc.pit ? HOLE : 0;
}
// what grows or stands in the water or pit of a tile (its south-west tile), from a room or the environment rules; 0 for nothing
export function overAt(tx: number, ty: number): number {
  if (!gpu || CREATIVE) return 0;
  const sc = sceneAt(tx, ty), v = sc ? sc.obj : envObjectAt(tx, ty);
  const wet = OVER_ON[v] !== undefined ? wetAt(tx, ty, sc?.layers) : 0;
  return wet && (wet === HOLE || !DEEP.has(v)) ? v : 0;
}
// the loot table a room gives the object at a tile [data: CustomScene prefabInventoryOverrides
// lootTableOverride], if any
// a room's or dungeon's wire on this tile
export function wireAt(tx: number, ty: number): boolean {
  if (!placer) return false;
  const x = tx, z = 1 - ty, w = cellStamp(x, z).wires;
  return w.size > 0 && w.has(`${x},${z}`);
}
export function sceneLootAt(tx: number, ty: number): number | undefined {
  if (!placer) return undefined;
  const x = tx, z = 1 - ty;
  return cellStamp(x, z).loot.get(`${x},${z}`);
}
// what a room hid in the dig spot or breakable at a tile (see FINDS)
export const sceneFindsAt = (tx: number, ty: number) => (placer ? cellStamp(tx, 1 - ty).finds.get(`${tx},${1 - ty}`) : undefined);
// the way a room turns the object at a tile and the colour it paints it [data: CustomScene prefabDirections, prefabColors; decompiled:
// CustomScenePrefabUtility.ApplyDirectionOverrides, ApplyColorOverrides; a mirrored room doesn't change the way]
export function sceneLookAt(tx: number, ty: number): SceneLook | undefined {
  return placer ? cellStamp(tx, 1 - ty).looks.get(`${tx},${1 - ty}`) : undefined;
}
// what a room puts in the object at a tile, slot by slot [data: CustomScene prefabInventoryOverrides itemsOverride, else what its
// prefab holds from the start], and all such objects around a tile (in the places that are made already)
export function sceneItemsAt(tx: number, ty: number): [number, number][] | undefined {
  return placer ? cellStamp(tx, 1 - ty).items.get(`${tx},${1 - ty}`) : undefined;
}
export function sceneItemsNear(tx: number, ty: number, rx: number, ry: number): [number, number][] {
  const out: [number, number][] = [], z = 1 - ty, cell = (v: number) => Math.floor((v + 128) / 256);
  if (!placer) return out;
  for (let cx = cell(tx - rx); cx <= cell(tx + rx); cx++) for (let cz = cell(z - ry); cz <= cell(z + ry); cz++)
    for (const k of stamps.get(`${cx},${cz}`)?.items.keys() ?? []) { const [x, y] = k.split(",").map(Number); if (Math.abs(x - tx) <= rx && Math.abs(y - z) <= ry) out.push([x, 1 - y]); }
  return out;
}
// the placed rooms and dungeon spots in the spawn cell around a tile (for the dev hooks)
export const scenesNear = (tx: number, ty: number) => (placer ? placer.cellAt(tx, 1 - ty) : []);
const TT_WALL_GRASS = 70, TT_BIG_ROOT = 131, TT_GROUND_SLIME = 132, TT_FENCE = 66, TT_CHRYSALIS = 134;
// [data: PugTilemap.TileType] dugUpGround 49, floor 64, bridge 65, rug 67
const TT_DUG = 49, TT_FLOOR = 64, TT_BRIDGE = 65, TT_RUG = 67, TT_RAIL = 73;
// what a room lays on the ground at a tile: a floor or bridge (by tileset), a rug, dug-up ground
export function sceneGround(tx: number, ty: number): { floor?: { set: number; bridge: boolean }; rug?: number; dug?: boolean; fence?: number; rail?: boolean } | null {
  const L = sceneAt(tx, ty)?.layers;
  if (!L?.length) return null;
  const f = L.find((l) => l.type === TT_BRIDGE) ?? L.find((l) => l.type === TT_FLOOR);
  const rug = L.find((l) => l.type === TT_RUG);
  return {
    floor: f && { set: f.set, bridge: f.type === TT_BRIDGE },
    rug: rug?.set,
    dug: L.some((l) => l.type === TT_DUG),
    rail: L.some((l) => l.type === TT_RAIL),
    fence: L.find((l) => l.type === TT_FENCE)?.set,
  };
}
// the wall a room's wall tile becomes, by its tileset [data: PugTilemap.Tileset]: Dirt, Stone, Clay,
// LarvaHive (clay art), BaseBuildingWood, BaseBuildingStone; [approximation: other tilesets (Turf, BaseBuildingStone,
// ...) use the art of the biome they are in]
const WALL_OF_SET: Record<number, number> = { 0: DIRT, 1: STONE, 11: CLAY, 6: CLAY, 5: WOODWALL, 7: STONEWALL };
function sceneTile(sc: { layers: Layer[]; obj: number; over?: boolean }, tx: number, ty: number): number {
  if (sc.obj && sc.over && wetAt(tx, ty, sc.layers)) return wetAt(tx, ty, sc.layers);
  if (sc.obj && !DEEP.has(sc.obj)) return sc.obj;
  const L = sc.layers;
  const wall = L.find((l) => l.type === TT_WALL);
  if (wall) {
    const ore = L.find((l) => l.type === TT_ORE);
    if (ore?.set === TS.Dirt) return COPPER;
    if (ore?.set === TS.LarvaHive) return TIN;
    if (ore?.set === TS.Stone) return IRON;
    const w = WALL_OF_SET[wall.set];
    if (w !== undefined) return w;
    const art = artOf(wall.set, genCell(tx, ty)?.biome ?? 1);
    return art >= NAT_ART0 ? NAT_WALL0 + art - NAT_ART0 : art === 1 ? CLAY : art === 2 ? STONE : DIRT;
  }
  if (L.some((l) => l.type === TT_WATER)) return WATER;
  // a pit is a chasm [data: TileType pit 33], drawn as this edition's hole
  if (L.some((l) => l.type === TT_PIT)) return HOLE;
  if (L.some((l) => l.type === TT_BIG_ROOT)) return ROOT;
  // a fence of any building set (its set is kept apart, see sceneGround)
  if (L.some((l) => l.type === TT_FENCE)) return FENCE;
  return AIR;
}

// the tileset of the ground under a tile (a room's own ground first), -1 when unknown
export function groundTileset(tx: number, ty: number): number {
  if (!gpu) return -1;
  const sg = sceneAt(tx, ty)?.layers.find((l) => l.type === TT_GROUND);
  return sg ? sg.set : genCell(tx, ty)?.ground ?? -1;
}

export function zoneOf(tx: number, ty: number): number {
  if (warming || !whole(tx, ty)) return zoneFound(tx, ty);
  const b = knownBlock(tx, ty), i = knownIndex(tx, ty), had = b.zone[i];
  return had >= 0 ? had : (b.zone[i] = zoneFound(tx, ty));
}
function zoneFound(tx: number, ty: number): number {
  if (gpu) {
    const sg = sceneAt(tx, ty)?.layers.find((l) => l.type === TT_GROUND);
    if (sg) return artOf(sg.set, genCell(tx, ty)!.biome);
    const c = genCell(tx, ty)!;
    return artOf(c.ground >= 0 ? c.ground : c.wall, c.biome);
  }
  // the ring's edge wanders: a broad wobble of up to the ring's chaos, plus a little fine detail
  const d = Math.hypot(tx + 0.5, ty + 0.5) + (noise(tx / 60 + 50, ty / 60 + 50) - 0.5) * RING1_CHAOS + (noise(tx / 12 + 90, ty / 12 + 90) - 0.5) * 16;
  if (d < UNDERGROUND_R) return 0;
  let diff = Math.atan2(ty, tx) - CLAY_ANGLE;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  return Math.abs(diff) < Math.PI / 2 ? 1 : 2; // 1 = Clay Caves, 2 = Forgotten Ruins
}
// Orange ground slime covers patches of the Underground and all of Glurch's area
// the territory a tile is in, with the game's own territory rules (see worldgen/territories.ts)
const biomeAtGame = (x: number, z: number) => (gpu ? (packedAt(x, 1 - z) >>> 8) & 255 : 0);
// the same for a lone tile far from anything drawn yet: one tile instead of its whole 64x64 block (a third of the time)
function loneBiomeAt(x: number, z: number): number {
  if (!gpu) return 0;
  // past the wall, the coarse map answers wherever everything around has one biome (asking the graphics card can take long
  // when it's busy); nearer in every answer stays exact, so no known world changes
  if (coarse && Math.hypot(x, z) > 460) {
    const { map, n, from, step } = coarse, i = Math.round((x - from) / step), j = Math.round((z - from) / step);
    if (i > 0 && j > 0 && i < n - 1 && j < n - 1) {
      const b = (map[j * n + i] >>> 8) & 255;
      let same = true;
      for (let q = -1; q <= 1 && same; q++) for (let p = -1; p <= 1; p++) if (((map[(j + q) * n + i + p] >>> 8) & 255) !== b) { same = false; break; }
      if (same) return b;
    }
  }
  return blocks.has(`${Math.floor(x / BLOCK)},${Math.floor(z / BLOCK)}`) ? biomeAtGame(x, z) : (gpu.generate(x, z, 1)[0] >>> 8) & 255;
}
export function territoryKindAt(tx: number, ty: number): TerritoryKind | null {
  if (!gpu) return null;
  if (warming || !whole(tx, ty)) return kindFound(tx, ty);
  const b = knownBlock(tx, ty), i = knownIndex(tx, ty), had = b.kind[i];
  if (had !== undefined) return had;
  const v = kindFound(tx, ty);
  return (b.kind[i] = v);
}
function kindFound(tx: number, ty: number): TerritoryKind | null {
  const x = tx, z = 1 - ty;
  if (x * x + z * z <= 400) return null; // never within 20 tiles of the Core
  // a room's own nest [approximation: it ends where its 256-tile cell does]
  if (placer) for (const n of cellStamp(x, z).nests) { const h = n.size >> 1; if (x >= n.x - h && x < n.x + h && z >= n.z - h && z < n.z + h) return n.kind; }
  return territoryAt(x, z, WORLD_SEED, biomeAtGame, RING1, placer ? (cx, cz) => placer!.blockers(cx, cz) : undefined)?.kind ?? null;
}
export const nestsNear = (tx: number, ty: number) => (placer ? cellStamp(tx, 1 - ty).nests : []);
export const territoryRoll = (tx: number, ty: number, salt: number) => tileRoll(tx, 1 - ty, WORLD_SEED, salt);
const RING1 = 150; // [data: ring1Size; larva and caveling territories start past it]

// The later territories' ground cover [decompiled: SlimeTerritorySystem: poison slime territories lay
// ground slime of tileset 8 (Nature) and slippery ones of tileset 10 (Sea) on 40% of ground that isn't
// Crystal; CavelingTerritorySystem: 40% of plain ground becomes chrysalis of the ground's own tileset;
// CavelingNatureTerritorySystem: 40% of Nature (8) ground]. Creatures respawn on it (see gameTop).
// The later ores in a generated wall, by their ore tileset [data: GoldOre 2, ScarletOre 8, OctarineOre 10,
// GalaxiteOre 26, Pandorium / SolariteOre 55, ReluciteOre 71 (tileType 129)], or -1
const LATER_ORES = new Set([2, 8, 10, 26, 55, 71]);
export function natOreAt(tx: number, ty: number): number {
  if (!gpu || sceneAt(tx, ty)) return -1;
  const c = genCell(tx, ty);
  return c && c.wall >= 0 && LATER_ORES.has(c.ore) ? c.ore : -1;
}
export function territoryCover(tx: number, ty: number): Top | null {
  if (!gpu) return null;
  if (warming || !whole(tx, ty)) return coverFound(tx, ty);
  const b = knownBlock(tx, ty), i = knownIndex(tx, ty), had = b.cover[i];
  if (had !== undefined) return had;
  const v = coverFound(tx, ty);
  return (b.cover[i] = v);
}
function coverFound(tx: number, ty: number): Top | null {
  // a room's own moss (fungal growth 13, moss 75, the cavelings' 1 / 8 / 11...) and special slime [data: tile types 134 and 132]
  const sc = sceneAt(tx, ty);
  if (sc?.layers.length) {
    const l = sc.layers.find((q) => (q.type === TT_CHRYSALIS && q.set !== 0) || (q.type === TT_GROUND_SLIME && SPECIAL_SLIME.has(q.set)));
    return l ? { type: l.type, ts: l.set } : null;
  }
  const kind = territoryKindAt(tx, ty);
  if (!kind || kind === "slime" || kind === "larva") return null;
  const c = genCell(tx, ty);
  if (!c || c.wall >= 0 || c.water || c.pit || c.ground < 0 || territoryRoll(tx, ty, 3) >= 0.4) return null;
  if (kind === "poisonslime" || kind === "slipperyslime") return c.ground === 55 ? null : { type: TT_GROUND_SLIME, ts: kind === "poisonslime" ? 8 : 10 };
  if (kind === "cavelingnature" && c.ground !== 8) return null;
  return { type: TT_CHRYSALIS, ts: c.ground };
}
// which slime lies on a tile: its tileset [decompiled: EffectEventExtensions.DamageTile: 8 poison, 6 acid, 10 slippery,
// 69 oil, anything else orange], from a room's own slime layer; generated slime is orange (0); -1 for none
export function groundSlimeSet(tx: number, ty: number): number {
  if (gpu) { const l = sceneAt(tx, ty)?.layers.find((q) => q.type === TT_GROUND_SLIME); if (l) return l.set; }
  if (isGroundSlime(tx, ty)) return 0;
  const c = territoryCover(tx, ty);
  return c?.type === TT_GROUND_SLIME ? c.ts : -1;
}
// The way Ghorm goes round: it digs through everything there, 3 or so tiles to each side, and leaves the ground dug up (80%) and slimy
// (50%), by a roll of each tile's own, so it looks the same each time it passes [decompiled: SnakePostPositionUpdateSystem.ReplaceTile;
// data: BossLarvaEntity tilePlacementTiles ground 1, dugUpGround 0.8, groundSlime 0.5; approximation: straight from point to point; water stays]
let trail: { x: number; y: number }[] = [];
const TRAIL_HALF = 3.4;
export function setTrail(points: { x: number; y: number }[]) { trail = points; forgetKnown(); }
export function trailAt(tx: number, ty: number): boolean {
  if (!trail.length || !gpu) return false;
  const d = Math.hypot(tx, ty);
  if (Math.abs(d - BOSS_LARVA_RING[0]) > BOSS_LARVA_RING[1] + TRAIL_HALF + 8) return false;
  const c = genCell(tx, ty);
  if (!c || c.water || c.pit || c.great || sceneAt(tx, ty)) return false;
  return trail.some((a, i) => {
    const b = trail[(i + 1) % trail.length], lx = b.x - a.x, ly = b.y - a.y, k = Math.max(0, Math.min(1, ((tx + 0.5 - a.x) * lx + (ty + 0.5 - a.y) * ly) / (lx * lx + ly * ly || 1)));
    return Math.hypot(a.x + lx * k - tx - 0.5, a.y + ly * k - ty - 0.5) < TRAIL_HALF;
  });
}
// the n-th roll of a tile (1 dug up, 2 slime) [decompiled: Random.InitState(abs(hash(position)) + 1)]
export function trailRoll(tx: number, ty: number, n: number): number {
  let s = xorshift((Math.abs(hashInt2(tx, 1 - ty) | 0) + 1) >>> 0);
  for (let i = 0; i < n; i++) s = xorshift(s);
  return (s >>> 9) / 8388608;
}
// slimes that aren't the plain orange one: lava, acid, poison, slippery, oil
export const SPECIAL_SLIME = new Set([3, 6, 8, 10, 69]);
export function isGroundSlime(tx: number, ty: number): boolean {
  const db = Math.hypot(tx - BOSS_POS.x, ty - BOSS_POS.y);
  if (db < BOSS_ARENA_R + 7 && !arenaWhole()) return arena ? arenaSlime.has(`${tx},${1 - ty}`) : true;
  if (trailAt(tx, ty)) return trailRoll(tx, ty, 2) < 0.5;
  if (gpu) {
    const sc = sceneAt(tx, ty);
    if (sc?.layers.length) return sc.layers.some((l) => l.type === TT_GROUND_SLIME);
    // slime territories turn 40% of their floor tiles into ground slime [decompiled: SlimeTerritorySystem]
    // (each floor tile on its own, so slime lies in scattered blobs; none within 20 tiles of the Core)
    if (territoryKindAt(tx, ty) !== "slime" || tx * tx + ty * ty <= 400) return false;
    const c = genCell(tx, ty)!;
    return c.wall < 0 && !c.water && !c.pit && territoryRoll(tx, ty, 1) < 0.4;
  }
  if (zoneOf(tx, ty) !== 0 || Math.hypot(tx, ty) < 16) return false;
  return noise(tx / 9 + 500, ty / 9 + 500) > 0.72;
}
// Chrysalis ground: a larva territory turns half its plain ground tiles into chrysalis (tile type 134,
// tileset 0) [decompiled: LarvaTerritorySystem random.NextFloat() < 0.5 on walkable ground, none within
// 20 tiles of the Core]. Larvae respawn on it. (The roll uses this edition's tile hash, not the
// game's Random stream.)
export function isChrysalis(tx: number, ty: number): boolean {
  if (!gpu) return false;
  // a room's or dungeon's own chrysalis tiles [data: ChrysalisBlock objectID 5511, tile type 134 tileset 0]
  const sc = sceneAt(tx, ty);
  if (sc?.layers.length) return sc.layers.some((l) => l.type === TT_CHRYSALIS && l.set === 0);
  if (tx * tx + (1 - ty) * (1 - ty) <= 400) return false;
  if (territoryKindAt(tx, ty) !== "larva") return false;
  const c = genCell(tx, ty);
  return !!c && c.wall < 0 && !c.water && !c.pit && territoryRoll(tx, ty, 2) < 0.5;
}
// The Core is a 5x5 block (matches the 80x80 Core sprite); the plaza is the area around it
export const isCore = (tx: number, ty: number) => !CREATIVE && tx >= -2 && tx <= 2 && ty >= -5 && ty <= -1;
// The start room, read from the game's StartScene data (see startscene.ts). Without it the old
// hand-made cross of stone around the Core is used.
export let START: StartScene | null = null;
const startMushrooms = new Set<string>();
export function setStartScene(scene: StartScene | null, mushroomFile: string | undefined) {
  START = scene;
  forgetKnown();
  startSpan = [Infinity, Infinity, -Infinity, -Infinity];
  for (const k of scene?.cells.keys() ?? []) {
    const [x, y] = k.split(",").map(Number);
    startSpan = [Math.min(startSpan[0], x), Math.min(startSpan[1], y), Math.max(startSpan[2], x), Math.max(startSpan[3], y)];
  }
  startMushrooms.clear();
  const mush = mushroomFile ? parseAddress(mushroomFile) : null;
  if (scene && mush)
    for (const o of scene.objects)
      if (o.address === mush && Number.isInteger(o.x) && Number.isInteger(o.y)) startMushrooms.add(`${o.x},${o.y}`);
}
// PERF: a tile outside the box around the start room needs no text key — the room holds nothing there
let startSpan = [Infinity, Infinity, -Infinity, -Infinity];
export const startCell = (tx: number, ty: number) => (tx < startSpan[0] || ty < startSpan[1] || tx > startSpan[2] || ty > startSpan[3] ? undefined : sceneCellAt(START, tx, ty));
export const inStartRoom = (tx: number, ty: number) => !!startCell(tx, ty);
// The plaza: the paved floor around the Core (the alien walkway and stone patches of the start
// room), where no clutter or enemies appear
export const isPlaza = (tx: number, ty: number) => {
  if (CREATIVE) return false;
  if (START) {
    const c = startCell(tx, ty);
    return !!c && (c.floor === TILESET_ALIEN || c.floor === TILESET_STONE);
  }
  return (tx >= -6 && tx <= 6 && ty >= -6 && ty <= 0) || (tx >= -3 && tx <= 3 && ty >= -9 && ty <= 3);
};

// Cave shape: mostly solid rock, with rounded rooms and long winding tunnels between them.
export const ROOM_SCALE = 11; // bigger = larger rooms
export const ROOM_AMOUNT = 0.27; // bigger = more rooms
export const TUNNEL_SCALE = 24; // bigger = longer, straighter tunnels
export const TUNNEL_WIDTH = 0.05; // bigger = wider tunnels
// How open each biome is, relative to the Underground [data: chamberThreshold dirt 0.329 / clay
// 0.25 / stone 0.218 and tunnelThreshold 0.135 / 0.125 / 0.102]: the outer biomes have fewer, smaller
// chambers and narrower tunnels. (How the game turns these numbers into caves isn't in the data,
// so they scale this generator's own room and tunnel amounts.)
const CHAMBER = [0.329, 0.25, 0.218], TUNNEL = [0.135, 0.125, 0.102];
// Scattered single walls inside open caves [data: scatteredWallThreshold 0.134 / 0.133 / 0.156]
const SCATTERED = [0.134, 0.133, 0.156];
export function isOpen(tx: number, ty: number): boolean {
  if (Math.hypot(tx + 0.5, ty + 0.5) < 7.5) return true;
  const z = zoneOf(tx, ty);
  const room = noise(tx / ROOM_SCALE, ty / ROOM_SCALE) * 0.7 + noise(tx / 5 + 30, ty / 5 + 30) * 0.3;
  let open = room < ROOM_AMOUNT * (CHAMBER[z] / CHAMBER[0]);
  if (!open) {
    const w = noise(tx / TUNNEL_SCALE + 200, ty / TUNNEL_SCALE + 200) * 0.8 + noise(tx / 4 + 400, ty / 4 + 400) * 0.2;
    open = Math.abs(w - 0.5) < TUNNEL_WIDTH * (TUNNEL[z] / TUNNEL[0]);
  }
  // a few lone walls stand in the open caves
  if (open && Math.hypot(tx, ty) > 12 && rnd(tx * 31 + 17, ty * 37 + 5) < SCATTERED[z] * 0.08) return false;
  return open;
}

// Rooms [data: the game's room templates, e.g. TreasureRoom = a round room with one chest (object
// 101) holding loot; LarvaRoom = a room with larvae (3001) and a larva hive]. The world is split
// into cells; some cells hold one room. Which rooms appear in which biome and how often is [guess].
export type Room = { kind: "treasure" | "larva"; cx: number; cy: number; r: number };
const ROOM_CELL = 44;
export function roomInCell(cx: number, cy: number): Room | null {
  const ch = rnd(cx * 911 + 7, cy * 577 + 3);
  const x = cx * ROOM_CELL + 8 + Math.floor(rnd(cx * 13 + 1, cy * 17 + 2) * (ROOM_CELL - 16));
  const y = cy * ROOM_CELL + 8 + Math.floor(rnd(cx * 19 + 3, cy * 23 + 4) * (ROOM_CELL - 16));
  if (Math.hypot(x, y) < 30 || Math.hypot(x - BOSS_POS.x, y - BOSS_POS.y) < BOSS_ARENA_R + 14) return null;
  const z = zoneOf(x, y);
  if (z === 1 && ch < 0.45) return { kind: "larva", cx: x, cy: y, r: 6 + Math.floor(rnd(cx, cy) * 3) };
  if (ch > 1 - (z === 0 ? 0.3 : 0.22)) return { kind: "treasure", cx: x, cy: y, r: 3 + Math.floor(rnd(cy, cx) * 2) };
  return null;
}
export function roomAt(tx: number, ty: number): Room | null {
  const cx = Math.floor(tx / ROOM_CELL), cy = Math.floor(ty / ROOM_CELL);
  for (let oy = -1; oy <= 1; oy++)
    for (let ox = -1; ox <= 1; ox++) {
      const r = roomInCell(cx + ox, cy + oy);
      if (r && Math.hypot(tx - r.cx, ty - r.cy) <= r.r + (noise(tx / 3 + 77, ty / 3 + 77) - 0.5) * 1.5) return r;
    }
  return null;
}

export function generate(tx: number, ty: number): number {
  if (warming || !whole(tx, ty)) return generated(tx, ty);
  const b = knownBlock(tx, ty), i = knownIndex(tx, ty), had = b.tile[i];
  return had >= 0 ? had : (b.tile[i] = generated(tx, ty));
}
function generated(tx: number, ty: number): number {
  if (CREATIVE) return Math.abs(tx) < 20 && Math.abs(1 - ty) < 20 ? AIR : HOLE;
  if (isCore(tx, ty)) return CORE;
  // inside the start room, the room's own data decides: its walls are dirt walls, its big roots
  // are roots you can break for wood, and its mushrooms sit where the data puts them
  const sc = startCell(tx, ty);
  if (sc) {
    if (sc.wall) return DIRT;
    if (startMushrooms.has(`${tx},${ty}`)) return MUSHROOM;
    if (sc.bigRoot) return ROOT;
    return AIR;
  }
  if (!arenaWhole() && Math.hypot(tx - BOSS_POS.x, ty - BOSS_POS.y) < BOSS_ARENA_R) return AIR;
  // a room placed here: its tiles and objects replace the cave
  const placed = sceneAt(tx, ty);
  if (placed) return sceneTile(placed, tx, ty);
  if (trailAt(tx, ty)) return AIR;
  const dc = Math.hypot(tx, ty);
  // the game's own terrain: walls (with their ore) where it puts walls, open floor elsewhere
  const gc = genCell(tx, ty);
  if (gc) {
    if (gc.great && !wallDown) return GREAT_WALL;
    if (isGameRoot(tx, ty)) return ROOT; // roots replace the wall or sit on the ground
    if (gc.wall >= 0) {
      if (gc.ore === TS.Dirt) return COPPER;
      if (gc.ore === TS.LarvaHive) return TIN;
      if (gc.ore === TS.Stone) return IRON;
      // explosive walls have their own tiles (see EXPLOSIVE_WALLS)
      if (EXPLOSIVE_OF_TILESET[gc.wall] !== undefined) return EXPLOSIVE_OF_TILESET[gc.wall];
      const art = artOf(gc.wall, gc.biome);
      return art >= NAT_ART0 ? NAT_WALL0 + art - NAT_ART0 : art === 1 ? CLAY : art === 2 ? STONE : DIRT;
    }
    if (gc.water) return WATER;
    if (gc.pit) return HOLE; // a chasm, like a room's own pits
    // the game's environment spawn rules: mushrooms, crates, wild plants, boulders...
    if (envRulesLoaded()) {
      // (no loose chests: the game's chests come with its rooms)
      return envObjectAt(tx, ty) || AIR;
    }
    // without the rule table: mushrooms in clusters from 2% of floor tiles next to a wall [data:
    // environment spawn rule "Slime/Mushroom", Dirt/Turf ground adjacent to a wall, 0.02]
    if (dc > 9) {
      const wallNear = [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => (genCell(tx + dx, ty + dy)?.wall ?? -1) >= 0);
      if (wallNear) {
        let center = false;
        for (let dy = -1; dy <= 1 && !center; dy++) for (let dx = -1; dx <= 1; dx++) if (rnd((tx + dx) * 13 + 7, (ty + dy) * 11 + 3) < 0.02) { center = true; break; }
        if (center && rnd(tx * 3 + 1, ty * 5 + 2) < 0.6) return MUSHROOM;
      }
    }
    if (dc > 18 && rnd(tx * 17 + 5, ty * 19 + 1) < CHEST_CHANCE * 0.2) return CHEST;
    return AIR;
  }
  const room = roomAt(tx, ty);
  if (room) {
    if (room.kind === "treasure" && tx === room.cx && ty === room.cy) return CHEST;
    return AIR;
  }
  if (isOpen(tx, ty)) {
    // [wiki] you start in a room with roots, which give wood
    if (dc > 4 && dc < 7.3 && !isPlaza(tx, ty) && rnd(tx * 7 + 3, ty * 5 + 11) < 0.22) return ROOT;
    if (zoneOf(tx, ty) === 0 && dc > 10 && rnd(tx * 23 + 1, ty * 29 + 7) < 0.01) return ROOT;
    if (!isPlaza(tx, ty) && dc > 9 && rnd(tx * 13 + 7, ty * 11 + 3) < MUSHROOM_CHANCE) return MUSHROOM;
    // a rare loose chest outside the treasure rooms
    if (dc > 18 && rnd(tx * 17 + 5, ty * 19 + 1) < CHEST_CHANCE * 0.2) return CHEST;
    return AIR;
  }
  const ore = noise(tx / 3 + 100, ty / 3 + 100);
  const z = zoneOf(tx, ty);
  // ores by biome [wiki]: copper in the Underground, tin in the Clay Caves, iron in the Ruins
  if (z === 0) return ore > ORE_THRESHOLD ? COPPER : DIRT;
  if (z === 1) return ore > ORE_THRESHOLD - 0.02 ? TIN : CLAY;
  return ore > ORE_THRESHOLD - 0.02 ? IRON : STONE;
}
