import { Container, Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { BossHost } from "../src/bosses";
import { NILI, Nilipede, SNAKE, Worm, wormFacing, wormFollow, wormLook, wormRuns } from "../src/worm";
import { NILIPEDE, WORM } from "../src/wormData";

const stand = (P: { x: number; y: number; alive: boolean }) => {
  const log: string[] = [], sea = new Set<string>(); let hurt = 0, bait: { x: number; y: number } | null = null, died = 0;
  const host = new Proxy({ T: 16, layer: new Container(), glow: new Container(), tex: () => Texture.WHITE, player: () => P, biome: () => 7, water: () => true, wall: () => false, free: () => true,
    bait: () => bait, smash: () => { bait = null; }, hurt: (d: number) => { hurt = d; }, sfx: (n: string) => log.push(n), sea: (x: number, y: number) => sea.add(`${x},${y}`), died: () => { died++; } } as Record<string, unknown>,
    { get: (o, k: string) => o[k] ?? (() => undefined) }) as unknown as BossHost;
  return { host, log, sea, hurt: () => hurt, died: () => died, setBait: (b: typeof bait) => { bait = b; } };
};
const run = (b: { update(dt: number): void }, n: number, f?: () => boolean) => { for (let i = 0; i < n; i++) { b.update(1 / 30); if (f?.()) return i; } return -1; };

describe("creatures made of pieces", () => {
  it("shows the right picture for each way it faces", () => {
    expect([WORM.head.length, WORM.jaws.length, WORM.tail.length, WORM.body.length, WORM.soft.length, NILIPEDE.natureWormHead.length]).toEqual([11, 11, 11, 6, 6, 11]);
    expect([0, 90, 180, 270].map((a) => wormLook(a, 11))).toEqual([[0, false], [5, false], [10, false], [5, true]]);
    expect([0, 90, 135, 180, 315].map((a) => wormLook(a, 6))).toEqual([[0, false], [5, false], [3, true], [0, false], [3, true]]);
    expect(wormFacing([{ x: 0, y: 1 }, { x: 0, y: 0 }], 0)).toBeCloseTo(0); // the head below the next piece: it comes toward you
    expect(wormFacing([{ x: 1, y: 0 }, { x: 0, y: 0 }], 0)).toBeCloseTo(90);
  });
  it("lays the pieces along the path, wider apart sideways", () => {
    const path = Array.from({ length: 100 }, (_, i) => ({ x: -i * 0.2, y: 0 })), at = wormFollow(path, 5, 0.8, 0.2);
    expect(at).toHaveLength(5); at.forEach((p, i) => expect(p.x).toBeCloseTo(-i, 5));
    const down = wormFollow(path.map((p) => ({ x: 0, y: p.x })), 5, 0.8, 0.2); expect(down[4].y).toBeCloseTo(-3.2, 5);
  });
  it("lets runs shorter than three die", () => {
    expect(wormRuns([true, true, false, true, true, true, false, true, true, true, true])).toEqual([[3, 6], [7, 11]]);
  });
});
describe("the Atlantean Worm", () => {
  const P = { x: 900, y: 6, alive: true };
  it("comes for its bait, opens four pieces, splits and dies", () => {
    const s = stand(P), w = new Worm(s.host, { hp: 1, damage: 1 }, { x: 930, y: 0 });
    expect(w.max).toBe(SNAKE.hp * 30);
    s.setBait({ x: 900, y: 0 }); expect(run(w, 900, () => w.mode === "fight")).toBeGreaterThan(0);
    run(w, 300);
    expect(w.parts2[0].segs.filter((q) => q.soft)).toHaveLength(4);
    expect(s.sea.size).toBeGreaterThan(10);
    // only the open ones can be hurt
    const hard = w.parts().at(-1)!; expect(w.hit(500, hard.x, hard.y)).toBe(false);
    const left = () => w.parts2.reduce((n, p) => n + p.segs.length, 0);
    let guard = 0; while (w.dying < 0 && guard++ < 200) { const q = w.parts2.flatMap((p) => p.segs).find((g) => g.soft)!, was = left(); expect(w.hit(1e6, q.x, q.y - 0.2)).toBe(true); expect(left()).toBeLessThan(was); for (const p of w.parts2) expect(p.segs.length).toBeGreaterThanOrEqual(3); run(w, 2); }
    expect(w.dying).toBeGreaterThanOrEqual(0);
    run(w, 120); expect(s.died()).toBe(1); expect(w.mode).toBe("roam");
  });
  it("throws twenty bolts when six pieces are left", () => {
    const s = stand({ ...P, y: 0 }), w = new Worm(s.host, { hp: 1, damage: 1 }, { x: 905, y: 0 }); s.setBait({ x: 900, y: 0 });
    run(w, 900, () => w.mode === "fight"); w.parts2[0].segs.splice(6).forEach((q) => q.look.clear());
    let most = 0; run(w, 400, () => (most = Math.max(most, w.balls.length)) >= 20); expect(most).toBe(20);
  });
  it("goes under again when you leave", () => {
    const Q = { ...P }, s = stand(Q), w = new Worm(s.host, { hp: 1, damage: 1 }, { x: 910, y: 0 }); s.setBait({ x: 900, y: 0 });
    run(w, 900, () => w.mode === "fight"); Q.x += 400; run(w, 5); expect(w.mode).toBe("roam"); expect(w.hp).toBe(w.max);
  });
  it("a nilipede bites and can be killed", () => {
    const Q = { x: 4, y: 0, alive: true }, s = stand(Q), n = new Nilipede(s.host, 0, 0, { hp: 1, damage: 1 });
    run(n, 200, () => s.hurt() > 0); expect(s.hurt()).toBe(NILI.damage); n.hit(NILI.hp); expect(n.dead).toBe(true);
  });
});
