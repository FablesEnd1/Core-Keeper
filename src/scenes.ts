// ---------- Rooms ("custom scenes") placed through the world ----------
// The game puts hand-built rooms around the world: ruins, camps, lakes, mushroom farms... Each is a
// CustomSceneDataBlock data file in the player's export (the same kind of file as StartScene.asset).
// This reads them at runtime and places them with the game's own placement rules
// [decompiled: PugWorldGen.SpawnDungeonAndSceneSystem, ApplySpawnedCustomSceneSystem,
// CustomScenePostConverter, StaticallyBlockedAreas, EntityUtility.DistanceToNearestBlocker]:
// - The world is split into 256x256 spawn cells (cell i covers i * 256 - 128 to i * 256 + 128).
// - Each cell runs three passes: 4 tries needing 44+ tiles of room, 8 needing 20+, then 32 with no
//   minimum. A try takes the best of 100 points of a 2D Halton sequence: the point furthest from
//   anything already placed (distance to a placed area = distance to its center - its radius), from
//   the cell's edge, and from the fixed bands the game keeps clear (the ring borders and the larva
//   boss's roaming ring).
// - At that point, with room r = floor(best distance) - 5: first a dungeon from the biome's dungeon
//   table may take it (its reach must be at least the pass minimum and under r; the table's entries
//   add up their chances against one random number), else one of the biome's rooms whose radius
//   fits (picked evenly; each room at most once per cell). A room that has used up its
//   maxOccurrences still blocks the spot, so the spot stays empty.
// - A room is mirrored left-right and/or top-bottom at random when it allows it; every tile the
//   room lists is cleared and replaced by the room's tiles; tiles it doesn't list keep the cave.
// The dungeons themselves are built at their spots by worldgen/dungeons.ts. Not done here: the order rooms use up their counts (the game counts in
// the order the world gets explored; here cells are counted outward from the Core [ours]). The
// random numbers are Unity's (same algorithm), but their seeds are ours, so worlds don't match the
// game's seeds.

import { hashInt2 } from "./tilesetLayers";

// ---- Unity.Mathematics.Random (xorshift32), as the game uses it ----
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
export class URandom {
  state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 0x6e624eb7;
    this.nextState(); // [Unity.Mathematics.Random(uint)] the constructor steps once
  }
  nextState(): number {
    const t = this.state;
    let s = t;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.state = s >>> 0;
    return t;
  }
  nextFloat(): number {
    u32[0] = 0x3f800000 | (this.nextState() >>> 9);
    return f32[0] - 1;
  }
  nextBool(): boolean {
    return (this.nextState() & 1) === 1;
  }
  nextUInt(): number {
    return (this.nextState() - 1) >>> 0;
  }
  nextInt(min: number, max: number): number {
    const range = (max - min) >>> 0;
    return Number((BigInt(this.nextState()) * BigInt(range)) >> 32n) + min;
  }
}
const wangHash = (n: number) => {
  n = ((n ^ 61) ^ (n >>> 16)) >>> 0;
  n = Math.imul(n, 9) >>> 0;
  n = (n ^ (n >>> 4)) >>> 0;
  n = Math.imul(n, 0x27d4eb2d) >>> 0;
  return (n ^ (n >>> 15)) >>> 0;
};
// [Unity.Mathematics.Random.CreateFromIndex] new Random(WangHash(index + 62))
export const randomFromIndex = (i: number) => new URandom(wangHash((i + 62) >>> 0));
// [decompiled: RandomSpriteObjectManipulation] the random look of a prop: Random.CreateFromIndex(
// math.hash(its rounded world position)); a variant 0..count (0 = the main sprite), then a flip
export function propLook(x: number, z: number, variants: number, randomVariant: boolean, randomFlip: boolean) {
  const r = randomFromIndex(hashInt2(x, z));
  const variant = randomVariant && variants >= 1 ? r.nextInt(0, 1 + variants) : 0;
  const flip = randomFlip ? r.nextBool() : false;
  return { variant, flip };
}

// ---- the room data ----
export type SceneTile = { x: number; z: number; type: number; set: number };
// loot: the loot table the room gives it; items: what the room puts in it, slot by slot (objectID, amount; 0 for an empty slot)
// face: the way the room turns it (0 north, 1 east, 2 south, 3 west); paint: the colour it paints it
export type SceneObject = { address: string; x: number; z: number; loot?: number; items?: [number, number][]; face?: number; paint?: number };
export type CustomScene = {
  name: string;
  biomes: number[]; // game Biome numbers (1 Slime = the Underground, 2 Larva = Clay Caves, 3 Stone...)
  max: number; // maxOccurrences
  radius: number; // ceil(radius)
  flipX: boolean;
  flipY: boolean;
  cx: number; // center (scene coordinates)
  cz: number;
  tiles: SceneTile[];
  objects: SceneObject[];
};

