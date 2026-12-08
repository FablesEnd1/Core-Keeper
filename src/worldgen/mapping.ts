// ---------- From the generator's packed output to real tiles ----------
// The game turns each generated value into tiles with its TileTypeMapping rules
// [data: Resources/TileTypeMapping.asset; decompiled: SpawnProceduralTerrainSystem]: a rule matches
// on the procedural tile type, the biome, three flags and the resource index, and every matching
// rule adds one tile (a ground, a wall, an ore, a roof hole...).

// procedural tile types and biomes, in the generator's index order, as the enum values the rules
// use [decompiled: CoreKeeperWorld s_tileTypes / s_biomes and the TileType / Biome enums]
const TILE_TYPE_BY_INDEX = [0, 339800669, -1779147911, 1178975115, 937056561, 69878167, -535531945, 762136440, -1831433879,
  -2059347691, -1273337449, 2051574762, 908712672, -2124009486, -1992919159, 1687733072, -1915787391, -1837835606,
  -1777181242, -1931641002, 288917136];
const BIOME_BY_INDEX = [0, 1178975115, 69878167, -535531945, -1831433879, -2059347691, -1273337449, 908712672, -2124009486, 1687733072];
export const BIOME_INDEX = { None: 0, Dirt: 1, Clay: 2, Stone: 3, Forest: 4, Desert: 5, Sea: 6, Crystal: 7, Passage: 8, Excavation: 9 };

type Rule = { biome: number; type: number; floor: number; hole: number; gw: number; res: number; tileType: number; tileset: number };
export type OutTile = { tileType: number; tileset: number };

export function parseRules(text: string): Rule[] {
  const rules: Rule[] = [];
  let r: Partial<Rule> | null = null;
  const num = (l: string) => Number(l.split(":")[1]);
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (l.startsWith("- biome:")) { if (r) rules.push(r as Rule); r = { biome: num(l) }; continue; }
    if (!r) continue;
    if (l.startsWith("proceduralTileType:")) r.type = num(l);
    else if (l.startsWith("floorFlag:")) r.floor = num(l);
    else if (l.startsWith("roofHoleFlag:")) r.hole = num(l);
    else if (l.startsWith("greatWallFlag:")) r.gw = num(l);
    else if (l.startsWith("resourceIndex:")) r.res = num(l);
    else if (l.startsWith("tileType:")) r.tileType = num(l);
    else if (l.startsWith("tileset:")) r.tileset = num(l);
  }
  if (r) rules.push(r as Rule);
  return rules;
}

// FlagState: 0 Any, 1 True, 2 False; ResourceIndex: 0 Any, 1 None (0), 2.. = resource 1..
const flagOk = (state: number, v: boolean) => state === 0 || (state === 1 ? v : !v);
const resOk = (state: number, v: number) => state === 0 || v === state - 1;

const cache = new Map<number, OutTile[]>();
export function tilesFor(rules: Rule[], packed: number): OutTile[] {
  // like the game: only some bits of the flags and resource bytes take part
  const key = (packed & 0x0000ffff) | (packed & 0x000f0000) | (packed & 0xe0000000);
  const hit = cache.get(key);
  if (hit) return hit;
  const typeIdx = packed & 255, biomeIdx = (packed >>> 8) & 255, flags = (packed >>> 16) & 15, res = packed >>> 29;
  const out: OutTile[] = [];
  const type = TILE_TYPE_BY_INDEX[typeIdx] ?? 0;
  if (type !== 0) {
    const biome = BIOME_BY_INDEX[biomeIdx] || BIOME_BY_INDEX[1]; // no biome counts as Dirt
    const floor = (flags & 1) !== 0, hole = (flags & 2) !== 0, gw = (flags & 8) !== 0;
    for (const r of rules)
      if ((r.type === 0 || r.type === type) && (r.biome === 0 || r.biome === biome) && flagOk(r.floor, floor) && flagOk(r.hole, hole) &&
        flagOk(r.gw, gw) && resOk(r.res, res))
        out.push({ tileType: r.tileType, tileset: r.tileset });
  }
  cache.set(key, out);
  return out;
}
