// What the hover window says about an item: its name in its rarity's colour, item level or "When eaten:", what it does, its
// set, the lines about it, durability and the description, in the game's order and colours.
// [decompiled: SlotUIBase.GetHoverStats, UIMouse.UpdateHoverText, StatsRenderingUtility, ConditionUI; data: Global Objects
// (Main Manager): UIManager's and TextManager's colours; words: I2Languages]
// The descriptions are read from the player's own I2Languages.asset while playing; without that file they are left out.
import { MORE_WORDS } from "./config";
import type { Cond, CondKind } from "./config";
import { GEN_CONDS, GEN_GEAR } from "./gearData";
import { condsAt, damageAt } from "./upgrade";
import { COND_SHOWN, GEN_HOVER } from "./hoverData";

export type HoverLine = { text: string; color: number; gap?: number };
export const RARITY_TEXT = [0xadadad, 0xffffff, 0x39c550, 0x318aff, 0xcc3bbd, 0xffb428]; // from Poor (-1) up
export const HOVER_COLOR = {
  level: 0xffe749, mana: 0x6dcdff, electricity: 0xffff80, text: 0x878787, cooked: 0xffb247, eaten: 0xd3bc92, buffPet: 0xff7ef5, attackPet: 0xb882d7,
  mount: 0xd7ad82, broken: 0xff3939, reinforced: 0xff7ef5, xp: 0x6bf5fa, use: 0xffeb04, minion: 0xfff582, set: 0xffeb04, setOff: 0x807602, off: 0x808080, unique: 0x00ff00, white: 0xffffff,
};
export const HOVER_WIDTH = 153; // px a line may be wide [decompiled: UpdateHoverText maxWidthToUse 9.5625 tiles]

const words = new Map<string, string>();
const unquote = (s: string) => {
  const t = s.trim();
  if (t[0] === "'" && t.endsWith("'")) return t.slice(1, -1).replace(/''/g, "'");
  if (t[0] === '"' && t.endsWith('"') && t.length > 1) { try { return JSON.parse(t) as string; } catch { return t.slice(1, -1); } }
  return t;
};
/** Reads the English words out of the player's I2Languages.asset. */
export function readWords(file: string) {
  let term = "", state = 0, text = "";
  const done = () => { if (term && text) words.set(term, unquote(text)); term = text = ""; state = 0; };
  for (const line of file.split(/\r?\n/)) {
    if (line.startsWith("    - Term: ")) { done(); term = line.slice(12).trim(); state = 1; }
    else if (state === 1 && line.startsWith("      Languages:")) state = 2;
    else if (state === 2) { if (line.startsWith("      - ")) { text = line.slice(8); state = 3; } else state = 0; }
    else if (state === 3) { if (line.startsWith("        ")) text += " " + line.trim(); else done(); } // (a long text goes on on the next line)
  }
  done();
}
/** The game's words for something, with its numbers filled in; or ours when the file isn't there. */
export const say = (term: string, ours: string, ...f: (string | number)[]) => (words.get(term) ?? ours).replace(/\{(\d)\}/g, (_, i) => String(f[Number(i)] ?? ""));
// two things go by their first version's name and description [decompiled: GetAnyObjectIDReplaceForNameAndDesc]
export const describe = (obj: string) => (words.get(`Items/${({ GiantMushroom2: "GiantMushroom", AmberLarva2: "AmberLarva" } as Record<string, string>)[obj] ?? obj}Desc`) ?? "").replace(/\\n/g, "\n");

