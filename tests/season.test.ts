import { expect, test } from "vitest";
import { seasonAt } from "../src/season";

const noon = (y: number, m: number, d: number) => seasonAt(new Date(y, m - 1, d, 12));

test("the title's season follows the game's dates", () => {
  expect(noon(2026, 12, 13)).toBe("None");
  expect(noon(2026, 12, 23)).toBe("Christmas");
  expect(noon(2027, 1, 4)).toBe("Christmas");
  expect(noon(2027, 1, 5)).toBe("None");
  expect(noon(2026, 10, 30)).toBe("Halloween");
  expect(noon(2026, 11, 8)).toBe("None");
  expect(noon(2026, 2, 5)).toBe("LunarNewYear");
  expect(noon(2026, 2, 20)).toBe("Valentine");
  expect(noon(2026, 3, 10)).toBe("Anniversary");
  expect(noon(2024, 3, 31)).toBe("Easter");
  expect(noon(2026, 3, 30)).toBe("CherryBlossom");
  expect(noon(2026, 7, 1)).toBe("None");
});
