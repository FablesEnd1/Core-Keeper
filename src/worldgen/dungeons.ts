// ---------- Dungeons: the game's generated areas (slime pools, meadows, bridges, hives, ruins...) ----------
// Ported from the game's dungeon systems [decompiled: PugWorldGen.Dungeons — DungeonAssignSeedSystem,
// DungeonPlaceRoomsSystem, DungeonPlacePathsSystem, DungeonFillSystem, DungeonPlaceCustomScenesSystem,
// DungeonAssignSpawnTemplateSystem, DungeonGenerateRoomsSystem, DungeonApplySpawnedObjectsSystem; the
// converters in PugWorldGen.Conversion; MathUtilities / PugRandom from Pug.UnityExtensions].
// A dungeon is a prefab (SlimeArea.prefab ...) with a radius, a list of room and path rules and the
// spawn templates (SpawnTemplate .asset files) that fill each room and path. All of it is read at
// runtime from the player's export. The steps, in the game's order:
// 1. rooms are placed: Center, Entrance (on the rim), Random (inside) or FromOtherRooms (next to a room
//    already placed), never overlapping rooms they may not touch;
// 2. paths join rooms: Random, MinSpanningTree, All, ShortestPath or LongestPath, never crossing other
//    paths or rooms they may not cross; rooms then become End (one path) or Connecting (more);
// 3. the "fill" (the dungeon's own wall mass) is added when the dungeon asks for one;
// 4. custom scenes (hand-built rooms) take some rooms; every other room and path picks a spawn template;
// 5. each room and path is drawn: every template entry lays its objects in spots, circles, rectangles
//    or clusters, checking what it may spawn on / next to; a tile laid again by a later room replaces
//    what was there;
// 6. the dungeon's replace rules run; every tile it touched loses the cave's own tiles and gets the
//    dungeon's.
// The random numbers are Unity's (same algorithm and the same per-step seeds), but the dungeon's seed
// mixes in this edition's world seed, so a world's dungeons don't match the game's for the same seed.

import { URandom } from "../scenes";

// ---- Unity.Mathematics helpers ----
class Rng extends URandom {
  // [Unity.Mathematics.Random.NextInt(max)] (state * max) >> 32
  nextIntMax(max: number): number {
    if (max <= 0) return 0;
    const s = this.nextState();
    return Math.floor(((s >>> 16) * max * 65536 + (s & 0xffff) * max) / 4294967296);
  }
  // NextInt(min, max): max excluded
  nextIntRange(min: number, max: number): number {
    return min + this.nextIntMax(max - min);
  }
  nextFloatRange(min: number, max: number): number {
    return this.nextFloat() * (max - min) + min;
  }
}
// Unity's math.round rounds halves to even
const roundEven = (v: number) => {
  const r = Math.round(v);
  return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
};
// math.rotate(quaternion.RotateY(a), (x, 0, z))
const rotY = (a: number, x: number, z: number): [number, number] => {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, -x * s + z * c];
};
// noise.pnoise(float2, float2): Unity.Mathematics' periodic classic Perlin noise
const mod289 = (x: number) => x - Math.floor(x * (1 / 289)) * 289;
const permute = (x: number) => mod289((34 * x + 1) * x);
const fmod = (a: number, b: number) => a - b * Math.trunc(a / b);
const frac = (x: number) => x - Math.floor(x);
function pnoise(px: number, py: number, rx: number, ry: number): number {
  let ix0 = Math.floor(px), iy0 = Math.floor(py), ix1 = ix0 + 1, iy1 = iy0 + 1;
  const fx0 = frac(px), fy0 = frac(py), fx1 = fx0 - 1, fy1 = fy0 - 1;
  ix0 = mod289(fmod(ix0, rx)); ix1 = mod289(fmod(ix1, rx));
  iy0 = mod289(fmod(iy0, ry)); iy1 = mod289(fmod(iy1, ry));
  const ix = [ix0, ix1, ix0, ix1], iy = [iy0, iy0, iy1, iy1], fx = [fx0, fx1, fx0, fx1], fy = [fy0, fy0, fy1, fy1];
  const n: number[] = [];
  for (let k = 0; k < 4; k++) {
    const i = permute(permute(ix[k]) + iy[k]);
    let gx = frac(i * (1 / 41)) * 2 - 1;
    const gy = Math.abs(gx) - 0.5;
    gx -= Math.floor(gx + 0.5);
    const norm = 1.79284291400159 - 0.85373472095314 * (gx * gx + gy * gy);
    n.push(norm * (gx * fx[k] + gy * fy[k]));
  }
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const ux = fade(fx0), uy = fade(fy0);
  const nx0 = n[0] + (n[1] - n[0]) * ux, nx1 = n[2] + (n[3] - n[2]) * ux;
  return 2.3 * (nx0 + (nx1 - nx0) * uy);
}
// [MathUtilities.SquiggleNoise] pnoise((point * freq, seed), (period * freq, 2^32))
const squiggle = (point: number, period: number, freq: number, seed: number) =>
  pnoise(point * freq, Math.fround(seed >>> 0), period * freq, 4294967296);
// [MathUtilities.LinesIntersect]
function linesIntersect(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const f5x = cx - ax, f5y = cy - ay, f6x = bx - ax, f6y = by - ay, f7x = dx - cx, f7y = dy - cy;
  const num = f5x * f6y - f5y * f6x, num2 = f5x * f7y - f5y * f7x, num3 = f6x * f7y - f6y * f7x;
  if (Math.abs(num) < 0.0001) {
    if (cx - ax < -0.0001 === cx - bx < -0.0001) return cy - ay < -0.0001 !== cy - by < -0.0001;
    return true;
  }
  if (Math.abs(num3) < 0.0001) return false;
  const t = num2 / num3, u = num / num3;
  return t >= 0.0001 && t <= 0.9999 && u >= 0.0001 && u <= 0.9999;
}
// [MathUtilities.IntersectsCircle]
function intersectsCircle(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, r: number): boolean {
  if (ax === bx && ay === by) return (cx - ax) ** 2 + (cy - ay) ** 2 <= r * r;
  const dx = bx - ax, dy = by - ay;
  const t = Math.min(1, Math.max(0, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy)));
  return (cx - (ax + t * dx)) ** 2 + (cy - (ay + t * dy)) ** 2 <= r * r;
}
// [PugRandom.ShuffleListKindOfRandomly]
function shuffle<T>(a: T[], rng: Rng) {
  let n = a.length;
  while (n-- > 1) {
    const k = rng.nextIntMax(n);
    const v = a[n];
    a[n] = a[k];
    a[k] = v;
  }
}

