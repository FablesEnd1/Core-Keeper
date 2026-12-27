import { expect, it } from "vitest";
import { randomSeedText, seedFromText } from "../src/saves";

it("turns seed text into the game's number (CRC-32, digits too)", () => {
  expect(seedFromText("123456789") >>> 0).toBe(0xcbf43926); // the standard check value
  expect(seedFromText("5")).not.toBe(5);
  expect(seedFromText("a")).not.toBe(seedFromText("A"));
});
it("makes a 12-digit seed when none is typed", () => {
  for (let i = 0; i < 100; i++) expect(randomSeedText()).toMatch(/^[1-9]\d{11}$/);
});