// Unity's math.round is round-half-to-even
const roundEven = (v: number) => {
  const r = Math.round(v);
  return Math.abs(v % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
};

export function parseCustomScene(text: string): CustomScene | null {
  const lines = text.split(/\r?\n/);
  const num = (l: string | undefined) => Number((l ?? "").split(":")[1]);
  const head = (k: string) => {
    const m = new RegExp(`\\n  ${k}: ([^\\n]*)`).exec(text);
    return m ? m[1].trim() : "";
  };
  const name = head("sceneName") || head("m_Name");
  const fr = /\n\s+fullRelease: ([0-9a-f]*)/.exec(text)?.[1] ?? "";
  // a list of 4-byte little-endian enum values
  const biomes = (fr.match(/.{8}/g) ?? []).map((h) => parseInt(h.slice(6, 8) + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2), 16));
  const tiles: SceneTile[] = [];
  const addresses: string[] = [];
  const positions: { x: number; z: number }[] = [];
  const loot: (number | undefined)[] = [];
  let section = "", ox = 0, oy = 0, inMap = false, tileType = -1, tileset = -1, bundle = false;
  let inv: { has?: boolean; table?: number; own?: boolean; items?: [number, number][] } = {};
  const put: ([number, number][] | undefined)[] = [], face: (number | undefined)[] = [], paint: (number | undefined)[] = [];
  const endInv = () => { if (inv.has !== undefined) { loot.push(inv.has ? inv.table : undefined); put.push(inv.own ? inv.items : undefined); } };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^  [a-zA-Z_]+:/.test(l)) section = l.trim().replace(/:.*/, "");
    if (section === "maps") {
      if (l.startsWith("  - localPosition:")) {
        ox = num(lines[i + 1]);
        oy = num(lines[i + 2]);
        inMap = true;
        tileType = -1;
        continue;
      }
      if (!inMap) continue;
      if (/^\s+- tileData:/.test(l)) {
        tileType = num(lines[i + 1]);
        tileset = num(lines[i + 2]);
        continue;
      }
      // a run: start and end packed as row * 100 + column inside the 10x10 block, end column excluded
      const run = /^\s+- s: (-?\d+)/.exec(l);
      if (run && tileType > 0) {
        const s = Number(run[1]), e = num(lines[i + 1]);
        const row = Math.floor(s / 100), c0 = s % 100;
        if (Math.floor(e / 100) !== row || e <= s) continue;
        for (let col = c0; col < e % 100; col++) tiles.push({ x: ox + col, z: oy + row, type: tileType, set: tileset });
      }
    } else if (section === "authObjects") {
      const lo = /^\s+m_low: (-?\d+)/.exec(l);
      if (lo) addresses.push(`${lo[1]}/${(lines[i + 1] ?? "").split(":")[1]?.trim()}`);
    } else if (section === "prefabPositions") {
      const p = /- \{x: (-?[\d.]+), y: -?[\d.]+, z: (-?[\d.]+)\}/.exec(l);
      if (p) positions.push({ x: Number(p[1]), z: Number(p[2]) });
    } else if (section === "prefabDirections" && /^ {2}- hasValue:/.test(l)) {
      const [x, z] = [num(lines[i + 2]), num(lines[i + 4])];
      face.push(num(l) === 1 ? (x > 0 ? 1 : x < 0 ? 3 : z > 0 ? 0 : 2) : undefined);
    } else if (section === "prefabColors" && /^ {2}- hasValue:/.test(l)) {
      paint.push(num(l) === 1 ? num(lines[i + 1]) : undefined);
    } else if (section === "prefabInventoryOverrides") {
      if (/^  - hasAnyInventoryOverride:/.test(l)) {
        endInv();
        inv = { has: false, items: [] };
      }
      const lt = /^\s+hasLootTableOverride: (\d)/.exec(l);
      if (lt) inv.has = lt[1] === "1";
      const tb = /^\s+lootTableOverride: (\d+)/.exec(l);
      if (tb) inv.table = Number(tb[1]);
      if (/^\s+hasItemsOverride: 1/.test(l)) inv.own = true;
      // (an item of a content bundle that isn't switched on is left out [decompiled: CustomScenePrefabUtility.ApplyInventoryOverrides])
      if (/^\s+- requiredContentBundle:/.test(l)) bundle = num(lines[i + 1]) === 1;
      const oid = /^\s+objectID: (\d+)/.exec(l);
      if (oid && !bundle) inv.items!.push([Number(oid[1]), Number(oid[1]) ? num(lines[i + 2]) : 0]);
    }
  }
  endInv();
  if (!tiles.length) return null;
  // [decompiled: CustomScenePostConverter] the center is the room's own (hasCenter) or the middle of
  // its tiles, rounded
  let cx: number, cz: number;
  if (head("hasCenter") === "1") {
    const m = /\n  center:\s*\n\s+x: (-?\d+)\s*\n\s+y: (-?\d+)/.exec(text);
    cx = Number(m?.[1] ?? 0);
    cz = Number(m?.[2] ?? 0);
  } else {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const t of tiles) {
      x0 = Math.min(x0, t.x); x1 = Math.max(x1, t.x);
      z0 = Math.min(z0, t.z); z1 = Math.max(z1, t.z);
    }
    cx = roundEven((x0 + x1) / 2);
    cz = roundEven((z0 + z1) / 2);
  }
  return {
    name,
    biomes,
    max: Number(head("maxOccurrences") || 0),
    radius: Math.ceil(Number(head("radius") || 0)),
    flipX: head("canFlipX") === "1",
    flipY: head("canFlipY") === "1",
    cx, cz, tiles,
    objects: positions.map((p, i) => ({ address: addresses[i] ?? "", x: p.x, z: p.z, loot: loot[i], ...(put[i] ? { items: put[i] } : {}), ...(face[i] !== undefined ? { face: face[i] } : {}), ...(paint[i] ? { paint: paint[i] } : {}) })),
  };
}

