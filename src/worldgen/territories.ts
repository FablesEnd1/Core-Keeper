// ---------- Enemy territories ----------
// The game places enemy "territories" when an area is generated
// [decompiled: WorldGen.SpawnTerritoriesInNewAreasSystem, SlimeTerritorySystem, LarvaTerritorySystem]:
// - the world is split into 256x256 spawn cells (cell i runs from i * 256 - 128, the same cells the
//   rooms use [decompiled: RespawnPartialSubMapsInitSystem ProceduralSpawnArea]); each cell tries 16-32 territories at points from a
//   2D Halton sequence inside the cell (29 tiles in from its edges), each a square 25-40 tiles wide
//   that must stay its size + 4 inside the cell and 27+ tiles from earlier territories (shrinking
//   to fit when closer than its size + 2); the rooms and dungeon spots placed in the cell first count
//   as earlier areas [decompiled: SpawnDungeonAndSceneSystem runs first and hands the cell on]
// - in the Dirt biome a territory is a slime territory (if it is 16+ tiles from the Core); in the
//   Clay biome 30% are slime territories, the rest larva territories (only past the first ring,
//   150 tiles); Stone ones are caveling territories (not in yet, but they still block space)
// - a slime territory turns 40% of its floor tiles into ground slime and puts a slime on 5% of them;
//   a larva territory turns 50% of its floor into chrysalis and spawns larvae (6%), cocoons, etc.
// - nothing within 20 tiles of the Core.
// The game's exact random number sequence isn't reproduced (worlds don't match the game's seeds
// anyway); the rules and odds are the game's.

export type TerritoryKind = "slime" | "larva" | "caveling" | "poisonslime" | "slipperyslime" | "cavelingnature";
export type Territory = { kind: TerritoryKind; x: number; z: number; size: number };

const CELL = 256;
const cache = new Map<string, Territory[]>();

const hash = (a: number, b: number, c: number) => {
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 0x27d4eb2d);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const rngFor = (seed: number) => {
  let s = seed || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
};
// radical inverse (the Halton sequence's coordinate in a base)
const halton = (i: number, base: number) => {
  let f = 1, r = 0;
  while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
  return r;
};

type Blockers = (cx: number, cz: number) => { x: number; z: number; r: number }[];
export function territoriesInCell(cx: number, cz: number, seed: number, biomeAt: (x: number, z: number) => number,
  ring1: number, blockers?: Blockers, ring2 = 400): Territory[] {
  const key = `${cx},${cz}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const rnd = rngFor(hash(cx, cz, seed));
  const px = cx * CELL - 128, pz = cz * CELL - 128;
  const before = blockers ? blockers(cx, cz) : [];
  const start = 29, span = CELL - 58;
  const tries = 16 + Math.floor(rnd() * 17);
  const out: Territory[] = [];
  for (let j = 0, placed = 0; j < 256 && placed < tries; j++) {
    const x = Math.round(halton(j + 1, 2) * span) + px + start;
    const z = Math.round(halton(j + 1, 3) * span) + pz + start;
    let size = 25 + Math.floor(rnd() * 16);
    const edge = Math.min(x - px, z - pz, px + CELL - x, pz + CELL - z);
    if (edge < size + 4) continue;
    let near = Infinity;
    for (const t of out) near = Math.min(near, Math.hypot(t.x - x, t.z - z) - t.size);
    for (const b of before) near = Math.min(near, Math.hypot(b.x - x, b.z - z) - b.r);
    if (near < 27) continue;
    if (near < size + 2) size = Math.floor(near - 2);
    const biome = biomeAt(x, z);
    const fromCore = Math.hypot(x, z);
    let kind: Territory["kind"] | null = null;
    if (biome === 1) kind = fromCore - size >= 16 ? "slime" : null;
    else if (biome === 2) kind = rnd() < 0.3 ? (fromCore - size >= 16 ? "slime" : null) : fromCore - size >= ring1 ? "larva" : null;
    else if (biome === 3) kind = fromCore - size >= ring1 ? "caveling" : null;
    // [decompiled: Nature: 30% poison slime territories, the rest caveling (gardener / hunter) ones;
    // Sea: slippery slime territories; both past ring2Size]
    else if (biome === 4) kind = rnd() < 0.3 ? (fromCore - size >= ring2 ? "poisonslime" : null) : fromCore - size >= ring2 ? "cavelingnature" : null;
    else if (biome === 6) kind = fromCore - size >= ring2 ? "slipperyslime" : null;
    if (!kind) continue;
    out.push({ kind, x, z, size });
    placed++;
  }
  cache.set(key, out);
  return out;
}

export function clearTerritories() { cache.clear(); }

// the territory covering a game position, if any
export function territoryAt(x: number, z: number, seed: number, biomeAt: (x: number, z: number) => number, ring1: number, blockers?: Blockers): Territory | null {
  const cx = Math.floor((x + 128) / CELL), cz = Math.floor((z + 128) / CELL);
  for (const t of territoriesInCell(cx, cz, seed, biomeAt, ring1, blockers)) {
    const half = Math.floor(t.size / 2);
    if (x >= t.x - half && x < t.x + half && z >= t.z - half && z < t.z + half) return t;
  }
  return null;
}

// a fixed per-tile random number for the territory's per-tile rolls
export const tileRoll = (x: number, z: number, seed: number, salt: number) => hash(x * 31 + salt, z * 17 - salt, seed) / 4294967296;
