import { describe, expect, it } from "vitest";
import { bigTimes, burst, burstTimes, legSpot, round, SAHABAR, Sahabar, voidRockets } from "../src/sahabar";
import type { BossHost } from "../src/bosses";
import { build, joinLegs } from "../src/sahabar";
import { RigPainter } from "../src/rig";

let n = 7;
const rand = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const host = (you: { x: number; y: number }, log: string[] = [], lava = false) => new Proxy({}, { get: (_, k: string) => {
  if (k === "T") return 16;
  if (k === "player") return () => ({ ...you, alive: true });
  if (k === "lava" || k === "water") return () => lava;
  if (k === "wall") return () => false;
  if (k === "tex" || k === "file") return () => undefined;
  if (k === "layer" || k === "glow") return { addChild: () => {} };
  return (...a: unknown[]) => { log.push([k, ...a.filter((v) => typeof v === "string")].join(" ")); };
} }) as unknown as BossHost;
const run = (b: Sahabar, s: number, seen?: () => void) => { for (let i = 0; i < Math.round(s * 20); i++) { b.update(0.05); seen?.(); } };
const awake = (log: string[] = [], lava = false) => { const b = new Sahabar(host({ x: 300, y: 12 }, log, lava), { x: 300, y: 0 }, { hp: 1, damage: 1 }, { hp: 144414 }); b.update(0.05); return b; };
const breakLegs = (b: Sahabar) => { for (let i = 0; i < 4; i++) { const p = b.parts().find((q) => q.r === SAHABAR.leg.r)!; expect(b.hit(9000, p.x, p.y)).toBe(true); } };

