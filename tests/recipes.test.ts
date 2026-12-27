import { describe, expect, it } from "vitest";
import { ARMOR, consumeConds, FOOD, ITEM_FROM_OBJECT, POTIONS, RECIPES, STATION_INCLUDES, STATION_INFO, STATION_ITEM, WEAPONS } from "../src/config";
import { EAT_ROWS } from "../src/foodData";
import { GEN_STATIONS } from "../src/gearData";

describe("recipes and food", () => {
  it("gives every recipe of a station a place of its own", () => {
    const stations = new Map<string, (number | undefined)[]>();
    for (const r of RECIPES) stations.set(r.station, [...(stations.get(r.station) ?? []), r.slot]);
    const bad = [...stations].filter(([, at]) => {
      const set = at.filter((s) => s !== undefined);
      // either all in the order they're listed, or each at its own place
      return set.length > 0 && (set.length !== at.length || new Set(set).size !== set.length);
    });
    expect(bad.map(([st]) => st)).toEqual([]);
  });
  it("lets you eat everything that has hunger to give", () => {
    const useless = EAT_ROWS.filter(([obj, conds]) => conds.some((c) => c[0] === "HungerAddition")).map(([obj]) => obj)
      .filter((obj) => { const id = ITEM_FROM_OBJECT[obj]; return id && !FOOD[id]?.raw.length && !POTIONS[id]; });
    expect(useless).toEqual([]);
    expect(FOOD[ITEM_FROM_OBJECT.FoodRation].raw.map((c) => [c.id, c.value])).toEqual([["food", 12], ["regen", 28]]);
  });
  it("makes as many of a thing as the station does", () => {
    const bad: string[] = [];
    for (const [obj, , , , makes] of GEN_STATIONS) for (const [o, n] of makes) {
      const st = Object.keys(STATION_ITEM).find((s) => STATION_ITEM[s] === ITEM_FROM_OBJECT[obj]);
      const r = RECIPES.find((q) => q.station === st && q.id === ITEM_FROM_OBJECT[o]);
      if (r && (r.gives ?? 1) !== n) bad.push(`${obj} ${o}: ${r.gives ?? 1}, not ${n}`);
    }
    expect(bad).toEqual([]);
  });
  it("keeps the order of what you make by hand", () => {
    expect(RECIPES.filter((r) => r.station === "hand").map((r) => r.id).slice(0, 6)).toEqual(["torch", "woodpick", "woodshovel", "workbench", "storagechest", "woodbridge"]);
  });
  it("knows the lower benches a better one stands in for", () => {
    expect(STATION_INCLUDES.tinbench).toEqual(["workbench", "copperbench"]);
    expect(STATION_INCLUDES.ironanvil).toEqual(["anvil", "tinanvil"]);
    expect(Object.keys(STATION_INCLUDES)).toHaveLength(16);
    for (const l of Object.values(STATION_INCLUDES)) for (const st of l) { expect(STATION_INFO[st]).toBeDefined(); expect(STATION_ITEM[st]).toBeDefined(); }
  });
  it("gives max health for good, the same in every dish", () => {
    const heart = ITEM_FROM_OBJECT.AtlantianWormHeart, perm = { id: "perm", value: 100, dur: 0, tint: "AtlantianWormHeartBuff" };
    expect(FOOD[heart].raw).toContainEqual(perm);
    expect(consumeConds(`cooked:steak:${heart}:meat`)).toContainEqual(perm);
    expect(consumeConds(`cooked:steakrare:${heart}:meat`)).toContainEqual(perm);
  });
  it("counts gear once and charges only what can be charged", () => {
    expect(ARMOR.rangerpants.critDmg).toBeUndefined();
    expect(ARMOR.rangerpants.more).toContainEqual([149, 7]);
    for (const o of ["BasicStaff", "SlimeStaff", "Slingshot", "HandMortar", "BasicScepter"]) expect(WEAPONS[ITEM_FROM_OBJECT[o]].ranged?.wind?.none).toBe(true);
    for (const o of ["WoodBow", "FireballStaff", "NatureScepter"]) expect(WEAPONS[ITEM_FROM_OBJECT[o]].ranged?.wind?.none).toBeUndefined();
  });
});
