import { describe, expect, it } from "vitest";
import { DOOR_ITEMS, DROP_GATE, ELEC_DOORS, gatePieces, ITEM_FROM_OBJECT, LIT_FILES, LIT_GLOW, PAINT_SETS, TILE_TO_ITEM, TURNS } from "../src/config";

describe("electric doors and drop gates", () => {
  it("the door has a tile for each way, both the same item", () => {
    const item = ITEM_FROM_OBJECT.ElectricalDoor, d = DOOR_ITEMS[item];
    expect(d.tiles).toHaveLength(4);
    expect(d.tiles[0]).not.toBe(d.tiles[2]);
    expect(ELEC_DOORS[d.tiles[0]]).toEqual({ item, v: 0 });
    expect(ELEC_DOORS[d.tiles[2]]).toEqual({ item, v: 2 });
    for (const t of d.tiles) expect(TILE_TO_ITEM[t]).toBe(item);
    expect(TURNS.has(DROP_GATE)).toBe(true);
  });
  it("the halves close to a whole tile and never leave it", () => {
    const shut = gatePieces("door", false, 0);
    expect(shut.map((p) => [p[1], p[5]])).toEqual([[-8, 8], [0, 8]]);
    for (const o of [0, 0.3, 0.7, 1]) for (const p of gatePieces("door", false, o)) {
      expect(p[1]).toBeGreaterThanOrEqual(-8);
      expect(p[1] + p[5]).toBeLessThanOrEqual(8);
    }
    expect(gatePieces("door", false, 1).map((p) => p[5])).toEqual([2, 2]);
  });
  it("a drop gate sinks but its foot stays on the floor", () => {
    for (const o of [0, 0.5, 1]) { const [p] = gatePieces("drop", false, o); expect(p[2] + p[6]).toBe(2); }
    expect(gatePieces("drop", false, 1)[0][6]).toBe(3);
  });
});
describe("lit floors", () => {
  it("every paint colour has a picture and a light", () => {
    for (const s of PAINT_SETS) { expect(LIT_FILES[s]).toMatch(/_litFloor\.png$/); expect(LIT_GLOW[s]).toHaveLength(3); }
  });
});
