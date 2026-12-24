import { describe, expect, it } from "vitest";
import { fenceLikeMask, lightTile } from "../src/glass";
import { GLASS0, GLASS_COLORS, isBlocking, isSolid, ITEM_TO_TILE, PAINT_BRUSH, PAINT_PUFF, paintedGlass, PROPS, THIN_GLASS0, TILE_TO_ITEM, WALLS } from "../src/config";

// E = 1, S = 4, W = 16, N = 64
const near = (...s: string[]) => (dx: number, dy: number) => s.includes(`${dx},${dy}`);
describe("glass walls", () => {
  it("thin walls join like the game's fence-like tiles", () => {
    expect(fenceLikeMask(near("1,0", "-1,0"), near("0,1"))).toBe(1 | 16); // two of its own: walls don't matter
    expect(fenceLikeMask(near(), near("0,1", "0,-1"))).toBe(4 | 64); // alone: leans on every wall
    expect(fenceLikeMask(near("1,0"), near("-1,0", "0,1"))).toBe(1 | 16); // one of its own: the wall across
    expect(fenceLikeMask(near("1,0"), near("0,1"))).toBe(1 | 4); // or a single wall round the corner
    expect(fenceLikeMask(near("1,0"), near("0,1", "0,-1"))).toBe(1); // but not two
  });
  it("blocks bodies but not light, and breaks back into the clear item", () => {
    GLASS_COLORS.forEach((_, i) => {
      for (const first of [GLASS0, THIN_GLASS0]) {
        expect(isBlocking(first + i)).toBe(true);
        expect(isSolid(first + i)).toBe(false);
        expect(PROPS[first + i]).toBeUndefined();
        expect(WALLS.has(first + i)).toBe(false);
        expect(ITEM_TO_TILE[TILE_TO_ITEM[first + i]]).toBe(first);
      }
    });
  });
  it("has the 14 brushes, and white paint gives clear glass", () => {
    expect(Object.values(PAINT_BRUSH).sort((a, b) => a - b)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(PAINT_PUFF).toHaveLength(15);
    expect(paintedGlass(GLASS0 + 5, 3)).toBe(GLASS0 + 3);
    expect(paintedGlass(THIN_GLASS0 + 5, 7)).toBe(THIN_GLASS0);
  });
  it("gives the light map the colour in linear light and the thin wall's sides", () => {
    expect(lightTile(GLASS0 + 5, () => 0, () => false)).toEqual([0, 16, 255, 255]);
    const t = (dx: number, dy: number) => (dx === 1 && dy === 0 ? THIN_GLASS0 : 0);
    expect(lightTile(THIN_GLASS0, t, () => false)[3]).toBe(1 + 1);
  });
});
