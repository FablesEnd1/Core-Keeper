import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BELT_TILES, creatureSfx, LAZY_SOUNDS, MACHINE_SOUND, MACHINES, PLANTS, SFX, SOUND_FILES, TILE_SOUND, TILE_TO_ITEM, tileSfx } from "../src/config";
import { GEN_NAMED_SFX, GEN_OBJECT_SFX, GEN_TILE_SFX } from "../src/soundsData";
import { heard } from "../src/sound";

describe("the game's sounds", () => {
  it("knows every sound that objects, creatures and tiles ask for", () => {
    const pairs = [GEN_OBJECT_SFX, GEN_NAMED_SFX, GEN_TILE_SFX].flatMap((l) => Object.entries(l)).flatMap(([k, p]) => p.map((n) => `${k} ${n}`));
    expect(pairs.filter((p) => p.split(" ")[1] && !SFX[p.split(" ")[1]])).toEqual([]);
    expect([...Object.values(MACHINE_SOUND), ...TILE_SOUND.values()].filter((n) => !SFX[n])).toEqual([]);
    const files = new Set(Object.values(SOUND_FILES));
    expect([...LAZY_SOUNDS].filter((f) => !files.has(f))).toEqual([]);
  });
  it("gives walls, crates, plants, belts, machines and the first creatures their own", () => {
    expect(tileSfx(3)).toEqual(["clayDamage", "clayDestroy"]);
    expect(tileSfx(17)?.[1]).toBe("woodenDestructibleDeath+WoodenDestructible");
    for (const p of PLANTS) expect(tileSfx(p)?.[1], `plant ${p}`).toBeDefined();
    expect(BELT_TILES.size).toBeGreaterThan(0);
    for (const b of BELT_TILES.keys()) expect(TILE_SOUND.get(b)).toBe("conveyorBeltSfx");
    for (const m of Object.keys(MACHINES)) expect(MACHINE_SOUND[Number(m)], m).toBeDefined();
    for (const k of ["slime", "redslime", "shrooman", "larva", "boss"]) expect(creatureSfx(k), k).toBeDefined();
    expect(Object.keys(TILE_TO_ITEM).filter((t) => tileSfx(Number(t))).length).toBeGreaterThan(20);
  });
  it("fades with distance, up to where each sound ends", () => {
    expect(heard("defaultDeath", 0)).toBe(1);
    expect(heard("defaultDeath", 8)).toBeLessThan(heard("defaultDeath", 4));
    expect(heard("defaultDeath", 16)).toBe(0);
    expect(heard("no such sound", 0)).toBe(0);
  });
  // (only where the game's export is)
  const dir = `${process.env.USERPROFILE}/Downloads/CoreKeeper/ExportedProject/Assets/Audio`;
  it.skipIf(!existsSync(dir))("names files that exist", () => {
    const have = new Set(readdirSync(dir, { recursive: true }).map((f) => String(f).replace(/.*[\\/]/, "")));
    expect([...LAZY_SOUNDS].filter((f) => !have.has(f))).toEqual([]);
  });
});