// [decompiled: SpiderRobotSystem]
describe("S.A.H.A.B.A.R.", () => {
  it("fires its bursts in the game's order", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => burst(i).length)).toEqual([8, 4, 4, 4, 4, 8, 8]);
    expect(burst(2)).toEqual([45, 135, 225, 315]);
    expect(burst(3)[0]).toBe(30); expect(burst(4)[0]).toBe(60);
    expect(burstTimes(1, false).antic).toBe(1.2); expect(burstTimes(2, false).antic).toBeCloseTo(0.15);
    expect(burstTimes(7, false)).toMatchObject({ last: true, cd: 4 }); expect(burstTimes(7, true).last).toBe(false); expect(burstTimes(14, true).last).toBe(true);
    expect(bigTimes(false, false).antic).toBe(2.4); expect(bigTimes(true, true).fire).toBe(1.8);
    expect(voidRockets(2, false)).toBe(false); expect([0, 1, 2, 3, 5].map((i) => voidRockets(i, true))).toEqual([true, false, true, true, false]);
  });
  it("puts its legs at the four corners, nearer when angry or broken", () => {
    expect(legSpot(0, false, false)).toEqual({ x: -4.5, y: -2.3 }); expect(legSpot(2, false, false)).toEqual({ x: 4.5, y: 2.3 });
    expect(legSpot(1, true, false)).toEqual({ x: 3.2, y: -2.2 }); expect(legSpot(1, false, true).x).toBeCloseTo(3.6);
  });
  it("hangs each leg on a joint of its own side, with no joint above itself", () => {
    const r = new RigPainter(build(), 512, 448, 256, 288), nodes = r.rig.nodes;
    nodes.forEach((q, i) => expect(q.up).toBeLessThan(i));
    const p = r.poseOf("Stand", 0, 0.05), feet = [[-4.5, 0, 2.3], [4.5, 0, 2.3], [4.5, 0, -2.3], [-4.5, 0, -2.3]] as [number, number, number][];
    joinLegs(r, p, feet);
    for (const q of p) expect([...q.pos, ...q.rot, ...q.sc].every(Number.isFinite)).toBe(true);
    const tips = nodes.flatMap((q, i) => (q.n === "pointTightEnd" ? [r.place(p, i)] : [])), knees = ["_3", "_2", "", "_1"].map((s) => r.place(p, nodes.findIndex((q) => q.n === "Joint" && nodes[q.up].n === "RobotBossThighController" + s)));
    feet.forEach((f, i) => { expect(Math.sign(tips[i][0])).toBe(Math.sign(f[0])); expect(Math.sign(knees[i][0])).toBe(Math.sign(f[0])); expect(Math.abs(knees[i][0])).toBeCloseTo(2.25, 1); expect(tips[i][1]).toBeGreaterThan(1); });
  });
  it("walks an arc about the Core and comes back", () => {
    const home = { x: 210, y: -214 }, R = Math.hypot(home.x, home.y), p = round(home, rand);
    expect(p.length).toBeGreaterThan(10);
    for (const q of p) { expect(Math.abs(Math.hypot(q.x, q.y) - R)).toBeLessThan(5.01); const a = Math.atan2(q.y, q.x) - Math.atan2(home.y, home.x); expect((Math.abs(a) * 180) / Math.PI).toBeLessThan(10.01); }
  });
  it("sits until it is woken, then stands up after 17 seconds", () => {
    const b = new Sahabar(host({ x: 5, y: 5 }), { x: 0, y: 0 }, { hp: 1, damage: 1 });
    run(b, 5); expect(b.sitting).toBe(true); expect(b.parts()).toEqual([]); expect(b.save()).toMatchObject({ i: 9 });
    b.wake({ x: 0, y: 3 }); run(b, 16.8); expect(b.state).toBe("wake"); run(b, 0.4); expect(b.state).toBe("walk");
    expect(b.parts().length).toBe(4);
  });
  it("only takes harm once all four legs are broken, and gets up again", () => {
    const b = awake();
    expect(b.hit(500, b.x, b.y - 0.8)).toBe(false); expect(b.hp).toBe(b.max);
    breakLegs(b);
    expect(b.state).toBe("down"); run(b, 1.7); expect(b.open).toBe(false); run(b, 0.2); expect(b.open).toBe(true);
    b.hit(b.max * 0.26, b.x, b.y - 0.8); b.update(0.05); expect(b.state).toBe("rise"); expect(b.legs.every((l) => l.hp === l.max)).toBe(true);
    run(b, 5.1); expect(b.state).toBe("walk");
  });
  it("mends a broken leg after 22 seconds", () => {
    const b = awake(), p = b.parts()[0]; b.hit(9000, p.x, p.y);
    run(b, 21.8); expect(b.legs.filter((l) => l.hp <= 0).length).toBe(1); run(b, 0.4); expect(b.legs.every((l) => l.hp === l.max)).toBe(true);
  });
  it("splashes when it steps or falls into lava", () => {
    const log: string[] = [], b = awake(log, true), n = (s: string) => log.filter((l) => l === s).length;
    run(b, 3); expect(n("sfx robotLavaStep")).toBeGreaterThan(1); expect(n("sfx omorothArm")).toBe(0);
    log.length = 0; breakLegs(b); run(b, 4.9);
    expect(log.filter((l) => l === "puff LavaMortarImpact")).toHaveLength(1); // once, not at every bit of damage
    const dry: string[] = [], d = awake(dry); run(d, 3); expect(dry.some((l) => /Lava|WaterSplash/.test(l))).toBe(false);
  });
  it("loses 2000 a second lying in lava", () => {
    const b = awake([], true); breakLegs(b); run(b, 4.9);
    expect(b.max - b.hp).toBe(8000);
  });
  it("steps with two legs at a time and keeps them near", () => {
    const b = awake(); let most = 0, far = 0, steps = 0, was = 0;
    run(b, 12, () => { const up = b.legs.filter((l) => l.to).length; most = Math.max(most, up); if (up > was) steps++; was = up; far = Math.max(far, ...b.legs.map((l) => Math.hypot(l.x - b.x, l.y - b.y))); });
    expect(most).toBeLessThanOrEqual(2); expect(steps).toBeGreaterThan(4); expect(far).toBeLessThan(11);
  });
  it("drops its chest 36 seconds after it dies, stays dead, and can be called back", () => {
    const log: string[] = [], b = awake(log), chests = () => log.filter((l) => l.startsWith("died")).length;
    breakLegs(b); run(b, 2); b.hit(1e9, b.x, b.y - 0.8); expect(b.dying).toBe(0);
    run(b, 35.8); expect(chests()).toBe(0); run(b, 0.4); expect(chests()).toBe(1);
    run(b, 5); expect(b.dead).toBe(true); expect(b.save()).toEqual({ dead: true }); expect(chests()).toBe(1);
    b.call({ x: 300, y: 0 }); b.update(0.05); expect(b.state).toBe("walk"); expect(b.hp).toBe(b.max);
  });
});