// ---- the data ----
export const F = { Main: 1, CustomScene: 2, Entrance: 4, End: 8, Connecting: 16, Fill: 32 };
const matches = (a: number, b: number) => (a & b) !== 0;
type Range = { min: number; max: number };
export type SpawnEntry = {
  objectID: number; amount: Range; variations: number[]; accumulated: number[];
  chance: number; canSpawnOn: number[]; canSpawnNextTo: number[]; cannotOnPrevious: boolean; canNotSpawnOn: number[];
  loot: number; algorithm: number; alignment: number; randomChance: number; shapeSize: Range; count: Range;
  placement: Range; rotateTowardsCenter: boolean; tilt: Range; oblongness: Range; disabled: boolean;
};
export type Template = { amp: number; freq: number; entries: SpawnEntry[] };
type TemplateSet = { flags: number; minSize: number; templates: Template[] };
type RoomRule = { algorithm: number; type: number; amount: Range; size: Range; spacing: Range; perpendicular: boolean; canIntersect: number; angleMin: number; angleMax: number; alignWithCore: boolean };
type PathRule = { algorithm: number; type: number; amount: Range; canIntersectPaths: number; canIntersectRooms: number; straight: boolean; startType: number; endType: number; width: number };
type Replacement = { ids: { id: number; onlyVar?: number; withId?: number }[]; variations: number[]; accumulated: number[] };
export type SceneGroup = { type: number; min: number; max: number; scenes: string[] }; // data addresses
export type DungeonDef = {
  name: string; seed: number; radius: number; placementRadius: number; shapeAmp: number; shapeFreq: number;
  shapeByRooms: boolean; fill: { byRooms: boolean; roomSize: number; pathSize: number } | null;
  rooms: RoomRule[]; paths: PathRule[]; nodeTemplates: TemplateSet[]; pathTemplates: TemplateSet[];
  replacements: Replacement[]; sceneGroups: SceneGroup[];
};

// a little reader for Unity's YAML: "key: value" lines and "- " list items, by indentation
type Y = { [k: string]: Y } | Y[] | string;
function yaml(text: string): Y {
  // (only "key:" and "- " lines: a long text value's wrapped lines are dropped)
  const lines = text.split(/\r?\n/).filter((l) => /^\s*(- |-$|[\w]+:)/.test(l));
  let i = 0;
  const ind = (l: string) => l.length - l.trimStart().length;
  function block(level: number): Y {
    const first = lines[i];
    if (first !== undefined && first.trimStart().startsWith("- ") && ind(first) === level) {
      const arr: Y[] = [];
      while (i < lines.length && ind(lines[i]) === level && lines[i].trimStart().startsWith("- ")) {
        // the item's first line becomes a line of its own, two deeper
        const rest = lines[i].trimStart().slice(2);
        if (/^[\w]+:( |$)/.test(rest)) {
          lines[i] = " ".repeat(level + 2) + rest;
          arr.push(block(level + 2));
        } else {
          arr.push(rest.trim());
          i++;
        }
      }
      return arr;
    }
    const obj: { [k: string]: Y } = {};
    while (i < lines.length && ind(lines[i]) === level && !lines[i].trimStart().startsWith("- ")) {
      const l = lines[i].trim();
      const c = l.indexOf(":");
      const key = l.slice(0, c), val = l.slice(c + 1).trim();
      i++;
      if (val) obj[key] = val;
      else if (i < lines.length && (ind(lines[i]) > level || (ind(lines[i]) === level && lines[i].trimStart().startsWith("- ")))) obj[key] = block(ind(lines[i]));
      else obj[key] = "";
    }
    return obj;
  }
  return block(ind(lines[0] ?? ""));
}
const num = (y: Y | undefined) => Number(typeof y === "string" ? y : 0);
const get = (y: Y | undefined, k: string): Y | undefined => (y && typeof y === "object" && !Array.isArray(y) ? y[k] : undefined);
const list = (y: Y | undefined): Y[] => (Array.isArray(y) ? y : []);
const range = (y: Y | undefined): Range => ({ min: num(get(y, "min")), max: num(get(y, "max")) });
// a list of 4-byte little-endian ids written as hex ("90010000" = 400)
const hexIds = (y: Y | undefined) => (typeof y === "string" ? y.match(/.{8}/g) ?? [] : [])
  .map((h) => parseInt(h.slice(6, 8) + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2), 16) | 0);
const guidOf = (y: Y | string) => /guid: ([0-9a-f]{32})/.exec(typeof y === "string" ? y : "")?.[1];
const RAD = Math.PI / 180;

