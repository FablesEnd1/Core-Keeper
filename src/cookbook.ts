import { FISH_EATEN, MEATS_EATEN, PLANTS_EATEN } from "./ingredientData";

// The cook book beside the cooking pot: every dish you have had, by its ingredients.
// Places are in tiles from the screen's middle [data: Main Manager > CookingCraftingUI, CookBook]
export const COOKBOOK = {
  toggle: { x: 1.125, y: 3.125, w: 0.75, h: 0.875 },
  back: { x: 8.8125, y: 3.5, w: 9.375, h: 6.625 }, side: { x: 5.09375, y: 3.5, w: 1.9375, h: 6.625 }, info: { x: 7.125, y: 3.5, w: 9.375, h: 6.625 },
  title: { x: 9.6875, y: 6.25 }, line: { x: 9.6875, y: 5.875, w: 6.875, color: 0xb96235, alpha: 0.51 },
  arrows: { x: 12.875, up: 5.5, down: 0.6875 },
  cols: 5, step: 1.42, dishX: 9.6875, dishY: 4.5625, // [data: spread 1.42]
  foodX: 5.125, foodY: 5.5, foodStep: 1.125, kindX: 3.375, kindY: 5.75, kindStep: 1.3125, small: 1,
  window: [{ x: 9.8125, y: 3.125, w: 7.125, h: 4.125 }, { x: 5.125, y: 3.5, w: 1.875, h: 5 }], // the dishes' and the ingredients'
  right: 13.6, // it reaches this far right
};
export const FOOD_KINDS = [1, 2, 3]; // plants, fish, meat, from the top [decompiled: CookBookIngredientTypeFilterUI]
const KIND = new Map([...PLANTS_EATEN.map((n) => [n, 1] as const), ...FISH_EATEN.map((n) => [n, 2] as const), ...MEATS_EATEN.map((n) => [n, 3] as const)]);
export const kindOfFood = (object: string): number => KIND.get(object) ?? 0;

export type Dish = { id: string; object: string; a: string; b: string };
export type BookFilter = { kind: number; food: string };
// The dishes to show: no epic ones, each pair of ingredients once for each dish, by the dish's name; one ingredient picked goes
// before a kind of food [decompiled: CookBookUI.UpdateDiscoveredRecipes, UpdateFilter]
export const bookDishes = (had: Dish[], f: BookFilter, objectOf: (id: string) => string): Dish[] => {
  const seen = new Set<string>();
  return had.filter((d) => {
    const k = `${d.object}:${d.a}:${d.b}`;
    if (d.object.endsWith("Epic") || seen.has(k)) return false;
    seen.add(k);
    if (f.food) return d.a === f.food || d.b === f.food;
    return !f.kind || kindOfFood(objectOf(d.a)) === f.kind || kindOfFood(objectOf(d.b)) === f.kind;
  }).sort((p, q) => (p.object < q.object ? -1 : p.object > q.object ? 1 : 0));
};
// how far a list can scroll
export const bookMax = (count: number, cols: number, step: number, size: number, high: number) => Math.max(0, (Math.ceil(count / cols) - 1) * step + size - high);
