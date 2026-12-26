import { describe, expect, it } from "vitest";
import { ITEM_OF_OID, SFX } from "../src/config";
import { coverItem, COVERS } from "../src/covers";
import { GEN_ITEMS } from "../src/itemsData";
import { GEN_TILE_SFX } from "../src/soundsData";
import { HOOVES, PUFF_OF, STEP_SOUNDS, stepLoud, stepSounds, type Under, underFoot } from "../src/steps";
describe("footsteps", () => {
  it("tells the surfaces apart", () => {
    expect([[46, 0], [46, 1], [46, 13], [46, 9], [46, 10], [46, 55], [64, 5], [65, 30], [64, 30], [64, 34], [134, 0], [134, 8], [134, 71], [132, 6], [77, 32], [67, 5]].map(([t, s]) => underFoot(t, s)))
      .toEqual(["dirt", "stone", "grass", "mold", "beach", "other", "wood", "metal", "other", "glass", "chrysalis", "moss", "scrap", "slime", "roses", "other"]);
  });
  it("has a sound and a puff for each, and none is loud", () => {
    for (const u of Object.keys(STEP_SOUNDS) as Under[]) {
      expect(PUFF_OF[u]).toBeDefined();
      for (const [s, v] of stepSounds(u, stepLoud(1))) { expect(SFX[s], s).toBeTruthy(); for (const files of SFX[s][2]) for (const [, vol] of files) expect(vol * v).toBeLessThan(0.3); }
    }
    expect(SFX[HOOVES.own]).toBeTruthy();
    expect(stepLoud(0)).toBeCloseTo(0.1); expect(stepLoud(1)).toBeCloseTo(0.19);
  });
});
describe("what lies on the ground", () => {
  it("comes up as the item it was laid from", () => {
    const items = new Set(GEN_ITEMS.map((g) => ITEM_OF_OID[g[1]]));
    for (const [item, [type, ts, entity]] of Object.entries(COVERS)) { expect(items.has(item), item).toBe(true); expect(coverItem({ type, ts })).toBe(item); expect(GEN_TILE_SFX[entity], entity).toBeTruthy(); }
    expect(coverItem({ type: 132, ts: 24 })).toBe("groundslime");
    expect(coverItem({ type: 134, ts: 99 })).toBeUndefined();
  });
});
