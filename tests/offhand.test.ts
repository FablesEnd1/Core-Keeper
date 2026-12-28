import { describe, expect, it } from "vitest";
import { blocked, hookCurve, hookMeets, hookTime, hookTo, teleportTo } from "../src/offhand";
import { lowerLeft, lowerSmoke, LOWER } from "../src/greatWall";

const row = (s: string) => (tx: number, ty: number) => (ty !== 0 ? "solid" : s[tx] === "." ? "open" : s[tx] === "~" ? "pit" : "solid") as "open" | "pit" | "solid";

describe("off-hand", () => {
  it("a shield takes 70% of a hit, a parry all of it", () => {
    expect(blocked(100, 0.7, false)).toBe(30);
    expect(blocked(1, 0.7, false)).toBe(0);
    expect(blocked(100, 0.7, true)).toBe(0);
  });
  it("a teleport crosses water but never goes through a wall", () => {
    expect(teleportTo(0.5, 0.5, 1, 0, 4, row("......"))).toEqual([4.5, 0.5]);
    expect(teleportTo(0.5, 0.5, 1, 0, 4, row(".~~..."))![0]).toBe(4.5);
    expect(teleportTo(0.5, 0.5, 1, 0, 4, row("..#..."))![0]).toBeLessThan(2);
    expect(teleportTo(0.5, 0.5, 1, 0, 4, row(".#....")) === null || teleportTo(0.5, 0.5, 1, 0, 4, row(".#...."))![0] < 1).toBe(true);
    expect(teleportTo(0.5, 0.5, 1, 0, 4, row(".~~~~~~"))).toBeNull();
  });
  it("the hook needs something to hold on to and leaves you on dry land", () => {
    expect(hookTo(0.5, 0.5, 1, 0, 7, row("..........")).hit).toBeNull();
    const h = hookTo(0.5, 0.5, 1, 0, 7, row(".~~.~#"));
    expect(h.hit).toBeCloseTo(4.5, 1);
    expect(h.pull).toBeLessThan(3.5);
    expect(h.pull).toBeGreaterThan(3);
    expect(hookTime(7, 7)).toBeCloseTo(0.6);
    expect([hookCurve(0.1), hookCurve(1)]).toEqual([0, 1]);
  });
  it("the hook meets what is on its way, not what is beside, behind or past its end", () => {
    expect(hookMeets(0, 0, 1, 0, 7, 3, 0, 0.3)).toBeCloseTo(2.5);
    expect(hookMeets(0, 0, 1, 0, 7, 3, 0.6, 0.3)).toBeNull();
    expect(hookMeets(0, 0, 1, 0, 7, -2, 0, 0.3)).toBeNull();
    expect(hookMeets(0, 0, 1, 0, 2, 3, 0, 0.3)).toBeNull();
  });
});

describe("the Great Wall going down", () => {
  it("stands until the shaking starts, then sinks steadily to nothing", () => {
    expect(lowerLeft(0)).toBe(1);
    expect(lowerLeft(LOWER.shakeFrom)).toBe(1);
    expect(lowerLeft(LOWER.time)).toBe(0);
    let was = 1;
    for (let t = 0; t <= LOWER.time; t += 0.1) { const n = lowerLeft(t); expect(n).toBeLessThanOrEqual(was); was = n; }
    expect(lowerSmoke(1)).toBe(0);
    expect(lowerSmoke(3)).toBeCloseTo(1);
    expect(lowerSmoke(9)).toBe(0);
  });
});
