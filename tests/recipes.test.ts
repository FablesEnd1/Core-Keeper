import { describe, expect, it } from "vitest";
import { FOOD, ITEM_FROM_OBJECT, POTIONS, RECIPES } from "../src/config";
import { EAT_ROWS } from "../src/foodData";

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
});