// ---- placement ----
export type Dungeon = { name: string; reach: number; chance: number };
export type PlacedArea = { x: number; z: number; r: number; scene?: CustomScene; dungeon?: string; fx: number; fz: number };
export type PlacementEnv = {
  seed: number;
  biomeAt: (x: number, z: number) => number; // game Biome number at a game position
  // the fixed bands kept clear [decompiled: StaticallyBlockedAreas]: distance from a point to the nearest
  staticDistance: (x: number, z: number) => number;
  dungeons: (biome: number) => Dungeon[]; // the biome's dungeon table, in the game's order
  initialBlockers: (cellX: number, cellZ: number) => { x: number; z: number; r: number }[];
};

const CELL = 256;
const MIN_RADIUS = [44, 20, 0]; // [decompiled: MIN_AREA_RADIUS_PER_SPAWN_PASS]
const TRIES = [4, 8, 32]; // [decompiled: NUM_SPAWN_TARGET_PER_PASS]
const halton = (i: number, base: number) => {
  let f = 1, r = 0;
  while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
  return r;
};

export class ScenePlacer {
  private cells = new Map<string, PlacedArea[]>();
  private blockersOf = new Map<string, { x: number; z: number; r: number }[]>();
  private remaining: number[];
  private order: string[] = []; // cells done, in order
  private scenes: CustomScene[];
  private env: PlacementEnv;
  constructor(scenes: CustomScene[], env: PlacementEnv) {
    this.scenes = scenes;
    this.env = env;
    this.remaining = scenes.map((s) => s.max);
  }
  // everything placed in the cell holding a game position
  cellAt(x: number, z: number): PlacedArea[] {
    return this.cell(Math.floor((x + 128) / CELL), Math.floor((z + 128) / CELL));
  }
  // the areas blocked in a cell once rooms and dungeons are placed (territories avoid them)
  blockers(cx: number, cz: number) {
    this.cell(cx, cz);
    return this.blockersOf.get(`${cx},${cz}`)!;
  }
  cell(cx: number, cz: number): PlacedArea[] {
    const key = `${cx},${cz}`;
    const hit = this.cells.get(key);
    if (hit) return hit;
    // cells use up the rooms' counts outward from the Core, ring by ring [ours]
    for (;;) {
      const [x, z] = this.turn.next().value;
      const out = this.place(x, z);
      if (x === cx && z === cz) return out;
    }
  }
  // places the next cell if it's no further out than this ring; false when they all are placed
  ahead(ring: number): boolean {
    if (this.cells.size >= (2 * ring + 1) ** 2) return false;
    const [x, z] = this.turn.next().value;
    this.place(x, z);
    return true;
  }
  private turn = allCells();
  private place(cx: number, cz: number): PlacedArea[] {
    const key = `${cx},${cz}`;
    const out: PlacedArea[] = [];
    this.cells.set(key, out);
    this.order.push(key);
    const px = cx * CELL - 128, pz = cz * CELL - 128;
    const blocked = this.env.initialBlockers(cx, cz).slice();
    const usedHere = new Set<number>();
    let h = 0; // one Halton sequence for the whole cell
    for (let pass = 0; pass < 3; pass++)
      for (let t = 0; t < TRIES[pass]; t++) {
        let best = 0, bx = 0, bz = 0;
        for (let k = 0; k < 100; k++) {
          h++;
          const x = px + Math.round(halton(h, 2) * CELL), z = pz + Math.round(halton(h, 3) * CELL);
          let d = Infinity;
          for (const b of blocked) d = Math.min(d, Math.hypot(b.x - x, b.z - z) - b.r);
          d = Math.min(d, x - px, z - pz, px + CELL - x, pz + CELL - z);
          d = Math.min(d, this.env.staticDistance(x, z));
          if (d > best) { best = d; bx = x; bz = z; }
        }
        if (best < MIN_RADIUS[pass]) continue;
        const maxR = Math.floor(best) - 5;
        const rng = new URandom(hashInt2(bx, bz) ^ this.env.seed);
        const biome = this.env.biomeAt(bx, bz);
        // a dungeon first
        const v = rng.nextFloat();
        let sum = 0, dungeon: Dungeon | null = null;
        for (const d of this.env.dungeons(biome)) {
          if (d.reach < MIN_RADIUS[pass] || d.reach >= maxR) continue;
          sum += d.chance;
          if (sum >= v) { dungeon = d; break; }
        }
        if (dungeon) {
          blocked.push({ x: bx, z: bz, r: dungeon.reach });
          out.push({ x: bx, z: bz, r: dungeon.reach, dungeon: dungeon.name, fx: 1, fz: 1 });
          continue;
        }
        // else a room that fits
        const fits: number[] = [];
        this.scenes.forEach((s, i) => {
          if (s.max > 0 && s.radius >= MIN_RADIUS[pass] && s.radius < maxR && !usedHere.has(i) && s.biomes.includes(biome)) fits.push(i);
        });
        if (!fits.length) continue;
        const i = fits[Math.floor(rng.nextFloat() * fits.length)];
        const s = this.scenes[i];
        blocked.push({ x: bx, z: bz, r: s.radius });
        if (this.remaining[i] <= 0) continue; // used up: the spot stays empty
        this.remaining[i]--;
        usedHere.add(i);
        const fr = new URandom(rng.nextUInt());
        const fx = s.flipX && fr.nextBool() ? -1 : 1, fz = s.flipY && fr.nextBool() ? -1 : 1;
        out.push({ x: bx, z: bz, r: s.radius, scene: s, fx, fz });
      }
    this.blockersOf.set(key, blocked);
    return out;
  }
}
function* allCells(): Generator<[number, number], never> { for (let r = 0; ; r++) yield* ringCells(r); }
function* ringCells(r: number): Generator<[number, number]> {
  if (r === 0) { yield [0, 0]; return; }
  for (let x = -r; x <= r; x++) yield [x, -r];
  for (let z = -r + 1; z <= r; z++) yield [r, z];
  for (let x = r - 1; x >= -r; x--) yield [x, r];
  for (let z = r - 1; z > -r; z--) yield [-r, z];
}

