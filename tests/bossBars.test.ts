import { expect, test } from "vitest";
import { barFill, barOf } from "../src/bossBars";

test("a boss's bar shows once it is hurt, and never when it is dead", () => {
  const s = barOf("glurch");
  expect(barFill(100, 100, s)).toBeNull();
  expect(barFill(75, 100, s)).toBe(0.75);
  expect(barFill(0, 100, s)).toBeNull();
  expect(barFill(100, 100, s, true)).toBe(1); // its shield shows it
});

test("a boss with two lives fills its bar twice", () => {
  const s = barOf("commander");
  expect(barFill(100, 100, s)).toBe(1);
  expect(barFill(75, 100, s)).toBe(0.5);
  expect(barFill(50, 100, s)).toBe(1);
  expect(barFill(25, 100, s)).toBe(0.5);
});
