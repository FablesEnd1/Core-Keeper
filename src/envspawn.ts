// ---------- Environment objects: the game's spawn rules ----------
// Ported from SpawnEnvironmentObjectsSystem, EnvironmentSpawnObjectBufferExtensions and
// EnvironmentSpawnObjectsTableConverter [decompiled from the installed game's
// WorldGen.EnvironmentalObjects.dll]. The rules themselves are read at runtime from the player's
// Resources/EnvironmentSpawnObjectsTable.asset.
//
// How the game does it, per 16x16 area of new terrain:
// - every rule (in table order) first counts how many of the area's 256 tiles roll under its
//   chance; that many tiles are then picked from the area in a shuffled order
// - a picked tile is skipped within 12 tiles of the Core (21 for fireflies and glow tulips) or if
//   something already stands there; otherwise the rule's checks run (biome, tile type and tileset,
//   one of the 4 neighbors being a required tile type) and it spawns
// - a "cluster" spawn starts at the tile and spreads to neighbors: each neighbor is tried with
//   chance spread^(distance from the start), and each tile reached takes the object with the
//   cluster spawn chance (if its tile matches and it is free)
// - a rule with several spawns places them all at the same tile, one after the other
// The game seeds each area's RNG with hash(area position) + the server seed. Our worlds aren't the
// game's worlds, so the seed is ours; the layout is the same kind, not the same tiles.

import { hashInt2, xorshift } from "./tilesetLayers";

export type Top = { type: number; ts: number };
type Spawn = {
  objectID: number; variations: number[]; cluster: boolean; clusterChance: number; spreadChance: number; fourWay: boolean;
};
type Rule = {
  name: string; chance: number; biome: number; tileType: number; tilesets: number[];
  adjacent: { tileType: number; matchTileset: boolean; tileset: number }[]; spawns: Spawn[];
  // respawn rules only [data: maxSpawnPerTile (pc), maxSpawnsPerRespawn, minTilesRequired]
  perTile?: number; max?: number; minTiles?: number;
};
let rules: Rule[] = [];
let respawn: Rule[] = [];
// the rules that refill old areas over time (see respawnArea in game.ts)
export const respawnRules = () => respawn;
// whether a tile passes a rule's checks: biome, tile type and tileset, a required neighbor
export function ruleMatches(r: Rule, top: (x: number, z: number) => Top, biome: number, x: number, z: number) {
  if (r.biome !== 0 && biome !== r.biome) return false;
  const t = top(x, z);
  if (t.type !== r.tileType || (r.tilesets.length && !r.tilesets.includes(t.ts))) return false;
  if (!r.adjacent.length) return true;
  for (const a of r.adjacent)
    for (const [dx, dz] of FOUR) {
      const n = top(x + dx, z + dz);
      if (n.type === a.tileType && (a.matchTileset ? n.ts === a.tileset : n.ts !== 2)) return true;
    }
  return false;
}
const LEVELS = ["off", "low", "normal", "high", "extreme"];
export const envRulesLoaded = () => rules.length > 0;

