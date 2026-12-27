// Reads every crafting station's recipe list, what each thing costs to make and every tool's, weapon's and armour's
// numbers from your own Core Keeper export and writes src/gearData.ts (names and numbers only). Usage:
//   node tools/extract-gear.cjs <ExportedProject/Assets> <Decompiled> [out file]
const fs = require("fs"), path = require("path");
const [, , A, D, O] = process.argv;
if (!A || !D || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-gear.cjs <ExportedProject/Assets> <Decompiled>"); process.exit(1); }
const OUT = O || path.join(path.dirname(__dirname), "src", "gearData.ts");
const GO = path.join(A, "GameObject");
const find = (d, n) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { const r = find(p, n); if (r) return r; } else if (e.name === n) return p;
  }
  return null;
};
const enumOf = (f) => {
  const t = fs.readFileSync(find(D, f), "utf8"), out = {};
  let v = -1;
  for (const m of t.slice(t.indexOf("{", t.indexOf("enum ")) + 1, t.lastIndexOf("}")).matchAll(/^\s*(\w+)\s*(?:=\s*(-?\d+))?\s*,?\s*$/gm)) { v = m[2] !== undefined ? Number(m[2]) : v + 1; out[v] = m[1]; }
  return out;
};
const COND = enumOf("ConditionID.cs");
const nameOf = {};
for (const m of fs.readFileSync(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json"), "utf8").matchAll(/"(\w+)":\s*(-?\d+)/g)) nameOf[m[2]] = m[1];
const term = {};
for (const m of fs.readFileSync(path.join(A, "Resources/I2Languages.asset"), "utf8").matchAll(/- Term: (.+?)\r?\n(?:.*\r?\n){0,3}?\s*Languages:\r?\n\s*- (.*)/g)) term[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
// how each condition is written, for those that gear or food gives [data: ConditionsTable, I2Languages]
const condFlags = {};
for (const b of fs.readFileSync(path.join(A, "Resources/ConditionsTable.asset"), "utf8").replace(/\r/g, "").split(/\n\s+- Id: /).slice(1)) {
  const f = (k) => Number(new RegExp(`\\n\\s+${k}: (-?\\d+)`).exec(b)?.[1] ?? 0);
  condFlags[/^\d+/.exec(b)[0]] = { dec: f("showDecimal"), nosign: f("skipShowingSignInfrontOfValue"), same: f("useSameDescAsId"), effect: f("effect") };
}
const EFFECT = enumOf("ConditionEffect.cs");
const num = (t, k) => { const m = new RegExp(`\\n\\s+${k}: (-?[\\d.]+)`).exec(t); return m ? Number(m[1]) : undefined; };

const ents = {}, titles = {}, shots = {}, byGuid = {};
for (const f of fs.readdirSync(GO)) {
  if (!f.endsWith(".prefab")) continue;
  const p = path.join(GO, f);
  if (fs.statSync(p).size > 3e6) continue;
  const docs = fs.readFileSync(p, "utf8").replace(/\r/g, "").split("\n--- ");
  const base = f.replace(".prefab", "");
  // the windows' titles, on the graphical prefabs
  for (const d of docs) if (d.includes("\n  buildingSpecificUISettings:")) {
    const read = (s) => [...s.matchAll(/mTerm: (.*)/g)].map((m) => term[m[1].trim()] ?? term[`UI/${m[1].trim()}`] ?? m[1].trim());
    const i = d.indexOf("\n  defaultUISettings:"), j = d.indexOf("\n  buildingSpecificUISettings:"), k = d.indexOf("\n  craftingCategoryWindowInfos:");
    if (i >= 0) titles[base] = read(d.slice(i, j));
    for (const b of d.slice(j, k < 0 ? undefined : k).split(/\n {2}- /).slice(1)) { const o = /(\d{4,5})/.exec(b); if (o) titles[`#${o[1]}`] = read(b); }
  }
  const head = docs.find((d) => /\n\s+initialAmount: /.test(d) && /\n\s+objectID: \d+/.test(d));
  if (!head) continue;
  const id = num(head, "objectID"), obj = nameOf[id];
  if (!obj) continue;
  const at = (k) => docs.find((d) => d.includes(`\n  ${k}:`));
  if (/Projectile/.test(f)) { const pd = at("projectileSpeed") ?? at("speed"); shots[id] = [obj, pd ? num(pd, "projectileSpeed") ?? num(pd, "speed") ?? 0 : 0]; }
  if ((num(head, "variation") ?? 0) > 0 || ents[obj]) continue;
  const e = { id, type: num(head, "objectType") };
  const pairs = (s) => [...s.matchAll(/- objectID: (\d+)\n(?:[^\n]*\n)??\s+amount: (\d+)/g)].map((m) => [m[1] === "0" ? "" : nameOf[m[1]] ?? m[1], Number(m[2])]);
  const i = head.indexOf("requiredObjectsToCraft:"), j = head.indexOf("craftingTime", i);
  e.cost = i < 0 ? [] : pairs(head.slice(i, j < 0 ? undefined : j));
  e.time = num(head, "craftingTime");
  const craft = at("canCraftObjects");
  if (craft) { e.kind = num(craft, "craftingType"); e.makes = pairs(craft.slice(craft.indexOf("\n  canCraftObjects:"))); }
  // the lower benches whose lists it has too, by the guid of their prefab
  const inc = craft && /\n {2}includeCraftedObjectsFromBuildings:\n((?: {2}- .*\n)+)/.exec(craft);
  if (inc) e.incl = [...inc[1].matchAll(/guid: (\w+)/g)].map((m) => m[1]);
  if (craft) byGuid[/guid: (\w+)/.exec(fs.readFileSync(p + ".meta", "utf8"))[1]] = obj;
  const dur = at("maxDurability");
  if (dur) { e.dur = num(dur, "maxDurability"); e.repair = num(dur, "repairMultiplier"); }
  const lvl = docs.find((d) => /\n {2}areaLevel: /.test(d) && /\n {2}level: \d/.test(d));
  if (lvl) e.level = num(lvl, "level");
  const wd = docs.find((d) => /\n {2}damageMultiplier: /.test(d) && /\n {2}isRange: /.test(d));
  if (wd) { e.dmg = num(wd, "damage"); if (num(wd, "isRange")) e.range = 1; if (num(wd, "isMagic")) e.magic = 1; }
  const cd = docs.find((d) => /\n {2}sharedCooldownIdentifier: /.test(d));
  if (cd && num(cd, "cooldown")) e.cd = num(cd, "cooldown");
  const pr = at("projectileID");
  if (pr) e.shot = num(pr, "projectileID");
  const mw = at("baseHitColliderSize");
  if (mw) e.box = ["baseHitColliderSize", "extraHitColliderReachSize", "attackFXType", "arcAngle", "quickHit"].map((k) => num(mw, k) ?? 0);
  // a melee weapon's charged swing: seconds, steps, how much bigger, damage, how fast you walk, 1 when it pushes, crystals left behind and which
  const su = at("windupTiers");
  if (su && mw && num(su, "mechanic") === 1) {
    const lt = at("trailObjectID");
    e.wind = [num(su, "windupTime") ?? 1, num(su, "windupTiers") ?? 1, num(su, "windupAreaSizeMultiplier") ?? 0, num(su, "extraDamageMultiplier") ?? 1, num(su, "movementSpeedMultiplier") ?? 1, num(su, "knockback") ?? 0, ...(lt && num(lt, "leaveTrail") ? [num(lt, "trails"), num(lt, "trailObjectID")] : [])];
  }
  const co = at("givesConditionsWhenEquipped");
  if (co) e.conds = [...co.matchAll(/- id: (\d+)\n(?:\s+valueMultiplier[^\n]*\n)?\s+value: (-?[\d.]+)/g)].map((m) => [COND[m[1]], Number(m[2])]).filter((c) => c[0] && c[1]);
  ents[obj] = e;
}
const stations = Object.entries(ents).filter(([, e]) => e.makes && (e.kind === 0 || e.kind === 1) && ((e.id >= 4000 && e.id < 4100) || e.id === 10019)) // (10019 EasterWorkbench).sort((a, b) => a[1].id - b[1].id);
const isGear = (e) => (e.type >= 100 && e.type <= 108) || (e.type >= 500 && e.type <= 503) || (e.type >= 600 && e.type <= 610);
const J = JSON.stringify;
const L = ["// Generated by tools/extract-gear.cjs from the player's own Core Keeper export: names and numbers only. Don't edit by hand.",
  "// [station object, object id, 1 when it takes time (smelting), its windows' titles, what it makes [object or \"\" for a gap, how many]]",
  "export const GEN_STATIONS: [string, number, number, string[], [string, number][]][] = ["];
for (const [o, e] of stations) L.push(`  ${J([o, e.id, e.kind, titles[`#${e.id}`] ?? titles[o] ?? titles.SimpleCraftingBuilding ?? [], e.makes])},`);
L.push("];", "// station object -> the lower stations it makes everything of too, in the order its window goes through them [data: includeCraftedObjectsFromBuildings]",
  "export const GEN_INCLUDES: Record<string, string[]> = {");
for (const [o, e] of stations) if (e.incl?.length) L.push(`  ${o}: ${J(e.incl.map((g) => byGuid[g] ?? "?"))},`);
L.push("};", "// object -> [what it costs, seconds to make]", "export const GEN_COSTS: Record<string, [[string, number][], number]> = {");
for (const o of Object.keys(ents).sort()) if (ents[o].cost.length) L.push(`  ${J(o)}: ${J([ents[o].cost, ents[o].time ?? 0])},`);
L.push("};", "// tools, weapons and what you wear. conds: what it gives while held or worn (ConditionID); box: baseHitColliderSize,",
  "// extraHitColliderReachSize, attackFXType, arcAngle, quickHit; wind: a charged swing's seconds, steps, size, damage, walking speed, push, trail",
  "export type GenGear = { type: number; dmg?: number; cd?: number; range?: number; magic?: number; shot?: number; dur?: number; repair?: number; level?: number; box?: number[]; wind?: number[]; conds?: [string, number][] };",
  "export const GEN_GEAR: Record<string, GenGear> = {");
for (const o of Object.keys(ents).sort((a, b) => ents[a].id - ents[b].id)) {
  const { id, cost, time, kind, makes, incl, ...g } = ents[o];
  if (isGear(g)) L.push(`  ${J(o)}: ${J(g)},`);
}
const given = new Set(Object.values(ents).filter(isGear).flatMap((e) => (e.conds ?? []).map((c) => c[0])));
const foodFile = path.join(path.dirname(__dirname), "src", "foodData.ts");
if (fs.existsSync(foodFile)) for (const m of fs.readFileSync(foodFile, "utf8").matchAll(/\["([A-Z]\w+)",-?[\d.]+,[\d.]+\]/g)) given.add(m[1]);
const setsFile = path.join(path.dirname(__dirname), "src", "setsData.ts"); // (from extract-sets.cjs, run that first)
if (fs.existsSync(setsFile)) for (const m of fs.readFileSync(setsFile, "utf8").matchAll(/\["([A-Z]\w+)",-?\d+,\d\]/g)) given.add(m[1]);
L.push("};", "// condition -> [its number, its words, 1 when written divided by 10, 1 when written without a sign]", "export const GEN_CONDS: Record<string, [number, string, number, number]> = {");
for (const [i, n] of Object.entries(COND)) if (given.has(n)) {
  const f = condFlags[i] ?? {}, t = term[`Conditions/${COND[f.same || i]}`] ?? term[`ConditionEffect/${EFFECT[f.effect]}`] ?? "";
  L.push(`  ${n}: ${J([Number(i), t.replace(/''/g, "'"), f.dec ?? 0, f.nosign ?? 0])},`);
}
L.push("};", "// projectile object id -> [name, tiles a second]", "export const GEN_SHOTS: Record<number, [string, number]> = {");
for (const [i, s] of Object.entries(shots)) L.push(`  ${i}: ${J(s)},`);
L.push("};", "");
fs.writeFileSync(OUT, L.join("\n"));
console.log(`${stations.length} stations, ${Object.values(ents).filter(isGear).length} gear, ${Object.keys(shots).length} shots`);
