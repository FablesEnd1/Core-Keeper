import { describe, expect, it } from "vitest";
import { COMMANDER, Commander, beamAt, commanderBeams, nextAttack, phaseOf, zoneSize } from "../src/commander";
import type { BossHost } from "../src/bosses";

const seq = (v: number) => () => v;
const host = () => {
  const out = { me: { x: 0, y: 6, alive: true }, hurt: 0, drained: 0, said: [] as string[], loot: 0 };
  const layer = { addChild: () => {} };
  const h = new Proxy({ T: 16, layer, glow: layer, player: () => out.me, hurt: () => { out.hurt++; }, drain: () => { out.drained++; }, say: (s: string) => { out.said.push(s); }, died: () => { out.loot++; }, wall: () => false, free: () => true, tex: () => undefined, file: () => undefined } as Record<string, unknown>, { get: (t, k) => t[k as string] ?? (() => {}) });
  return { h: h as unknown as BossHost, out };
};
const fight = (saved?: { dead?: boolean; hp?: number; i?: number }) => {
  const { h, out } = host(), w = { broken: 0, ok: true };
  const b = new Commander(h, { souls: () => w.ok, shatter: () => { w.broken++; }, rocks: () => {}, pull: () => {} }, { x: 0, y: 0 }, { hp: 1, damage: 1 }, saved);
  (b as unknown as { draw: () => void }).draw = function (this: { step: (d: number) => void }) { this.step(0.02); };
  (b as unknown as { fog: unknown }).fog = { draw() {}, clear() {} };
  const run = (s: number) => { for (let i = 0; i < s * 50; i++) b.update(0.02); };
  return { b, out, w, run };
};

describe("Core Commander", () => {
  it("has four phases and picks its attacks by them", () => {
    expect([1, 0.7, 0.4, 0.2].map((k) => phaseOf(k * 100, 100))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3].map((n) => nextAttack(0, n, 99, 99))).toEqual(["beams", "beams", "beams", "balls"]);
    expect(nextAttack(1, 3, 99, 99)).toBe("whirls"); expect(nextAttack(1, 3, 99, 5)).toBe("balls");
    expect(nextAttack(2, 0, 31, 99)).toBe("void"); expect(nextAttack(2, 0, 10, 99)).toBe("beams");
  });
  it("leaves a way out of its beams", () => {
    const ring = commanderBeams(0, { x: 0, y: 0 }, 4, seq(0.3)); expect(ring.length).toBeGreaterThanOrEqual(17); expect(ring.length).toBeLessThan(19);
    for (const b of ring) { expect(Math.hypot(b.x, b.y)).toBeCloseTo(5); const p = beamAt(b, 3.74)!; expect(Math.hypot(p.x, p.y)).toBeLessThan(0.1); expect(beamAt(b, 3.8)).toBeNull(); }
    expect(commanderBeams(1, { x: 0, y: 0 }, 4, seq(0.5)).length).toBe(14); expect(commanderBeams(2, { x: 0, y: 0 }, 4, seq(0.5)).length).toBe(9); expect(commanderBeams(3, { x: 0, y: 0 }, 4, seq(0.5)).length).toBe(1);
  });
  it("has safe spots that shrink", () => { expect(zoneSize(0)).toBe(10); expect(zoneSize(0.4)).toBe(4); expect(zoneSize(1)).toBeCloseTo(2); });
  it("wakes only for one with all the souls, talks, then raises its orbs", () => {
    const { b, w, run } = fight(); w.ok = false; run(1); expect(b.touch()).toBe(false);
    w.ok = true; expect(b.touch()).toBe(true); run(5); expect(w.broken).toBe(1); expect(b.state).toBe("intro"); expect(b.hit(100, 0, -0.5)).toBe(false);
    run(80); expect(b.orbs.length).toBe(3); expect(b.state).not.toBe("intro"); expect(b.save().i).toBe(1);
  });
  it("can't be hurt till its orbs are down, changes at half health and dies", () => {
    const { b, out, run } = fight({ hp: COMMANDER.hp, i: 1 }); run(1);
    expect(b.hit(500, 0, -0.5)).toBe(false); expect(b.shield).toBeCloseTo(0.3);
    const down = () => { for (const p of b.parts().slice(0, 3)) expect(b.hit(1e6, p.x, p.y)).toBe(true); };
    down(); expect(b.shield).toBe(0); run(3); expect(b.state).toBe("weak");
    b.hit(1e9, 0, -0.5); expect(b.hp).toBe(Math.ceil(COMMANDER.hp / 2) - 1); expect(b.state).toBe("change"); expect(b.hit(5, 0, -0.5)).toBe(false);
    run(11); expect(b.second).toBe(true); expect(b.orbs.every((o) => o.hp > 0)).toBe(true);
    down(); run(3); b.hit(1e9, 0, -0.5); expect(b.dying).toBeGreaterThanOrEqual(0); expect(b.save()).toMatchObject({ dead: true, i: 1 });
    run(41); expect(out.loot).toBe(1); expect(b.dead).toBe(true);
    b.call(); expect(b.dead).toBe(false); run(2); expect(b.orbs.length).toBe(3);
  });
  it("uses all its attacks in a long fight, and they hurt", () => {
    const { b, out, run } = fight({ hp: Math.round(COMMANDER.hp * 0.45), i: 1 }), seen = new Set<string>();
    for (let i = 0; i < 90; i++) { run(1); seen.add(b.state); b.hp = Math.round(COMMANDER.hp * 0.45); }
    expect([...seen]).toEqual(expect.arrayContaining(["idle", "beams", "whirls", "void"])); expect(out.hurt).toBeGreaterThan(0); expect(out.drained).toBeGreaterThan(0);
    const c = fight({ hp: COMMANDER.hp, i: 1 }), s2 = new Set<string>(); for (let i = 0; i < 60; i++) { c.run(1); s2.add(c.b.state); } // (triangles only at first: later 20 s have always gone by at each fourth attack)
    expect(s2.has("balls")).toBe(true); expect(s2.has("whirls")).toBe(false);
  });
});
