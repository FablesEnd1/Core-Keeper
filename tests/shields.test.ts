import { describe, expect, it } from "vitest";
import { FOE_SHIELD, FOLLOWS, followGoal, unfold, unfolded } from "../src/foes";
import { buffKey, buffSum, type CondKind } from "../src/config";

describe("shields", () => {
  it("unfold and fold in 0.3 s, however the time is cut up", () => {
    for (const dt of [0.01, 0.05, 0.1]) { let x = 0; for (let t = 0; t < 0.3 - 1e-9; t += dt) x = unfold(x, true, dt); expect(x).toBeCloseTo(1); }
    expect(unfold(0.5, false, 9)).toBe(0);
    expect(unfolded(0)).toBe(0); expect(unfolded(1)).toBe(1); expect(unfolded(0.5)).toBe(0.5);
  });
  it("only the turret's follows its aim", () => { expect(FOE_SHIELD.OrbitalTurret.aims).toBe(true); expect(FOE_SHIELD.RobotMiner.aims).toBeFalsy(); });
});
describe("potions and food", () => {
  it("add up when they give the same thing", () => {
    const buffs = new Map<CondKind, { value: number }>();
    buffs.set(buffKey({ id: "armor" }), { value: 20 });
    buffs.set(buffKey({ id: "armor", pot: true }), { value: 58 });
    expect(buffSum(buffs, "armor")).toBe(78);
    buffs.set(buffKey({ id: "armor" }), { value: 30 }); // more food takes the place of the food
    expect(buffSum(buffs, "armor")).toBe(88);
  });
});
describe("a skirmisher", () => {
  it("idles 2 to 5 tiles about a spearman, or about itself", () => {
    const f = FOLLOWS.CavelingSkirmisher;
    for (let i = 0; i < 200; i++) for (const pal of [{ x: 30, y: 4 }, undefined]) {
      const g = followGoal(f, { x: 0, y: 0 }, pal), o = pal ?? { x: 0, y: 0 }, d = Math.hypot(g.x - o.x, g.y - o.y);
      expect(d).toBeGreaterThanOrEqual(2 - 1e-9); expect(d).toBeLessThanOrEqual(5 + 1e-9);
    }
  });
});
