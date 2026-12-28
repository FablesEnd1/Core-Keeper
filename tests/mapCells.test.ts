import { describe, expect, it } from "vitest";
import { bitOf, cellOf, readCells, seenTiles, TileBits, WHOLE, writeCells } from "../src/mapCells";

it("remembers which tiles lost their wall", () => {
  const a = new TileBits(), b = new TileBits();
  for (const [x, y] of [[0, 0], [-1, -17], [40, 3]]) a.add(x, y);
  b.load(JSON.parse(JSON.stringify(a.save())));
  expect([b.has(0, 0), b.has(-1, -17), b.has(40, 3), b.has(1, 0), b.has(-1, -16)]).toEqual([true, true, true, false, false]);
  b.load(undefined);
  expect(b.has(0, 0)).toBe(false);
});

describe("the explored map", () => {
  it("opens what older saves hold, and keeps single tiles", () => {
    const known = readCells(["3,3", "-1,2,5"], new Map());
    expect(known.get("3,3")).toBe(WHOLE);
    expect(known.get("-1,2")).toBe(5);
    expect(writeCells(known)).toEqual(["3,3", "-1,2,5"]);
    expect([...readCells(writeCells(known), new Map())]).toEqual([...known]);
  });
  it("gives every tile of a cell its own bit, west and north of the Core too", () => {
    let all = 0;
    for (let y = -4; y < 0; y++) for (let x = -8; x < -4; x++) { expect(cellOf(x, y)).toBe("-2,-1"); all |= bitOf(x, y); }
    expect(all).toBe(WHOLE);
  });
  it("uncovers lit ground within 7 tiles and the walls beside it, nothing in the dark", () => {
    const wall = (x: number) => x >= 3, key = (l: [number, number][]) => new Set(l.map(String));
    expect(seenTiles(0, 0, wall, () => false)).toEqual([]);
    const seen = key(seenTiles(0, 0, wall, (x) => x > -3));
    expect(seen.has("2,0")).toBe(true);
    expect(seen.has("3,0")).toBe(true); // the wall next to it
    expect(seen.has("4,0")).toBe(false); // the wall behind that
    expect(seen.has("-3,0")).toBe(false); // dark
    expect(seen.has("0,7")).toBe(true);
    expect(seen.has("0,8")).toBe(false);
    expect(seen.has("2,7")).toBe(false); // a circle, not a square
  });
});
