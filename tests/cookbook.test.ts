import { describe, expect, it } from "vitest";
import { bookDishes, bookMax, COOKBOOK, type Dish, kindOfFood } from "../src/cookbook";
import { FOOD_ROWS } from "../src/foodData";

const d = (object: string, a: string, b: string): Dish => ({ id: `${object}:${a}:${b}`, object, a, b });
const same = (id: string) => id;
describe("the cook book", () => {
  const had = [d("CookedWrap", "HeartBerry", "Mushroom"), d("CookedSoup", "Mushroom", "LarvaMeat"), d("CookedSoupEpic", "Mushroom", "LarvaMeat"), d("CookedFillet", "BlueCaveGuppy", "HeartBerry"), d("CookedSoup", "Mushroom", "LarvaMeat")];
  it("lists each dish once, by name, without the epic ones", () => {
    expect(bookDishes(had, { kind: 0, food: "" }, same).map((x) => x.object)).toEqual(["CookedFillet", "CookedSoup", "CookedWrap"]);
  });
  it("filters by a kind of food or by one ingredient", () => {
    expect(bookDishes(had, { kind: 2, food: "" }, same).map((x) => x.object)).toEqual(["CookedFillet"]);
    expect(bookDishes(had, { kind: 3, food: "" }, same).map((x) => x.object)).toEqual(["CookedSoup"]);
    expect(bookDishes(had, { kind: 3, food: "HeartBerry" }, same).map((x) => x.object)).toEqual(["CookedFillet", "CookedWrap"]);
  });
  it("scrolls until the last row shows, and not when all fits", () => {
    const h = COOKBOOK.window[0].h;
    expect(bookMax(15, 5, 1.42, 1.25, h)).toBe(0);
    expect(bookMax(20, 5, 1.42, 1.25, h)).toBeCloseTo(3 * 1.42 + 1.25 - h);
  });
  it("knows what kind nearly every ingredient is", () => {
    expect(FOOD_ROWS.filter((r) => !kindOfFood(r[0])).length).toBeLessThan(FOOD_ROWS.length / 10);
  });
});
