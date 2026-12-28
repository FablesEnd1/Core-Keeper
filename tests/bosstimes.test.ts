// How the bosses' fights go on in time: getting enraged, healing, the waits between attacks, dying
import { describe, expect, it, vi } from "vitest";
import { Container } from "pixi.js";
import { Azeos, BigSlime, type Boss, type BossHost, Ghorm, HIVE, HiveMother, IGNEOUS, IVY, KING, KingSlime, MALUGAZ, Malugaz, type Mob, MORPHA, RAGE, Rest, scatter } from "../src/bosses";

vi.mock("../src/flash", () => ({ showHit: () => {} })); // (its filter needs a page to draw on)

const world = (at: { x: number; y: number }) => {
  const you = { ...at, alive: true }, log = { hurt: 0, died: 0, sounds: [] as string[] };
  const mob = { x: 0, y: 0, hp: 1, spr: new Container(), aggro: false } as unknown as Mob;
  const host = new Proxy({
    T: 16, layer: new Container(), glow: new Container(), tex: () => undefined, player: () => you, hurt: () => { log.hurt++; }, died: () => { log.died++; },
    sfx: (n: string) => { log.sounds.push(n); }, free: () => true, wall: () => false, water: () => false, count: () => 0, gone: () => false, creature: () => mob,
  } as Partial<BossHost>, { get: (t, k) => (t as Record<string | symbol, unknown>)[k] ?? (() => {}) }) as BossHost;
  return { host, you, log, mob };
};
const one = { hp: 1, damage: 1 }, home = { x: 0, y: 0 };
const run = (b: Boss, s: number, each?: () => void) => { for (let i = 0; i < Math.round(s * 60); i++) { b.update(1 / 60); each?.(); } };

describe("getting enraged", () => {
  it("stops a slime for 2 s, in the middle of its leap too, which then hits nothing", () => {
    const { host, log } = world({ x: 5, y: 0 }), k = new KingSlime(host, home, one);
    k.call();
    while (k.state !== "air") k.update(1 / 60);
    k.hp = KING.hp * KING.enrage;
    k.update(1 / 60);
    expect([k.enraged, k.state]).toEqual([true, "enrage"]);
    const x = k.x;
    run(k, RAGE - 0.1);
    expect([k.state, k.x, log.hurt]).toEqual(["enrage", x, 0]);
    run(k, 0.2);
    expect(k.state).toBe("windup");
    expect(log.sounds.filter((s) => s === "glurchRage").length).toBe(1);
  });
  it("stops Azeos and the Hive Mother", () => {
    const w = world({ x: 5, y: 0 }), a = new Azeos(w.host, home, one);
    a.come(); run(a, 1.5); a.hp = a.max * 0.4; a.update(1 / 60);
    expect(a.state).toBe("enrage");
    run(a, RAGE - 0.1); expect([a.state, a.beams.length]).toEqual(["enrage", 0]);
    run(a, 0.2); expect(a.state).not.toBe("enrage");
    const h = new HiveMother(w.host, home, [], one);
    h.hit(1); run(h, 4); h.hp = h.max * HIVE.enrage; h.update(1 / 60); w.log.sounds.length = 0;
    run(h, RAGE - 0.1); expect(w.log.sounds).not.toContain("hiveAntic");
    run(h, 4); expect(w.log.sounds).toContain("hiveAntic");
  });
  it("stops Ghorm's head", () => {
    const ring = [[200, 0], [200, 40], [160, 40], [160, 0]].map(([x, y]) => ({ x, y })), { host, you } = world({ x: 0, y: 0 }), g = new Ghorm(host, ring, ring[0], one);
    you.x = g.x + 10; you.y = g.y; run(g, 1); g.hp = g.max * 0.8;
    run(g, 1.5); let x = g.x, y = g.y; run(g, 0.4); expect(Math.hypot(g.x - x, g.y - y)).toBeLessThan(0.05);
    run(g, 0.6); x = g.x; y = g.y; run(g, 0.4); expect(Math.hypot(g.x - x, g.y - y)).toBeGreaterThan(0.5);
  });
});

describe("healing", () => {
  it("waits, then comes every 5 s, and starts over when busy", () => {
    const r = new Rest(8), at: number[] = [];
    for (let i = 1; i <= 200; i++) if (r.due(0.1)) at.push(Math.round(i / 10));
    expect(at).toEqual([8, 13, 18]);
    r.busy();
    expect(r.due(7.9)).toBe(false);
  });
  it("never comes in the fight, but soon after you leave it", () => {
    const { host, you } = world({ x: 5, y: 0 }), k = new KingSlime(host, home, one);
    k.call(); k.hp = KING.hp * 0.7;
    run(k, 12, () => { you.x = Math.min(20, k.x + 5); you.y = k.y; });
    expect(k.hp).toBe(KING.hp * 0.7);
    you.x = k.x + 26;
    run(k, KING.restFor - 0.1); expect(k.hp).toBe(KING.hp * 0.7);
    run(k, 0.2); expect(k.hp).toBeCloseTo(KING.hp * 0.85, 3);
  });
  it("comes 8 s after leaving the Hive Mother, 1.1 s after leaving Malugaz", () => {
    const w = world({ x: 5, y: 0 }), h = new HiveMother(w.host, home, [], one);
    h.hit(h.max * 0.2); run(h, 9); const was = h.hp; expect(was).toBeCloseTo(h.max * 0.8, 0);
    w.you.x = 25; run(h, 7.9); expect(h.hp).toBe(was); run(h, 0.2); expect(h.hp).toBeGreaterThan(h.max * 0.99);
    const v = world({ x: 5, y: 0 }), m = new Malugaz(v.host, home, one);
    m.call(); m.hit(m.max * 0.4); run(m, 6); const had = m.hp;
    v.you.x = 12; run(m, 1); expect(m.hp).toBe(had); run(m, 0.2); expect(m.hp).toBeCloseTo(had + m.max * 0.2, 3);
  });
});