// [decompiled: DungeonSpawnTemplateHelper.BuildSpawnEntryComponent]
function entryOf(e: Y): SpawnEntry {
  let variations: number[] = [], accumulated: number[] = [];
  if (num(get(e, "advancedVariationControl"))) {
    const w = list(get(e, "weightedVariations"));
    const total = w.reduce((s, x) => s + num(get(x, "weight")), 0);
    let acc = 0;
    for (const x of w) { variations.push(num(get(x, "value"))); acc += num(get(x, "weight")) / total; accumulated.push(acc); }
  } else {
    const v = range(get(e, "variation"));
    const n = v.max - v.min + 1;
    for (let k = 0; k < n; k++) { variations.push(v.min + k); accumulated.push((k + 1) / n); }
  }
  // "nothing" (0) goes first in canSpawnOn
  const on = hexIds(get(e, "canSpawnOn"));
  const canSpawnOn = [...(on.includes(0) ? [0] : []), ...on.filter((x) => x !== 0)];
  const rot = !!num(get(e, "rotateTowardsCenter"));
  const tilt = range(get(e, "tilt"));
  return {
    objectID: num(get(e, "objectID")), amount: range(get(e, "objectAmount")), variations, accumulated,
    chance: num(get(e, "chanceToAppearAtAll")), canSpawnOn, canSpawnNextTo: hexIds(get(e, "canSpawnNextTo")),
    cannotOnPrevious: !!num(get(e, "cannotSpawnOnAnyPreviousObject")), canNotSpawnOn: hexIds(get(e, "canNotSpawnOn")),
    loot: num(get(e, "containLoot")), algorithm: num(get(e, "algorithm")), alignment: num(get(e, "placementAlignement")),
    randomChance: num(get(e, "randomChance")), shapeSize: range(get(e, "shapeSize")), count: range(get(e, "amount")),
    placement: num(get(e, "randomPlacement")) ? range(get(e, "placementRadius")) : { min: 0, max: 0 },
    rotateTowardsCenter: rot, tilt: rot ? { min: 0, max: 0 } : { min: tilt.min * RAD, max: tilt.max * RAD },
    oblongness: range(get(e, "oblongness")), disabled: !!num(get(e, "disable")),
  };
}
export function parseTemplate(text: string): Template {
  const y = get(yaml(text), "MonoBehaviour");
  return { amp: num(get(y, "shapeAmplitude")), freq: num(get(y, "shapeFrequency")), entries: list(get(y, "spawnEntries")).map(entryOf) };
}

// [decompiled: DungeonShapeConverter] the template made from the shape's tile list when the dungeon
// has none of its own: a circle (or rect) of each tile over the whole room; for paths, a rectangle
// of the first tile on empty ground, then each next tile on the one before
function shapeTemplates(tiles: number[], rect: boolean): { room: Template; path: Template } {
  const base = (id: number): SpawnEntry => ({
    objectID: id, amount: { min: 1, max: 1 }, variations: [0], accumulated: [1], chance: 1, canSpawnOn: [], canSpawnNextTo: [],
    cannotOnPrevious: false, canNotSpawnOn: [], loot: 0, algorithm: rect ? 2 : 1, alignment: 0, randomChance: 1,
    shapeSize: rect ? { min: 0.65710676, max: 0.65710676 } : { min: 1, max: 1 }, count: { min: 1, max: 1 },
    placement: { min: 0, max: 0 }, rotateTowardsCenter: false, tilt: { min: 0, max: 0 }, oblongness: { min: 0, max: 0 }, disabled: false,
  });
  const room = { amp: 0.5, freq: 2, entries: tiles.map(base) };
  const path = {
    amp: 0, freq: 1,
    entries: tiles.map((id, j) => ({ ...base(id), canSpawnOn: j === 0 ? [0] : [tiles[j - 1]], algorithm: 2, shapeSize: { min: 1, max: 1 }, rotateTowardsCenter: true })),
  };
  return { room, path };
}

