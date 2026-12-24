import { describe, expect, it } from "vitest";
import { ARM_FILES, farmPose } from "../src/automation";
import { AREA_TOOLS, BUCKET, BUCKET_OF_WATER, BUCKET_WATER, DIR_TILES, ELEC_BY_TILE, ITEM_FROM_OBJECT, ITEM_ICONS, PROPS, RECIPES } from "../src/config";
import { BY_DIR, connFor, newConn, powered, update, type Conn } from "../src/electricity";

describe("circuits, farm arms and area tools", () => {
  it("has every way of each circuit, walked over, with its own picture", () => {
    for (const [o, n] of [["TCircuit", 4], ["LCircuit", 4], ["ICircuit", 2], ["CrossCircuit", 3], ["DelayCircuit", 4], ["LogicCircuit", 4]] as const) {
      const tiles = DIR_TILES[ITEM_FROM_OBJECT[o]];
      expect(tiles, o).toHaveLength(n);
      tiles.forEach((t, v) => {
        expect(ELEC_BY_TILE[t].variation).toBe(v);
        expect(PROPS[t].blocking).toBe(false);
        expect(PROPS[t].lit!.length).toBe(o === "CrossCircuit" ? 2 : 1);
      });
      expect(new Set(tiles.map((t) => String(PROPS[t].rect))).size, o).toBe(n);
      expect(RECIPES.some((r) => r.id === ITEM_FROM_OBJECT[o]), o).toBe(true);
    }
  });
  it("sends power round an L's corner and out of a T's other two sides", () => {
    // power comes in from the west
    const run = (object: string, v: number) => {
      const conns = new Map<string, Conn>([["-1,0", newConn({ mode: BY_DIR, source: 13 })], ["0,0", connFor(ELEC_BY_TILE[DIR_TILES[ITEM_FROM_OBJECT[object]][v]], v)]]);
      for (const k of ["1,0", "0,1", "0,-1"]) conns.set(k, newConn({ mode: BY_DIR }));
      update(conns);
      return ["1,0", "0,1", "0,-1"].filter((k) => powered(conns.get(k)!));
    };
    expect(run("LCircuit", 0)).toEqual(["0,-1"]);
    expect(run("LCircuit", 1)).toEqual(["0,1"]);
    expect(run("TCircuit", 0)).toEqual(["1,0", "0,-1"]);
  });
  it("turns to the side it takes from, grabs, then carries to the other", () => {
    expect(farmPose(2, 0, true, true, 0.1).sheet.file).toBe("seedArm_arm_rotateDown.png");
    expect(farmPose(2, 0, true, true, 0.1).item).toBeNull();
    expect(farmPose(2, 2, true, false, 0.4).sheet.file).toBe("seedArm_armPick_pickDown.png");
    expect(farmPose(2, 2, true, false, 0.9)).toMatchObject({ frames: 1, sheet: { file: "seedArm_arm_idleUp.png" } });
    for (let t = 0; t < 1.5; t += 0.05) for (const held of [true, false]) {
      const p = farmPose(1, 3, held, true, t);
      expect(ARM_FILES).toContain(p.sheet.file);
      expect(p.sheet.claw[p.frame]).toBeDefined();
    }
  });
  it("has the trowels, the large can and a bucket for each kind of water", () => {
    // (no station makes the stone trowel [data])
    for (const id of [...Object.keys(AREA_TOOLS), BUCKET].filter((i) => i !== ITEM_FROM_OBJECT.StoneSeeder)) expect(RECIPES.some((r) => r.id === id), id).toBe(true);
    for (const [ts, id] of Object.entries(BUCKET_OF_WATER)) {
      expect(BUCKET_WATER[id]).toBe(Number(ts));
      expect(ITEM_ICONS[id]).toBeDefined();
    }
  });
});
