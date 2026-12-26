// Reads which furniture holds things and shows them (tables, pedestals, mannequins, pots, aquariums, pet beds) from your own Core
// Keeper export and writes src/holdersData.ts: names and numbers only. Usage:
//   node tools/extract-holders.cjs <ExportedProject/Assets> <Decompiled> [out file]
const fs = require("fs"), path = require("path");
const [, , A, D, O] = process.argv, ROOT = path.dirname(__dirname);
if (!A || !D || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-holders.cjs <ExportedProject/Assets> <Decompiled>"); process.exit(1); }
const OUT = O || path.join(ROOT, "src", "holdersData.ts"), GO = path.join(A, "GameObject");
const read = (f) => fs.readFileSync(f, "utf8").replace(/\r/g, "");
const names = {};
for (const m of read(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json")).matchAll(/"(\w+)":\s*(-?\d+)/g)) names[m[2]] = m[1];
// graphical prefabs by the address the entity prefabs name them with
const gfx = {}, guid = {};
for (const f of fs.readdirSync(GO)) if (f.endsWith(".prefab.meta")) { const g = /guid: (\w{32})/.exec(read(path.join(GO, f))); if (g) guid[g[1]] = path.join(GO, f.slice(0, -5)); }
const gdir = path.join(A, "Data/GraphicalObjectDataBlock");
const each = (d, fn) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) each(p, fn); else fn(p); } };
if (fs.existsSync(gdir)) each(gdir, (p) => {
  if (!p.endsWith(".asset")) return;
  const t = read(p), a = /\n  m_address:\n\s+m_low: (-?\d+)/.exec(t);
  for (const g of t.matchAll(/guid: (\w{32})/g)) if (a && guid[g[1]]) gfx[a[1]] = guid[g[1]];
});
const props = [...read(path.join(ROOT, "src/propsData.ts")).matchAll(/^\s*(\{"entity":"(\w+)".*\}),?$/gm)].map((m) => [m[2], m[1]]);
const SKIP = /^(Locked|Robot|ItemCollector|MusicSheetStand|CattleFeedTray|EggIncubator|FuryForge|GlassSmelter|Incinerator|SantasLittleHelper|SeedExtractor|Shredder|SmelterKiln|TableSaw)/;
const out = {}, tags = new Set(), notes = [];
for (const [entity, row] of props) {
  if (/"inv":/.test(row) || SKIP.test(entity) || !fs.existsSync(path.join(GO, entity + ".prefab"))) continue;
  const t = read(path.join(GO, entity + ".prefab")), m = /\n {2}sizeX: (\d+)\n {2}sizeY: (\d+)\n {2}maxExtraSize/.exec(t);
  if (!m || !(m[1] * m[2])) continue;
  const h = { size: [Number(m[1]), Number(m[2])] };
  if (/\n {2}canOnlyContainOneItemPerSlot: 1/.test(t)) h.one = 1;
  if (/\n {2}cantAddObjectsToInventory: 1/.test(t)) h.shut = 1;
  const has = [...(/\n {2}itemsInInventory:\n((?: {2}- objectID: \d+\n {4}variation: -?\d+\n {4}amount: \d+\n)+)/.exec(t)?.[1] ?? "").matchAll(/objectID: (\d+)\n.*\n {4}amount: (\d+)/g)].map((q) => [Number(q[1]), Number(q[2])]);
  if (has.some((q) => q[0])) h.has = has;
  // what each slot takes: a little-endian list of tag numbers
  const req = [...t.matchAll(/requirementAppliesToAllSlots: (\d)[\s\S]*?acceptsObjectsWithTags: ?(\w*)/g)].map((q) => [Number(q[1]), (q[2].match(/.{8}/g) ?? []).map((x) => parseInt(x.slice(0, 2), 16))]);
  if (req.some((q) => q[1].length)) { h.takes = req[0][0] ? req[0][1] : req.map((q) => q[1]); req.forEach((q) => q[1].forEach((x) => tags.add(x))); }
  const ref = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t), gp = ref && gfx[ref[1]];
  if (!gp) { notes.push(`${entity}: no graphical prefab`); out[entity] = h; continue; }
  const docs = {};
  for (const d of read(gp).split("\n--- !u!").slice(1)) { const q = /^(\d+) &(-?\d+)/.exec(d); if (q) docs[q[2]] = { type: q[1], text: d }; }
  const goOf = (id) => /m_GameObject: \{fileID: (-?\d+)/.exec(docs[id]?.text ?? "")?.[1], tfOf = {};
  for (const [id, d] of Object.entries(docs)) if (d.type === "4") tfOf[goOf(id)] = id;
  const at = (tf) => { let p = [0, 0, 0]; for (let f = tf; f && f !== "0" && docs[f]; f = /m_Father: \{fileID: (-?\d+)/.exec(docs[f].text)?.[1]) { const l = /m_LocalPosition: \{x: ([-\d.e]+), y: ([-\d.e]+), z: ([-\d.e]+)/.exec(docs[f].text); if (l) p = p.map((v, i) => v + Number(l[i + 1])); } return p.map((v) => Math.round(v * 1e4) / 1e4); };
  const list = (key) => { for (const d of Object.values(docs)) { const i = d.text.indexOf(`\n  ${key}:\n`); if (i >= 0) { const s = d.text.slice(i + key.length + 5); return s.slice(0, (/\n {2}\w/.exec(s) ?? { index: s.length }).index); } } return ""; };
  const ids = (s) => [...s.matchAll(/fileID: (-?\d+)/g)].map((x) => x[1]);
  // positions count from the south-west tile, like the props'
  const co = /prefabCornerOffset: \{x: (-?\d+), y: (-?\d+)/.exec(t), from = (p) => [Math.round((p[0] - Number(co?.[1] ?? 0)) * 1e4) / 1e4, p[1], Math.round((p[2] - Number(co?.[2] ?? 0)) * 1e4) / 1e4];
  const table = list("tableItemsLists"), plants = list("plants"), animals = list("animals");
  if (table) {
    h.show = "item";
    h.at = ids(table).map((id) => at(tfOf[goOf(id)]));
    if (/showSmallIcons: 1/.test(table)) h.small = 1;
    if (/Aquarium/.test(entity)) h.show = "fish";
    if (/Mannequin/.test(entity)) h.show = "clothes";
  } else if (plants) { h.show = "plant"; h.at = ids(plants).map((id) => at(tfOf[goOf(id)])); }
  else if (animals) { h.show = "critter"; h.at = [...animals.matchAll(/transform: \{fileID: (-?\d+)/g)].map((q) => at(q[1])); }
  else if (/PetBed/.test(entity)) h.show = "pet";
  if (h.at) h.at = h.at.map(from);
  out[entity] = h;
}
// the things that carry those tags [data: each item's prefab, ObjectAuthoring tags]
let tagNames = [];
for (const d of fs.readdirSync(D)) { const p = path.join(D, d, "ObjectCategoryTag.cs"); if (fs.existsSync(p)) { const s = read(p); tagNames = [...s.slice(s.indexOf("{") + 1).matchAll(/^\s*(\w+)/gm)].map((q) => q[1]); break; } }
const having = {}, lights = {}, plantOf = {};
for (const f of fs.readdirSync(GO)) if (f.endsWith("Entity.prefab")) {
  const p = path.join(GO, f);
  if (fs.statSync(p).size > 1e6) continue;
  const t = read(p), o = names[/\n {4}objectID: (\d+)/.exec(t)?.[1]], hex = /\n {4}tags: (\w+)/.exec(t)?.[1];
  if (!o) continue;
  for (const x of hex?.match(/.{8}/g) ?? []) { const n = parseInt(x.slice(0, 2), 16); if (tags.has(n) && !(having[n] ??= []).includes(o)) having[n].push(o); }
  const pl = /\n {2}plantID: (\d+)/.exec(t);
  if (pl && names[pl[1]]) plantOf[o] = Number(pl[1]);
}
const J = JSON.stringify;
fs.writeFileSync(OUT, ["// Generated by tools/extract-holders.cjs from the player's own Core Keeper export: names and numbers only. Don't edit by hand.",
  "// Furniture that holds things and shows them [data: InventoryAuthoring; its graphical prefab's Table, Pot, Terrarium]. size: slots across",
  "// and down; one: a single thing a slot; takes: the tags its slots accept, for all of them or one list a slot; show: how it shows what is",
  "// in it, at those spots (tiles from its tile: x right, y up, z north); small: with the small icons; has: what is in it from the start (objectID, amount); shut: nothing can be put in",
  'export type Holder = { size: number[]; one?: number; takes?: (number | number[])[]; show?: string; at?: number[][]; small?: number; has?: [number, number][]; shut?: number };',
  "export const HOLDERS: Record<string, Holder> = {", ...Object.entries(out).map(([e, h]) => `  ${e}: ${J(h)},`), "};",
  `// tag -> what has it (${[...tags].map((n) => `${n} ${tagNames[n]}`).join(", ")})`, "export const HOLD_TAGS: Record<number, string[]> = {",
  ...Object.entries(having).map(([n, l]) => `  ${n}: ${J(l.sort())},`), "};", "// a decorative plant -> the plant that stands in the pot", `export const POT_PLANT: Record<string, number> = ${J(plantOf)};`, ""].join("\n"));
console.log(Object.keys(out).length, "holders;", Object.entries(having).map(([n, l]) => `${tagNames[n]} ${l.length}`).join(", "), notes.join("; "));
