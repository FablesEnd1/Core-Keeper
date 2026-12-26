import { describe, expect, it } from "vitest";
import { ENEMY, FIGURINES, HOLDER_OF, holderTakes, ITEM_FROM_OBJECT, MATERIALIZER } from "../src/config";

describe("the Materializer", () => {
  it("takes the monsters' figurines and nothing else, not the bosses' either [data: CanBePutIntoEnemySpawnerPlatform]", () => {
    const h = HOLDER_OF[MATERIALIZER];
    expect(h).toBeTruthy();
    // (the Nilipede's names a monster but has no tag, so the game refuses it as well)
    const real = Object.keys(FIGURINES).filter((n) => FIGURINES[n] && n !== "Nilipede" && ITEM_FROM_OBJECT[`${n}Trophy`]); // (a few of them have no item)
    expect(real.length).toBeGreaterThan(45);
    expect(holderTakes(h, ITEM_FROM_OBJECT.GlurchTrophy)).toBe(false);
    for (const n of real) expect(holderTakes(h, ITEM_FROM_OBJECT[`${n}Trophy`]), n).toBe(true);
    expect(holderTakes(h, "torch")).toBe(false);
  });
  it("knows the monsters", () => {
    expect(Object.entries(FIGURINES).filter(([, m]) => m && !(m in ENEMY)).map(([n]) => n)).toEqual([]);
    expect(FIGURINES.Caveling).toBe("Caveling");
    expect(FIGURINES.Glurch).toBe("");
  });
});