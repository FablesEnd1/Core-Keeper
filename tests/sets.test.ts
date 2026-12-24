import { describe, expect, it } from "vitest";
import { ARMOR, ITEM_FROM_OBJECT, SETS, SET_GEAR, SET_OF, setsOn } from "../src/config";

const id = (o: string) => ITEM_FROM_OBJECT[o];
describe("armour sets", () => {
  it("gives a bonus once enough different pieces are worn", () => {
    const iron = ["IronHelm", "IronBreastArmor", "IronPantsArmor"].map(id);
    expect(setsOn(iron.slice(0, 2))).toEqual([]);
    expect(setsOn([iron[0], iron[0], iron[1]])).toEqual([]); // the same piece twice counts once
    expect(setsOn(iron)).toEqual(["set:1:GainArmorAtLowHealth"]);
    expect(SET_GEAR["set:1:GainArmorAtLowHealth"].more).toEqual([[124, 190]]);
  });
  it("has steps within a set", () => {
    const wool = ["SleepyHelm", "SleepyBreastArmor", "SleepyPantsArmor"].map(id);
    expect(setsOn(wool.slice(0, 2))).toEqual(["set:57:BuffsFromQualitySleep"]);
    expect(setsOn(wool)).toHaveLength(2);
  });
  it("counts a stat once: as a stat or as a talent's effect, not both", () => {
    expect(SET_GEAR["set:2:MiningIncrease"]).toMatchObject({ mining: 49 });
    expect(SET_GEAR["set:2:MiningIncrease"].more).toBeUndefined();
  });
  it("knows its pieces and has words for every bonus", () => {
    for (const s of SETS) for (const p of s.pieces) expect(SET_OF[p]).toBe(SETS.indexOf(s));
    for (const s of SETS) for (const g of s.gives) expect(g.text, g.id).toMatch(/\w/);
    for (const k of Object.keys(SET_GEAR)) expect(ARMOR[k]).toBeUndefined();
  });
});
