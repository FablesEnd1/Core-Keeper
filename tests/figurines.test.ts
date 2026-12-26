import { describe, expect, it } from "vitest";
import { ENEMY, FIGURINES, HOLDER_OF, holderTakes, ITEM_FROM_OBJECT, MATERIALIZER } from "../src/config";

describe("the Materializer", () => {
  it("takes every figurine and nothing else", () => {
    const h = HOLDER_OF[MATERIALIZER];
    expect(h).toBeTruthy();
    const real = Object.keys(FIGURINES).filter((n) => ITEM_FROM_OBJECT[`${n}Trophy`]); // (a few of them have no item)
    expect(real.length).toBeGreaterThan(60);
    for (const n of real) expect(holderTakes(h, ITEM_FROM_OBJECT[`${n}Trophy`]), n).toBe(true);
    expect(holderTakes(h, "torch")).toBe(false);
  });
  it("knows the monsters", () => {
    expect(Object.entries(FIGURINES).filter(([, m]) => m && !(m in ENEMY)).map(([n]) => n)).toEqual([]);
    expect(FIGURINES.Caveling).toBe("Caveling");
    expect(FIGURINES.Glurch).toBe("");
  });
});