// ---------- The stats window beside the character window ----------
// [decompiled: CharacterStatsWindow; data: Main Manager > CharacterWindow > StatsWindow, StatsLine.prefab]
import { range, say } from "./hover";

/** bg: the window; text: where the lines begin; mask: what shows of them; wheel: how far a notch goes [data: UIScrollWindow] */
export const STATS_WIN = {
  bg: { x: 10.8125, y: 1.3125, w: 7.5, h: 9.75 }, text: { x: 7.5625, y: 6 }, mask: { w: 7.25, h: 9.375 }, wheel: 0.5,
  dark: 0x38331e, bright: 0xb58047, line: 6.5625, level: 0xffe749,
};
export type StatLine = { text: string; title?: boolean; line?: boolean; color?: number };
/** Everything the window tells about you; the "Spd", "dmg" and "speed" ones are in tenths of a percent, as the game counts */
export type StatsOf = {
  level: number; maxHp: number; regen: number; lifeOnHit: number; petLife: number; minionLife: number;
  mana: boolean; maxMana: number; manaRegen: number;
  armor: number; barrier: number; dodge: number; bossGuard: number;
  hit: { kind: "melee" | "range" | "explosive"; magic: boolean; damage: number }; meleeSpd: number; rangeSpd: number; crit: number; critDmg: number; explosives: number; knock: number;
  burn: number; thorns: number; bosses: number;
  minions: boolean; maxMinions: number; minionDmg: number; reserve: number; minionSpd: number; minionCrit: number;
  mining: number; mineSpd: number; speed: number; fishing: number; glow: number; harvest: number; cooked: number;
};
const tenth = (v: number) => (v / 10).toFixed(1);

export function statLines(s: StatsOf): StatLine[] {
  const out: StatLine[] = [];
  const title = (term: string) => { out.push({ text: say(`Stats/${term}`, term), title: true }, { text: "", line: true }); };
  // a number that is nothing is left out, but for the few that always show
  const row = (term: string, ours: string, v: number, always = false, dec = false) => { if (v || always) out.push({ text: say(`ConditionEffect/${term}`, ours, dec ? tenth(v) : Math.round(v)) }); };
  out.push({ text: say("TotalItemLevel", "Total item level: {0}", s.level), color: STATS_WIN.level });
  title("Health");
  row("MaxHealth", "{0} max health", s.maxHp, true);
  row("HealOverTime", "{0} health every sec", s.regen, false, true);
  row("LifeOnHit", "{0} life on melee hit", s.lifeOnHit);
  row("LifeOnPetHit", "{0} life on pet hit", s.petLife);
  row("LifeOnMinionHit", "{0} life on minion hit", s.minionLife);
  if (s.mana) {
    title("Mana");
    row("MaxMana", "{0} max mana", s.maxMana, true);
    row("ManaRegen", "{0} mana every sec", s.manaRegen, true, true);
  }
  title("Defense");
  row("Armor", "{0} armor", s.armor, true);
  row("MagicBarrier", "{0} magic barrier", s.barrier);
  row("DodgeChance", "{0}% dodge chance", s.dodge);
  row("ReducedDamageFromBosses", "{0}% boss damage reduction", s.bossGuard);
  title("Offense");
  const [least, most] = range(s.hit.damage);
  if (s.hit.kind === "explosive") out.push({ text: say("explosiveDamage", "{0}-{1} explosive damage", least, most) });
  else {
    const words = say(s.hit.magic ? "magicWeaponDamage" : "physicalWeaponDamage", s.hit.magic ? "{0}-{1} magic damage" : "{0}-{1} physical damage", least, most);
    out.push({ text: s.hit.kind === "melee" ? say("meleeWeapon", "{0} (melee)", words) : say("rangeWeapon", "{0} (range)", words) });
  }
  if (s.hit.kind === "melee") row("MeleeAttackSpeed", "{0}% melee speed", s.meleeSpd, false, true);
  else row("RangeAttackSpeed", "{0}% range speed", s.rangeSpd, false, true);
  row("CritChance", "{0}% critical hit chance", s.crit);
  if (s.critDmg) row("CriticalDamagePercentage", "{0}% critical hit damage", s.critDmg + 50);
  if (s.hit.kind !== "explosive") row("ExplosivesDamage", "{0}% explosion damage", s.explosives);
  row("ChanceOnHitToKnockback", "{0}% knockback chance", s.knock);
  row("ApplyBurning", "{0} burn damage", s.burn);
  row("ThornsDamage", "{0} thorns damage", s.thorns);
  row("DamagePercentageAgainstBosses", "{0}% damage against bosses", s.bosses);
  if (s.minions) {
    title("Minions");
    row("MaxMinions", "{0} max minion count", s.maxMinions, true);
    row("MinionDamagePercentage", "{0}% minion damage", s.minionDmg, false, true);
    row("ReducedManaReservationPercentage", "-{0}% minion mana reservation cost", s.reserve);
    row("MinionAttackSpeed", "{0}% minion attack speed", s.minionSpd, false, true);
    row("MinionCritChance", "{0}% minion critical hit chance", s.minionCrit);
  }
  title("Adventure");
  row("Mining", "{0} mining damage", s.mining, true);
  row("MiningSpeed", "{0}% mining speed", s.mineSpd, false, true);
  row("MovementSpeed", "{0}% movement speed", s.speed, true, true);
  row("Fishing", "{0} fishing", s.fishing);
  row("Glowing", "{0} glow", s.glow);
  row("HarvestChance", "{0}% larger harvests", s.harvest, false, true);
  row("ChanceToGainExtraCookedFood", "{0}% extra cooked food chance", s.cooked, false, true);
  return out;
}
