import { describe, expect, it } from "vitest";
import { amassed, auraTick, isKin } from "../src/foes";
import { GEN_CONDS } from "../src/gearData";
import { GEN_SETS } from "../src/setsData";
import { ITEM_FROM_OBJECT, SET_GEAR, setsOn } from "../src/config";
import * as fs from "node:fs";

describe("set bonuses", () => {
  it("calm their own kind only", () => {
    for (const k of ["slime", "redslime", "PoisonSlimeBlob", "SlipperySlimeBlob", "LavaSlimeBlob", "RoyalSlimeBlob"]) { expect(isKin(k, false, true), k).toBe(true); expect(isKin(k, true, false), k).toBe(false); }
    for (const k of ["larva", "BigLarva", "AcidLarva"]) { expect(isKin(k, true, false), k).toBe(true); expect(isKin(k, false, true), k).toBe(false); }
    expect(isKin("ShamanBoss", true, true)).toBe(false);
  });
  it("hurt what stands in the aura after 1 s and then every 2", () => {
    let left: number | undefined, hits: number[] = [];
    for (let i = 1; i <= 600; i++) { const [t, now] = auraTick(left, 0.01); left = t; if (now) hits.push(Math.round(i / 10) / 10); }
    expect(hits).toEqual([1, 3, 5]);
  });
  it("keep three times the damage you take, up to a limit", () => { expect(amassed(0, 50, 800)).toBe(150); expect(amassed(150, 100, 800)).toBe(450); expect(amassed(700, 100, 800)).toBe(800); expect(amassed(0, 0, 800)).toBe(0); });
  it("all switch on when you wear enough pieces", () => {
    for (const [no, pieces, gives] of GEN_SETS) {
      const on = setsOn(pieces.map((o) => ITEM_FROM_OBJECT[o]).filter(Boolean));
      for (const [cond] of gives) { if (cond === "ImmuneToMold") continue; /* nothing infects you here */ expect(on, `${no} ${cond}`).toContain(`set:${no}:${cond}`); expect(SET_GEAR[`set:${no}:${cond}`]).toBeTruthy(); }
    }
  });
  it("are all read somewhere", () => {
    const src = fs.readFileSync("src/game.ts", "utf8");
    for (const n of ["AuraApplyBurning", "ApplySlipperyMovementWhenHit", "KingOfSlimes", "ThornsDamageAddedToMeleeAndRange", "AuraApplyRadioactiveDamageOverTime", "IncreasedCharmDuration", "SpawnExplosionOnDamageTaken",
      "MinionsExplodeAsTheyDespawn", "ImmuneToOil", "ApplyBurningIfBurning", "DamageIncreaseIfBurning", "ExplosivesApplyOilOnGround",
      "IncreasedDashDuration", "GainIncreasedMaxHealthFromPet", "PiercingProjectiles", "GainMeleeDamageAsLongAsNotTakenDamage", "ChanceOnHitToKillTargetWithLowerHealth", "ReadyToAmassThenReciprocateDamage"]) expect(src.includes(`tal(${GEN_CONDS[n][0]})`), n).toBe(true);
  });
});
