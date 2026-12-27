// Reads every cooking ingredient, every dish and every item's category tags from your own Core Keeper export and writes
// src/foodData.ts (names and numbers only; no game files are copied). Usage:
//   node tools/extract-food.cjs <path to ExportedProject/Assets> <path to Decompiled> [out file]
const fs = require("fs"), path = require("path");
const A = process.argv[2], D = process.argv[3];
if (!A || !D || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-food.cjs <ExportedProject/Assets> <Decompiled>"); process.exit(1); }
const OUT = process.argv[4] || path.join(__dirname, "../src/foodData.ts");

const nameOf = {};
for (const m of fs.readFileSync(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json"), "utf8").matchAll(/"(\w+)":\s*(-?\d+)/g)) nameOf[m[2]] = m[1];

// an enum of the decompiled code, number -> name
const findFile = (dir, file) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = findFile(p, file); if (r) return r; } else if (e.name === file) return p;
  }
  return null;
};
const enumOf = (file) => {
  const p = findFile(D, file);
  if (!p) throw new Error("not found: " + file);
  const body = fs.readFileSync(p, "utf8").replace(/\/\/.*$/gm, "").replace(/\[[^\]]*\]/g, "");
  const out = {};
  let n = -1;
  for (const m of /enum \w+[^{]*\{([\s\S]*?)\}/.exec(body)[1].matchAll(/(\w+)\s*(?:=\s*(-?\w+))?\s*(?:,|$)/g)) { n = m[2] !== undefined ? Number(m[2]) : n + 1; out[n] = m[1]; }
  return out;
};
// the words a dish's name is made of
const i2 = fs.readFileSync(path.join(A, "Resources/I2Languages.asset"), "utf8");
const word = (group, name) => new RegExp(`- Term: ${group}/${name}\\r?\\n(?:.*\\r?\\n){0,3}?\\s*Languages:\\r?\\n\\s*- (.*)`).exec(i2)?.[1].trim().replace(/^"|"$/g, "") ?? "";
const condName = enumOf("ConditionID.cs"), tagName = enumOf("ObjectCategoryTag.cs");

// tags are a list of little-endian 32-bit numbers in hex, or a YAML list
const tagsOf = (t) => {
  const hex = /\n\s+tags: ([0-9a-f]{8,})\s*\n/.exec(t);
  if (hex) return hex[1].match(/.{8}/g).map((h) => parseInt(h.match(/../g).reverse().join(""), 16));
  const list = /\n\s+tags:\s*\n((?:\s*- \d+\s*\n)+)/.exec(t);
  return list ? [...list[1].matchAll(/- (\d+)/g)].map((m) => Number(m[1])) : [];
};
// each entry of Values holds a raw and a cooked condition side by side
const condsOf = (t, field) => [...t.matchAll(new RegExp(`\\b${field}:\\s+conditionID: (\\d+)\\s+duration: (-?[\\d.]+|\\.?-?[Ii]nf\\w*)\\s+value: (-?[\\d.]+)`, "g"))]
  .filter((m) => m[1] !== "0").map((m) => [condName[m[1]] ?? m[1], Number(m[3]), Number.isFinite(Number(m[2])) ? Number(m[2]) : 0]); // (one that lasts for good says Infinity: 0 here)