/** The lowest and highest damage of a hit [decompiled: EntityUtility.GetDamageMinMax]. */
export const range = (n: number): [number, number] => { const d = Math.max(1, Math.floor(0.1 * Math.abs(n))); return [Math.max(1, n - d), n + d]; };
// effects written nowhere else here [data: I2Languages, ConditionsTable]
const OTHER: Record<string, [string, number, number]> = { HealthAdditionPercentage: ["{0}% health", 0, 0], HealthReduction: ["{0} health", 0, 0], ManaAdditionPercentage: ["{0}% mana", 0, 0] };
/** An effect in words: signed, with one decimal where the game counts in tenths [decompiled: GetConditionValueString]. */
export function effect(name: string, v: number): string {
  const q = GEN_CONDS[name], [text, dec, nosign] = q ? [MORE_WORDS[name] ?? q[1], q[2], q[3]] : OTHER[name] ?? ["", 0, 0];
  if (!text) return "";
  const n = nosign ? Math.abs(v) : v, s = COND_SHOWN.deviation.includes(name) ? range(n).join("-") : dec ? (n / 10).toFixed(1) : String(n);
  return text.replace("{0}", !nosign && n >= 0 ? `+${s}` : s);
}
/** How long an effect lasts [decompiled: ConditionUI.GetDurationStrings]. */
export const lasting = (text: string, sec: number) => {
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return !sec ? text : !m ? say("durationSec", "{0} for {1} sec", text, s) : !s ? say("durationMin", "{0} for {1} min", text, m) : say("durationMinSec", "{0} for {1} min {2} sec", text, m, s);
};
const KIND: Partial<Record<CondKind, string>> = {
  food: "HungerAddition", healPct: "HealthAdditionPercentage", hurt: "HealthReduction", regen: "HealOverTime", maxhp: "IncreasedMaxHealth", glow: "BlueGlow", speed: "MovementSpeedIncrease", crit: "CritChance",
  melee: "PhysicalMeleeDamageIncrease", range: "PhysicalRangeDamageIncrease", mana: "IncreasedManaRegen", manaPct: "ManaAdditionPercentage", magic: "IncreasedMagicDamagePercentage",
  fishing: "IncreasedFishing", armor: "ArmorIncrease", dodge: "DodgeChance", meleeSpd: "MeleeAttackSpeedIncrease", rangeSpd: "RangeAttackSpeedIncrease", atkSpd: "AttackSpeed", allDmg: "AllDamageIncrease",
  critDmg: "CriticalDamagePercentageIncrease", mining: "MiningIncrease", miningPct: "MiningPercentageIncrease", mineSpd: "MiningSpeedIncrease", maxMana: "IncreasedMaxMana", thorns: "ThornsDamage", barrier: "MagicBarrier",
  minionDmg: "IncreasedMinionDamagePercentage", minionSpd: "IncreasedMinionAttackSpeed", minionCrit: "IncreasedMinionCritChance", doubleFish: "ChanceToGetDoubleFish",
};
const BY_NUMBER: Record<number, string> = Object.fromEntries(Object.entries(GEN_CONDS).map(([n, q]) => [q[0], n]));
/** The game's name for one of our effects. */
export const condName = (k: Pick<Cond, "id" | "tint">) => (k.id === "glow" ? k.tint ?? "BlueGlow" : k.id[0] === "x" ? BY_NUMBER[Number(k.id.slice(1))] ?? "" : KIND[k.id] ?? "");
/** What eating or drinking it does, the lasting part apart. */
export function eaten(conds: Cond[], other: (k: Cond) => string): { now: HoverLine[]; forGood: HoverLine[] } {
  const now: HoverLine[] = [], forGood: HoverLine[] = [];
  for (const k of conds) {
    if (k.id === "perm") { forGood.push({ text: `${effect("IncreasedMaxHealth", k.value)} ${say("oneTimeEffect", "(only once)")}`, color: HOVER_COLOR.unique }); continue; }
    const t = effect(condName(k), k.id === "hurt" ? -Math.abs(k.value) : k.value) || other(k);
    if (t) now.push({ text: lasting(t, k.dur), color: HOVER_COLOR.white });
  }
  return { now, forGood };
}
const bonus = (v: number, on: boolean) => (!on || !v ? v : v + (v < 0 ? Math.round(Math.min(-1, v * 0.15)) : Math.round(Math.max(1, v * 0.15))));
const damage = (n: number, on: boolean) => n + (on ? Math.round(n * 0.15) : 0);

