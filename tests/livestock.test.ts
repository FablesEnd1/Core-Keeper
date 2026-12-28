// Farm animals, riding, the training dummy and the fishing net
import { describe, expect, it } from "vitest";
import { GEN_ITEM_INFO, ITEM_OF_OID } from "../src/config";
import { CREATURES } from "../src/creaturesData";
import { cageCards, cagesOf, cageUp, CATTLE, dummyDps, dummyHit, fullAt, HERD, KELP_FOOD, looksForFood, MOUNT_OF, newDummy, partRank, PLANT_FOOD, reachAnimal, readyToBreed, riderRank, seatLift } from "../src/livestock";
import { NET, netCovers, netStep, newNet } from "../src/nets";

describe("livestock", () => {
  it("keeps its name, meals and breeding switch in a cage, and only then marks the item", () => {
    expect(cageUp({})).toBeUndefined();
    const d = cageUp({ called: "Bessie", meals: 2, noBreed: true }, () => 0.5)!;
    expect(cagesOf([{ d }, { d: 3 }, null, {}])).toEqual([[d, { called: "Bessie", meals: 2, noBreed: true }]]);
    cageCards.clear();
    // (one to a slot, so no two animals become one stack)
    for (const id of Object.keys(CATTLE)) { const i = ITEM_OF_OID[Number(id)]; expect([i, GEN_ITEM_INFO[i]?.stack === false]).toEqual([i, true]); }
  });
  it("every grown animal has goods, a young one and a mount", () => {
    const ids = new Set(CREATURES.map((c) => c.id));
    for (const [id, c] of Object.entries(CATTLE)) {
      expect(ids.has(Number(id))).toBe(true);
      if (!c.baby) continue;
      expect(CATTLE[c.baby].adult).toBe(Number(id));
      expect(ids.has(MOUNT_OF[Number(id)])).toBe(true);
      expect(ITEM_OF_OID[c.gives!]).toBeTruthy();
    }
  });
  it("its foods are items", () => {
    for (const o of [...PLANT_FOOD, ...KELP_FOOD]) expect(ITEM_OF_OID[o], String(o)).toBeTruthy();
  });
  it("looks for food only when less than half full", () => {
    expect([fullAt(1300), fullAt(1304)]).toEqual([4, 1]);
    expect([0, 1, 2, 4].map((f) => looksForFood(1300, f))).toEqual([true, true, false, false]);
    expect([0, 1].map((f) => looksForFood(1304, f))).toEqual([true, false]);
  });
  it("breeds only when grown, full and after 30 meals", () => {
    expect(readyToBreed(1300, HERD.full, HERD.meals)).toBe(true);
    expect(readyToBreed(1300, HERD.full, HERD.meals - 1)).toBe(false);
    expect(readyToBreed(1300, HERD.full - 1, HERD.meals)).toBe(false);
    expect(readyToBreed(1304, HERD.full, HERD.meals)).toBe(false);
  });
  it("the leash reaches the animal in front, not one far off", () => {
    expect(reachAnimal([{ x: 1, y: 0 }], 0, 0, 1, 0)).toBeTruthy();
    expect(reachAnimal([{ x: 5, y: 0 }], 0, 0, 1, 0)).toBeFalsy();
  });
  it("the rider is on the saddle and behind the head, but in front of it seen from behind", () => {
    expect(seatLift(0.4, -1.2, 10)).toBeCloseTo(22);
    for (const w of ["down", "side"] as const) {
      expect(riderRank(w)).toBeGreaterThan(partRank("cowMountSaddle", w));
      expect(riderRank(w)).toBeLessThan(partRank("cowMountHead", w));
    }
    expect(riderRank("up")).toBeGreaterThan(partRank("cowMountHead", "up"));
  });
  it("the training dummy shows damage per second only after hits", () => {
    const d = newDummy(0, 0);
    expect(dummyDps(d, 0)).toBeNull();
    for (let t = 0; t <= 5; t++) dummyHit(d, 50, t);
    expect(d.sum).toBeGreaterThan(0);
  });
});

describe("the fishing net", () => {
  it("covers 3 x 3 tiles", () => {
    const n = newNet(5, 5);
    expect([netCovers(n, 4, 4), netCovers(n, 6, 6), netCovers(n, 7, 5)]).toEqual([true, true, false]);
  });
  it("turns a critter into a fish within 8 to 12 minutes, and leaves other things", () => {
    const n = newNet(0, 0), bait = (id: string) => id === "worm";
    n.slots[0] = { id: "worm", n: 1 };
    n.slots[1] = { id: "stone", n: 1 };
    let s = 0;
    while (n.slots[0]!.id === "worm" && s < 2000) { netStep(n, 1, bait, () => "fish"); s++; }
    expect(n.slots[0]!.id).toBe("fish");
    expect(n.slots[1]!.id).toBe("stone");
    expect(s).toBeGreaterThanOrEqual(NET.time[0]);
    expect(s).toBeLessThanOrEqual(NET.time[1] + 2);
  });
});
