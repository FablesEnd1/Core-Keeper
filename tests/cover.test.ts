import { expect, test } from "vitest";
import { defaultLook, isCoverLook } from "../src/character";
import { FOOD, MORE_TEXT } from "../src/config";

test("only the game's cover characters get the grand mirror flash", () => {
  const cover = { body: 0, hairStyle: 1, skin: 0, eyes: 0, hair: 0, shirt: 6, pants: 1 };
  expect(isCoverLook(cover)).toBe(true);
  expect(isCoverLook({ ...cover, pants: 2 })).toBe(false);
  expect(isCoverLook(defaultLook())).toBe(false);
  // two of them may have any hair colour
  for (const hair of [0, 5, 18]) expect(isCoverLook({ body: 0, hairStyle: 3, skin: 1, eyes: 12, hair, shirt: 0, pants: 2 })).toBe(true);
});

test("the jingle jam cookie puts you in love for a minute", () => {
  expect(FOOD.jinglejamcookie.raw).toEqual([{ id: "x47", value: 1, dur: 60 }]);
  expect(MORE_TEXT[47][0]).toBe("Gives you a heart-warming feeling");
});
