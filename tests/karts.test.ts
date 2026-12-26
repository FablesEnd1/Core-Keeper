import { describe, expect, it } from "vitest";
import { ITEM_TO_TILE, OPTIONAL_FILES, PROPS, RECIPES, REQUIRED_FILES, RUIN_KART, SFX, SMASHED, SPECIAL_USE } from "../src/config";
import { type Kart, KART, KART_FILES, kartDir, kartFace, kartFrame, type KartInput, kartStep, newKart, VEHICLES } from "../src/vehicles";

const IDS = ["speedergokart", "renegadegokart", "primitivegokart"];
const none: KartInput = { gas: false, back: false, brake: false, turn: 0 };
const run = (id: string, k: Kart, input: Partial<KartInput>, s: number, slip = false) => { for (let i = 0; i < Math.round(s * 60); i++) k = kartStep(k, { ...none, ...input }, VEHICLES[id], 1 / 60, slip); return k; };

describe("go-karts", () => {
  it("can be made, and are ridden rather than put down as objects", () => {
    for (const id of IDS) {
      expect(RECIPES.some((r) => r.id === id), id).toBe(true);
      expect(ITEM_TO_TILE[id]).toBeUndefined();
      expect(SFX[VEHICLES[id].kart!.motor], id).toBeTruthy();
      expect(SFX[VEHICLES[id].kart!.honk], id).toBeTruthy();
    }
    expect(PROPS[RUIN_KART].oid).toBe(6592);
    expect(SPECIAL_USE.has(RUIN_KART)).toBe(true);
    expect(SMASHED.has(RUIN_KART)).toBe(false);
    expect(SMASHED.size).toBeGreaterThan(100);
  });
  it("an older pick of the game's files still opens", () => {
    for (const f of KART_FILES) expect(OPTIONAL_FILES).toContain(f);
    expect(REQUIRED_FILES).not.toContain("RuinBuggy.png");
  });
  it("tops out at twice your speed times its own", () => {
    for (const id of IDS) {
      const k = run(id, newKart(0), { gas: true }, 30);
      expect(k.speed).toBe(KART.top);
      expect(k.vx).toBeCloseTo(2 * VEHICLES[id].speed, 1);
      expect(Math.abs(k.vy)).toBeLessThan(0.01);
    }
    expect(run("renegadegokart", newKart(0), { gas: true }, 1).speed).toBeGreaterThan(run("speedergokart", newKart(0), { gas: true }, 1).speed);
  });
  it("rolls to a stop, sooner with the brake", () => {
    const fast = run("speedergokart", newKart(0), { gas: true }, 10);
    const off = run("speedergokart", fast, {}, 0.5), brake = run("speedergokart", fast, { brake: true }, 0.5);
    expect(off.speed).toBeCloseTo(fast.speed - 1, 1);
    expect(brake.speed).toBeLessThan(off.speed);
    const end = run("speedergokart", fast, {}, 3);
    expect([end.speed, end.vx, end.vy]).toEqual([0, 0, 0]);
  });
  it("backs up slowly, and steers the other way round then", () => {
    const k = run("primitivegokart", newKart(0), { back: true }, 2);
    expect(k.speed).toBe(KART.reverse);
    expect(k.vx).toBeLessThan(0);
    expect(kartStep(k, { ...none, back: true, turn: 1 }, VEHICLES.primitivegokart, 1 / 60).ang).toBeLessThan(0);
  });
  it("only turns while it goes, 300 degrees a second", () => {
    expect(run("speedergokart", newKart(0), { turn: 1 }, 1).ang).toBe(0);
    const k = run("speedergokart", newKart(0), { gas: true }, 1);
    expect(run("speedergokart", k, { gas: true, turn: 1 }, 0.3).ang).toBeCloseTo(Math.PI / 2, 5);
  });
  it("the speeder slides through a bend further than the renegade", () => {
    const slide = (id: string, slip = false) => { const k = run(id, run(id, newKart(0), { gas: true }, 1), { gas: true, turn: 1 }, 0.3, slip); return k.vx / Math.hypot(k.vx, k.vy); };
    expect(slide("speedergokart")).toBeGreaterThan(slide("renegadegokart"));
    expect(slide("speedergokart", true)).toBeGreaterThan(slide("speedergokart"));
  });
  it("picks its picture, its shadow's and the way you look from where it points", () => {
    const at = (deg: number) => (deg * Math.PI) / 180;
    expect([90, 45, 0, -45, -90].map((d) => kartDir(at(d)).slice(0, 2))).toEqual([[0, false], [1, false], [2, false], [3, false], [4, false]]);
    expect([135, 180, -135].map((d) => kartDir(at(d)).slice(0, 2))).toEqual([[1, true], [2, true], [3, true]]);
    expect([90, 0, 180, -90, -45, 45].map((d) => kartFace(at(d)))).toEqual(["D", "R", "L", "U", "U", "R"]);
    expect(kartFrame(at(-90), false, true, true, 0.16)).toEqual([19 * 48, 5 * 48, 48, 48]);
    expect(kartFrame(at(0), true, true, false, 0.05)).toEqual([5 * 48, 2 * 48, 48, 48]);
    expect(kartFrame(at(90), true, false, false, 9)).toEqual([0, 0, 48, 48]);
  });
});
