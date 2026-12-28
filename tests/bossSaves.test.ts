// Leaving in the middle of a boss fight: every boss comes back as hurt as you left it, and a beaten one stays beaten
import { describe, expect, it } from "vitest";
import { Container } from "pixi.js";
import { Azeos, beaten, BigSlime, type Boss, type BossHost, type BossSave, Ghorm, HiveMother, KingSlime, Malugaz, Omoroth, Raakar } from "../src/bosses";
import { Commander } from "../src/commander";
import { HYDRAS, Hydra, type HydraKind } from "../src/hydra";
import { Nimruza } from "../src/nimruza";
import { Sahabar } from "../src/sahabar";
import { Urschleim } from "../src/urschleim";

const host = new Proxy({ T: 16, layer: new Container(), glow: new Container(), tex: () => undefined, player: () => ({ x: 3, y: 0, alive: true }), free: () => true, wall: () => false, water: () => false, count: () => 0, gone: () => false } as Partial<BossHost>,
  { get: (t, k) => (t as Record<string | symbol, unknown>)[k] ?? (() => {}) }) as BossHost;
const one = { hp: 1, damage: 1 }, home = { x: 0, y: 0 }, ring = [[200, 0], [200, 40], [160, 40], [160, 0]].map(([x, y]) => ({ x, y }));
type Make = (s?: BossSave) => Boss;
const all: Record<string, Make> = {
  king: (s) => new KingSlime(host, home, one, s), ghorm: (s) => new Ghorm(host, ring, ring[0], one, s), hive: (s) => new HiveMother(host, home, [], one, s),
  azeos: (s) => new Azeos(host, home, one, s), omoroth: (s) => new Omoroth(host, [home, { x: 9, y: 0 }], one, s), raakar: (s) => new Raakar(host, home, one, s),
  ivy: (s) => new BigSlime(host, "ivy", home, one, s), morpha: (s) => new BigSlime(host, "morpha", home, one, s), igneous: (s) => new BigSlime(host, "igneous", home, one, s),
  nimruza: (s) => new Nimruza(host, home, one, s), sahabar: (s) => new Sahabar(host, home, one, s), urschleim: (s) => new Urschleim(host, one, s),
  ...Object.fromEntries((Object.keys(HYDRAS) as HydraKind[]).map((k) => [k, (s?: BossSave) => new Hydra(host, k, one, s)])),
};
const again = (make: Make, b: Boss) => make(JSON.parse(JSON.stringify(b.save())) as BossSave);

describe("a boss fight you left", () => {
  for (const [name, make] of Object.entries(all)) it(`goes on with ${name} as hurt as it was`, () => {
    const b = make(), w = b as unknown as { here?: boolean; state?: string; call?: () => unknown };
    // as it is once the fight is on: called, out of its hole, standing
    if (name === "king" || name === "nimruza") w.call!();
    if ("here" in b) w.here = true;
    if (name === "sahabar") w.state = "walk";
    const full = b.hp;
    expect(full).toBeGreaterThan(0);
    b.hp = Math.round(full * 0.6);
    const c = again(make, b);
    expect([c.hp, c.dead]).toEqual([b.hp, false]);
  });
  it("is over once you have won", () => {
    for (const [name, make] of Object.entries(all)) {
      if (name in HYDRAS) continue; // (they always come back)
      const b = make(); b.dead = true;
      expect([name, again(make, b).dead]).toEqual([name, true]);
    }
  });
  it("doesn't count the Commander in its meteor or an uncalled Nimruza as beaten (the Core's ending waits for the Commander)", () => {
    const world = { souls: () => true, shatter: () => {}, rocks: () => {}, pull: () => {} };
    const c = new Commander(host, world, home, one), n = new Nimruza(host, home, one);
    expect([beaten("commander", c.save()), beaten("commander", undefined), beaten("nimruza", n.save())]).toEqual([false, false, false]);
    const fought = new Commander(host, world, home, one, { hp: 700, i: 1 });
    expect([fought.save().hp, fought.dead, beaten("commander", fought.save())]).toEqual([700, false, false]);
    expect(beaten("commander", new Commander(host, world, home, one, { dead: true, i: 1 }).save())).toBe(true);
    n.call(); n.hp = 1; n.dying = 0; const s = n.save();
    expect([beaten("nimruza", s), beaten("nimruza", new Nimruza(host, home, one, s).save()), beaten("azeos", { dead: true })]).toEqual([true, true, true]);
  });
  it("starts anew with Malugaz: he is gone when you leave, and you call him again", () => {
    const m = new Malugaz(host, home, one); m.hp = 5;
    expect(again((s) => new Malugaz(host, home, one, s), m).hp).toBe(m.max);
  });
});
