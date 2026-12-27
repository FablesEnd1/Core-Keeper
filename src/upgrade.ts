// Upgrading tools, weapons and what you wear, a level at a time up to 20 [decompiled: UpgradeForgeUI, UpgradeForgeButton,
// InventoryUtility.Upgrade, LevelScaling, LevelEntitiesBufferConverter; data: UpgradeCostsTable]. An upgraded thing keeps its level
// with it (Stack.l) and its numbers are worked out again for that level; what they come to is in upgradesData.ts.
import { UPGRADE_COSTS, UPGRADES } from "./upgradesData";

export const MAX_LEVEL = 20; // [decompiled: LevelScaling.GetMaxLevel: Excavation, Legendary]
export const canUpgrade = (obj: string) => !!UPGRADES[obj];
// a backpack (item type 106) adds slots by its level [decompiled: ExtraInventorySizeAuthoring.GetSizeFromLevel]
export const BACKPACK = 106;
export const bagExtra = (level: number) => (level <= 5 ? 10 : ({ 6: 11, 7: 11, 8: 12, 9: 13, 10: 15, 11: 17 } as Record<number, number>)[level] ?? 20);
export const levelOf = (obj: string, l?: number) => l ?? UPGRADES[obj]?.l ?? 0;
/** What the next level costs, by object; null when there is none. */
export const upgradeCost = (obj: string, l?: number): [string, number][] | null => {
  const now = levelOf(obj, l);
  return !UPGRADES[obj] || now >= MAX_LEVEL ? null : UPGRADE_COSTS[Math.min(now + 1, UPGRADE_COSTS.length - 1)];
};
const at = (obj: string, l: number | undefined, list?: number[]) => (l === undefined || !list?.length ? undefined : list[Math.min(l, MAX_LEVEL) - UPGRADES[obj].l - 1]);
/** Its damage, mana cost and what it gives at a level; undefined where it is as it was made. */
export const damageAt = (obj: string, l?: number) => at(obj, l, UPGRADES[obj]?.d);
export const manaAt = (obj: string, l?: number) => at(obj, l, UPGRADES[obj]?.m);
export const condsAt = (obj: string, l?: number): [string, number][] | undefined => {
  const u = UPGRADES[obj];
  if (l === undefined || !u?.c || l <= u.l) return undefined;
  return Object.entries(u.c).map(([n, v]): [string, number] => [n, at(obj, l, v) ?? 0]).filter(([, v]) => v);
};
/** Which of the four sounds an upgrade makes, from the level before it [decompiled: EffectsManager.GetUpgradeSfx] */
export const upgradeSound = (was: number) => `upgradeForgeTier${Math.min(3, Math.floor(was / 5)) + 1}`;
