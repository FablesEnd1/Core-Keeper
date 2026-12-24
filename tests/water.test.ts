import { describe, expect, it } from "vitest";
import { matOf, waterAlbedo, WaveSim } from "../src/water";

const lake = (tx: number, ty: number) => tx >= 0 && tx < 6 && ty >= 0 && ty < 6;
const flat = { data: new Float32Array(16).fill(0.5), w: 4, h: 4 };

describe("water waves", () => {
  it("stays still with nothing stirring it", () => {
    const s = new WaveSim(flat);
    s.window(-20, -20, lake);
    for (let i = 0; i < 50; i++) s.step(0.02, i * 0.02);
    expect(s.count).toBe(36);
    expect(s.heightAt(3, 3)).toBe(0);
  });
  it("spreads a splash outward, then settles; dry land never moves", () => {
    const s = new WaveSim(flat);
    s.window(-20, -20, lake);
    s.impulse(3, 3, 0.5, 1);
    // pushed down, hardest in the middle and nothing at the edge [disassembled: Hidden/WaterSim, circle pass]
    expect(s.heightAt(3, 3)).toBeLessThan(-0.9);
    expect(s.heightAt(3.25, 3)).toBeGreaterThan(-0.65);
    expect(s.heightAt(3.25, 3)).toBeLessThan(-0.35);
    expect(s.heightAt(3.45, 3)).toBeGreaterThan(-0.05);
    let far = 0, peak = 0;
    for (let i = 0; i < 3000; i++) {
      s.step(0.02, 0);
      far = Math.max(far, Math.abs(s.heightAt(5, 3)));
      if (i >= 2900) peak = Math.max(peak, Math.abs(s.heightAt(3, 3)));
    }
    expect(far).toBeGreaterThan(0.001);
    expect(peak).toBeLessThan(0.05);
    expect(s.heightAt(-1, 3)).toBe(0);
    s.impulse(-3, 3, 0.5, 1);
    expect(s.heightAt(-3, 3)).toBe(0);
  });
  it("keeps its waves in place when you walk, and forgets water that went out of reach", () => {
    const s = new WaveSim(flat);
    s.window(-20, -20, lake);
    s.impulse(3, 3, 0.5, 1);
    const h = s.heightAt(3, 3);
    s.window(-17, -18, lake);
    expect(s.heightAt(3, 3)).toBe(h);
    s.window(100, 100, lake);
    s.window(-20, -20, lake);
    expect(s.heightAt(3, 3)).toBe(0);
  });
  it("doesn't turn a small splash into grainy foam", () => {
    // a two-tile pool, as small as a fish shoal's
    const s = new WaveSim(flat);
    s.window(-20, -20, (tx, ty) => tx >= 0 && tx < 4 && ty >= 0 && ty < 3);
    let foamy = 0;
    for (let i = 0; i < 1500; i++) {
      if (i % 110 === 0) s.impulse(1.5, 1.5, 0.25, 0.25); // the mean of 0.5 to 4 s
      s.step(0.02, 0);
      if (i > 1000) foamy = Math.max(foamy, s.foam.filter((f) => f > 0.25).length);
    }
    expect(foamy).toBeLessThan(4 * 3 * 256 * 0.1);
  }, 20000); // (3.5 s alone, more beside other tests)
  it("survives a big explosion without blowing up", () => {
    const s = new WaveSim();
    s.window(-20, -20, lake);
    s.impulse(3, 3, 2, 10);
    for (let i = 0; i < 500; i++) s.step(0.02, i * 0.02);
    expect(Number.isFinite(s.heightAt(3, 3))).toBe(true);
    expect(Math.abs(s.heightAt(3, 3))).toBeLessThan(5);
  });
  it("uses dirt water's look for water without its own", () => {
    expect(matOf(999)).toBe(0);
    const [r, g, b] = waterAlbedo(0);
    expect(b).toBeGreaterThan(g);
    expect(g).toBeGreaterThan(r);
  });
});
