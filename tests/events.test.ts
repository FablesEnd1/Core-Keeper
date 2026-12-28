import { expect, test } from "vitest";
import { type EventHost, type Tile, CUES, Cues, WorldEvents, rockUp } from "../src/events";
import { GEN_SFX } from "../src/soundsData";

test("distant bosses: each now and then, only from afar, Malugaz only while he lives", () => {
  const run = (d: number, dead = false) => { const c = new Cues(() => 0.5), got: string[] = []; for (let t = 0; t < 4000; t += 10) c.update(10, () => d, () => 3, () => dead, (s) => got.push(s)); return got; };
  expect(run(50).sort()).toEqual(["ambDistantBirdSfx", "ambDistantGhormSfx", "ambDistantMalguazSfx", "ambDistantWormSfx"]); // (Urschleim only in the Passage)
  expect(run(4)).toEqual([]); expect(run(150)).toEqual([]);
  expect(run(50, true)).not.toContain("ambDistantMalguazSfx");
  expect(CUES.every((c) => GEN_SFX[c.sound])).toBe(true);
});

const world = (o: { biome: number; tile: (x: number, y: number) => Tile; at?: [number, number]; boss?: boolean; things?: number }) => {
  const P = { x: (o.at ?? [100, 0])[0] + 0.5, y: (o.at ?? [100, 0])[1] + 0.5, alive: true }, log: string[] = [], gone = new Set<string>();
  const host: EventHost = {
    player: () => P, tile: (x, y) => (gone.has(`${x},${y}`) ? { type: "ground", set: 11 } : o.tile(x, y)), biome: () => o.biome, things: () => o.things ?? 0, boss: () => !!o.boss, empty: () => true,
    shake: () => {}, puff: () => {}, loop: () => {}, rock: () => {}, sfx: (n) => log.push(n), hurt: (d) => log.push(`hurt ${d}`), spawn: (k) => log.push(`spawn ${k}`),
    crack: () => log.push("crack"), smash: (x, y) => { gone.add(`${x},${y}`); log.push("smash"); }, roof: () => log.push("roof"), arm: () => log.push("arm"),
  };
  const ev = new WorldEvents(host);
  const run = (secs: number, walk = true) => { for (let t = 0; t < secs; t += 0.1) { if (walk) P.x += Math.sin(t) * 0.001; ev.update(0.1); } };
  return { ev, log, run, P, n: (s: string) => log.filter((l) => l === s).length };
};
const half = (set: number) => (_: number, y: number): Tile => ({ type: y % 2 ? "wall" : "ground", set });

test("a cave-in: only away from the Core, not by a boss, not among many things; rocks fall and open the ceiling", () => {
  expect(world({ biome: 3, tile: half(1), at: [40, 0] }).ev.fits("caveIn")).toBe(false);
  expect(world({ biome: 3, tile: half(1), boss: true }).ev.fits("caveIn")).toBe(false);
  expect(world({ biome: 3, tile: half(1), things: 5 }).ev.fits("caveIn")).toBe(false);
  expect(world({ biome: 5, tile: half(1) }).ev.fits("caveIn")).toBe(false);
  const w = world({ biome: 3, tile: half(1) });
  expect(w.ev.fits("caveIn")).toBe(true);
  w.ev.start("caveIn"); w.run(20);
  expect(w.ev.active).toBe(null);
  expect(w.n("roof")).toBeGreaterThan(5);
  expect(w.n("fallingRockImpact")).toBe(w.n("roof"));
  expect(w.ev.fits("caveIn")).toBe(false); // it waits half an hour or more
});

test("tentacles: only over the Sunken Sea's own water, one rumble, then four at most", () => {
  const sea = (set: number, biome = 7) => world({ biome, tile: () => ({ type: "water", set }) });
  expect(sea(10, 5).ev.fits("arms")).toBe(false); expect(sea(0).ev.fits("arms")).toBe(false);
  const w = sea(10);
  expect(w.ev.fits("arms")).toBe(true);
  w.ev.start("arms"); w.run(10);
  expect(w.n("eventSea")).toBe(1); expect(w.n("arm")).toBe(4); expect(w.ev.active).toBe(null);
  const dry = world({ biome: 7, tile: () => ({ type: "ground", set: 10 }) });
  dry.ev.start("arms"); dry.run(10);
  expect(dry.n("arm")).toBe(0);
});

test("larvae: 8 to 12 clay walls crack three times, then burst", () => {
  const w = world({ biome: 2, tile: () => ({ type: "wall", set: 11 }) });
  expect(w.ev.fits("larvas")).toBe(true);
  w.ev.start("larvas"); w.run(8);
  const n = w.n("smash");
  expect(n).toBeGreaterThanOrEqual(8); expect(n).toBeLessThanOrEqual(12);
  expect(w.n("crack")).toBe(3 * n);
  expect(w.n("spawn larva") + w.n("spawn BigLarva")).toBe(n);
});

test("scarabs: 4 or 5 bursts of sand", () => {
  const w = world({ biome: 8, tile: () => ({ type: "ground", set: 26 }) });
  w.ev.start("scarabs"); w.run(5);
  expect([4, 5]).toContain(w.n("spawn BombScarab"));
});

test("nothing happens to someone who stands still, and the first one takes 15 to 30 minutes", () => {
  const w = world({ biome: 8, tile: () => ({ type: "ground", set: 26 }) });
  w.ev.start("scarabs"); w.run(12, false);
  expect(w.ev.active).toBe(null); expect(w.log).toEqual([]);
  const v = world({ biome: 8, tile: () => ({ type: "ground", set: 26 }) });
  v.run(890); expect(v.log).toEqual([]);
  v.run(930); expect(v.log.length).toBeGreaterThan(0);
});

test("the rock hangs, then drops", () => { expect(rockUp(2)).toBe(20); expect(rockUp(3)).toBe(0); });
