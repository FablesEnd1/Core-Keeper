import { describe, expect, it } from "vitest";
import { boxBugs, CRITTERS, inNet, isCritter, pickCritter } from "../src/critters";
import { boatStep, type Cart, cartStep, VEHICLES } from "../src/vehicles";
import { consumeConds, cookDish, CREATURE_BY_ID, DISHES, ENEMY, FOOD, isIngredient, ITEM_ICONS, ITEM_OF_OID, ITEM_TO_TILE, labelOf, POUCHES, RECIPES } from "../src/config";

describe("critters", () => {
  it("every one is a creature and an item", () => {
    for (const c of CRITTERS) {
      expect(ENEMY[c.kind], c.kind).toBeTruthy();
      expect(ITEM_OF_OID[c.oid], c.kind).toBeTruthy();
      expect(isCritter(CREATURE_BY_ID[c.oid])).toBe(true);
    }
  });
  it("live in their biome or on their ground, else beetles", () => {
    expect(pickCritter(3, 1, 0.99)).toBe("CritterCockroach");
    expect(pickCritter(9, 55, 0)).toBe("CritterTinySnail");
    expect(pickCritter(0, 0, 0.5)).toBe("CritterBeetle");
    for (const r of [0, 0.5, 0.99]) expect(pickCritter(1, 55, r)).not.toBe("CritterWorm"); // crystal ground keeps to its own
  });
  it("come out of crates: one or two, five to eight from a big one, three times in ten", () => {
    const rolls = (...r: number[]) => () => r.shift()!;
    expect(boxBugs(5611, false, rolls(0.29, 0))).toEqual({ kind: "CritterBeetle", n: 1 });
    expect(boxBugs(5611, false, rolls(0.29, 0.99))).toEqual({ kind: "CritterBeetle", n: 2 });
    expect(boxBugs(5842, true, rolls(0, 0))).toEqual({ kind: "CritterBeetle", n: 5 });
    expect(boxBugs(5842, true, rolls(0, 0.99))).toEqual({ kind: "CritterBeetle", n: 8 });
    expect(boxBugs(6860, false, rolls(0, 0))!.kind).toBe("CritterShrew");
    expect(boxBugs(5611, false, rolls(0.3))).toBe(null);
    expect(boxBugs(undefined, false, rolls(0))).toBe(null);
  });
  it("the net reaches ahead and to the sides, not behind", () => {
    expect(inNet(1.4, 0.9, 1, 0)).toBe(true);
    expect(inNet(-0.1, 0, 1, 0)).toBe(false);
    expect(inNet(0.9, -1.4, 0, -1)).toBe(true);
    expect(inNet(0, -1.6, 0, -1)).toBe(false);
  });
});

describe("cooking", () => {
  it("all the ingredients cook, whichever way round", () => {
    const all = Object.keys(FOOD).filter(isIngredient);
    expect(all.length).toBe(80); // 81 in the data; AmberLarva and AmberLarva2 are one item
    for (const a of all) {
      const id = cookDish(a, "mushroom")!;
      expect(id, a).toBe(cookDish("mushroom", a));
      expect(consumeConds(id)!.some((k) => k.id === "food")).toBe(true);
      expect(labelOf(id)).not.toMatch(/undefined/);
    }
    expect(Object.keys(DISHES).length).toBe(45);
    for (const d of Object.keys(DISHES)) expect(ITEM_ICONS[`dish_${d}`], d).toBeTruthy();
  });
  it("a golden plant leads and makes the rare dish, a quarter stronger", () => {
    const id = cookDish("mushroom", "heartberryrare")!;
    expect(id).toBe("cooked:puddingrare:heartberryrare:mushroom");
    expect(consumeConds(id)!.find((k) => k.id === "maxhp")!.value).toBe(Math.round(50 * 1.25));
  });
  it("two golden ones add 15%", () => {
    const id = cookDish("heartberryrare", "heartberryrare")!;
    expect(consumeConds(id)!.find((k) => k.id === "maxhp")!.value).toBe(Math.round(50 * 1.25 * 1.15));
  });
});

describe("pouches", () => {
  it("18 of them, each with its own goods", () => {
    expect(Object.keys(POUCHES).length).toBe(18);
    expect(POUCHES.oreblockpouch.size).toBe(5);
    expect(POUCHES.oreblockpouch.items.has("copper")).toBe(true);
    expect(POUCHES.largefishpouch.size).toBe(10);
    expect(POUCHES.largefishpouch.items.has("copper")).toBe(false);

  });
  it("can be made, like the net, the rails and the vehicles", () => {
    // (no station's list has the large ones)
    for (const id of [...Object.keys(POUCHES).filter((p) => !p.startsWith("large")), "bugnet", "rail", ...Object.keys(VEHICLES)]) expect(RECIPES.some((r) => r.id === id), id).toBe(true);
    for (const id of ["rail", ...Object.keys(VEHICLES)]) expect(ITEM_TO_TILE[id]).toBeUndefined();
  });
});

describe("vehicles", () => {
  it("a boat eases up to speed and drifts to a stop", () => {
    let v: [number, number] = [0, 0];
    for (let i = 0; i < 60; i++) v = boatStep(v, [1, 0], 1 / 30);
    expect(v[0]).toBeGreaterThan(0.97);
    v = boatStep(v, [0, 0], 1 / 30);
    expect(v[0]).toBeGreaterThan(0.8);
    for (let i = 0; i < 60; i++) v = boatStep(v, [0, 0], 1 / 30);
    expect(v).toEqual([0, 0]);
  });
  const track = new Set(["0,0", "1,0", "2,0", "3,0", "3,1", "3,2"]);
  const rail = (x: number, y: number) => track.has(`${x},${y}`);
  const ride = (c: Cart, input: [number, number], n: number) => { for (let i = 0; i < n; i++) c = cartStep(c, input, 1 / 60, 800, rail); return c; };
  it("a cart follows the bend and stops at the end of the line", () => {
    const c = ride({ x: 0.5, y: 0.5, dx: 1, dy: 0, v: 0 }, [1, 0], 240);
    expect([c.x, c.y, c.v]).toEqual([3.5, 2.5, 0]);
  });
  it("only starts along a rail, and rolls to a stop when let go", () => {
    expect(ride({ x: 0.5, y: 0.5, dx: 1, dy: 0, v: 0 }, [0, 1], 30).v).toBe(0);
    let c = ride({ x: 0.5, y: 0.5, dx: 1, dy: 0, v: 0 }, [1, 0], 12);
    expect(c.v).toBeCloseTo(200, 0);
    c = ride(c, [0, 0], 30);
    expect(c.v).toBe(0);
    expect(c.x).toBeGreaterThan(0.5);
    expect(c.y).toBe(0.5);
    expect(ride(c, [-1, 0], 120).x).toBeCloseTo(0.5, 5);
  });
  it("waits at a fork", () => {
    const fork = new Set(["0,0", "1,0", "1,1", "1,-1"]);
    let c: Cart = { x: 0.5, y: 0.5, dx: 1, dy: 0, v: 300 };
    for (let i = 0; i < 60; i++) c = cartStep(c, [0, 0], 1 / 60, 800, (x, y) => fork.has(`${x},${y}`));
    expect([c.x, c.y, c.v]).toEqual([1.5, 0.5, 0]);
    for (let i = 0; i < 120; i++) c = cartStep(c, [0, -1], 1 / 60, 800, (x, y) => fork.has(`${x},${y}`));
    expect([c.x, c.y]).toEqual([1.5, -0.5]);
  });
});