// a dungeon prefab: its components, told apart by their fields
export function parseDungeon(name: string, text: string, templateByGuid: (guid: string) => Template | undefined): DungeonDef | null {
  const comps = text.split(/\n--- /).map((d) => get(yaml(d.replace(/^!u![^\n]*\n/, "")), "MonoBehaviour")).filter((c) => c && typeof c === "object") as Y[];
  const find = (key: string) => comps.find((c) => get(c, key) !== undefined);
  const area = find("radius"), shape = find("defineShapeByRooms"), roomsC = find("roomConfigurations"), pathsC = find("pathConfigurations");
  const tplC = find("nodeTemplates"), replC = find("replacements"), groupsC = find("groups");
  if (!area) return null;
  const tpl = (y: Y) => { const g = guidOf(y); return g ? templateByGuid(g) : undefined; };
  const rooms: RoomRule[] = list(get(roomsC, "roomConfigurations")).map((r) => {
    const alg = num(get(r, "placement"));
    // [decompiled: DungeonRoomConverter] only Random and FromOtherRooms rooms may overlap others
    const may = !!num(get(r, "canIntersectOtherRooms")) && (alg === 2 || alg === 4);
    const ang = range(get(r, "angle"));
    return {
      algorithm: alg, type: num(get(r, "roomType")), amount: range(get(r, "amount")), size: range(get(r, "size")),
      spacing: range(get(r, "spacing")), perpendicular: !!num(get(r, "straightPaths")), canIntersect: may ? num(get(r, "intersectableRooms")) : 0,
      angleMin: ang.min * RAD, angleMax: ang.max * RAD, alignWithCore: !!num(get(r, "alignAngleWithCoreRadial")),
    };
  });
  const paths: PathRule[] = list(get(pathsC, "pathConfigurations")).map((p) => ({
    algorithm: num(get(p, "placement")), type: num(get(p, "roomType")) & ~F.Fill, amount: range(get(p, "amount")),
    canIntersectPaths: num(get(p, "canIntersectPaths")) ? num(get(p, "intersectablePaths")) : 0,
    canIntersectRooms: num(get(p, "canIntersectRooms")) ? num(get(p, "intersectableRooms")) : 0,
    straight: !!num(get(p, "straightPaths")), startType: num(get(p, "pathStartRoomType")), endType: num(get(p, "pathEndRoomType")),
    width: num(get(p, "width")),
  }));
  const sets = (k: string): TemplateSet[] => list(get(tplC, k)).map((s) => ({
    flags: num(get(s, "flags")), minSize: num(get(s, "minimumSizeRequirement")),
    templates: list(get(s, "templates")).map(tpl).filter((t): t is Template => !!t),
  }));
  const nodeTemplates: TemplateSet[] = [], pathTemplates: TemplateSet[] = [];
  let shapeAmp = 0, shapeFreq = 1, byRooms = false, fill: DungeonDef["fill"] = null;
  if (shape) {
    shapeAmp = num(get(shape, "shapeAmplitude"));
    shapeFreq = num(get(shape, "shapeFrequency"));
    byRooms = !!num(get(shape, "defineShapeByRooms"));
    // [decompiled: DungeonConverter] a room fill size of 0 takes the shape amplitude when the rooms make the shape
    let roomSize = num(get(shape, "roomFillSize"));
    if (byRooms && roomSize === 0) roomSize = shapeAmp;
    fill = { byRooms, roomSize, pathSize: num(get(shape, "pathFillSize")) };
    // the shape's templates come first in the template lists, for the fill
    const tiles = hexIds(get(shape, "tiles"));
    const own = { room: tpl(get(shape, "roomShapeSpawnTemplate") ?? ""), path: tpl(get(shape, "pathShapeSpawnTemplate") ?? "") };
    const made = !own.room || (!own.path && tiles.length) ? shapeTemplates(tiles, !!num(get(shape, "rectShaped"))) : null;
    const room = own.room ?? made?.room, path = own.path ?? (tiles.length ? made?.path : undefined);
    if (room) nodeTemplates.push({ flags: F.Fill, minSize: 0, templates: [room] });
    if (path) pathTemplates.push({ flags: F.Fill, minSize: 0, templates: [path] });
  }
  nodeTemplates.push(...sets("nodeTemplates"));
  pathTemplates.push(...sets("pathTemplates"));
  // [decompiled: DungeonReplaceObjectsConverter]
  const replacements: Replacement[] = list(get(replC, "replacements")).map((r) => {
    let vs: { v: number; w: number }[] = [];
    if (num(get(r, "advancedVariationControl"))) vs = list(get(get(r, "weightedVariations"), "value")).map((x) => ({ v: num(get(x, "value")), w: num(get(x, "weight")) }));
    else { const v = range(get(r, "variation")); for (let k = v.min; k <= v.max; k++) vs.push({ v: k, w: 1 }); }
    const total = vs.reduce((s, x) => s + x.w, 0);
    let acc = 0;
    return {
      ids: list(get(r, "replacementObjectIDs")).map((x) => ({
        id: num(get(x, "replaceID")),
        onlyVar: num(get(get(x, "replaceOnlySpecificVariation"), "hasValue")) ? num(get(get(x, "replaceOnlySpecificVariation"), "value")) : undefined,
        withId: num(get(get(x, "replaceWithID"), "hasValue")) ? num(get(get(x, "replaceWithID"), "value")) : undefined,
      })),
      variations: vs.map((x) => x.v), accumulated: vs.map((x) => (acc += x.w / total)),
    };
  });
  const sceneGroups: SceneGroup[] = list(get(groupsC, "groups")).map((g) => ({
    type: num(get(g, "roomType")), min: num(get(get(g, "numberToSpawn"), "min")), max: num(get(get(g, "numberToSpawn"), "max")),
    scenes: list(get(g, "scenes")).map((s) => `${get(get(s, "m_address"), "m_low") as string}/${get(get(s, "m_address"), "m_high") as string}`),
  }));
  const radius = num(get(area, "radius"));
  const maxRoom = rooms.reduce((m, r) => Math.max(m, r.size.max), 0);
  // [decompiled: DungeonConverter] placementRadius = ceil(max radius with shape + largest room + 2)
  const placementRadius = Math.ceil(radius * (1 + (byRooms ? 0 : shapeAmp)) + maxRoom + 2);
  return { name, seed: num(get(area, "seed")) >>> 0, radius, placementRadius, shapeAmp, shapeFreq, shapeByRooms: byRooms, fill, rooms, paths, nodeTemplates, pathTemplates, replacements, sceneGroups };
}

// ---- generation ----
type Room = { x: number; z: number; size: number; flags: number; template: Template | null; scene: string | null };
type Path = { fx: number; fz: number; tx: number; tz: number; width: number; flags: number; template: Template | null };
// a custom scene as the dungeon needs it (see scenes.ts CustomScene)
export type DungeonScene = {
  cx: number; cz: number; flipX: boolean; flipY: boolean;
  tiles: { x: number; z: number; type: number; set: number }[];
  objects: { address: string; x: number; z: number; loot?: number; items?: [number, number][]; face?: number; paint?: number }[];
};
export type GenContext = {
  // an object's footprint [data: prefabTileSize / prefabCornerOffset]
  sizeOf: (objectID: number, variation: number) => { size: [number, number]; corner: [number, number] };
  // a scene's footprint, by data address
  addressSize: (address: string) => { size: [number, number]; corner: [number, number] };
  scene: (address: string) => DungeonScene | undefined;
  // what a later room or path never wipes: bosses, the places that summon them and waypoints [decompiled: DontOverrideInDungeonGenerationCD]
  keeps?: (s: Spawned) => boolean;
  // the object id of a scene tile (for what later entries may spawn on)
  tileId: (type: number, set: number) => number;
};
// what the dungeon leaves on a tile: objects by id (tiles and things), or a scene's tiles and props
export type Spawned = { x: number; z: number; id: number; variation: number; loot: number; items?: [number, number][]; face?: number; paint?: number; layer?: { type: number; set: number }; address?: string; fx?: number; fz?: number; dx?: number; dz?: number };

