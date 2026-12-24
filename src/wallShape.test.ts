import { describe, expect, it } from "vitest";
import { cornerShift, halfNoise } from "./wallShape";

describe("wall shape", () => {
  it("is simplex noise: bounded, smooth, and using its whole range", () => {
    let lo = 9, hi = -9, step = 0;
    for (let i = 0; i < 20000; i++) {
      const x = (i % 200) * 0.173 - 17, y = Math.floor(i / 200) * 0.211 - 9;
      const n = halfNoise(x, y);
      lo = Math.min(lo, n); hi = Math.max(hi, n);
      step = Math.max(step, Math.abs(halfNoise(x + 1e-4, y) - n));
    }
    expect(lo).toBeGreaterThanOrEqual(-0.51); expect(hi).toBeLessThanOrEqual(0.51);
    expect(lo).toBeLessThan(-0.4); expect(hi).toBeGreaterThan(0.4);
    expect(step).toBeLessThan(0.002); // no jumps between cells
  });
  it("moves corners by whole pixels, both ways, up to 2", () => {
    const seen = new Set<number>();
    for (let y = -40; y < 40; y++) for (let x = -40; x < 40; x++) {
      const [ox, oy] = cornerShift(x, y, () => false);
      for (const o of [ox, oy]) { expect(Number.isInteger(o)).toBe(true); expect(Math.abs(o)).toBeLessThanOrEqual(2); }
      expect(ox * oy).toBeLessThanOrEqual(0); // east goes with north
      seen.add(ox);
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
  });
  it("leaves the four corners of a marked tile alone, and only those", () => {
    const still = (x: number, y: number) => x === 3 && y === 5;
    for (const [x, y] of [[3, 5], [4, 5], [3, 6], [4, 6]]) expect(cornerShift(x, y, still)).toEqual([0, 0]);
    for (const [x, y] of [[2, 5], [5, 6], [3, 4], [4, 7]]) expect(cornerShift(x, y, still)).toEqual(cornerShift(x, y, () => false));
  });
});
