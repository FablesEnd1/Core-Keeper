import { describe, expect, it } from "vitest";
import { GREAT_WALL, BOMBS, DOOR_ITEMS, ELEC_DOORS, DOORS, HANG_TILES, BUILD_ART0, BUILD_ITEMS, BUILD_WALL0, BUILD_WALLS, TILE_TO_ITEM, isSolid, wallSetOf, CHEST_KINDS, GEN_PROP0, GEN_TILE_BY_OBJECT, ITEM_TO_TILE, NAT_WALL0, PROPS, ENV_FILL_SOFT, isBlocking, SCENE_OBJECT_TILES, PAINT_SETS, paintedWall, paintedSet, plainSet, RECIPES, STATION_INFO, STATIONS, ITEM_LABEL, PICKAXES, WEAPONS, ARMOR, DURABILITY, EXPLOSIVE_WALLS } from "../src/config";
import { GEN_PROPS } from "../src/propsData";
import { footprint, placeAnchor, doorFacing, wallSide } from "../src/placing";

describe("rooms' built objects and light emitters", () => {
  it("rooms' doors and gates become door tiles", () => {
    for (const e of ["NonPaintableDoorEntity", "NonPaintableDoorHorOpenEntity", "NonPaintableVertEntity", "WoodFenceGateVertEntity", "WoodFenceGateHorEntity"])
      expect(DOORS[SCENE_OBJECT_TILES[e]], e).toBeDefined();
  });
  it("lamps and glowing plants carry emitters", () => {
    const em = (n: string) => GEN_PROPS.find((g) => g.entity === n)?.emit;
    for (const n of ["WallLightBulbEntity", "GlowingMushroomEntity", "MossMushroomEntity"]) {
      const e = em(n);
      expect(e?.length, n).toBeGreaterThan(0);
      for (const r of e!) { expect(r).toHaveLength(8); expect(r[2] * r[3]).toBeGreaterThan(0); expect(Math.max(r[4], r[5], r[6])).toBeGreaterThan(0); }
    }
    // in the colours the game gives them: crystals orange, ore boulders no light (they only darken their patch)
    const c = em("CrystalDestructibleEntity")![0];
    expect(c[4]).toBeGreaterThan(c[5]);
    expect(c[5]).toBeGreaterThan(c[6]);
    expect(em("TinOreBoulderEntity")![0].slice(4, 7)).toEqual([0, 0, 0]);
  });
});

describe("placing objects", () => {
  it("centres an object on the mouse, anchored at its south-west tile", () => {
    expect(placeAnchor(5.4, 7.6, [1, 1])).toEqual([5, 7]);
    expect(placeAnchor(5.5, 7.5, [3, 3])).toEqual([4, 8]);
    expect(footprint(4, 8, [2, 2])).toEqual([[4, 8], [5, 8], [4, 7], [5, 7]]);
  });
  it("keeps the tile numbers clear of each other", () => {
    expect(GEN_PROP0 + GEN_PROPS.length).toBeLessThan(ENV_FILL_SOFT);
    expect(ENV_FILL_SOFT).toBeLessThan(NAT_WALL0);
    expect(isBlocking(ENV_FILL_SOFT)).toBe(false);
  });
  it("keeps the objects only players place out of world generation, after the others", () => {
    const first = GEN_PROPS.findIndex((g) => g.made);
    expect(first).toBe(194);
    const tiles = new Set(Object.values(GEN_TILE_BY_OBJECT));
    GEN_PROPS.forEach((g, i) => { if (g.made) expect(tiles.has(GEN_PROP0 + i)).toBe(false); });
  });
  it("gives chests their slots and leaves bombs alone", () => {
    const i = GEN_PROPS.findIndex((g) => g.entity === "IronChestEntity");
    expect(CHEST_KINDS[GEN_PROP0 + i]).toEqual({ slots: 18, cols: 6 });
    for (const b of Object.keys(BOMBS)) if (b !== "dynamite") expect(PROPS[ITEM_TO_TILE[b]]).toBe(undefined);
  });
});

describe("building tiles", () => {
  it("every floor, bridge, fence, rug and wall item is known and has its own tile", () => {
    const kinds: Record<string, number> = {};
    for (const b of Object.values(BUILD_ITEMS)) kinds[b.kind] = (kinds[b.kind] ?? 0) + 1;
    expect(kinds).toEqual({ floor: 11, bridge: 9, fence: 6, rug: 5, lit: 1 }); // (the three loose floorings count as rugs)
    // a painted wall gives the plain paintable wall back
    // (an explosive wall leaves nothing [data: dropsLoot 0])
    BUILD_WALLS.forEach(([set], i) => { const t = BUILD_WALL0 + i; if (EXPLOSIVE_WALLS[t] || t === GREAT_WALL) { expect(TILE_TO_ITEM[t]).toBeUndefined(); return; } expect(ITEM_TO_TILE[TILE_TO_ITEM[t]]).toBe(PAINT_SETS.includes(set) ? BUILD_WALL0 : t); expect(isSolid(t)).toBe(true); expect(wallSetOf(t)).toBe(BUILD_ART0 + i); });
    expect(GEN_PROP0 + GEN_PROPS.length).toBeLessThan(BUILD_WALL0);
    expect(BUILD_WALL0 + BUILD_WALLS.length).toBeLessThan(ENV_FILL_SOFT);
  });
});