// the colours a dish's picture has its ingredients in, brightest to darkest, and those each ingredient gives instead
const colorsOf = (t, names) => names.map((n) => {
  const m = new RegExp(`\\n\\s+${n}: \\{r: ([\\d.e+-]+), g: ([\\d.e+-]+), b: ([\\d.e+-]+)`).exec(t);
  return m ? m.slice(1, 4).reduce((a, v) => a * 256 + Math.max(0, Math.min(255, Math.round(Number(v) * 255))), 0) : 0;
});
const SHADES = ["brightest", "bright", "dark", "darkest"], foodColors = {}, dishColors = {};
const foods = [], dishes = [], eats = [], tags = {};
const G = path.join(A, "GameObject");
for (const f of fs.readdirSync(G)) {
  if (!f.endsWith(".prefab")) continue;
  const t = fs.readFileSync(path.join(G, f), "utf8");
  const oid = /\n\s+objectID: (\d+)/.exec(t)?.[1], name = nameOf[oid];
  if (!name) continue;
  const tg = tagsOf(t).filter((x) => x > 0);
  if (tg.length && !tags[name]) tags[name] = tg;
  const rarity = Number(/\n\s+rarity: (-?\d+)/.exec(t)?.[1] ?? 0);
  const into = /\n\s+turnsIntoFood: (\d+)/.exec(t)?.[1];
  if (into && into !== "0") foods.push([name, Number(oid), nameOf[into], rarity, word("FoodAdjectives", name), word("FoodNouns", name), condsOf(t, "conditionData"), condsOf(t, "conditionDataWhenCooked")]);
  if (into && into !== "0") foodColors[name] = colorsOf(t, SHADES.map((s) => s + "Color"));
  if (/\n\s+rareVersion: \d+/.test(t)) dishColors[name] = colorsOf(t, [1, 2].flatMap((i) => SHADES.map((s) => `ingredient${i}${s[0].toUpperCase()}${s.slice(1)}Color`)));
  // what else can be eaten or drunk (objectType 1100) but isn't cooked with: rations, sweets, drinks
  if ((!into || into === "0") && !/\n\s+rareVersion: \d+/.test(t) && /\n\s+objectType: 1100\s/.test(t) && !eats.some((e) => e[0] === name)) { const c = condsOf(t, "conditionData"); if (c.length) eats.push([name, c]); }
  if (/\n\s+rareVersion: \d+/.test(t)) dishes.push([name, Number(oid), nameOf[/rareVersion: (\d+)/.exec(t)[1]] ?? "", nameOf[/epicVersion: (\d+)/.exec(t)?.[1]] ?? "", rarity, condsOf(t, "conditionData"), condsOf(t, "conditionDataWhenCooked")]);
}
foods.sort((a, b) => a[0].localeCompare(b[0]));
dishes.sort((a, b) => a[1] - b[1]);
const kept = [11, 15, 16, 37, 38, 22, 43, 31]; // only what a pouch asks for
const byTag = kept.map((k) => [k, Object.keys(tags).filter((n) => tags[n].includes(k)).sort()]);
fs.writeFileSync(OUT, `// Written by tools/extract-food.cjs from the game's own files: don't edit by hand. [data]
export type FoodCond = [name: string, value: number, seconds: number];
// ingredient, ObjectID, the dish it makes as the first ingredient, rarity, its word as second and as first ingredient, eaten raw, cooked into a dish
export const FOOD_ROWS: [string, number, string, number, string, string, FoodCond[], FoodCond[]][] = [
${foods.map((r) => JSON.stringify(r)).join(",\n")},
];
// dish, ObjectID, its rare version, its epic version, rarity, its own conditions (raw / cooked lists)
export const DISH_ROWS: [string, number, string, string, number, FoodCond[], FoodCond[]][] = [
${dishes.map((r) => JSON.stringify(r)).join(",\n")},
];
// each dish's picture has these eight colours, four for each ingredient, brightest to darkest...
export const DISH_COLORS: Record<string, number[]> = {
${Object.keys(dishColors).sort().map((k) => `${k}: ${JSON.stringify(dishColors[k])}`).join(",\n")},
};
// ...which become those of what's in it
export const FOOD_COLORS: Record<string, number[]> = {
${Object.keys(foodColors).sort().map((k) => `${k}: ${JSON.stringify(foodColors[k])}`).join(",\n")},
};
// eaten or drunk as they are, no use in the pot: what they do
export const EAT_ROWS: [string, FoodCond[]][] = [
${eats.sort((a, b) => a[0].localeCompare(b[0])).map((r) => JSON.stringify(r)).join(",\n")},
];
// items by category tag (${byTag.map(([k]) => `${k} ${tagName[k]}`).join(", ")})
export const TAG_ITEMS: Record<number, string[]> = {
${byTag.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(",\n")},
};
`);
console.log(foods.length, "ingredients", dishes.length, "dishes", byTag.map(([k, v]) => `${k} ${tagName[k]}=${v.length}`).join(" "));
console.log("conditions:", [...new Set(foods.flatMap((r) => [...r[6], ...r[7]]).concat(dishes.flatMap((r) => [...r[5], ...r[6]])).map((c) => c[0]))].join(" "));