export type HoverItem = {
  obj: string; name: string; rarity: number; type: number;
  reinforced?: boolean;
  lvl?: number; // the level it was upgraded to
  dur?: [number, number]; full?: [number, number];
  mana?: number; blast?: [number, number]; pierces?: boolean; pouch?: number; bag?: number; makes?: string; near?: { name: string; ok: boolean };
  conds?: Cond[]; condOther?: (k: Cond) => string;
  offhand?: string; // what holding it in the off-hand does
  stats?: HoverLine[]; // more stats: a minion's, a pet's
  statsTitle?: HoverLine;
  pet?: { level: number; max: boolean; xp: [number, number]; buffs: boolean };
  set?: HoverLine[];
};
/** Every line of the window, the name first. */
export function hoverLines(o: HoverItem): HoverLine[] {
  const h = GEN_HOVER[o.obj] ?? {}, own = GEN_GEAR[o.obj], g = own && o.lvl !== undefined ? { ...own, dmg: damageAt(o.obj, o.lvl) ?? own.dmg, conds: condsAt(o.obj, o.lvl) ?? own.conds } : own, C = HOVER_COLOR, on = !!o.reinforced, tint = on ? C.reinforced : C.white;
  const out: HoverLine[] = [{ text: o.name, color: RARITY_TEXT[o.rarity + 1] ?? C.white }];
  // ----- what it does -----
  const s: HoverLine[] = [], add = (text: string, color = C.white) => { if (text) s.push({ text, color }); };
  if (o.mana) add(say("manaCost", "Mana cost: {0}", o.mana), C.mana);
  const boom = () => {
    if (!o.blast) return;
    if (o.blast[0]) add(say("explosiveDamage", "{0}-{1} explosive damage", ...range(damage(o.blast[0], on))), tint);
    if (o.blast[1]) add(say("ConditionEffect/Mining", "{0} mining damage", damage(o.blast[1], on)), tint);
  };
  if (g && (g.dmg || h.area)) {
    const kind = say(g.magic ? "magicWeaponDamage" : "physicalWeaponDamage", g.magic ? "{0}-{1} magic damage" : "{0}-{1} physical damage", ...range(damage(g.dmg ?? 0, on)));
    if (g.dmg) add(say(g.range ? "rangeWeapon" : "meleeWeapon", g.range ? "{0} (range)" : "{0} (melee)", kind), tint);
    boom();
    // the fire its shots leave, at its level [decompiled: SlotUIBase.GetAreaDamageHoverStats, AttackContinuouslyAuthoring.LevelToDamage]
    if (h.area) {
      const each = damage(Math.round(Math.max(1, o.lvl ?? h.lvl ?? 1) * 20 * h.area[0]), on), all = Math.round((each * h.area[2]) / h.area[1]);
      const kind = say(g.magic ? "magicWeaponDamage" : "physicalWeaponDamage", g.magic ? "{0}-{1} magic damage" : "{0}-{1} physical damage", ...range(all));
      add(say(g.range ? "rangeWeapon" : "meleeWeapon", g.range ? "{0} (range)" : "{0} (melee)", say("areaDamage", "{0} over {1} seconds", kind, h.area[2])), tint);
    }
    add(say("WeaponSpeed", "{0} attacks per second", (1 / (h.cd || (g.type === 501 ? 0.6 : 0.4))).toFixed(1)));
    if (o.pierces) add(say("piercingProjectiles", "Projectiles pierces through enemies"));
  if (h.bounce) add(say("bouncingProjectiles", "Projectiles bounce on impact"));
  if (h.shatter) add(say(h.shatter > 1 ? "shatteringProjectilesChance" : "shatteringProjectiles", "Projectiles shatter on impact"));
  } else boom();
  if (h.hit) add(say("damage", "{0}-{1} damage", ...range(h.hit)));
  if (h.shoots) add(say("weaponRangeDamage", "{0}-{1} range damage", ...range(h.shoots)));
  if (h.drill) add(say("ConditionEffect/Mining", "{0} mining damage", h.drill));
  if (o.bag) add(say("additionalSlotsStat", "+{0} inventory slots", o.bag));
  if (o.pouch) add(say("additionalSlotsPouchStat", "+{0} pouch inventory slots", o.pouch));
  const food = o.conds ? eaten(o.conds, o.condOther ?? (() => "")) : null;
  if (food) s.push(...food.now);
  for (const [n, v] of g?.conds ?? []) {
    if (COND_SHOWN.skip.includes(n)) continue;
    const u = COND_SHOWN.unique.includes(n) || COND_SHOWN.permanent.includes(n);
    add(effect(n, bonus(v, on && !/Glow$/.test(n))), u ? C.unique : tint);
  }
  if (h.calls) { add(say(`summons${h.calls}`, "")); add(say("consumedOnSuccessfulUse", "This item is consumed on successful use.")); }
  if (o.offhand) add(say("offHandUse", "Off-hand use: {0}", o.offhand), C.use);
  if (!g?.dmg && (h.cd ?? 0) >= 1) add(say("CooldownSec", "{0} sec cooldown", h.cd!.toFixed(1)));
  s.push(...(o.stats ?? []));
  if (h.sec) { const t = say(`WeaponSecondary/${h.sec}`, ""); if (t) add(say("weaponSecondary", "Secondary use: {0}", t), C.use); }
  const block = (title: HoverLine | null, lines: HoverLine[]) => { if (lines.length) { if (title) out.push(title); out.push(...lines); } };
  if (h.lvl && s.length) block({ text: say("ItemLevel", "Item level {0}", o.lvl ?? h.lvl), color: C.level }, s);
  else if (o.type === 1100) {
    block({ text: say("whenEaten", "When eaten:"), color: C.eaten }, s);
    block({ text: say("permanentWhenEaten", "Permanent when eaten:"), color: C.eaten }, food?.forGood ?? []);
  } else block(o.statsTitle ?? null, s.concat(food?.forGood ?? []));
  // ----- its set, then the lines about it -----
  if (o.set?.length) out.push({ ...o.set[0], gap: 2 }, ...o.set.slice(1));
  const tag = (text: string, color = C.white) => { if (text) out.push({ text, color }); };
  if (h.makes && o.makes) tag(say(`combineTo${o.makes}`, ""));
  if (h.cast) tag(say("useItemTerm", "Use: {0}", say(h.cast, h.cast.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase())));
  if (o.near) tag(say("requiresNearbyObject", "Requires {0}", o.near.name), o.near.ok ? 0x45ff4d : 0xff3636);
  const has = (t: string) => !!h.tags?.includes(t);
  if (has("requiresElectricity")) tag(say("requiresElectricity", "Requires electricity"), C.electricity);
  if (has("canBeCooked")) tag(say("canBeCooked", "Can be cooked"), C.cooked);
  if (o.pet?.buffs) tag(say("doesNotAttack", "Does not attack"), C.cooked);
  if (o.rarity === -1) tag(say("valuable", "Valuable"));
  if (has("canBePainted")) tag(say("canBePainted", "Can be painted"));
  if (o.type === 105) tag(say("canBeEquippedInOffhand", "Can be equipped in off-hand"));
  if (o.type === 1400) tag(say("uniqueCraftingComponent", "Unique crafting component"));
  if (o.type === 1500) tag(say("keyItem", "Key item"));
  if (has("instrumentItem")) tag(say("instrumentItem", "Instrument"));
  if (has("musicSheetItem")) tag(say("musicSheetItem", "Music sheet"));
  if (has("petEgg")) tag(say("petEgg", "Hatchable"));
  if (h.candy) tag(say("petCandy", "Gives your pet {0} experience.", h.candy));
  if (has("habitableIdol")) tag(say("habitableIdol", "Place in a habitable room"));
  // ----- level, durability or how full it is, and the description -----
  if (o.pet) {
    out.push({ text: say(o.pet.max ? "maxLevel" : "level", o.pet.max ? "Level: {0} (Max)" : "Level: {0}", o.pet.level), color: C.xp, gap: 2 });
    if (!o.pet.max) out.push({ text: say("experience", "Experience: {0}/{1}", ...o.pet.xp), color: C.xp });
  }
  if (o.dur) out.push({ text: say("durability", "Durability: {0}/{1}", ...o.dur), color: o.dur[0] <= 0 ? C.broken : o.dur[0] > o.dur[1] ? C.reinforced : C.white, gap: 2 });
  if (o.full) out.push({ text: say("fullness", "Fullness: {0}/{1}", ...o.full), color: C.white, gap: 2 });
  const d = describe(o.obj);
  if (d) out.push(...d.split("\n").map((text) => ({ text, color: C.text })));
  return out;
}
