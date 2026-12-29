import { describe, expect, it } from "vitest";
import { LATE_KARTS, RUIN_KART, ENEMY, FIGURINES, GEN_PROP0, ITEM_FROM_OBJECT, ITEM_TO_TILE, POD_NEEDS, PROPS, isPortal, AF_PORTAL, GATES, EXPLOSIVE_OF_TILESET, TILE_TO_ITEM, HOTBAR_ITEMS } from "../src/config";
import { GEN_PROPS } from "../src/propsData";
import { newWorldInfo } from "../src/saves";
import { ACID_WORM, wormFollow } from "../src/worm";

const tileOf = (e: string) => GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === e);
describe("the later additions", () => {
  it("new worlds are marked as having the later room objects", () => {
    expect(newWorldInfo({ name: "W", seed: 1, seedString: "1", worldMode: 0, iconIndex: 0, contentBundles: [] }).rooms).toBe(2);
  });
  it("the race tracks' own karts and the shell have something here", () => {
    expect(new Set(LATE_KARTS).size).toBe(10);
    expect(PROPS[RUIN_KART].oid).toBe(6592);
    expect(ITEM_FROM_OBJECT.MoldShell).toBeTruthy();
  });
  it("a placed speaker is the plain one, not the scepter's", () => {
    expect(ITEM_TO_TILE[ITEM_FROM_OBJECT.Speaker]).toBe(tileOf("SpeakerEntity"));
  });
  it("the Anteverse Portal is a portal you can place and get back", () => {
    expect(isPortal(AF_PORTAL)).toBe(true);
    expect(GATES.has(AF_PORTAL)).toBe(true);
    expect(ITEM_TO_TILE[ITEM_FROM_OBJECT.AFPortal]).toBe(AF_PORTAL);
    expect(PROPS[AF_PORTAL]).toMatchObject({ self: true, reduction: 700 });
  });
  it("the Sulfur Worm and the Electro-Pest", () => {
    expect(ENEMY.AmoebaWormSegment).toMatchObject({ mode: "worm", hp: 3075, damage: 293 });
    expect(ENEMY.AFPestElectric).toMatchObject({ hops: true, hp: 405, damage: 122, air: 0.7 });
    expect(FIGURINES.SulfurWorm).toBe(""); // [data: SulfurWormTrophyEntity has no tag and enemyToSpawnFromSpawnerPlatform 0]
    expect(wormFollow([{ x: 0, y: 0 }, { x: -9, y: 0 }], ACID_WORM.n, ACID_WORM.gap, ACID_WORM.side)).toHaveLength(5);
  });
  it("the thermite wall can be put down and gives nothing back", () => {
    const wall = ITEM_TO_TILE[ITEM_FROM_OBJECT.WallNaturalExplosiveBlock];
    expect(wall).toBe(EXPLOSIVE_OF_TILESET[59]);
    expect(TILE_TO_ITEM[wall]).toBeUndefined();
    expect(HOTBAR_ITEMS.has(ITEM_FROM_OBJECT.WallNaturalExplosiveBlock)).toBe(true);
  });
  it("the hologram pod holds back each boss's two things", () => {
    expect(Object.keys(POD_NEEDS)).toHaveLength(12);
    expect(POD_NEEDS[ITEM_FROM_OBJECT.Thumper]).toBe("raakar");
    expect(POD_NEEDS[ITEM_FROM_OBJECT.HiveMotherScanner]).toBeUndefined();
  });
});