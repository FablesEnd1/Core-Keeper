import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("pixi.js", () => {
  class Sprite { anchor = { set() {} }; scale = { set() {} }; position = { set() {} }; parent: unknown = null; removeFromParent() {} }
  class Container { addChild(c: unknown) { return c; } }
  return { Sprite, Container, Graphics: class { clear() {} moveTo() { return this; } lineTo() { return this; } stroke() { return this; } poly() { return this; } fill() { return this; } }, Rectangle: class {}, Texture: { WHITE: { width: 1, height: 1 }, from: () => ({ width: 1, height: 1, source: {} }) } };
});
import { Particles, noiseAt } from "../src/particles";

const data = JSON.parse(readFileSync("src/particlesData.json", "utf8"));
const player = async () => { const p = new Particles({ addChild: (c: unknown) => c } as never, () => undefined, 16); vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({ beginPath() {}, arc() {}, fill() {}, createImageData: (w: number, h: number) => ({ data: new Uint8Array(w * h * 4) }), putImageData() {} }) }) }); await p.load(); return p as any; };

describe("particle effects", () => {
  it("every effect plays out and leaves nothing behind", async () => {
    const p = await player();
    let most = 0;
    for (const name of Object.keys(data.puffs)) {
      p.burst(name, 100, 100, 0.5, (s: any) => ({ ...s, loop: 0 }));
      for (let i = 0; i < 1500 && p.insts.length; i++) { p.update(1 / 20); most = Math.max(most, p.alive); }
      expect(p.insts.length, name).toBe(0);
    }
    for (const n of p.count.values()) expect(n).toBe(0);
    expect(most).toBeLessThan(5000);
  }, 60000);
  it("what is set off by a particle only starts then, where the particle is", async () => {
    const p = await player();
    p.puff("BlueSlime", 0, 0);
    const splat = p.data.puffs.BlueSlime[0].subSys[0];
    p.update(0.01);
    expect(p.insts.some((i: any) => i.sys === splat)).toBe(false);
    let seen: any = null;
    for (let i = 0; i < 400 && !seen; i++) { p.update(1 / 60); seen = p.insts.find((q: any) => q.sys === splat); }
    expect(seen).toBeTruthy();
    expect(Math.hypot(seen.px, seen.py)).toBeGreaterThan(0);
  });
  it("the drifting field is smooth and within -1 to 1", () => {
    for (let i = 0; i < 500; i++) { const x = i * 0.137 - 30, a = noiseAt(x, 1.3, -7.7, 1); expect(Math.abs(a)).toBeLessThanOrEqual(1); expect(Math.abs(noiseAt(x + 0.001, 1.3, -7.7, 1) - a)).toBeLessThan(0.01); }
  });
});