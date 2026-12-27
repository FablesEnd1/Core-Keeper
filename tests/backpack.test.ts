import { describe, expect, it } from "vitest";
import { GEN_GEAR } from "../src/gearData";
import { hoverLines } from "../src/hover";
import { BACKPACK, bagExtra, levelOf } from "../src/upgrade";

describe("backpacks", () => {
  it("add slots by their level", () => {
    // [decompiled: ExtraInventorySizeAuthoring.GetSizeFromLevel]
    expect([1, 5, 6, 7, 8, 9, 10, 11, 12, 20].map(bagExtra)).toEqual([10, 10, 11, 11, 12, 13, 15, 17, 20, 20]);
  });
  it("each of the eight has its size", () => {
    const size = (o: string) => { expect(GEN_GEAR[o]?.type).toBe(BACKPACK); return bagExtra(levelOf(o)); };
    expect(["CaveBag", "JuteBag", "ExplorerBackpack", "GhormsStomachBag", "ScarletShellBackpack", "OctarineBackpack", "MorphaBag", "ScholarBag"].map(size))
      .toEqual([10, 10, 10, 12, 15, 20, 20, 20]);
  });
  it("say so when you look at them", () => {
    expect(hoverLines({ obj: "JuteBag", name: "Small Backpack", rarity: 0, type: BACKPACK, bag: 10 }).some((l) => l.text === "+10 inventory slots")).toBe(true);
  });
});