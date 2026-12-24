// The first half of the game: the bosses' places, the Great Wall, the Core's words and the merchants
import { describe, expect, it } from "vitest";
import { blobHeight, eggBrood, ghormRing } from "../src/bosses";
import { BOSS_SITES, ITEM_FROM_OBJECT, randFromIndex } from "../src/config";
import { CORE_HINTS, CORE_WAKES, LOWER, lowerGlow, lowerShake, nearGlow, topPiece, wrapText } from "../src/greatWall";
import { LOOKS, ROOM_MAX, coinValue, detectRoom, raritySell } from "../src/merchants";
import { BUY_MULT, CANT_SELL, MERCHANT_ROWS } from "../src/merchantsData";
import { toCell } from "../src/worldgen";

describe("the bosses' places", () => {
  it("fit between Ghorm's ring and the Great Wall", () => {
    // Ghorm digs 200 +- 10 tiles out; the wall stands 400 +- 25 out [data]
    for (const s of BOSS_SITES) if (s.key !== "ghorm") expect(400 - 25 - s.radius).toBeGreaterThan(200 + 10 + s.radius);
  });
  it("stay whole inside one 256-tile cell", () => {
    for (const r of [10, 57, 72]) for (let v = -600; v <= 600; v += 7) {
      const p = toCell(v, r), cell = Math.floor((p + 128) / 256) * 256 - 128;
      expect(p - r).toBeGreaterThanOrEqual(cell);
      expect(p + r).toBeLessThanOrEqual(cell + 256);
      expect(Math.floor((v + 128) / 256)).toBe(Math.floor((p + 128) / 256));
    }
  });
});

describe("the bosses", () => {
  it("Ghorm's ring keeps 200 tiles out, give or take 10", () => {
    let n = 0;
    for (const p of ghormRing(() => (n = (n * 7 + 3) % 11) / 11, 200, 10)) { const d = Math.hypot(p.x, p.y); expect(d).toBeGreaterThan(188); expect(d).toBeLessThan(212); }
  });
  it("an acid blob starts and lands on the ground", () => {
    expect(blobHeight(0, 1, 1, 1)).toBeLessThan(blobHeight(1.5, 1, 1, 1));
    expect(blobHeight(3, 1, 1, 1)).toBeLessThan(blobHeight(1.5, 1, 1, 1));
  });
  it("an egg always holds something", () => {
    for (let i = 0; i < 20; i++) expect(eggBrood(() => i / 20).length).toBeGreaterThan(0);
  });
});

describe("the Great Wall", () => {
  it("shakes from 2 s until it's gone at 10 s", () => {
    expect(lowerShake(1)).toBe(0);
    expect(lowerShake(5)).toBeGreaterThan(0);
    expect(lowerShake(LOWER.time)).toBe(0);
  });
  it("glows more the closer you are, and not from far away", () => {
    expect(nearGlow(LOWER.near + 1)).toBe(0);
    expect(nearGlow(1)).toBeGreaterThan(nearGlow(3));
    expect(lowerGlow(5)).toBeGreaterThan(0);
  });
  it("has a top piece of its own for every way its four sides join on", () => {
    expect(new Set(Array.from({ length: 16 }, (_, i) => topPiece((i & 1) | ((i & 2) << 1) | ((i & 4) << 2) | ((i & 8) << 3)).join())).size).toBe(16);
    expect(topPiece(255)).toEqual(topPiece(85)); // (corners don't count)
  });
  it("the Core's words fit their lines", () => {
    for (const s of [...CORE_WAKES, ...CORE_HINTS]) for (const line of wrapText(s).split("\n")) expect(line.length).toBeLessThanOrEqual(34);
    expect(wrapText("one two three", 7)).toBe("one two\nthree");
  });
});

describe("the merchants", () => {
  const wall = (w: number, h: number) => (x: number, y: number) => x <= 0 || y <= 0 || x > w || y > h;
  it("want a closed room of at most 64 tiles", () => {
    expect(detectRoom(1, 1, wall(8, 8), () => true)?.cells.length).toBe(ROOM_MAX);
    expect(detectRoom(1, 1, wall(13, 5), () => true)).toBeNull();
    expect(detectRoom(1, 1, () => false, () => true)).toBeNull();
  });
  it("arrive only on a free spot", () => {
    expect(detectRoom(1, 1, wall(3, 1), (x) => x !== 1)?.empty).toEqual([[2, 1], [3, 1]]);
  });
  it("pay by rarity, or by what a thing is made of", () => {
    const common = { id: 1, sell: -1, rarity: 0 };
    expect(raritySell(-1)).toBe(1);
    expect(coinValue(common, [], 0, false)).toBe(1);
    expect(coinValue({ id: 1, sell: -1, rarity: 1 }, [], 0, false)).toBe(6);
    expect(coinValue(common, [{ it: common, n: 10 }], 0, false)).toBe(11); // max(1, 0.3) + 10
    expect(coinValue(common, [{ it: { ...common, sell: 0 }, n: 10 }], 0, false)).toBe(1); // worthless parts don't count
    expect(coinValue({ id: 1, sell: 50, rarity: 1 }, [], 0.1, false)).toBe(55);
    expect(coinValue({ id: 1, sell: 50, rarity: 4 }, [], 0, false)).toBe(0); // legendary
  });
  it("ask five times as much, more for some things", () => {
    expect(coinValue({ id: 1, sell: 50, rarity: 1 }, [], 0, true)).toBe(250);
    expect(coinValue({ id: 1, sell: 50, rarity: 1 }, [], 0, true, BUY_MULT.TinOre)).toBe(750);
  });
  it("sell things this game has", () => {
    for (const r of MERCHANT_ROWS) {
      expect(LOOKS[r.name]).toBeTruthy();
      expect(ITEM_FROM_OBJECT[r.item]).toBeTruthy();
      for (const [obj] of r.stock) expect(ITEM_FROM_OBJECT[obj], obj).toBeTruthy();
    }
    expect(CANT_SELL).toContain("AncientCoin");
  });
  it("vary a price by a tenth at most", () => {
    for (let i = 1; i < 500; i++) expect(Math.abs(randFromIndex(i) * 0.2 - 0.1)).toBeLessThanOrEqual(0.1);
  });
});
