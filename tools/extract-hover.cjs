// Reads what the hover window says about each item, besides its stats, from your own Core Keeper export and writes
// src/hoverData.ts (names and numbers only; the descriptions themselves are read from your files while playing). Usage:
//   node tools/extract-hover.cjs <ExportedProject/Assets> [out file]
// [decompiled: SlotUIBase.GetHoverStats, UIMouse.UpdateHoverText, StatsRenderingUtility]
const fs = require("fs"), path = require("path");
const [, , A, O] = process.argv;
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-hover.cjs <ExportedProject/Assets>"); process.exit(1); }
const L = require("../.claude/skills/cavekit-port/scripts/_lib.cjs");
const OUT = O || path.join(path.dirname(__dirname), "src", "hoverData.ts");
const GO = path.join(A, "GameObject");
const nameOf = {};
for (const m of fs.readFileSync(path.join(A, "StreamingAssets/Conf/ID/ObjectID.json"), "utf8").matchAll(/"(\w+)":\s*(-?\d+)/g)) nameOf[m[2]] = m[1];
// enum names in order [decompiled: SecondaryUseTerm, CastItemUseType]
const USE = ["None", "ChargedMultishot", "PiercingShot", "ExplosiveBolt", "ArcSlash", "ChargedShot", "ChargedThrust", "TrailingCrystals", "MeleeMinion", "RangedMinion", "OrbitingMinion", "BouncingShot",
  "EquipGear", "PoisonMinion", "FireMiteMinion", "TrailingSong", "SpinFlurry", "WindupThrow", "BigBoomMortar", "ManaSyphonOrb", "LegendaryScepterBurst", "LegendaryMiningPick", "NatureScepterCurseCloud"];
const CAST = ["None", "CombineMaterials", "OpenContainer", "TeleportToCore", "ScanWorld", "LeashCattle", "CageCattle", "OpenCrackedEgg", "SummonEntity", "SaddleCattle"];
const CAN_BE_UPGRADED = 34, PET_EGG = 28;
const num = (t, k) => { const m = new RegExp(`\\n\\s+${k}: (-?[\\d.]+)`).exec(t); return m ? Number(m[1]) : undefined; };
// a list of enum values is saved as hex, four bytes each
const hexList = (t, k) => { const m = new RegExp(`\\n\\s+${k}: ([0-9a-f]+)\\s*(?:\\n|$)`).exec(t); return m ? m[1].match(/.{8}/g)?.map((h) => Buffer.from(h, "hex").readInt32LE(0)) ?? [] : []; };