// worldGenDependentValue worldGenSetting says which of the 8 generation settings picks the value (the ore boulders)
export function loadEnvTable(text: string | undefined, levels: number[] = []) {
  rules = [];
  respawn = [];
  if (!text) return;
  const lines = text.split(/\r?\n/);
  let cur: Rule | null = null, sp: Spawn | null = null;
  let source = 0, pc = 0, setting = 0, byLevel: Record<string, number> = {}, inAdj = false, inRespawn = false, adv = false;
  let vmin = 0, vmax = 0, weighted: number[] = [];
  const finishSpawn = () => {
    if (sp && cur) {
      sp.variations = adv && weighted.length ? weighted : Array.from({ length: vmax - vmin + 1 }, (_, i) => vmin + i);
      cur.spawns.push(sp);
    }
    sp = null;
  };
  const finishRule = () => {
    finishSpawn();
    if (cur) { cur.chance = source === 1 ? byLevel[LEVELS[levels[setting] ?? 2]] ?? 0 : pc; (inRespawn ? respawn : rules).push(cur); }
    cur = null;
  };
  for (const l of lines) {
    let m: RegExpExecArray | null;
    if (/^  respawnObjects:/.test(l)) { finishRule(); inRespawn = true; continue; }
    if ((m = /^  - name: (.*)$/.exec(l))) {
      finishRule();
      cur = { name: m[1], chance: 0, biome: 0, tileType: 0, tilesets: [], adjacent: [], spawns: [] };
      source = 0; pc = 0; setting = 0; byLevel = {}; inAdj = false;
      continue;
    }
    if (!cur) continue;
    if ((m = /^        source: (\d+)/.exec(l))) source = +m[1];
    else if ((m = /^          pc: ([-\d.eE]+)/.exec(l))) pc = +m[1];
    else if ((m = /^          worldGenSetting: (\d+)/.exec(l))) setting = +m[1];
    else if ((m = /^          (off|low|normal|high|extreme): ([-\d.eE]+)/.exec(l))) byLevel[m[1]] = +m[2];
    else if ((m = /^      biome: (\d+)/.exec(l))) cur.biome = +m[1];
    else if ((m = /^        pc: ([-\d.eE]+)/.exec(l))) cur.perTile = +m[1];
    else if ((m = /^      maxSpawnsPerRespawn: (\d+)/.exec(l))) cur.max = +m[1];
    else if ((m = /^      minTilesRequired: (\d+)/.exec(l))) cur.minTiles = +m[1];
    else if ((m = /^      tileType: (\d+)/.exec(l))) cur.tileType = +m[1];
    else if ((m = /^      tilesets: ([0-9a-f]*)/.exec(l))) {
      // little-endian 32-bit ints
      cur.tilesets = (m[1].match(/.{8}/g) || []).map((h) => parseInt(h.slice(6, 8) + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2), 16));
    } else if (/^      adjacentTiles:/.test(l)) inAdj = true;
    else if (inAdj && (m = /^        - tileType: (\d+)/.exec(l))) cur.adjacent.push({ tileType: +m[1], matchTileset: false, tileset: 0 });
    else if (inAdj && (m = /^          mustAlsoMatchTileset: (\d)/.exec(l))) cur.adjacent[cur.adjacent.length - 1].matchTileset = m[1] === "1";
    else if (inAdj && (m = /^          tileset: (\d+)/.exec(l))) cur.adjacent[cur.adjacent.length - 1].tileset = +m[1];
    else if (/^      canSpawnInBlockedArea/.test(l)) inAdj = false;
    else if ((m = /^    - spawnType: (\d+)/.exec(l))) {
      finishSpawn();
      // EnvironmentSpawnType: 0 = spot, 1 = cluster
      sp = { objectID: 0, variations: [0], cluster: m[1] === "1", clusterChance: 0, spreadChance: 0, fourWay: false };
      adv = false; vmin = 0; vmax = 0; weighted = [];
    } else if (sp) {
      const s: Spawn = sp;
      if ((m = /^      objectID: (\d+)/.exec(l))) s.objectID = +m[1];
      else if ((m = /^      advancedVariationControl: (\d)/.exec(l))) adv = m[1] === "1";
      else if ((m = /^        min: (\d+)/.exec(l))) vmin = +m[1];
      else if ((m = /^        max: (\d+)/.exec(l))) vmax = +m[1];
      else if ((m = /^        - value: (\d+)/.exec(l))) weighted.push(+m[1]);
      else if ((m = /^      clusterSpawnChance: ([-\d.eE]+)/.exec(l))) s.clusterChance = +m[1];
      else if ((m = /^      clusterSpreadChance: ([-\d.eE]+)/.exec(l))) s.spreadChance = +m[1];
      else if ((m = /^      clusterSpreadFourWayOnly: (\d)/.exec(l))) s.fourWay = m[1] === "1";
    }
  }
  finishRule();
}

export type Placed = { objectID: number; variation: number; x: number; z: number };
export type AreaWorld = {
  top: (x: number, z: number) => Top; // the top tile at a game position
  biome: (x: number, z: number) => number;
  blocked: (x: number, z: number) => boolean; // scenes and other places spawning is kept out of
  size: (objectID: number, variation: number) => [number, number]; // prefabTileSize
  spawns: (objectID: number) => boolean; // objects this port places (others are left out)
  seed: number;
};

const AREA = 16;
const FOUR = [[-1, 0], [1, 0], [0, 1], [0, -1]];
const EIGHT = [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]];
const FIREFLY = 3500, GLOW_TULIP_PLANT = 8005;
// a hole in the ceiling takes up no room: it can be over anything, and things can stand under it [decompiled: SetObjectAt]
export const ROOF_HOLE = 231;

