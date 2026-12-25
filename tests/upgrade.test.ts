// The upgrade station: levels, costs and what a level does to a thing's numbers
import { describe, expect, it } from "vitest";
import { gearAt, ITEM_FROM_OBJECT, ITEM_OBJECT, pickAt, STATION_INFO, weaponAt, WEAPONS } from "../src/config";
import { GEN_GEAR } from "../src/gearData";
import { hoverLines } from "../src/hover";
import { canUpgrade, condsAt, damageAt, levelOf, MAX_LEVEL, upgradeCost, upgradeSound } from "../src/upgrade";
import { UPGRADES } from "../src/upgradesData";

describe("upgrading", () => {
  it("costs bars and coins that grow with the level, and stops at 20", () => {
    expect(upgradeCost("IronSword")).toEqual([["IronBar", 12], ["AncientCoin", 157]]);
    expect(upgradeCost("IronSword", 19)).toHaveLength(3); expect(upgradeCost("IronSword", MAX_LEVEL)).toBeNull(); expect(upgradeCost("Torch")).toBeNull();
    for (const [obj, u] of Object.entries(UPGRADES)) for (let l = u.l; l < MAX_LEVEL; l++) for (const [o] of upgradeCost(obj, l)!) expect(ITEM_FROM_OBJECT[o], o).toBeTruthy();
    expect([0, 4, 5, 14, 19].map(upgradeSound)).toEqual([1, 1, 2, 3, 4].map((n) => `upgradeForgeTier${n}`));
  });
  it("makes damage grow with every level", () => {
    for (const [obj, u] of Object.entries(UPGRADES)) if (u.d) {
      let was = GEN_GEAR[obj]?.dmg ?? 0;
      for (let l = u.l + 1; l <= MAX_LEVEL; l++) { const d = damageAt(obj, l)!; expect(d, `${obj} ${l}`).toBeGreaterThanOrEqual(was); was = d; }
    }
    expect(damageAt("IronSword")).toBeUndefined(); expect(damageAt("IronSword", 8)).toBe(149); expect(damageAt("IronSword", 20)).toBe(347);
  });
  it("gives the held and worn things their new numbers and leaves the others alone", () => {
    const sword = ITEM_FROM_OBJECT.IronSword, helm = ITEM_FROM_OBJECT.IronHelm;
    expect(weaponAt(sword)).toBe(WEAPONS[sword]); expect(weaponAt(sword, 20)!.damage).toBe(347); expect(weaponAt(sword, 20)!.cooldown).toBe(WEAPONS[sword].cooldown);
    expect(gearAt(helm)!.hp).toBe(15); expect(gearAt(helm, 20)).toMatchObject({ slot: 0, hp: 44, armor: 26, melee: 124 });
    const pick = Object.keys(ITEM_OBJECT).find((id) => pickAt(id) && canUpgrade(ITEM_OBJECT[id]))!;
    expect(pickAt(pick, 20)!.mining).toBeGreaterThan(pickAt(pick)!.mining); expect(levelOf(ITEM_OBJECT[pick], 20)).toBe(20);
    expect(condsAt("IronHelm", 8)).toContainEqual(["IncreasedMaxHealth", 18]);
  });
  it("shows them in the window that opens over an item, and there is a station for it", () => {
    const text = (lvl?: number) => hoverLines({ obj: "IronSword", name: "Iron Sword", rarity: 1, type: 500, lvl }).map((l) => l.text).join("|");
    expect(text()).toContain("Item level 7"); expect(text(20)).toContain("Item level 20"); expect(text(20)).not.toBe(text());
    expect(STATION_INFO.upgradeforge?.tile).toBeGreaterThan(0);
  });
});
