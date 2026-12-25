// Works out what every item that can be upgraded does at each level up to 20, with the game's own formulas, and writes
// src/upgradesData.ts (names and numbers only). Every number is checked at the item's own level against the one in its prefab. Usage:
//   node tools/extract-upgrades.cjs <ExportedProject/Assets> <Decompiled> [out file]
const fs = require("fs"), path = require("path");
const [, , A, D, O] = process.argv;
if (!A || !D || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-upgrades.cjs <ExportedProject/Assets> <Decompiled>"); process.exit(1); }
const OUT = O || path.join(path.dirname(__dirname), "src", "upgradesData.ts"), GO = path.join(A, "GameObject"), MAX = 20, CAN_BE_UPGRADED = 34;
const find = (d, n) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = find(p, n); if (r) return r; } else if (e.name === n) return p; } return null; };
const enumOf = (f) => { const t = fs.readFileSync(find(D, f), "utf8"), out = {}; let v = -1; for (const m of t.slice(t.indexOf("{", t.indexOf("enum ")) + 1, t.lastIndexOf("}")).matchAll(/^\s*(\w+)\s*(?:=\s*(-?\d+))?\s*,?\s*$/gm)) { v = m[2] !== undefined ? Number(m[2]) : v + 1; out[v] = m[1]; } return out; };
const COND = enumOf("ConditionID.cs"), EFFECT = enumOf("ConditionEffect.cs"), nameOf = {}, info = {};
for (const m of fs.readFileSync(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json"), "utf8").matchAll(/"(\w+)":\s*(-?\d+)/g)) nameOf[m[2]] = m[1];
for (const b of fs.readFileSync(path.join(A, "Resources/ConditionsTable.asset"), "utf8").replace(/\r/g, "").split(/\n\s+- Id: /).slice(1)) {
  const f = (k) => Number(new RegExp(`\\n\\s+${k}: (-?\\d+)`).exec(b)?.[1] ?? 0);
  info[/^\d+/.exec(b)[0]] = { effect: EFFECT[f("effect")], neg: !!f("isNegative") };
}
// the game's own functions, turned from C# into JavaScript
const even = (x) => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 ? r - 1 : r; };
const math = { round: even, max: Math.max, min: Math.min, pow: Math.pow, ceil: Math.ceil, floor: Math.floor, abs: Math.abs, sign: Math.sign, clamp: (x, a, b) => Math.max(a, Math.min(b, x)) };
const src = fs.readFileSync(find(D, "ConditionExtensions.cs"), "utf8").replace(/\r/g, "");
const js = [...src.matchAll(/\n\t(?:public|private|internal) static (?:int|float) (\w+)\(([^)]*)\)\n\t\{\n([\s\S]*?)\n\t\}/g)].filter((m) => !/ switch\s*\n\s*\{\s*\n[^:]*=>/.test(m[3]) && !/\bswitch\n/.test(m[3].replace(/^\s*switch/gm, ""))).map(([, name, args, body]) =>
  `function ${name}(${args.split(",").map((a) => /(\w+)\s*(?:=.*)?$/.exec(a.trim())?.[1] ?? "").join(",")}) {\n${body.replace(/\/\/IL.*/g, "").replace(/Debug\.Log\w*\(.*\);/g, ";").replace(/Condition(?:Effect|ID)\.(\w+)/g, '"$1"')
    .replace(/\((?:float|double)\)/g, "").replace(/\((?:int|uint)\)/g, "~~").replace(/\b(\d+(?:\.\d+)?)f\b/g, "$1").replace(/\b(?:int|float|bool|uint) (\w+)( =|;)/g, "let $1$2")}\n}`).join("\n");
const F = new Function("math", `${js}\nreturn { value: GetConditionValueFromLevel };`)(math);
// Unity.Mathematics.Random
const rng = (index) => {
  let s = (index + 62) >>> 0; s = ((s ^ 61) ^ (s >>> 16)) >>> 0; s = Math.imul(s, 9) >>> 0; s = (s ^ (s >>> 4)) >>> 0; s = Math.imul(s, 0x27d4eb2d) >>> 0; s = (s ^ (s >>> 15)) >>> 0;
  const next = () => { const t = s; s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0; return t; };
  next();
  return (a, b) => ((next() >>> 9) / 8388608) * (b - a) + a;
};
const f32 = Math.fround, num = (t, k) => { const m = new RegExp(`\\n\\s+${k}: (-?[\\d.]+)`).exec(t); return m ? Number(m[1]) : undefined; };
const condsAt = (list, level, seed, held, armor) => { // [decompiled: LevelToConditionValues]
  const r = rng(seed); let div = list.length;
  for (const c of list) {
    const i = info[c.id]; if (i.neg) div = Math.max(1, div - 1.2);
    else if (["MaxHealth", "MaxHealthPercentage", "MaxHealthPermanent"].includes(i.effect) || (armor && (i.effect === "MaxMana" || COND[c.id] === "IncreasedManaRegen"))) div = Math.max(1, div - 1);
  }
  return list.map((c) => F.value(info[c.id].effect, info[c.id].neg, level, c.mul, r(0.9, 1.1), div, false, held, armor, false, COND[c.id]));
};
const damageAt = (w, level, seed, cd) => even(f32((10 + Math.max(1, level) * 10) * w.mul * (cd / (w.range ? 0.6 : 0.4)) * rng(seed)(0.95, 1) * (w.range ? 1.2 : 1.7) * (w.magic && w.range ? 1.3 : 1)));
const out = {}, off = []; let checked = 0;
for (const f of fs.readdirSync(GO)) {
  if (!f.endsWith(".prefab")) continue;
  const p = path.join(GO, f); if (fs.statSync(p).size > 3e6) continue;
  const docs = fs.readFileSync(p, "utf8").replace(/\r/g, "").split("\n--- "), head = docs.find((d) => /\n\s+initialAmount: /.test(d) && /\n\s+objectID: \d+/.test(d));
  if (!head || (num(head, "variation") ?? 0) > 0) continue;
  const tags = /\n\s+tags: ([0-9a-f]*)/.exec(head)?.[1] ?? "", id = num(head, "objectID"), obj = nameOf[id];
  if (!obj || out[obj] || !(tags.match(/.{8}/g) ?? []).some((h) => Buffer.from(h, "hex").readInt32LE(0) === CAN_BE_UPGRADED)) continue;
  const lvl = docs.find((d) => /\n {2}areaLevel: /.test(d) && /\n {2}level: \d/.test(d)), base = lvl && num(lvl, "level");
  if (base === undefined) continue;
  const e = { l: base }, up = (g) => Array.from({ length: MAX - base }, (_, i) => g(base + 1 + i));
  const cdoc = docs.find((d) => /\n {2}sharedCooldownIdentifier: /.test(d)), wd = docs.find((d) => /\n {2}damageMultiplier: /.test(d) && /\n {2}isRange: /.test(d));
  const range = !!(wd && num(wd, "isRange")), cd = cdoc ? num(cdoc, "cooldown") : range ? 0.6 : 0.4;
  const same = (what, a, b) => { checked++; if (a !== b) off.push(`${obj} ${what} ${a}/${b}`); };
  if (wd) { const w = { mul: num(wd, "damageMultiplier"), range, magic: !!num(wd, "isMagic") }; same("damage", damageAt(w, base, id + 1, cd), num(wd, "damage")); e.d = up((L) => damageAt(w, L, id + 1, cd)); }
  const mc = docs.find((d) => /\n {2}manaCost: \d/.test(d) && /\n {2}levelAuthoring: /.test(d));
  if (mc) { const g = (L) => even(f32((10 + L) * num(mc, "manaCostMultiplier") * (range ? cd : cd / 0.4))); same("mana", g(base), num(mc, "manaCost")); e.m = up(g); }
  const co = docs.find((d) => d.includes("\n  givesConditionsWhenEquipped:"));
  if (co) {
    const list = [...co.matchAll(/- id: (\d+)\n\s+valueMultiplier: (-?[\d.]+)\n\s+value: (-?[\d.]+)/g)].map((m) => ({ id: m[1], mul: Number(m[2]), v: Number(m[3]) })).filter((c) => info[c.id]);
    const held = !!num(co, "givesConditionsWhenHeldInHand"), armor = !!num(co, "isArmor"), still = !!num(co, "dontCalculateValuesFromLevel");
    const at = (L) => condsAt(list, L, id + 1, held, armor);
    if (list.length) { at(base).forEach((v, i) => { if (!still) same(COND[list[i].id], v, list[i].v); }); const rows = up(at); e.c = Object.fromEntries(list.map((c, i) => [COND[c.id], rows.map((r) => r[i])])); }
  }
  out[obj] = e;
}
const costs = [...fs.readFileSync(path.join(A, "Resources/UpgradeCostsTable.asset"), "utf8").replace(/\r/g, "").split(/\n\s+- upgradeCost:/).slice(1)].map((b) => [...b.matchAll(/- item: (\d+)\n\s+amount: (\d+)/g)].map((m) => [nameOf[m[1]], Number(m[2])]));
const L = ["// Generated by tools/extract-upgrades.cjs from the player's own Core Keeper export: names and numbers only. Don't edit by hand.",
  "// what it takes to reach each level, by level", "export const UPGRADE_COSTS: [string, number][][] = [", ...costs.map((c) => `  ${JSON.stringify(c)},`), "];",
  "// object -> l: its own level; then for each level above that, up to 20: d damage, m mana cost, c what it gives (ConditionID)",
  "export const UPGRADES: Record<string, { l: number; d?: number[]; m?: number[]; c?: Record<string, number[]> }> = {",
  ...Object.keys(out).sort().map((o) => `  ${JSON.stringify(o)}: ${JSON.stringify(out[o])},`), "};", ""];
fs.writeFileSync(OUT, L.join("\n"));
console.log(`${Object.keys(out).length} items, ${costs.length} costs; ${checked} numbers checked at their own level, ${off.length} differ`, off.slice(0, 25).join("; "));
