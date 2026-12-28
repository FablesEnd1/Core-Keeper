import { expect, test } from "vitest";
import { fogMask, GROUND_ROW0, PIT_ROW0 } from "../src/pitFog";

test("a mask holds the 3 columns and 6 rows around a tile", () => {
  expect(fogMask(PIT_ROW0, () => true)).toBe(2 ** 18 - 1);
  // the tile itself: the middle column, 4 rows down in a pit's mask and 1 in the ground's
  expect(fogMask(PIT_ROW0, (x, y) => !x && !y)).toBe(1 << 13);
  expect(fogMask(GROUND_ROW0, (x, y) => !x && !y)).toBe(1 << 4);
});