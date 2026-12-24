import { afterAll, describe, expect, it } from "vitest";
import { AIR, CORE, ENEMY, HOLE } from "../src/config";
import { graveFrom, roundEven, scaleEnemy, tilesPerFood } from "../src/modes";
import { generate, setCreative } from "../src/worldgen";

describe("world modes", () => {
  const at = (k: string, m: number) => { const s = scaleEnemy(k, ENEMY[k], m); return [s.hp, s.damage]; };
  it("hard: 1.5x health, 2x damage; casual: half of both", () => {
    expect(at("slime", 0)).toEqual([105, 19]);
    expect(at("slime", 1)).toEqual([158, 38]);
    expect(at("slime", 4)).toEqual([52, 10]);
    expect(roundEven(2459 * 0.5)).toBe(1230);
  });
  it("animals keep their health, traps keep everything, explosions scale", () => {
    expect(at("Cow", 1)[0]).toBe(ENEMY.Cow.hp);
    expect(scaleEnemy("HiveSpikeTrap", ENEMY.HiveSpikeTrap, 1)).toBe(ENEMY.HiveSpikeTrap);
    expect(scaleEnemy("AcidLarva", ENEMY.AcidLarva, 1).explode!.damage).toBe(128);
    const shaman = ENEMY.CavelingShaman.gen!.ranged!.damage!;
    expect(scaleEnemy("CavelingShaman", ENEMY.CavelingShaman, 1).gen!.ranged!.damage).toBe(shaman * 2);
    expect(ENEMY.CavelingShaman.gen!.ranged!.damage).toBe(shaman);
  });
  it("character types", () => {
    expect([graveFrom("standard"), graveFrom("hardcore"), graveFrom("casual")]).toEqual([10, 0, Infinity]);
    expect([tilesPerFood("standard"), tilesPerFood("casual")]).toEqual([20, 40]);
  });
});
describe("a creative world", () => {
  afterAll(() => setCreative(false));
  it("is 39 x 39 of bare ground with pit around it and no Core", () => {
    expect(generate(0, -3)).toBe(CORE);
    setCreative(true);
    let ground = 0;
    for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) { const t = generate(x, y); if (t === AIR) ground++; else expect(t).toBe(HOLE); }
    expect(ground).toBe(39 * 39);
    expect(generate(0, -3)).toBe(AIR);
  });
});