describe("painting", () => {
  it("turns paintable walls, floors and glass floors into each colour and back", () => {
    for (let p = 1; p < PAINT_SETS.length; p++) {
      const w = paintedWall(BUILD_WALL0, p)!;
      expect(BUILD_WALLS[w - BUILD_WALL0][0]).toBe(PAINT_SETS[p]);
      expect(paintedWall(w, 0)).toBe(BUILD_WALL0);
      expect(plainSet(paintedSet(14, p)!)).toBe(14);
      expect(plainSet(paintedSet(34, p)!)).toBe(34);
    }
    expect(paintedWall(BUILD_WALL0 + 1, 3)).toBeNull(); // scarlet walls can't be painted
    expect(paintedSet(5, 3)).toBeNull(); // nor wood floors
  });
});

describe("stations", () => {
  it("every station's things have a place of their own in its window and can be made", () => {
    const seen = new Set<string>();
    for (const r of RECIPES) if (r.slot !== undefined) {
      const k = `${r.station}:${r.slot}`;
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
      if (!/statue$/.test(r.station ?? "")) expect(STATION_INFO[r.station!], r.station).toBeDefined(); // (the statues by the Core are part of the world)
      for (const i of Object.keys(r.cost)) expect(ITEM_LABEL[i], `${r.id} needs ${i}`).toBeDefined();
    }
    for (const o of Object.values(STATION_INFO)) if (o.tile !== undefined) expect(STATIONS.has(o.tile)).toBe(true);
  });
  it("later gear has the game's numbers", () => {
    expect(PICKAXES.find((p) => p.id === "ironminingpick")).toEqual({ id: "ironminingpick", mining: 180, melee: 64 });
    expect(WEAPONS.ironsword).toMatchObject({ damage: 132, cooldown: 0.4 });
    expect(ARMOR.ironhelm).toMatchObject({ slot: 0, armor: 10, hp: 15, melee: 48, range: 48 });
    expect(DURABILITY.ironminingpick).toBe(800);
  });
});

describe("hanging on walls", () => {
  it("picks the open side nearest the player", () => {
    const open = () => false;
    expect(wallSide(0, 0, 0, 2, open)).toBe(2);
    expect(wallSide(0, 0, 3, 0.2, open)).toBe(1);
    expect(wallSide(0, 0, -2, 0, open)).toBe(3);
    expect(wallSide(0, 0, 0.1, 2, (x, y) => x === 0 && y === 1)).toBe(1); // the south side is covered
    expect(wallSide(0, 0, 0, 2, () => true)).toBe(-1);
  });
  it("all 23 items have a tile for each of the four sides", () => {
    expect(Object.keys(HANG_TILES).length).toBe(23);
    for (const tiles of Object.values(HANG_TILES)) expect(tiles.map((t) => PROPS[t].hang)).toEqual([0, 1, 2, 3]);
  });
});

describe("doors", () => {
  it("face the walls that hold them", () => {
    expect([doorFacing(0, true, false), doorFacing(0, false, true), doorFacing(0, true, true), doorFacing(1, true, true), doorFacing(1, true, false), doorFacing(0, false, false)]).toEqual([0, 1, 0, 1, 0, -1]);
  });
  it("6 doors, 6 gates and the puzzle door have four looks each, and only closed ones block", () => {
    // (the electric door is the 14th: power opens it, so it has one tile each way and isn't in DOORS, see gates.test.ts)
    const byHand = Object.entries(DOOR_ITEMS).filter(([, d]) => !ELEC_DOORS[d.tiles[0]]);
    expect(Object.keys(DOOR_ITEMS).length).toBe(14);
    expect(byHand.length).toBe(13);
    expect(Object.values(DOOR_ITEMS).filter((d) => d.fence !== undefined).length).toBe(6);
    for (const [item, d] of byHand) d.tiles.forEach((tile, v) => {
      expect(DOORS[tile]).toEqual({ item, v });
      expect(isBlocking(tile)).toBe(v % 2 === 0);
    });
    for (const d of Object.values(DOOR_ITEMS)) expect(d.tiles.length).toBe(4);
  });
});
