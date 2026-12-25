import { describe, expect, it } from "vitest";
import { AZEOS, azeosBeams } from "../src/bosses";

// [decompiled: BirdBossSystem, the spawn beams job]
describe("Azeos's beams", () => {
  const it0 = { x: 0.5, y: 0.5 }, you = { x: 9, y: 4 };
  let n = 7;
  const rand = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  it("closes the ring and the lines in on itself, not on you", () => {
    for (let k = 0; k < 20; k++) {
      for (const b of azeosBeams(1, you, it0, rand)) {
        expect(Math.hypot(b.x - it0.x, b.y - it0.y)).toBeCloseTo(12, 5);
        expect(b.vx * (it0.x - b.x) + b.vy * (it0.y - b.y)).toBeCloseTo(60, 4);
      }
      for (const b of azeosBeams(2, you, it0, rand)) { expect(Math.abs(b.y - it0.y)).toBe(8); expect(b.vy * (it0.y - b.y)).toBe(40); }
      for (const b of azeosBeams(3, you, it0, rand)) { const d = Math.abs(b.x - it0.x); expect(d).toBeGreaterThanOrEqual(8); expect(d).toBeLessThanOrEqual(12); expect(b.vy).toBe(0); }
    }
  });
  it("sends its rows from both sides at once", () => {
    for (let k = 0; k < 10; k++) {
      expect(new Set(azeosBeams(2, you, it0, rand).map((b) => Math.sign(b.vy))).size).toBe(2);
      expect(new Set(azeosBeams(3, you, it0, rand).map((b) => Math.sign(b.vx))).size).toBe(2);
    }
  });
  it("scatters at most 20 around you, and never two on one tile", () => {
    for (let k = 0; k < 4; k++) {
      const all = azeosBeams(k, you, it0, rand), at = new Set(all.map((b) => `${Math.round(b.x)},${Math.round(b.y)}`));
      expect(at.size).toBe(all.length);
      expect(all.length).toBeGreaterThan(5);
      expect(all.length).toBeLessThanOrEqual(k ? 30 : 20);
      for (const b of all) expect(Math.hypot(b.x - it0.x, b.y - it0.y)).toBeLessThan(AZEOS.beam.range);
    }
  });
});