describe("the waits between attacks", () => {
  // when each cast of a slime begins and ends
  const casts = (what: "ivy" | "morpha" | "igneous", s: number) => {
    const { host, you } = world({ x: 5, y: 0 }), k = new BigSlime(host, what, home, one), out: [number, number][] = [];
    k.call();
    let t = 0, on = false;
    run(k, s, () => {
      k.hp = k.max * 0.85; you.x = k.x > 0 ? k.x - 4 : k.x + 4; you.y = k.y; t += 1 / 60;
      const c = k.state === "cast"; if (c && !on) out.push([t, 0]); if (!c && on) out[out.length - 1][1] = t; on = c;
    });
    return out.filter((c) => c[1]);
  };
  // (a cast can also have to wait for the end of a leap)
  it.each([["morpha", MORPHA.bubble.cd, 4], ["igneous", IGNEOUS.fire.cd, 4], ["ivy", IVY.rain.cd, 2.2]] as const)("%s: from the end of a cast to the next", (what, cd, long) => {
    const c = casts(what, 90);
    expect(c.length).toBeGreaterThan(2);
    expect(c[0][0]).toBeGreaterThan(cd[0] - 0.1);
    for (const [from, to] of c) expect(to - from).toBeGreaterThan(long - 0.1);
    for (let i = 1; i < c.length; i++) { const d = c[i][0] - c[i - 1][1]; expect(d).toBeGreaterThan(cd[0] - 0.1); expect(d).toBeLessThan(cd[1] + 2.2); }
  });
  it("Malugaz's rain first comes after 8 s", () => {
    const { host, mob } = world({ x: 5, y: 0 }), m = new Malugaz(host, home, one);
    m.call(); m.hit(m.max * 0.1);
    let t = 0, first = 0;
    run(m, 14, () => { t += 1 / 60; mob.act = undefined; /* (the game ends what it plays) */ if (!first && m.drops.length) first = t; });
    expect(first).toBeGreaterThan(MALUGAZ.rain.cd);
  });
  it("a rain comes down in the middle of tiles, and not where it may not", () => {
    for (let i = 0; i < 300; i++) {
      const p = scatter(0.5, 0.5, 3, 8, (x) => x > 0);
      if (p) expect([Math.abs(p.x % 1), Math.abs(p.y % 1), p.x > 1]).toEqual([0.5, 0.5, true]);
      const q = scatter(0.5, 0.5, 3, 8, () => true)!, d = Math.hypot(q.x - 0.5, q.y - 0.5);
      expect(d).toBeGreaterThan(2.2); expect(d).toBeLessThan(3 + 5 * Math.SQRT2 + 0.8);
    }
    expect(scatter(0, 0, 1, 6, () => false)).toBe(null);
  });
});

describe("dying", () => {
  it("a slime leaves its chest after 3.2 s", () => {
    const { host, log } = world({ x: 5, y: 0 }), k = new KingSlime(host, home, one);
    k.call(); run(k, 0.1); k.hit(1e6);
    run(k, 3.1); expect(log.died).toBe(0);
    run(k, 0.2); expect(log.died).toBe(1);
  });
});

describe("the Hive Mother's eggs", () => {
  const grown = () => {
    const w = world({ x: 5, y: 0 }), born: string[] = [];
    (w.host as unknown as Record<string, unknown>).spawn = (k: string) => { born.push(k); };
    const h = new HiveMother(w.host, home, [{ x: 8, y: 8 }], one);
    const grow = () => { h.hit(1); for (let i = 0; i < 1200 && h.eggs[0].t < 0; i++) h.update(1 / 60); };
    return { h, born, egg: h.eggs[0], grow };
  };
  it("can't be hit until they grow, and hatch when left alone", () => {
    const { h, born, egg, grow } = grown();
    expect(h.parts().filter((p) => p.x === egg.x).length).toBe(0);
    grow();
    expect([egg.t >= 0, egg.hp]).toEqual([true, 1530]);
    run(h, 8); expect(born.length).toBeGreaterThan(2);
  });
  it("struck down before that, bring nothing", () => {
    const { h, born, egg, grow } = grown(); const hp = h.max;
    grow();
    expect(h.parts().some((p) => p.x === egg.x && p.y === egg.y)).toBe(true);
    h.hit(1000, egg.x, egg.y); expect([egg.hp, h.pieceBars().length]).toEqual([530, 1]);
    h.hit(1000, egg.x, egg.y); expect([egg.hp, egg.t, h.pieceBars().length]).toEqual([0, -1, 0]);
    expect(h.hp).toBeGreaterThanOrEqual(hp - 1);
    run(h, 5); expect(born).toEqual([]);
  });
});
