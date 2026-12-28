// ---------- The effects on you, under the health and food bars ----------
// [decompiled: ConditionsContainerUI, ConditionUI; data: Main Manager ConditionsContainerUI, ConditionsTable -> conditionData.ts]
import { CONDITIONS } from "./conditionData";
import { GEN_CONDS } from "./gearData";
import { say } from "./hover";

/** x, y: the first one's middle (y with the mana bar shown); step: from one to the next, in the game's pixels; size: a picture's */
export const STATUS = { x: -13.6875, y: 5.5, yMana: 4.875, row: 6, most: 18, step: 17, size: 14, shade: 0.8 };
export type Status = { name: string; value: number; left: number; of: number; stacks: number };

// how many times over some of them count, by what one time gives [decompiled: ConditionUI.GetStacks]
const ONE: Record<string, number> = { StackedCritChance: 3, StarvingDamageDecrease: -10, MeleeDamageIncreaseFromHitting: 20, RangeDamageIncreaseFromShooting: 20 };
export const stacksOf = (name: string, value: number) => (ONE[name] ? Math.max(1, Math.round(value / ONE[name])) : 0);

/** How much of the picture is dark, from the top: the share of its time that is gone, in 16ths. */
export const shadeOf = (left: number, of: number) => (of > 0 && left > 0 ? Math.floor(Math.max(0, Math.min(1, 1 - left / of)) * 16) / 16 : 0);

// The talents and sets that switch something on for a while: our name for it -> the game's
export const BOOST_NAMES: Record<string, string> = {
  dodged: "MovementSpeedBoostAfterDodge", dodgeSpd: "AttackSpeedBoostAfterDodge", potion: "HealOverTimeFromPotion", fish: "IncreasedBossDamageFromEatingFish", cooked: "MeleeAttackSpeedFromCookedFood",
  critMagic: "MagicDamagePercentageBoostAfterCrit", venom: "CritChanceIncreaseFromPoisonApply", shots: "RangeDamageIncreaseFromShooting", shotCrit: "CriticalHitChanceFromShot",
  shotMelee: "IncreasedMeleeDamageFromShot", same: "MeleeDamageIncreaseFromHittingSameTarget", hits: "MeleeDamageIncreaseFromHitting", swift: "MeleeAttackSpeedFromChanceOnHit",
  meleeRange: "IncreasedRangeDamageFromMeleeHit", kills: "StackedCritChance", mined: "MovementSpeedBoostAfterMining", dug: "DamageIncreaseAfterMining", ran: "DamageIncreaseFromRunning",
};

/** Gathers this frame's effects. How long one lasts in all is what it had left when it began, so nothing else has to keep it. */
export class StatusList {
  list: Status[] = [];
  private whole = new Map<string, { of: number; left: number }>();
  private seen = new Set<string>();
  begin() { this.list = []; this.seen.clear(); }
  /** key: what tells two of the same kind apart (food's and a potion's); left: seconds, or 0 when it has no end */
  add(name: string, value: number, left = 0, key = name) {
    if (!CONDITIONS[name] || !value) return;
    const w = this.whole.get(key), of = !w || left > w.left + 0.001 ? left : w.of;
    this.whole.set(key, { of, left }); this.seen.add(key);
    this.list.push({ name, value, left, of, stacks: stacksOf(name, value) });
  }
  /** Those that show: the stacked ones are kept when there are too many, God mode is the last. */
  end(god = false): Status[] {
    for (const k of this.whole.keys()) if (!this.seen.has(k)) this.whole.delete(k);
    const most = STATUS.most - (god ? 1 : 0);
    if (this.list.length > most) {
      const keep = new Set([...this.list].sort((a, b) => +(b.stacks > 0) - +(a.stacks > 0)).slice(0, most));
      this.list = this.list.filter((s) => keep.has(s));
    }
    if (god) this.list.push({ name: "GodMode", value: 1, left: 0, of: 0, stacks: 0 });
    return this.list;
  }
}

/** What it does, in the game's words. */
export function statusText(s: Pick<Status, "name" | "value">): string {
  const [, , , , dec, nosign] = CONDITIONS[s.name], v = nosign ? Math.abs(s.value) : s.value, n = dec ? (v / 10).toFixed(1) : String(Math.round(v));
  const ours = GEN_CONDS[s.name]?.[1] || s.name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/^./, (c) => c.toUpperCase());
  return say(`Conditions/${s.name}`, ours, !nosign && v >= 0 ? `+${n}` : n).replace(/\\n/g, "\n");
}
