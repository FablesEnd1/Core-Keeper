import { describe, expect, it } from "vitest";
import { CREATURE_LOOP, creatureSfx, OPTIONAL_FILES, RUN_SOUNDS, SFX } from "../src/config";
import { REGION_TIME, regionAlpha, REGIONS } from "../src/regions";
describe("region names", () => {
  it("has one for every region past the start, each with its own icon", () => {
    expect(Object.keys(REGIONS).map(Number)).toEqual([2, 3, 5, 7, 8, 9, 10, 11]);
    expect(new Set(Object.values(REGIONS).map((r) => r.icon)).size).toBe(8);
    expect(OPTIONAL_FILES).toContain("biome_title_icons.png");
  });
  it("comes and goes in a second", () => {
    expect([0, 1, REGION_TIME, REGION_TIME + 1].map(regionAlpha)).toEqual([0, 1, 1, 0]);
  });
});
describe("sounds that go on", () => {
  it("knows every one it asks for", () => {
    for (const r of Object.values(RUN_SOUNDS)) for (const s of [r.start, r.loop, ...r.end]) expect(SFX[s], s).toBeTruthy();
    for (const [s] of Object.values(CREATURE_LOOP)) expect(SFX[s], s).toBeTruthy();
    for (const s of ["laserDrillToolImpactLoop", "coreAudioLoop", "acidLoop", "biomeTitle", "maxHealthUp", "startGame", "proximityOn", "proximityOff", "placeWater", "placeLava", "refillLava",
      "snarePlantDestroyed", "inventorySFXGodmodeOn", "inventorySFXWorldPauseOff"]) expect(SFX[s], s).toBeTruthy();
    for (const k of ["VoidCavelingMiner", "VoidCavelingShaman", "VoidCavelingBrute", "CavelingShaman"]) for (const s of creatureSfx(k)!) expect(SFX[s], s).toBeTruthy();
  });
});
