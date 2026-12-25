// Urschleim's round: how it moves, when its head comes out, and what kills
import { describe, expect, it } from "vitest";
import type { BossHost } from "../src/bosses";
import { headFrom, neckAt, pieceAt, quake, ringAt, URSCHLEIM as U, Urschleim } from "../src/urschleim";

const made = (you = { x: 0, y: -1200 }, saved?: object) => {
  const log: string[] = [], P = { ...you, alive: true };
  const host = new Proxy({ T: 16, player: () => P, file: () => undefined, tex: () => undefined, layer: { addChild() {} }, glow: { addChild() {} },
    hurt: (d: number) => log.push(`hurt ${d}`), died: (b: Urschleim) => log.push(`died ${b.save().dead}`), smash: () => log.push("smash"), sfx: (n: string) => log.push(n) },
    { get: (o, k: string) => (o as Record<string, unknown>)[k] ?? (() => undefined) }) as unknown as BossHost;
  return { b: new Urschleim(host, { hp: 1, damage: 1 }, saved), P, log };
};
const run = (b: Urschleim, s: number, each?: () => void) => { for (let t = 0; t < s; t += 0.05) { b.update(0.05); each?.(); } };
const burst = (b: Urschleim) => { for (const q of b.bulbs) { const p = b.bulbAt(q); b.hit(1e6, p.x, p.y); } };

describe("Urschleim", () => {
  it("goes round clockwise, starting north of the Core, fifty tiles across", () => {
    const { b } = made(); expect([b.x, b.y].map(Math.round)).toEqual([0, -U.ring]);
    run(b, 20); expect(b.x).toBeGreaterThan(40); expect(Math.hypot(b.x, b.y)).toBeCloseTo(U.ring, 3);
    expect(Math.hypot(pieceAt(1, 5, 0).x - pieceAt(1, -5, 0).x, pieceAt(1, 5, 0).y - pieceAt(1, -5, 0).y)).toBeGreaterThan(45);
    expect(ringAt(Math.PI / 2).go.y).toBeCloseTo(1); // in the east it goes south
  });
  it("lets nothing hurt it but its bulbs, and its head once they are gone", () => {
    const { b, log } = made(); run(b, 1); const m = b.pieces[5];
    expect(b.hit(500, m.x, m.y)).toBe(false); expect(b.hp).toBe(b.max);
    burst(b); run(b, 1); expect(b.state).toBe("before"); expect(b.out).toBe(false);
    run(b, 1.5); expect(b.state).toBe("open"); expect(log.filter((l) => l === "smash").length).toBe(121);
    const h = b.parts()[0]; expect(b.hit(500, h.x, h.y)).toBe(true); expect(b.hp).toBe(b.max - 500);
    // it goes back in 10 s after the first hit, and has its bulbs again 2 s later
    run(b, 9); expect(b.state).toBe("open"); run(b, 1.5); expect(b.state).toBe("after"); run(b, 2.2); expect(b.state).toBe("roam"); expect(b.bulbs.every((q) => q.hp === U.bulb)).toBe(true);
  });
  it("draws its head in after losing a quarter of its health", () => {
    const { b } = made(); run(b, 1); burst(b); run(b, 2.5); const h = b.parts()[0]; b.hit(b.max * 0.26, h.x, h.y); run(b, 0.1); expect(b.state).toBe("after");
  });
  it("dies for good, dropping its chest once", () => {
    const { b, log } = made(); run(b, 1); burst(b); run(b, 2.5); const h = b.parts()[0]; b.hit(1e7, h.x, h.y); run(b, 12);
    expect(b.dead).toBe(true); expect(log.filter((l) => l.startsWith("died"))).toEqual(["died true"]);
    b.call({ x: U.ring, y: 0 }); expect(b.dead).toBe(false); expect(b.y).toBeLessThan(-40); expect(b.hp).toBe(b.max);
  });
  it("kills whatever it rolls over, and nothing it hasn't reached", () => {
    const { b, log } = made({ x: 12, y: -U.ring }); run(b, 3); expect(log).toEqual([]); run(b, 6); expect(log).toContain("hurt 20000");
  });
  it("puts its head out by the piece next to you, one nearer the middle", () => {
    const at = Array.from({ length: 11 }, (_, k) => pieceAt(0, k - 5, 0)); expect(headFrom(at, at[9])).toBe(3); expect(headFrom(at, at[5])).toBe(0); expect(headFrom(at, at[0])).toBe(-4);
  });
  it("strings the neck from the head back to the body, and hides it inside", () => {
    const P: [number, number, number][] = [[0, 1, 4.2], [0, 0.7, 3], [0, 0.5, 1.6], [0, 0.7, 0]], out = neckAt(P, 1, 0, 1, 0), away = neckAt(P, 0, 0, 1, 0);
    expect(out.head.at[2]).toBeGreaterThan(3.8); expect(out.pieces.every((q) => q)).toBe(true); expect(out.head.back[2]).toBeLessThan(0);
    expect(away.hidden).toBe(true); expect(away.pieces.every((q) => !q)).toBe(true);
  });
  it("shakes the ground most some way off, not on top of you", () => { expect(quake(38)).toBeGreaterThan(0.9); expect(quake(0)).toBeLessThan(0.01); expect(quake(60)).toBeCloseTo(0.2, 2); });
});
