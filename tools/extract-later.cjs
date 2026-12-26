// The places past the Great Wall: writes src/laterData.ts from your own export (names and numbers only).
//   node tools/extract-later.cjs <path to ExportedProject/Assets>
// [data: GameObject/MainAuthoringData.prefab (unique places and DungeonSpawnTable), the dungeon prefabs it names,
//  Data/CustomSceneDataBlock, the block entities' tileType / tileset]
// [decompiled: DungeonSpawnTableConverter, PugWorldGenConverter: how far each place reaches]
const fs = require("fs"), path = require("path");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-later.cjs <ExportedProject/Assets>"); process.exit(1); }
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "");
const byGuid = {};
for (const d of ["GameObject", "MonoBehaviour"]) for (const f of fs.readdirSync(path.join(A, d))) {
  if (!/\.(prefab|asset)\.meta$/.test(f)) continue;
  const m = /guid: (\w+)/.exec(read(path.join(A, d, f)));
  if (m) byGuid[m[1]] = f.replace(/\.(prefab|asset)\.meta$/, "");
}
// ----- the hand-built rooms, by address -----
const scenes = {}, rooms = [], file = {};
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith(".asset")) continue;
    const t = read(p), name = e.name.slice(0, -6), m = /\n  m_address:\s*\n\s+m_low: (-?\d+)\n\s+m_high: (-?\d+)/.exec(t);
    const hex = /biomesToSpawnIn:\s*\n\s+classic: ?\w*\s*\n\s+fullRelease: ?(\w*)/.exec(t)?.[1] ?? "";
    const biomes = (hex.match(/.{8}/g) ?? []).map((h) => parseInt(h.slice(0, 2), 16)), radius = Number(/\n  radius: ([\d.]+)/.exec(t)?.[1]);
    if (m) scenes[`${m[1]},${m[2]}`] = { name, radius };
    file[name] = p;
    if (Number(/maxOccurrences: (\d+)/.exec(t)?.[1]) > 0 && biomes.length && biomes.every((b) => b >= 5)) rooms.push(name);
  }
})(path.join(A, "Data/CustomSceneDataBlock"));
// ----- a dungeon prefab -----
const cache = {};
function dungeon(name) {
  if (cache[name]) return cache[name];
  const t = read(path.join(A, "GameObject", name + ".prefab"));
  const radius = /\n  radius: ([\d.]+)/.exec(t)?.[1];
  const refs = [...t.matchAll(/m_low: (-?\d+)\n\s+m_high: (-?\d+)/g)].map((m) => scenes[`${m[1]},${m[2]}`]).filter(Boolean);
  const largest = Math.max(0, ...[...t.matchAll(/\n    size:\s*\n\s+min: [\d.]+\s*\n\s+max: ([\d.]+)/g)].map((m) => Number(m[1])));
  const byRooms = /defineShapeByRooms: 1/.test(t);
  const templates = [...new Set([...t.matchAll(/- \{fileID: 11400000, guid: (\w+)/g)].map((m) => m[1]))].map((g) => [g, byGuid[g]]);
  return (cache[name] = { name, radius: radius && Number(radius), refs, templates, reach: radius && Math.ceil(Number(radius) + (byRooms ? largest : 0) + 2) });
}
// ----- the unique places and the tables -----
const docs = read(path.join(A, "GameObject/MainAuthoringData.prefab")).split("\n--- !u!"), goName = {};
for (const d of docs) { const m = /^1 &(\d+)/.exec(d); if (m) goName[m[1]] = /\n  m_Name: (.*)/.exec(d)?.[1]; }
const full = (d, k) => /fullRelease: (-?[\d.]+)/.exec(d.slice(d.indexOf(`\n  ${k}:`)))?.[1];
const sites = [], tables = {}, checkSites = {};
for (const d of docs) {
  if (/\n  targetDistanceFromCore:/.test(d)) {
    const name = goName[/m_GameObject: \{fileID: (\d+)/.exec(d)[1]], p = byGuid[/\n  prefab: \{fileID: \d+, guid: (\w+)/.exec(d)?.[1]];
    if (!p) continue;
    const g = dungeon(p), num = (k) => Number(new RegExp(`\\n  ${k}: (-?\\d+)`).exec(d)?.[1] ?? 0);
    const at = /spawnPosition:[\s\S]*?fullRelease:\s*\n\s+x: (-?\d+)\n\s+y: (-?\d+)/.exec(d);
    const s = { key: name, ...(g.radius ? { dungeon: p } : { scene: g.refs[0]?.name }), radius: g.radius ? g.radius + 2 : g.refs[0]?.radius ?? 0, target: Number(full(d, "targetDistanceFromCore")), biome: Number(full(d, "biome")), sortIndex: num("sortIndex") };
    if (num("placementType")) s.place = num("placementType"); // 1 anywhere in its biome, 2 an exact spot
    if (num("positionSampling")) s.inBiome = 1;
    if (num("allowOverlappingSpawnCellBorders")) s.anyCell = 1;
    if (s.place === 2 && at) { s.x = Number(at[1]); s.z = Number(at[2]); }
    if (s.biome >= 5) sites.push(s); else checkSites[p] = s.radius;
  }
  for (const m of d.matchAll(/- tableName: (\w+)\n([\s\S]*?)(?=\n  - tableName:|$)/g)) {
    const b = Number(/fullRelease: (\d+)/.exec(m[2])[1]);
    tables[b] = [...m[2].matchAll(/prefab: \{fileID: \d+, guid: (\w+)[^\n]*\n\s+spawnWeight: [\d.]+\n\s+spawnChance: ([\d.]+)/g)]
      .map((q) => ({ name: byGuid[q[1]], reach: dungeon(byGuid[q[1]]).reach, chance: Number(q[2]) })).sort((x, y) => x.chance - y.chance);
  }
}
sites.sort((a, b) => a.sortIndex - b.sortIndex);
console.log("check, places before the wall:", JSON.stringify(checkSites));
console.log("check, tables before the wall:", JSON.stringify([1, 2, 3].map((b) => tables[b].map((t) => `${t.name} ${t.reach}`))));
for (const b of [1, 2, 3]) delete tables[b];
const names = [...new Set([...sites.flatMap((s) => (s.dungeon ? [s.dungeon] : [])), ...Object.values(tables).flat().map((t) => t.name)])];
const templates = Object.fromEntries(names.flatMap((n) => dungeon(n).templates).filter(([, n]) => n));
const placed = [...new Set([...names.flatMap((n) => dungeon(n).refs.map((r) => r.name)), ...sites.flatMap((s) => (s.scene ? [s.scene] : []))])];
// ----- the rooms' own copies of an object ("DiggingSpotDesertEntity_19", "WayPointEntity (SeaForge)_28"): address -> the object -----
const entities = {}, alias = {}, zones = {}, finds = {};
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { walk(path.join(d, e.name)); continue; }
    if (!e.name.endsWith(".asset")) continue;
    const t = read(path.join(d, e.name)), m = /\n  m_address:\s*\n\s+m_low: (-?\d+)\n\s+m_high: (-?\d+)/.exec(t);
    if (m) entities[`${m[1]}/${m[2]}`] = e.name.slice(0, -6);
    // the ground each puzzle's emitter keeps from harm: offset, radius (0 when it is a rectangle), half width, half height
    // [data: ImmunityZoneAuthoring of the rooms' own emitters]
    const pf = m && /^ImmuneZoneEmitterEntity_/.test(e.name) && byGuid[/prefab: \{fileID: -?\d+, guid: (\w+)/.exec(t)?.[1]];
    const z = pf && /\n  radius: ([\d.]+)\n\s+tileOffset:\s*\n\s+x: (-?\d+)\n\s+y: (-?\d+)\n\s+useRectangularBounds: (\d)\n\s+rectangularWidth: (\d+)\n\s+rectangularHeight: (\d+)/.exec(read(path.join(A, "GameObject", pf + ".prefab")));
    if (z) zones[`${m[1]}/${m[2]}`] = [+z[2], +z[3], z[4] === "1" ? 0 : +z[1], +z[5], +z[6]];
    // what a room buried in its own dig spots, and hid in its own breakables and chests [data: DropsLootAuthoring customLoot,
    // InventoryAuthoring addLootFromTable of the rooms' own copies]
    const own = m && /^(DiggingSpot|AlienTechDestructible|LargeMoldDestructible|MoldChest)\w*Entity_\w+$/.test(e.name.slice(0, -6)) && byGuid[/prefab: \{fileID: -?\d+, guid: (\w+)/.exec(t)?.[1]];
    if (own) {
      const p = read(path.join(A, "GameObject", own + ".prefab")), c = /\n  hasLootTable: (\d)\n[\s\S]*?\n  hasCustomLoot: 1\n  customLoot:\n\s+chance: ([\d.]+)\n\s+Values:\n([\s\S]*?)\n  \w/.exec(p);
      const items = [...(c?.[3] ?? "").matchAll(/lootDropID: (\d+)\n\s+amount: (\d+)/g)].map((q) => [+q[1], +q[2]]), loot = +(/\n  addLootFromTable: (\d+)/.exec(p)?.[1] ?? 0);
      if (items.length) finds[`${m[1]}/${m[2]}`] = { items, chance: +c[2], ...(c[1] === "0" ? { only: 1 } : {}) };
      else if (loot) finds[`${m[1]}/${m[2]}`] = { items: [], chance: 1, loot };
    }
  }
})(path.join(A, "Data/EntityAuthoringDataBlock"));
// (every room: those before the wall have copies too, "DiggingSpotEntity_0")
for (const n of Object.keys(file)) {
  const t = read(file[n]);
  for (const m of t.slice(t.indexOf("\n  authObjects:"), t.indexOf("\n  prefabPositions:")).matchAll(/m_low: (-?\d+)\n\s+m_high: (-?\d+)/g)) {
    const a = `${m[1]}/${m[2]}`, e = entities[a], base = e?.replace(/( \([^)]*\))?(_\d+)?$/, "").replace(/PersistentEntity$/, "Entity");
    if (e && base !== e) alias[a] = base;
  }
}
// every room's waypoint keeps its look (the forges' "WayPointEntity (SeaForge)"; the Passage's hallway has the Passage's own)
for (const [a, e] of Object.entries(entities)) {
  const m = /^(WayPointEntity(?: \([^)]*\))?)_/.exec(e);
  if (m) alias[a] = e.endsWith("(NatureForge)_94") ? "WayPointEntity (PassageStatue)" : m[1];
}
// ----- the tile each block object lays: id -> variation -> [tileType, tileset] -----
const layers = {};
for (const f of fs.readdirSync(path.join(A, "GameObject"))) {
  if (!f.endsWith(".prefab")) continue;
  const t = read(path.join(A, "GameObject", f)), id = /\n\s+objectID: (\d+)/.exec(t)?.[1], tt = Number(/\n\s+tileType: (\d+)/.exec(t)?.[1] ?? 0);
  // ground 46, wall 35, water 126, pit 33, roof hole 37, dug-up ground 49, floor 64, bridge 65, fence 66, rug 67, stones 68, ground
  // clutter 69, wall grass 70, slime 132, moss 134
  if (!id || ![46, 35, 126, 33, 37, 49, 64, 65, 66, 67, 68, 69, 70, 132, 134].includes(tt)) continue;
  const v = /\n\s+variation: (\d+)/.exec(t)?.[1] ?? 0;
  (layers[id] ??= {})[v] ??= [tt, Number(/\n\s+tileset: (\d+)/.exec(t)?.[1] ?? 0)];
}
const used = new Set();
for (const n of Object.values(templates)) for (const m of read(path.join(A, "MonoBehaviour", n + ".asset")).matchAll(/objectID: (\d+)/g)) used.add(m[1]);
for (const n of names) for (const m of read(path.join(A, "GameObject", n + ".prefab")).matchAll(/[oO]bject(?:ID)?: (\d+)/g)) used.add(m[1]); // (their walls and floors)
for (const [id, by] of Object.entries(layers)) if (by[0]?.[0] === 35) used.add(id); // every wall
const lay = Object.fromEntries(Object.entries(layers).filter(([id]) => used.has(id)));
console.log("used by templates without a tile here:", [...used].filter((id) => !layers[id]).join(" "));
const J = JSON.stringify, list = (a) => a.map((x) => `  ${J(x)},`).join("\n");
fs.writeFileSync(path.join(__dirname, "../src/laterData.ts"), `// written by tools/extract-later.cjs: the places past the Great Wall
export type LaterSite = { key: string; scene?: string; dungeon?: string; radius: number; target: number; biome: number; sortIndex: number; place?: number; inBiome?: number; anyCell?: number; x?: number; z?: number };
export const LATER_SITES: LaterSite[] = [
${list(sites)}
];
export const LATER_TABLES: Record<number, { name: string; reach: number; chance: number }[]> = {
${Object.entries(tables).map(([b, t]) => `  ${b}: ${J(t)},`).join("\n")}
};
export const LATER_TEMPLATES: Record<string, string> = ${J(templates)};
// rooms the dungeons place, and rooms that stand by themselves
export const LATER_DUNGEON_SCENES: string[] = ${J(placed.sort())};
export const LATER_ROOMS: string[] = ${J(rooms.sort())};
// block object id -> variation -> [tileType, tileset]
export const LATER_LAYERS: Record<number, Record<number, [number, number]>> = ${J(lay)};
// a room's own copy of an object, by data address -> that object's entity
export const LATER_ALIASES: Record<string, string> = ${J(alias)};
// the puzzles' emitters, by data address: offset x and z, radius (0: a rectangle), half width, half height
export const ZONES: Record<string, number[]> = ${J(zones)};
// what rooms hid in their own dig spots, breakables and chests, by data address: things (objectID, amount) and the chance of them; only:
// nothing from the usual loot table; loot: a chest's loot table
export const FINDS: Record<string, { items: number[][]; chance: number; only?: number; loot?: number }> = ${J(finds)};
`);
console.log(`${sites.length} places, ${names.length} dungeons, ${Object.keys(templates).length} templates, ${placed.length} + ${rooms.length} rooms, ${Object.keys(lay).length} blocks`);