// ---- what a placed room puts on each tile ----
// tiles: game position "x,z" -> the room's tile layers there; objects: anchor "x,z" -> object
export type StampedTile = { layers: { type: number; set: number }[] };
export type StampedObject = { address: string; x: number; z: number; loot?: number; items?: [number, number][]; face?: number; paint?: number; fx: number; fz: number; dx: number; dz: number };
export function stamp(area: PlacedArea, sizeOf: (address: string) => { size: [number, number]; corner: [number, number] }) {
  const s = area.scene!;
  const tiles = new Map<string, StampedTile>();
  for (const t of s.tiles) {
    const x = area.x + area.fx * (t.x - s.cx), z = area.z + area.fz * (t.z - s.cz);
    const k = `${x},${z}`;
    let e = tiles.get(k);
    if (!e) tiles.set(k, (e = { layers: [] }));
    e.layers.push({ type: t.type, set: t.set });
  }
  const objects: StampedObject[] = [];
  for (const o of s.objects) {
    // [decompiled: ApplyCustomScene] position + flip * (prefab position - center), and when mirrored
    // the object moves back by its size (+ corner offset * 2 - 1) so it covers the mirrored tiles
    const { size, corner } = sizeOf(o.address);
    const x = area.x + area.fx * (o.x - s.cx) + Math.min(0, area.fx) * (size[0] + corner[0] * 2 - 1);
    const z = area.z + area.fz * (o.z - s.cz) + Math.min(0, area.fz) * (size[1] + corner[1] * 2 - 1);
    objects.push({ address: o.address, x: Math.round(x), z: Math.round(z), loot: o.loot, items: o.items, face: o.face, paint: o.paint, fx: area.fx, fz: area.fz, dx: x - Math.round(x), dz: z - Math.round(z) });
  }
  return { tiles, objects };
}
