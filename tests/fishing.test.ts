import { describe, expect, it } from "vitest";
import { Fishing, type FishEnv, type FishEvent, fishingNeeded, fishingTables } from "../src/fishing";
import { LOCKED_CHESTS, LOCKED_TILE, RECIPES, RODS, WEAPONS } from "../src/config";

const env = (o: Partial<FishEnv> & { fishing?: number; needed?: number } = {}): FishEnv => ({
  stats: () => ({ fishing: o.fishing ?? 21, bites: 0, moreFish: 0, moreLoot: 0, closer: 0 }),
  land: () => ({ needed: o.needed ?? 0, shoal: false }),
  roll: (fish) => ({ item: fish ? "fish" : "thing", oid: fish ? 9704 : 100, fish }),
  rnd: () => 0, ...o,
});
// run for a time, or until something happens; hold(f) says whether the button is down
const run = (f: Fishing, secs: number, hold: (f: Fishing) => boolean, until?: FishEvent) => {
  const seen: FishEvent[] = [];
  let was = false;
  for (let t = 0; t < secs; t += 0.02) {
    const h = hold(f);
    const e = f.update(0.02, h, h && !was);
    was = h;
    seen.push(...e);
    if (until && e.includes(until)) break;
  }
  return seen;
};
const cast = (f: Fishing) => { run(f, 0.04, () => true); return run(f, 1, () => false, "land"); };

describe("fishing", () => {
  it("throws further the longer the button is held, up to 3 tiles", () => {
    const a = new Fishing(env()), b = new Fishing(env());
    cast(a);
    run(b, 5, () => true, "throw");
    expect(a.reach).toBeLessThan(1);
    expect(b.reach).toBeCloseTo(3);
  });
  it("pulls straight back up when the hook misses the water", () => {
    const f = new Fishing(env({ land: () => null }));
    run(f, 0.04, () => true);
    expect(run(f, 3, () => false, "done")).toEqual(["throw", "miss", "pull", "done"]);
    expect(f.catch).toBeNull();
  });
  it("catches a fish by reeling only while it is calm", () => {
    const f = new Fishing(env());
    cast(f);
    expect(run(f, 20, () => false, "bite")).toContain("bite");
    const seen = run(f, 30, (g) => g.phase === "wait" || (g.phase === "mini" && !g.struggling), "done");
    expect(seen).toContain("caught");
    expect(f.catch?.fish).toBe(true);
  });
  it("snaps the line when you keep reeling a hard fighter, and loses the fish when you don't reel", () => {
    const hard = new Fishing(env({ roll: () => ({ item: "x", oid: 9713, fish: true }) }));
    cast(hard); run(hard, 20, () => false, "bite");
    // the pattern starts struggling, 2 s on and 1.5 s calm
    expect(run(hard, 30, () => true, "done")).toContain("snapped");
    expect(hard.catch).toBeNull();
    const idle = new Fishing(env());
    cast(idle); run(idle, 20, () => false, "bite");
    run(idle, 0.04, () => true);
    expect(run(idle, 30, () => false, "done")).toContain("escaped");
  });
  it("never bites when your fishing is too low for the water", () => {
    const f = new Fishing(env({ needed: 60 }));
    cast(f);
    const seen = run(f, 40, () => false);
    expect(seen).toContain("unskilled");
    expect(seen).not.toContain("bite");
  });
  it("picks tables by biome in plain water and by the water itself elsewhere", () => {
    expect(fishingTables(1, 0)).toEqual({ loot: 501, fish: 500 });
    expect(fishingTables(5, 0).loot).toBe(507);
    expect(fishingTables(1, 10).loot).toBe(523);
    expect(fishingNeeded(1, 0)).toBe(20);
    expect(fishingNeeded(3, 0)).toBe(100);
  });
  it("has rods, staffs, charged bows, keys and locked chests hooked up", () => {
    expect(Object.keys(RODS)).toHaveLength(7);
    for (const r of Object.keys(RODS)) expect(RECIPES.some((x) => x.id === r), r).toBe(true);
    expect(Object.values(WEAPONS).filter((w) => w.magic && w.mana && w.ranged?.sheet).length).toBe(16); // seven staffs, two scepters; two meteor staffs and five scepters from past the wall
    expect(WEAPONS.woodbow.ranged?.wind).toMatchObject({ time: 1, dmg: 2, speed: 3 });
    expect(Object.keys(LOCKED_CHESTS)).toHaveLength(10);
    expect(LOCKED_TILE.Copper).toBeGreaterThan(0);
    for (const n of ["Copper", "Iron", "Scarlet"]) expect(RECIPES.some((x) => x.id === LOCKED_CHESTS[LOCKED_TILE[n]].key), n).toBe(true);
  });
});