export type Built = { spawned: Spawned[]; rooms: Room[]; paths: Path[] };
export function generateDungeon(def: DungeonDef, cx: number, cz: number, seed: number, ctx: GenContext): Built {
  const steps = dungeonSteps(def, cx, cz, seed, ctx);
  for (;;) { const r = steps.next(); if (r.done) return r.value; }
}
// the same, with pauses, so a big one can be built over many frames
export function* dungeonSteps(def: DungeonDef, cx: number, cz: number, seed: number, ctx: GenContext): Generator<undefined, Built> {
  const rooms: Room[] = [], paths: Path[] = [];
  const radiusAt = (angle: number) => def.radius * (1 + (def.shapeByRooms ? 0 : def.shapeAmp) * squiggle(angle, Math.PI * 2, def.shapeFreq, seed));
  // ---- 1. rooms [DungeonPlaceRoomsSystem] ----
  {
    const rng = new Rng((0xc4618866 ^ seed) >>> 0);
    const blocked = (rule: RoomRule, x: number, z: number, size: number, extra: number) => rooms.some((r) => {
      if (matches(r.flags, F.Fill) || matches(rule.canIntersect, r.flags)) return false;
      const d = size + r.size + extra;
      return (x - r.x) ** 2 + (z - r.z) ** 2 < d * d;
    });
    const place = (rule: RoomRule, x: number, z: number, size: number, entrance: boolean) => {
      if ((x - cx) ** 2 + (z - cz) ** 2 > 40000) return;
      rooms.push({ x, z, size, flags: rule.type | (entrance ? F.Entrance : 0), template: null, scene: null });
    };
    for (const rule of def.rooms) {
      if (rule.algorithm === 1) { // Center
        const size = rng.nextIntRange(rule.size.min, rule.size.max);
        if (!blocked(rule, cx, cz, size, 0)) place(rule, cx, cz, size, false);
      } else if (rule.algorithm === 3) { // Entrance
        const n = rng.nextIntRange(rule.amount.min, rule.amount.max);
        for (let k = 0; k < n; k++) {
          let t = 0;
          for (; t < 100; t++) {
            let a = rng.nextFloatRange(rule.angleMin, rule.angleMax);
            if (rule.alignWithCore) a += Math.atan2(cz, cx);
            const rr = radiusAt(a);
            const x = cx + roundEven(Math.cos(a) * rr), z = cz + roundEven(Math.sin(a) * rr);
            const size = rng.nextIntRange(rule.size.min, rule.size.max);
            if (!blocked(rule, x, z, size, 1)) { place(rule, x, z, size, true); break; }
          }
          if (t === 100) break;
        }
      } else if (rule.algorithm === 2) { // Random
        const n = rng.nextIntRange(rule.amount.min, rule.amount.max);
        for (let k = 0; k < n; k++) {
          let t = 0;
          for (; t < 100; t++) {
            const size = rng.nextIntRange(rule.size.min, rule.size.max);
            const a = rng.nextFloat() * Math.PI * 2;
            const d = rng.nextFloat() * radiusAt(a) - size;
            if (d < 0) continue;
            const x = cx + roundEven(d * Math.cos(a)), z = cz + roundEven(d * Math.sin(a));
            if (!blocked(rule, x, z, size, 1)) { place(rule, x, z, size, false); break; }
          }
          if (t === 100) break;
        }
      } else if (rule.algorithm === 4) { // FromOtherRooms
        const n = rng.nextIntRange(rule.amount.min, rule.amount.max);
        if (!rooms.length) break;
        for (let k = 0; k < n; k++) {
          let t = 0;
          for (; t < 100; t++) {
            const from = rooms[rng.nextIntMax(rooms.length)];
            const a = rule.perpendicular ? (Math.PI / 2) * rng.nextIntMax(4) : rng.nextFloat() * Math.PI * 2;
            const size = rng.nextIntRange(rule.size.min, rule.size.max + 1);
            const dist = from.size + size + rng.nextIntRange(rule.spacing.min, rule.spacing.max + 1);
            const x = from.x + roundEven(Math.cos(a) * dist), z = from.z + roundEven(Math.sin(a) * dist);
            if (!(Math.hypot(x - cx, z - cz) + Math.abs(size) + rule.spacing.min > radiusAt(a)) && !blocked(rule, x, z, size, rule.spacing.min)) {
              place(rule, x, z, size, false);
              break;
            }
          }
          if (t === 100) break;
        }
      }
    }
  }
  // ---- 2. paths [DungeonPlacePathsSystem] ----
  if (rooms.length) {
    const rng = new Rng((0xfee70 ^ seed) >>> 0);
    const adj: [number, number][] = []; // both directions, like the game's multi hash map
    const neighbors = (i: number) => adj.filter((e) => e[0] === i).map((e) => e[1]);
    const crossesRoom = (rule: PathRule, a: Room, b: Room) => rooms.some((r) =>
      !matches(r.flags, F.Fill) && !matches(rule.canIntersectRooms, r.flags) && (a.x !== r.x || a.z !== r.z) && (b.x !== r.x || b.z !== r.z) &&
      intersectsCircle(a.x, a.z, b.x, b.z, r.x, r.z, r.size + 2));
    const crossesPath = (rule: PathRule, from: number, to: number) => adj.some(([k, v]) => {
      if (k === from || k === to || v === from || v === to) return false;
      if (matches(rule.canIntersectPaths, rooms[k].flags | rooms[v].flags)) return false;
      return linesIntersect(rooms[from].x, rooms[from].z, rooms[to].x, rooms[to].z, rooms[k].x, rooms[k].z, rooms[v].x, rooms[v].z);
    });
    const add = (rule: PathRule, from: number, to: number) => {
      adj.push([from, to], [to, from]);
      paths.push({ fx: rooms[from].x, fz: rooms[from].z, tx: rooms[to].x, tz: rooms[to].z, width: rule.width, flags: rooms[from].flags | rooms[to].flags, template: null });
    };
    const valid = (rule: PathRule) => {
      const out: [number, number][] = [];
      for (let i = 0; i < rooms.length; i++)
        for (let j = i + 1; j < rooms.length; j++) {
          const a = rooms[i], b = rooms[j];
          if (!matches(rule.type, a.flags) || !matches(rule.type, b.flags)) continue;
          if (rule.straight && a.x !== b.x && a.z !== b.z) continue;
          if (!crossesRoom(rule, a, b)) out.push([i, j]);
        }
      return out;
    };
    const bfs = (start: number) => {
      const d = rooms.map((r): number => (matches(start, r.flags) ? 0 : FAR));
      const q = d.flatMap((v, i) => (v === 0 ? [i] : []));
      while (q.length) {
        const i = q.shift()!;
        for (const j of neighbors(i)) if (d[j] === FAR) { d[j] = d[i] + 1; q.push(j); }
      }
      return d;
    };
    for (const rule of def.paths) {
      if (rule.algorithm === 1 || rule.algorithm === 3) { // Random / All
        const list = valid(rule);
        shuffle(list, rng);
        const n = rule.algorithm === 1 ? rng.nextIntRange(rule.amount.min, rule.amount.max + 1) : Infinity;
        let made = 0;
        if (n > 0) for (const [a, b] of list) {
          if (crossesPath(rule, a, b)) continue;
          add(rule, a, b);
          if (++made >= n) break;
        }
      } else if (rule.algorithm === 2) { // MinSpanningTree
        const list = valid(rule);
        const len = ([a, b]: [number, number]) => (rooms[a].x - rooms[b].x) ** 2 + (rooms[a].z - rooms[b].z) ** 2;
        list.sort((p, q) => len(p) - len(q));
        const parent = rooms.map((_, i) => i);
        const root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i])));
        for (const [a, b] of list) {
          if (root(a) === root(b) || crossesPath(rule, a, b)) continue;
          add(rule, a, b);
          parent[root(a)] = root(b);
        }
      } else if (rule.algorithm === 4 || rule.algorithm === 5) { // ShortestPath / LongestPath
        const d = bfs(rule.startType);
        const order = rooms.map((_, i) => i).sort((a, b) => (rule.algorithm === 4 ? d[a] - d[b] : d[b] - d[a]));
        for (let j = 0; j < rooms.length; j++) {
          if (!matches(rooms[j].flags, rule.endType)) continue;
          if (rule.algorithm === 5 && d[j] !== FAR) continue;
          for (const c of order) {
            if (rule.algorithm === 5 && d[c] === FAR) continue;
            if (matches(rule.endType, rooms[c].flags)) continue;
            // (int.MaxValue + 1 wraps around, as in the game)
            if (rule.algorithm === 4 && ((d[c] + 1) | 0) >= d[j]) break;
            if (!crossesPath(rule, j, c)) { add(rule, j, c); break; }
          }
        }
      }
      // rooms with one path are ends, with more are connecting
      for (let j = 0; j < rooms.length; j++) {
        const n = neighbors(j).length;
        rooms[j].flags = n === 1 ? rooms[j].flags | F.End : rooms[j].flags & ~F.End;
        rooms[j].flags = n > 1 ? rooms[j].flags | F.Connecting : rooms[j].flags & ~F.Connecting;
      }
    }
  }
  // ---- 3. the fill [DungeonFillSystem] ----
  if (def.fill) {
    if (!def.fill.byRooms) {
      rooms.unshift({ x: cx, z: cz, size: Math.ceil(def.radius * (1 + def.shapeAmp)), flags: F.Fill, template: null, scene: null });
    } else if (def.fill.roomSize > 0) {
      const extra = rooms.filter((r) => !matches(r.flags, F.Entrance)).map((r) => ({ ...r, flags: F.Fill, size: Math.ceil(r.size * (1 + def.fill!.roomSize)) }));
      rooms.unshift(...extra);
    }
    if (def.fill.byRooms && def.fill.pathSize > 0)
      paths.unshift(...paths.map((p) => ({ ...p, flags: F.Fill, width: Math.ceil(p.width * (1 + def.fill!.pathSize)) })));
  }
  // ---- 4. custom scenes, then templates [DungeonPlaceCustomScenesSystem, DungeonAssignSpawnTemplateSystem] ----
  if (rooms.length && def.sceneGroups.length) {
    const rng = new Rng((seed ^ 0x38d6f8d8) >>> 0);
    const order = rooms.map((_, i) => i);
    for (const g of def.sceneGroups) {
      if (!g.scenes.length) continue;
      shuffle(order, rng);
      const n = rng.nextIntRange(g.min, g.max + 1);
      let k = 0;
      for (let l = 0; l < n; l++) {
        for (; k < order.length; k++) {
          const f = rooms[order[k]].flags;
          if (!matches(f, F.CustomScene | F.Fill) && matches(g.type, f)) break;
        }
        if (k === order.length) break;
        const r = rooms[order[k]];
        r.flags |= F.CustomScene;
        r.scene = g.scenes[rng.nextIntMax(g.scenes.length)];
        r.template = null;
      }
    }
  }
  {
    const rng = new Rng((seed ^ 0x2cc571c7) >>> 0);
    for (const r of rooms)
      for (const s of def.nodeTemplates) {
        if (matches(r.flags, F.CustomScene) || !matches(s.flags, r.flags) || r.size < s.minSize) continue;
        if (s.templates.length) r.template = s.templates[rng.nextIntMax(s.templates.length)];
        break;
      }
    for (const p of paths)
      for (const s of def.pathTemplates) {
        // (all of the path's flags must be in the template's)
        if ((s.flags & p.flags) !== p.flags || p.width < s.minSize) continue;
        if (s.templates.length) p.template = s.templates[rng.nextIntMax(s.templates.length)];
        break;
      }
  }
  // ---- 5. drawing the rooms and paths [DungeonGenerateRoomsSystem] ----
  const objs: (Spawned | null)[] = [];
  type MapEntry = { idx: number; id: number };
  const map = new Map<number, MapEntry[]>();
  const key = (x: number, z: number) => (x + 100000) * 262144 + (z + 100000);
  let posSet = new Set<number>();
  const addSpawn = (s: Spawned, w: number, h: number, c0 = 0, c1 = 0) => {
    for (let i = c0; i < w + c0; i++)
      for (let j = c1; j < h + c1; j++) {
        const k = key(s.x + i, s.z + j);
        if (!posSet.has(k)) {
          posSet.add(k);
          // what an earlier room or path left here is replaced
          const old = map.get(k);
          if (old) { for (const e of old) if (!(objs[e.idx] && ctx.keeps?.(objs[e.idx]!))) objs[e.idx] = null; map.delete(k); }
        }
        let l = map.get(k);
        if (!l) map.set(k, (l = []));
        l.push({ idx: objs.length, id: s.id });
      }
    objs.push(s);
  };
  const rng = new Rng((seed ^ 0x26365d) >>> 0);
  const pickVariation = (e: SpawnEntry) => {
    const v = rng.nextFloat();
    let i = e.accumulated.findIndex((a) => v < a);
    if (i < 0) i = e.accumulated.length - 1;
    return e.variations[i];
  };
  const drawScene = (room: Room) => {
    const sc = room.scene ? ctx.scene(room.scene) : undefined;
    if (!sc) return;
    posSet = new Set();
    const fx = sc.flipX && rng.nextBool() ? -1 : 1, fz = sc.flipY && rng.nextBool() ? -1 : 1;
    for (const t of sc.tiles)
      addSpawn({ x: room.x + fx * (t.x - sc.cx), z: room.z + fz * (t.z - sc.cz), id: ctx.tileId(t.type, t.set), variation: 0, loot: 0, layer: { type: t.type, set: t.set } }, 1, 1);
    for (const o of sc.objects) {
      const { size, corner } = ctx.addressSize(o.address);
      const x = room.x + fx * (o.x - sc.cx) + Math.min(0, fx) * (size[0] + corner[0] * 2 - 1);
      const z = room.z + fz * (o.z - sc.cz) + Math.min(0, fz) * (size[1] + corner[1] * 2 - 1);
      addSpawn({ x: roundEven(x), z: roundEven(z), id: -1, variation: 0, loot: o.loot ?? 0, items: o.items, face: o.face, paint: o.paint, address: o.address, fx, fz, dx: x - roundEven(x), dz: z - roundEven(z) }, size[0], size[1], corner[0], corner[1]);
    }
  };
  let work = 0; // (tiles looked at: a pause every so many)
  const draw = function* (isRoom: boolean, room: Room | null, path: Path | null, tpl: Template | null): Generator<undefined, void> {
    if (!tpl) return;
    posSet = new Set();
    let qa = 0, half: [number, number] = [0, 0], ox: number, oz: number, size0: number;
    const sseed = rng.nextUInt();
    if (isRoom) { ox = room!.x; oz = room!.z; size0 = room!.size; }
    else {
      const dx = path!.tx - path!.fx, dz = path!.tz - path!.fz;
      const len = Math.ceil(Math.hypot(dx, dz));
      ox = Math.trunc((path!.fx + path!.tx) / 2); oz = Math.trunc((path!.fz + path!.tz) / 2);
      size0 = Math.trunc(len / 2);
      qa = -Math.atan2(dz, dx);
      half = [len / 2, path!.width / 2];
    }
    if (size0 === 0) return;
    for (let i = 0; i < tpl.entries.length; i++) {
      const e = tpl.entries[i];
      if (e.disabled || rng.nextFloat() > e.chance) continue;
      let variation = pickVariation(e);
      let fp = ctx.sizeOf(e.objectID, variation);
      const n = rng.nextIntRange(e.count.min, e.count.max + 1);
      for (let j = 0; j < n; j++) {
        let px: number, pz: number;
        if (isRoom) {
          const a = rng.nextFloat() * Math.PI * 2;
          const d = rng.nextFloatRange(e.placement.min, e.placement.max) * size0;
          px = roundEven(d * Math.cos(a)); pz = roundEven(d * Math.sin(a));
        } else {
          let lx = rng.nextFloatRange(e.placement.min, e.placement.max) * half[0];
          const lz = rng.nextFloatRange(-1, 1) * half[1];
          lx = rng.nextBool() ? lx : -lx;
          const r = rotY(qa, lx, lz);
          px = roundEven(r[0]); pz = roundEven(r[1]);
        }
        let sx = rng.nextFloatRange(e.shapeSize.min, e.shapeSize.max) * size0, sz = sx;
        const ob = rng.nextFloatRange(e.oblongness.min, e.oblongness.max);
        if (ob < 0) sx *= 1 + ob;
        else if (ob > 0) sz *= 1 - ob;
        let rotation: number;
        if (e.rotateTowardsCenter) rotation = isRoom ? -Math.atan2(oz - cz, ox - cx) : qa;
        else rotation = rng.nextFloatRange(e.tilt.min, e.tilt.max);
        for (const [cellX, cellZ, alignOk] of shape(e.algorithm, px, pz, sx, sz, rotation, e.alignment, e.algorithm === 3 ? rng.nextUInt() : 0)) {
          if (++work % 800 === 0) yield undefined;
          if (!alignOk || rng.nextFloat() >= e.randomChance) continue;
          rng.nextIntRange(e.amount.min, e.amount.max + 1); // (its stack amount: unused here)
          const v2 = pickVariation(e);
          if (v2 !== variation) { variation = v2; fp = ctx.sizeOf(e.objectID, variation); }
          const wx = cellX + ox, wz = cellZ + oz;
          let ok = true;
          for (let k = fp.corner[0]; k < fp.size[0] + fp.corner[0] && ok; k++)
            for (let l = fp.corner[1]; l < fp.size[1] + fp.corner[1]; l++) {
              const ax = wx + k, az = wz + l, lx = cellX + k, lz = cellZ + l;
              // inside the room's (or the dungeon's) wobbly circle, or the path's wobbly band
              if (isRoom) {
                const ang = (((Math.atan2(lz, lx) + Math.PI * 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
                const dist = Math.hypot(lx, lz);
                if (size0 >= def.radius) { if (dist > radiusAt(ang) + 0.5) { ok = false; break; } }
                else if (dist > size0 * (1 + tpl.amp * squiggle(ang, Math.PI * 2, tpl.freq, sseed))) { ok = false; break; }
              } else {
                const r = rotY(-qa, lx, lz);
                const wob = squiggle(r[0] / 50, 1, tpl.freq, sseed) * tpl.amp;
                const t = Math.abs(r[0]) / half[0];
                const rz = r[1] + wob + (r[1] - (r[1] + wob)) * t * t;
                if (Math.abs(r[0]) > half[0] + 0.1 || Math.abs(rz) > half[1] + 0.1) { ok = false; break; }
              }
              const kk = key(ax, az);
              let onOk = e.canSpawnOn.length === 0;
              const here = map.get(kk);
              if (here) {
                for (const it of here) {
                  if (it.id === e.objectID && posSet.has(kk)) ok = false;
                  if (i !== 0 && !posSet.has(kk)) continue;
                  if (e.canNotSpawnOn.includes(it.id)) { ok = false; break; }
                  if (e.cannotOnPrevious && e.canSpawnOn.some((c) => c !== it.id)) { ok = false; break; }
                  if (e.canSpawnOn.includes(it.id)) onOk = true;
                }
              } else if (e.canSpawnOn.length && e.canSpawnOn[0] === 0) onOk = true;
              if (!onOk) ok = false;
              if (!ok) break;
              if (!e.canSpawnNextTo.length) continue;
              let next = false;
              for (const [dx, dz] of DIRS8) {
                const nb = map.get(key(ax + dx, az + dz));
                if (nb) { if (nb.some((it) => e.canSpawnNextTo.includes(it.id))) next = true; }
                else if (e.canSpawnNextTo.includes(0)) next = true;
                if (next) break;
              }
              if (!next) { ok = false; break; }
            }
          if (ok) addSpawn({ x: wx, z: wz, id: e.objectID, variation, loot: e.loot }, fp.size[0], fp.size[1], fp.corner[0], fp.corner[1]);
        }
      }
    }
  };
  for (const r of rooms) {
    if (r.scene) { drawScene(r); yield undefined; }
    yield* draw(true, r, null, r.template);
  }
  for (const p of paths) yield* draw(false, null, p, p.template);
  // ---- 6. replace rules, then what's left [DungeonApplySpawnedObjectsSystem] ----
  const spawned = objs.filter((s): s is Spawned => !!s && s.id !== 0);
  if (def.replacements.length) {
    const rr = new Rng((seed ^ 0xcd86609c) >>> 0);
    for (const rep of def.replacements) {
      const v = rr.nextFloat();
      let i = rep.accumulated.findIndex((a) => v < a);
      if (i < 0) i = rep.accumulated.length - 1;
      const variation = rep.variations[i];
      for (const r of rep.ids)
        for (const s of spawned)
          if (s.id === r.id && (r.onlyVar === undefined || s.variation === r.onlyVar)) { s.id = r.withId ?? r.id; s.variation = variation; }
    }
  }
  return { spawned, rooms, paths };
}
const FAR = 2147483647; // int.MaxValue: not reached
// [Direction.allEightClockwise]
const DIRS8: [number, number][] = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];

// the tiles of a shape around (0, 0) offset to (px, pz), each with whether it fits the entry's
// placement alignment [decompiled: Spot/Circle/Rect/ClusterShapeEnumerator]
function* shape(alg: number, px: number, pz: number, sx: number, sz: number, rotation: number, align: number, clusterSeed: number): Generator<[number, number, boolean]> {
  if (alg === 0) { yield [px, pz, true]; return; }
  if (alg === 1) {
    const largest = Math.ceil(Math.hypot(sx, sz));
    const sqx = sx * sx, sqz = sz * sz;
    for (let j = -largest; j < largest; j++)
      for (let i = -largest; i < largest; i++) {
        // (the enumerator starts one past -largest on its first row)
        if (j === -largest && i === -largest) continue;
        const r = rotY(-rotation, i + 0.5, j + 0.5);
        const a = Math.floor(r[0]), b = Math.floor(r[1]);
        if ((a * a) / sqx + (b * b) / sqz <= 1) yield [i + px, j + pz, true];
      }
    return;
  }
  if (alg === 2) {
    const wx = Math.ceil(sx), wz = Math.ceil(sz);
    const largest = Math.ceil(Math.hypot(sx, sz));
    for (let j = -largest; j <= largest; j++)
      for (let i = -largest - 1; i <= largest; i++) {
        if (j === -largest && i === -largest - 1) continue;
        const r = rotY(-rotation, i + 0.5, j + 0.5);
        const a = Math.floor(r[0]), b = Math.floor(r[1]);
        if (Math.abs(a) > wx || Math.abs(b) > wz) continue;
        yield [i + px, j + pz, align === 0 || (placementOf(a, b, wx, wz) & align) !== 0];
      }
    return;
  }
  // Cluster: grows outward from the middle, each step spreading to its neighbors by chance
  const rng = new Rng(clusterSeed);
  const c = Math.cos(-rotation), s = Math.sin(-rotation);
  let spx = Math.abs(c * sx) + Math.abs(s * sz), spz = Math.abs(s * sx) + Math.abs(c * sz);
  const l = Math.hypot(spx, spz);
  if (l > 0) { spx /= l; spz /= l; }
  const next: [number, number][] = [[0, 0]];
  const visited = new Set<number>();
  while (next.length) {
    const [x, z] = next.pop()!;
    if (Math.abs(x) < sx && Math.abs(z) < sz) {
      for (const [dx, dz, ch] of [[-1, 0, spx], [1, 0, spx], [0, -1, spz], [0, 1, spz]] as const) {
        const k = (x + dx) * 65536 + z + dz;
        if (visited.has(k)) continue;
        visited.add(k);
        if (rng.nextFloat() < ch) next.push([x + dx, z + dz]);
      }
    }
    // (a tile further out is more likely to be kept)
    if (rng.nextFloat() < (x / sx) ** 2 + (z / sz) ** 2) yield [x + px, z + pz, true];
  }
}
// [RectShapeEnumerator.GetPlacement]
function placementOf(x: number, z: number, w: number, h: number): number {
  if (x === -w && z !== -h && z !== h) return 4;
  if (x === w && z !== -h && z !== h) return 8;
  if (z === h && x !== -w && x !== w) return 1;
  if (z === -h && x !== -w && x !== w) return 2;
  if (z === h && x === -w) return 0x10;
  if (z === h && x === w) return 0x20;
  if (z === -h && x === -w) return 0x40;
  if (z === -h && x === w) return 0x80;
  return 0x100;
}
// [Unity.Mathematics math.hash(float3)] for the dungeon's seed
const f32 = new Float32Array(3), u32 = new Uint32Array(f32.buffer);
export function hashFloat3(x: number, y: number, z: number): number {
  f32[0] = x; f32[1] = y; f32[2] = z;
  return (Math.imul(u32[0], 0x9b13b92d) + Math.imul(u32[1], 0x4abf0813) + Math.imul(u32[2], 0x86068063) + 0xd75513f9) >>> 0;
}
