import { describe, expect, it } from "vitest";
import data from "../src/particlesData.json";
import { WEAPONS } from "../src/config";
const D = data as unknown as { puffIds: string[]; puffs: Record<string, unknown[]>; objPuffs: Record<string, number[][]> };
const names = (oid: number, occasion = 0) => (D.objPuffs[oid] ?? []).filter((e) => e[0] === occasion).map((e) => D.puffIds[e[1]]);
describe("what flies off things", () => {
  it("knows what an object's own class plays as it breaks", () => {
    expect(names(9232)).toEqual(["SmallDirtSmoke", "DirtBlockDebrisBox"]); // a wood arrow
    expect(names(9282, 1)).toEqual(["BulletShellCasing"]); // the minigun, as it fires
  });
  it("only names effects it has", () => { for (const [oid, l] of Object.entries(D.objPuffs)) for (const e of l) expect(D.puffs[D.puffIds[e[1]]], `${oid} ${D.puffIds[e[1]]}`).toBeDefined(); });
  it("every shot of a weapon carries its number", () => { for (const [id, w] of Object.entries(WEAPONS)) if (w.ranged) expect(w.ranged.oid, id).toBeGreaterThan(0); });
});
