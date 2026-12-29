import { describe, expect, it } from "vitest";
import { Pet, petDamage, petEffect, type PetHost, PETS, petSums, talentValue } from "../src/pets";
import { FLIGHT, speedAt } from "../src/laterWeapons";
import { follows, nextOrder } from "../src/livestock";
import { ENEMY, HIT_DROPS, ITEM_OBJECT, ITEM_OF_OID, PET_DEFS, PET_OF } from "../src/config";

const near = (name: string, dist: number) => {
  const hits: number[] = [], shots: number[] = [];
  const h: PetHost = { x: 0, y: 0, foes: () => [{ x: dist, y: 0 }], free: () => true, strike: (_x, _y, _r, d) => hits.push(d), shoot: (_x, _y, _a, d) => shots.push(d), came: () => {} };
  const p = new Pet(name, 0, 0);
  for (let i = 0; i < 180; i++) p.update(1 / 60, 20, h);
  return [hits.length > 0, shots.length > 0];
};

describe("the pets that were missing", () => {
  it("all have an item and pictures", () => {
    for (const n of ["PetFrog", "PetBirdBoss", "PetDave", "PetElectric", "PetMagic", "PetMeleeCat", "PetMomo"]) { expect(Object.values(PET_OF)).toContain(n); expect(PET_DEFS[n].anims.length).toBeGreaterThan(2); }
  });
  it("shoot, bite or help as they should", () => {
    expect(near("PetFrog", 3)).toEqual([false, true]);
    expect(near("PetBirdBoss", 5)).toEqual([false, true]);
    expect(near("PetDave", 3)).toEqual([false, true]);
    expect(near("PetElectric", 2)).toEqual([true, false]);
    expect(near("PetMeleeCat", 2)).toEqual([true, false]);
    expect(near("PetMomo", 2)).toEqual([true, false]); // its talents are a shooter's, its attack isn't
    expect(near("PetMagic", 2)).toEqual([false, false]);
  });
  it("have their own numbers", () => {
    expect([petDamage(0, "range"), petDamage(0, "range", PETS.PetDave.dmg)]).toEqual([10, 5]);
    expect([talentValue("PetDog", "ApplyStun"), talentValue("PetMeleeCat", "ApplyStun")]).toEqual([10, 2]);
    for (const n of Object.keys(PETS)) for (const [c, v] of Object.entries(petSums(n, { xp: 0, talents: [], on: 0, skin: 0 }))) expect(petEffect(Number(c), v), `${n} ${c}`).not.toBe("");
  });
});
describe("the harpoon", () => {
  it("flies out and comes back", () => {
    let x = 0, far = 0;
    for (let t = 0; t < 0.6; t += 1 / 60) { x += speedAt(FLIGHT[18768], t) * 30 / 60; far = Math.max(far, x); }
    expect(far).toBeGreaterThan(5);
    expect(Math.abs(x)).toBeLessThan(far * 0.45);
  });
});
describe("a mount's orders", () => {
  it("go stay, follow, roam and round again", () => expect([nextOrder(undefined), nextOrder("follow"), nextOrder("off")]).toEqual(["follow", "off", "stay"]));
  it("follow sets off past 3 tiles, stops at 0.9 and gives up past 12", () => expect([follows(2, false), follows(4, false), follows(2, true), follows(0.8, true), follows(13, true)]).toEqual([false, true, true, false, false]));
});
describe("what else was missing", () => {
  it("the giant shells hold their necklaces", () => expect(Object.values(HIT_DROPS).map(([o]) => ITEM_OBJECT[ITEM_OF_OID[o]] ?? ITEM_OF_OID[o]).sort()).toEqual(["AmmoniteNecklace", "ConchShellNecklace", "TowerShellNecklace"]));
  it("cocoons hatch, and neither they nor worms heal", () => {
    expect([ENEMY.Cocoon.hatch!.time, ENEMY.VoidLarvaCocoon.hatch!.kind]).toEqual([3, "VoidLarva"]);
    expect([ENEMY.Cocoon.gen!.regen, ENEMY.WormSegment.gen!.regen, ENEMY.Caveling.gen!.regen]).toEqual([0, 0, 50]);
  });
});