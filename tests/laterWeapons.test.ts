import { describe, expect, it } from "vitest";
import { chained, chainFrom, CURSE_BURST, FLIGHT, speedAt, Stacks, swingBox, swingDamage, trailOf } from "../src/laterWeapons";
import { Minion, MINIONS, type MinionHost, poisonOf } from "../src/minions";
import { BEAMS, ITEM_FROM_OBJECT, LATER_SHEETS, MINION_DEFS, moreText, OPTIONAL_FILES, SWINGS, TOMES, WEAPONS } from "../src/config";

describe("the later weapons", () => {
  it("all of them fire", () => {
    for (const o of ["LegendaryBow", "BubbleGun", "ThrowingDaggers", "Burnzooka", "ScarabMortar", "RazorFlake", "VoidOrbGun", "Minigun", "LegendaryMortar", "LavaMortar", "MeteorStaff", "MeteorStaffLesser",
      "NatureScepter", "LegendaryScepter", "SeaScepter", "CrystalScepter", "PandoriumScepter", "HarpoonGun", "SniperRifle"]) {
      const w = WEAPONS[ITEM_FROM_OBJECT[o]];
      expect(w?.ranged, o).toBeTruthy();
      expect(w.damage, o).toBeGreaterThan(0);
      expect(w.ranged!.speed > 0 || w.ranged!.lob, o).toBeTruthy();
    }
    for (const o of ["LaserDrillTool", "LightningGun", "LegendaryStaff", "Flamethrower"]) expect(BEAMS[ITEM_FROM_OBJECT[o]], o).toBeTruthy();
  });
  it("cost mana when they are magic", () => {
    for (const [o, n] of [["MeteorStaff", 56], ["LegendaryScepter", 20], ["NatureScepter", 11], ["LegendaryStaff", 6]] as const) expect(WEAPONS[ITEM_FROM_OBJECT[o]].mana, o).toBe(n);
  });
  it("a razor flake turns round every half second", () => {
    const f = FLIGHT[9253];
    expect([0.2, 0.6, 1.2, 1.7].map((t) => speedAt(f, t))).toEqual([1, -1, 1, -1]);
  });
  it("a bubble slows down and hangs still", () => {
    const f = FLIGHT[9225];
    expect(speedAt(f, 0)).toBeCloseTo(0.5);
    expect(speedAt(f, 0.7)).toBeGreaterThan(0.9);
    expect(Math.abs(speedAt(f, 5))).toBeLessThan(0.02);
    expect(speedAt(undefined, 3)).toBe(1);
  });
  it("charges stop at their cap and run out one by one, the beam's all at once", () => {
    const s = new Stacks();
    for (let i = 0; i < 12; i++) s.add("blasts");
    expect(s.of("blasts")).toBe(8);
    s.update(5.01); expect(s.of("blasts")).toBe(7);
    s.update(4.9); expect(s.of("blasts")).toBe(7);
    s.add("beam", 10); s.add("beam", 10); expect(s.of("beam")).toBe(20);
    s.update(2.6); expect(s.of("beam")).toBe(0);
    expect(s.take("blasts")).toBe(6); expect(s.of("blasts")).toBe(0);
  });
  it("chains 3 blasts, then 5", () => {
    expect(chained(0)).toHaveLength(0);
    expect(chained(2).every((q) => q.at === 0.2)).toBe(true);
    const all = chained(8);
    expect(all.filter((q) => Math.abs(Math.hypot(q.dx, q.dy) - 1) < 1e-9)).toHaveLength(3);
    expect(all.filter((q) => Math.abs(Math.hypot(q.dx, q.dy) - 2) < 1e-9)).toHaveLength(5);
    expect(CURSE_BURST).toHaveLength(6);
  });
  it("lightning jumps to the closest, never twice, never too far", () => {
    const [a, b, c, d] = [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 6, y: 0 }, { x: 20, y: 0 }];
    expect(chainFrom(a, [d, c, b, a], 3, 5)).toEqual([b, c]);
  });
  it("their pictures can be missing from an older pick of files", () => {
    expect(LATER_SHEETS.length).toBeGreaterThan(20);
    for (const f of LATER_SHEETS) expect(OPTIONAL_FILES, f).toContain(f);
  });
  it("melee weapons with a charged swing have one", () => {
    const at = (o: string) => SWINGS[ITEM_FROM_OBJECT[o]];
    for (const o of ["TinAxe", "BattleAxe", "OctarineAxe", "AnchorAxe", "LavaAxe", "PandoriumAxe", "HuntingSpear", "IronHalberdSpear", "AncientSpear", "LegendarySword", "ShardClub", "VoidClub", "LegendaryMiningPick"]) expect(at(o), o).toBeTruthy();
    expect(swingDamage(at("LegendarySword"), 1)).toBeCloseTo(3);
    expect(swingDamage(at("LavaAxe"), 0)).toBe(1);
    expect(swingBox({ base: 1.5, extra: 0, wide: 1 }, at("LavaAxe"), 1).base).toBeCloseTo(3.75);
    expect(swingBox({ base: 1, extra: 1.1, wide: 0 }, at("AncientSpear"), 1).extra).toBeCloseTo(4.29);
    expect([0.2, 0.34, 0.7, 1].map((w) => trailOf(at("ShardClub"), w))).toEqual([0, 2, 4, 6]);
  });
  it("the four later tomes call something", () => {
    for (const o of ["TomeOfMelee", "TomeOfPoison", "TomeOfOrbit", "TomeOfRadiation"]) {
      expect(TOMES[ITEM_FROM_OBJECT[o]], o).toBeTruthy();
      expect(MINION_DEFS[MINIONS[o].entity]?.anims.length, o).toBeGreaterThan(0);
    }
    expect(poisonOf(MINIONS.TomeOfPoison, 10)).toBeCloseTo(53.25);
  });
  it("an orbiting one circles you at two tiles and hits twice a second", () => {
    const m = new Minion("TomeOfOrbit", 10, 0, 0);
    let hits = 0, t = 0;
    const h = { x: 0, y: 0, foes: () => [], free: () => true, came: () => {}, strike: () => {}, shoot: () => {}, wall: () => false, dig: () => {}, touch: () => { hits++; return true; } } as unknown as MinionHost;
    for (let i = 0; i < 100; i++) { t += 0.02; m.update(0.02, 10, { ...h, ring: { x: 5, y: 5, i: 0, n: 1, t } }); expect(Math.hypot(m.x - 5, m.y - 5)).toBeCloseTo(2); }
    expect(hits).toBeGreaterThanOrEqual(4);
    expect(hits).toBeLessThanOrEqual(5);
  });
  it("what the later gear does has words", () => { for (const c of [53, 63, 170, 175, 184, 192, 221, 239, 262, 299, 334]) expect(moreText(c, 10).length, String(c)).toBeGreaterThan(5); });
});