const CALL_WORDS = new Set([...fs.readFileSync(path.join(A, "Resources/I2Languages.asset"), "utf8").matchAll(/- Term: summons(\w+)/g)].map((m) => m[1]));
// what each thing shot does besides its damage, by object id: [bounces, shatters (2: only with a chance), what it leaves burning]
const SHOT = {}, FIRE = {}, bodies = (f) => fs.readFileSync(path.join(GO, f), "utf8").replace(/\r/g, "").split("\n--- ").filter((d) => d.startsWith("!u!114"));
for (const f of fs.readdirSync(GO).filter((f) => /(Projectile\w*|Napalm\w*)\.prefab$/.test(f))) {
  const docs = bodies(f), head = docs.find((d) => /\n\s+initialAmount: /.test(d) && /\n\s+objectID: \d+/.test(d)), id = head && num(head, "objectID");
  if (!id || (num(head, "variation") ?? 0) > 0) continue;
  const get = (re, k) => { const d = docs.find((x) => re.test(x)); return d && num(d, k); };
  const grounded = docs.some((d) => /\n\s+verticalCurve:/.test(d)), shards = docs.find((d) => /\n\s+minShards: /.test(d));
  SHOT[id] = { bounce: !grounded && (get(/\n\s+maxBounceCount: /, "maxBounceCount") ?? 0) > 0, shatter: shards ? (!num(shards, "minShards") || num(shards, "useShatterChanceCondition") ? 2 : 1) : 0, fire: get(/\n\s+spawnNapalmObjectID: /, "spawnNapalmObjectID") || 0 };
  const burn = docs.find((d) => /\n\s+cooldownAfterHit: /.test(d)), life = docs.find((d) => /\n\s+lifetime:/.test(d));
  if (burn && life) FIRE[id] = [num(burn, "damageMultiplier"), num(burn, "attackTime") + num(burn, "cooldownAfterHit"), num(life, "pc")];
}
const ITEMS = new Set([...fs.readFileSync(path.join(path.dirname(__dirname), "src", "itemsData.ts"), "utf8").matchAll(/^\s*\["(\w+)",/gm)].map((m) => m[1]));
const out = {};
// (a few items' files aren't named "...Entity": the parchments, shards and staff parts; those come last)
const isEntity = (f) => f.endsWith("Entity.prefab");
for (const f of fs.readdirSync(GO).filter((f) => f.endsWith(".prefab")).sort((a, b) => isEntity(b) - isEntity(a))) {
  const p = path.join(GO, f);
  if (fs.statSync(p).size > 3e6) continue;
  const docs = fs.readFileSync(p, "utf8").replace(/\r/g, "").split("\n--- ").filter((d) => d.startsWith("!u!114"));
  const head = docs.find((d) => /\n\s+initialAmount: /.test(d) && /\n\s+objectID: \d+/.test(d));
  if (!head || (num(head, "variation") ?? 0) > 0) continue;
  const obj = nameOf[num(head, "objectID")];
  if (!obj || out[obj]) continue;
  const e = {}, tags = [];
  const cats = hexList(head, "tags");
  let canCast = null;
  for (const d of docs) {
    if (d === head) continue;
    const s = L.scriptOf(d).replace(/ \(.*$/, "").replace(/\.cs$/, "");
    if (s === "CooldownAuthoring") e.cd = num(d, "cooldown");
    else if (s === "SecondaryUseAuthoring" && num(d, "mechanic") === 1) e.sec = USE[num(d, "useTerm")];
    else if (s === "CastItemAuthoring") canCast = d;
    else if (s === "CookingIngredientAuthoring") tags.push("canBeCooked");
    else if (s === "PaintableObjectAuthoring") tags.push("canBePainted");
    else if (s === "InstrumentAuthoring") tags.push("instrumentItem");
    else if (s === "InstrumentSongInfoAuthoring") tags.push("musicSheetItem");
    else if (s === "IsHabitableIdolAuthoring") tags.push("habitableIdol");
    else if (s === "PetCandyAuthoring") e.candy = num(d, "xp");
    else if (s === "SummoningItemAuthoring" && num(d, "hasUniqueTooltip")) { const b = hexList(d, "availableBossesToSummon"); if (b.length) e.calls = b.map((i) => nameOf[i]).find((n) => CALL_WORDS.has(n)) ?? nameOf[b[0]]; }
    else if (s === "AreaLevelAuthoring" && cats.includes(CAN_BE_UPGRADED)) e.lvl = num(d, "level");
    // [guess: the check itself (ElectricityCD.ShouldDisplayedRequireElectricity) is in a dll we have no code for: what makes
    // no power of its own and is no wire, lever or gate]
    if (/\n {2}circuitType: /.test(d) && !num(d, "circuitType") && !num(d, "sourceEnergy") && !num(d, "isLever") && !num(d, "isWire")) tags.push("requiresElectricity");
  }
  if (cats.includes(PET_EGG)) tags.push("petEgg");
  if (ITEMS.has(obj)) {
    const own = (re) => docs.find((d) => d !== head && re.test(d)), byName = (n) => docs.find((d) => L.scriptOf(d).replace(/ \(.*$/, "").replace(/\.cs$/, "") === n);
    const gun = byName("RangeWeaponAuthoring"), shot = gun && SHOT[num(gun, "projectileID")];
    if (shot?.bounce) e.bounce = 1;
    if (shot?.shatter) e.shatter = shot.shatter;
    if (shot?.fire && FIRE[shot.fire]) e.area = FIRE[shot.fire];
    const trap = byName("AttackContinuouslyAuthoring"), turret = byName("RangeAttackStateAuthoring"), drill = own(/\n\s+damagePositions:/);
    if (trap && num(trap, "damage")) e.hit = num(trap, "damage");
    if (turret && num(turret, "rangeDamage") && !byName("PetAuthoring")) e.shoots = num(turret, "rangeDamage");
    if (drill && num(drill, "damage")) e.drill = num(drill, "damage");
  }
  if (canCast) {
    const u = CAST[num(canCast, "useType")];
    if (num(canCast, "hasUniqueCombineTooltip")) e.makes = 1; else if (u && u !== "None") e.cast = u;
  }
  if (tags.length) e.tags = tags;
  if (Object.keys(e).length) out[obj] = e;
}
// how some effects are shown [data: ConditionsTable]: not at all, in green, or as the permanent part of a food
const COND = {};
{
  const find = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = find(p); if (r) return r; } else if (e.name === "ConditionID.cs") return p; } return null; };
  const t = fs.readFileSync(find(process.argv[4] || path.join(A, "..", "..", "Decompiled")), "utf8");
  let v = -1;
  for (const m of t.slice(t.indexOf("{", t.indexOf("enum ")) + 1, t.lastIndexOf("}")).matchAll(/^\s*(\w+)\s*(?:=\s*(-?\d+))?\s*,?\s*$/gm)) { v = m[2] !== undefined ? Number(m[2]) : v + 1; COND[v] = m[1]; }
}
const flags = { skip: [], unique: [], permanent: [], deviation: [] };
for (const b of fs.readFileSync(path.join(A, "Resources/ConditionsTable.asset"), "utf8").replace(/\r/g, "").split(/\n\s+- Id: /).slice(1)) {
  const n = COND[/^\d+/.exec(b)[0]];
  for (const [k, f] of [["skip", "skipShowingStatText"], ["unique", "isUnique"], ["permanent", "isPermanent"], ["deviation", "showAsDamageDeviation"]]) if (n && num(b, f)) flags[k].push(n);
}
const rows = Object.keys(out).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(out[k]).replace(/"(\w+)":/g, "$1: ").replace(/,(\w+: )/g, ", $1")},`);
fs.writeFileSync(OUT, `// Generated by tools/extract-hover.cjs from the player's own Core Keeper export: names and numbers only. Don't edit by hand.
// cd: seconds between uses; sec: its charged attack; lvl: item level, for what can be upgraded; cast: what using it does;
// makes: it combines into something; calls: the boss it summons; candy: pet experience; tags: lines about it (I2Languages terms);
// bounce, shatter (2: by chance): what its shots do; area: the fire they leave: damage multiplier, seconds a hit, seconds it burns;
// hit, shoots, drill: the damage of a trap, a turret, a drill
export type Hover = { cd?: number; sec?: string; lvl?: number; cast?: string; makes?: number; calls?: string; candy?: number; tags?: string[]; bounce?: number; shatter?: number; area?: [number, number, number]; hit?: number; shoots?: number; drill?: number };
export const GEN_HOVER: Record<string, Hover> = {
${rows.join("\n")}
};
// effects by how they're shown: skip: not written, unique and permanent: in green, deviation: as a damage range
export const COND_SHOWN: Record<"skip" | "unique" | "permanent" | "deviation", string[]> = ${JSON.stringify(flags)};
`);
console.log(rows.length, "items ->", OUT);
