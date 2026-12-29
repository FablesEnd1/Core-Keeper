import { describe, expect, it } from "vitest";
import { ENEMY } from "../src/config";
import { SMASHERS, SNIFF, wouldSmash } from "../src/smash";
import { SAFE_FROM } from "../src/smashData";

const { Caveling, BigLarva } = SMASHERS;
describe("what enemies break", () => {
  it("cavelings go for dirt and stone walls, big larvae only for dirt", () => {
    expect(wouldSmash(Caveling, "WallDirtBlockEntity", 135, 1)).toBe(true);
    expect(wouldSmash(Caveling, "WallStoneBlockEntity", 300, 55)).toBe(true);
    expect(wouldSmash(BigLarva, "WallDirtBlockEntity", 135, 1)).toBe(true);
    expect(wouldSmash(BigLarva, "WallStoneBlockEntity", 300, 55)).toBe(false);
  });
  it("they take on your things, but not pots, nor walls too hard for them", () => {
    expect(wouldSmash(Caveling, "TorchEntity", 2, 0, 1)).toBe(true);
    expect(wouldSmash(Caveling, "ClayPotEntity", 1)).toBe(false);
    expect(wouldSmash(Caveling, "WallDirtBlockEntity", 5000, 190)).toBe(false);
    expect(Object.keys(SAFE_FROM).length).toBeGreaterThan(200);
  });
  it("are kinds this game has", () => {
    for (const k of Object.keys(SMASHERS)) expect(ENEMY[k], k).toBeDefined();
    expect(Object.keys(ENEMY).filter((k) => SNIFF.kinds.test(k))).toEqual(expect.arrayContaining(["Raptor", "RaptorBaby"]));
  });
});
