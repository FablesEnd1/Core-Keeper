import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHEST_KINDS, COLLECTOR, CROP_ART, DIR_TILES, DROP_GATE, emissiveOf, ENV_FILES, EXTRACT, faceFile, FIREWORKS, FLAMER, ITEM_FROM_OBJECT, ITEM_ICONS, MACHINE_ART, MACHINES, PLANT_CROP, PLANTS,
  PROPS, RARE_CROP, RECIPES, SEED_PLANT, SHOT_SHEETS, BED, BED_LIE, SIDEWAYS, ENV_SIZE, TILE_TO_ITEM, upright, TURN_ART, TURNS, TURRET, TURRET_TILES } from "../src/config";
import { GEN_CROPS } from "../src/cropsData";
import particles from "../src/particlesData.json";
import { curveAt } from "../src/particles";

describe("crops", () => {
  it("has all 15, each with a seed, a plant, a crop and its pictures", () => {
    expect(GEN_CROPS).toHaveLength(15);
    expect(Object.keys(CROP_ART)).toHaveLength(15);
    for (const [t, art] of Object.entries(CROP_ART)) {
      const tile = Number(t);
      expect(PLANTS.has(tile), t).toBe(true);
      const [crop, seed] = PLANT_CROP[tile];
      expect(SEED_PLANT[seed], seed).toBe(tile);
      expect(ITEM_ICONS[crop], crop).toBeDefined();
      for (const p of art.stages) expect(ENV_FILES).toContain(p[0]);
      if (RARE_CROP[tile]) expect(RARE_CROP[tile]).not.toBe(crop);
    }
  });
  it("gets seeds from a crop, never nothing", () => {
    expect(EXTRACT[ITEM_FROM_OBJECT.HeartBerry]).toBeDefined();
    for (const [id, out] of Object.entries(EXTRACT)) {
      expect(out.length, id).toBeGreaterThan(0);
      for (const [o] of out) expect(ITEM_ICONS[o], o).toBeDefined();
    }
  });
});

describe("powered machines", () => {
  it("turns machines four ways, each with its own picture", () => {
    expect([0, 1, 2, 3].map((d) => faceFile("a.png", d))).toEqual(["a_up.png", "a_side.png", "a.png", "a_side2.png"]);
    const machines = [...TURNS].filter((t) => MACHINE_ART[t]);
    expect(machines).toHaveLength(5);
    // everything else R turns is furniture with side pictures of its own, or the drop gate (see gatePieces)
    expect([...TURNS].filter((t) => !MACHINE_ART[t] && !TURN_ART[t] && upright(t) !== BED && t !== DROP_GATE)).toEqual([]);
    expect(Object.keys(TURN_ART).length).toBeGreaterThan(70);
    for (const t of machines) for (const d of [0, 1, 2, 3]) {
      const m = MACHINE_ART[t], on = faceFile(m.on[0], d);
      expect(ENV_FILES).toContain(on);
      expect(ENV_FILES).toContain(faceFile(m.off, d));
      if (m.emissive) expect(ENV_FILES).toContain(emissiveOf(on));
    }
    expect(emissiveOf(faceFile("flameTurret_active.png", 1))).toBe("flameTurret_emissive_active_side.png");
  });
  it("gives big furniture a sideways tile of its own, and boss chests their front", () => {
    for (const [t, s] of Object.entries(SIDEWAYS)) {
      expect(ENV_SIZE[s]).toEqual([...ENV_SIZE[Number(t)]].reverse());
      expect(upright(s)).toBe(Number(t));
      expect(CHEST_KINDS[s]).toBe(CHEST_KINDS[Number(t)]);
      expect(TILE_TO_ITEM[s]).toBe(TILE_TO_ITEM[Number(t)]);
      if (upright(s) !== BED) expect(TURN_ART[s][PROPS[s].files[0]], PROPS[s].files[0]).toBeTruthy();
    }
    expect(Object.values(PROPS).filter((p) => /^bossChest(King|Ghorm|Hive|Malugaz)(_up)?\.png$/.test(p.files[0])).every((p) => !/_up/.test(p.files[0]))).toBe(true);
  });
  it("gives machines and the item collector one slot", () => {
    for (const t of [...Object.keys(MACHINES).map(Number), COLLECTOR.tile]) expect(CHEST_KINDS[t].slots, PROPS[t].name).toBe(1);
  });
  it("places a galaxite turret four ways, and can make it and the others", () => {
    const tiles = DIR_TILES[ITEM_FROM_OBJECT.GalaxiteTurret];
    expect(tiles.map((t) => TURRET_TILES.get(t))).toEqual([0, 1, 2, 3]);
    expect(SHOT_SHEETS).toContain(TURRET.shot.sheet);
    expect(PROPS[FLAMER.tile].blocking).toBe(true);
    for (const o of ["GalaxiteTurret", "FlamethrowerTurret", "ItemCollector", "FireworkRed", "FireworkBig"]) expect(RECIPES.some((r) => r.id === ITEM_FROM_OBJECT[o]), o).toBe(true);
  });
  it("has six fireworks and the effects they play", () => {
    expect(Object.keys(FIREWORKS)).toHaveLength(6);
    const puffs = particles.puffs as unknown as Record<string, { name: string; trail?: unknown }[]>;
    for (const p of ["Firework/Fire", "Firework/Sparks", "Firework/Smoke", "FireworkBig/Fire", "FireworkBig/Trail", "FireworkBig/TakeOff", "FlamethrowerTurret/FlamethrowerTurretFX"]) expect(puffs[p]?.length, p).toBeGreaterThan(0);
    const boom = puffs["FireworkExplosion/FireworkExplosion"];
    expect(boom.map((s) => s.name)).toEqual(["FireworkExplosion", "Color2", "Pop", "Fizzle", "Linger"]);
    expect(boom[0].trail && boom[1].trail).toBeTruthy();
  });
  it("holds a stepped curve's value until its next key", () => {
    const stepped = [1, 10, 10, [0, 0, null, null, 0.5, 1, null, 0, 1, 1, 0, 0], []] as unknown as Parameters<typeof curveAt>[0];
    expect(curveAt(stepped, 0.4, 0)).toBe(0);
    expect(curveAt(stepped, 0.75, 0)).toBeCloseTo(10);
  });
  // (only where the game's export is)
  const tex = `${process.env.USERPROFILE}/Downloads/CoreKeeper/ExportedProject/Assets/Texture2D/`;
  it.skipIf(!existsSync(tex))("names pictures that exist", () => {
    for (const b of BED_LIE) for (const f of ["bed", "bedPillow"]) expect(existsSync(`${tex}${f}${b.pic}.png`), f + b.pic).toBe(true);
    for (const t of Object.keys(TURN_ART).map(Number)) if (PROPS[t]?.size) expect(existsSync(tex + PROPS[t].files[0]), PROPS[t].files[0]).toBe(true);
    for (const parts of Object.values(TURN_ART)) for (const sides of Object.values(parts)) for (const [f] of sides) expect(existsSync(tex + f), f).toBe(true);
    for (const t of [...TURNS].filter((t) => MACHINE_ART[t])) for (const d of [0, 1, 2, 3]) for (const f of [MACHINE_ART[t].on[0], MACHINE_ART[t].off]) expect(existsSync(tex + faceFile(f, d)), faceFile(f, d)).toBe(true);
  });
});