// Everything the rules place in one 16x16 area (game coordinates; clusters may reach outside it)
export function spawnArea(ax: number, az: number, w: AreaWorld): Placed[] {
  const out: Placed[] = [];
  if (!rules.length) return out;
  const x0 = ax * AREA, z0 = az * AREA;
  // Unity.Mathematics.Random: NextState returns the state, then steps the xorshift
  let s = xorshift(((hashInt2(x0, z0) + w.seed) >>> 0) || 1);
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  const next = () => {
    const r = s;
    s = xorshift(s);
    u32[0] = 0x3f800000 | (r >>> 9);
    return f32[0] - 1;
  };
  const taken = new Map<string, number>();
  const objAt = (x: number, z: number) => taken.get(`${x},${z}`) ?? 0;
  const setAt = (x: number, z: number, id: number) => { if (id !== ROOF_HOLE) taken.set(`${x},${z}`, id); };
  const hasTile = (x: number, z: number, type: number, sets: number[]) => {
    const t = w.top(x, z);
    return t.type === type && (sets.length === 0 || sets.includes(t.ts));
  };
  const adjOk = (r: Rule, x: number, z: number) => {
    if (!r.adjacent.length) return true;
    for (const a of r.adjacent)
      for (const [dx, dz] of FOUR) {
        const t = w.top(x + dx, z + dz);
        if (t.type !== a.tileType) continue;
        if (a.matchTileset ? t.ts === a.tileset : t.ts !== 2) return true; // tileset 2 = Obsidian
      }
    return false;
  };
  const pickVariation = (sp: Spawn) => sp.variations[Math.min(sp.variations.length - 1, Math.floor(next() * sp.variations.length))];
  const trySpot = (sp: Spawn, r: Rule, x: number, z: number, variation: number) => {
    const [sx, sz] = w.size(sp.objectID, variation);
    for (let i = 0; i < sx; i++)
      for (let j = 0; j < sz; j++) {
        if (objAt(x + i, z + j) || w.top(x + i, z + j).type !== r.tileType || w.blocked(x + i, z + j)) return false;
      }
    for (let i = 0; i < sx; i++) for (let j = 0; j < sz; j++) setAt(x + i, z + j, sp.objectID);
    if (w.spawns(sp.objectID)) out.push({ objectID: sp.objectID, variation, x, z });
    return true;
  };
  const cluster = (sp: Spawn, r: Rule, x: number, z: number, variation: number) => {
    const visited = new Set<string>([`${x},${z}`]);
    const rec = (cx: number, cz: number, count: number) => {
      if (cx * cx + cz * cz <= 144) return;
      if (next() < sp.clusterChance && (sp.objectID === ROOF_HOLE || !objAt(cx, cz)) && !w.blocked(cx, cz) && hasTile(cx, cz, r.tileType, r.tilesets)) {
        setAt(cx, cz, sp.objectID);
        if (w.spawns(sp.objectID)) out.push({ objectID: sp.objectID, variation, x: cx, z: cz });
      }
      if (count + 1 >= AREA) return;
      for (const [dx, dz] of sp.fourWay ? FOUR : EIGHT) {
        const nx = cx + dx, nz = cz + dz, k = `${nx},${nz}`;
        if (visited.has(k)) continue;
        visited.add(k);
        if (next() < Math.pow(sp.spreadChance, Math.hypot(nx - x, nz - z))) rec(nx, nz, count + 1);
      }
    };
    rec(x, z, 0);
  };
  // the area's tiles, shuffled again for every rule
  const list: [number, number][] = [];
  for (let j = 0; j < AREA; j++) for (let i = 0; i < AREA; i++) list.push([x0 + i, z0 + j]);
  const counts = rules.map((r) => {
    if (r.chance <= 0) return 0;
    let n = 0;
    for (let i = 0; i < AREA * AREA; i++) if (next() < r.chance) n++;
    return n;
  });
  rules.forEach((r, ri) => {
    const n = counts[ri];
    if (!n) return;
    const near = r.spawns[0] && (r.spawns[0].objectID === FIREFLY || r.spawns[0].objectID === GLOW_TULIP_PLANT) ? 441 : 144;
    // [decompiled: PugRandom.ShuffleListKindOfRandomly isn't in the dlls read; a Fisher-Yates
    // shuffle stands in for it]
    for (let i = list.length - 1; i > 0; i--) {
      const k = Math.floor(next() * (i + 1));
      [list[i], list[k]] = [list[k], list[i]];
    }
    for (let i = 0; i < n; i++) {
      const [x, z] = list[i];
      if (x * x + z * z <= near || (r.spawns[0]?.objectID !== ROOF_HOLE && objAt(x, z)) || w.blocked(x, z)) continue;
      // the rule's checks (its chance was already rolled above, so the roll here always passes)
      if (r.biome !== 0 && w.biome(x, z) !== r.biome) continue;
      if (!hasTile(x, z, r.tileType, r.tilesets) || !adjOk(r, x, z)) continue;
      next();
      for (const sp of r.spawns) {
        const v = pickVariation(sp);
        if (sp.cluster) cluster(sp, r, x, z, v);
        else if (!trySpot(sp, r, x, z, v)) break;
      }
    }
  });
  return out;
}
