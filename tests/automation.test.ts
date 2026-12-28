import { describe, expect, it } from "vitest";
import { ARM_FILES, armPose, beltCarry, beltPush, beltVariant, drillSheet, noteSound, splitDir, stash } from "../src/automation";
import { ARM_TILES, SPLIT_TILES, BELT_TILES, DIR_TILES, DRILL_TILES, EXPLOSIVE_OF_TILESET, EXPLOSIVE_WALLS, INSTRUMENT_OF, ITEM_FROM_OBJECT, PROPS, RECIPES, SOUND_FILES, WALL_HP } from "../src/config";

describe("conveyor belts", () => {
  it("has a tile for each way, walked over", () => {
    const belt = ITEM_FROM_OBJECT.ConveyorBelt;
    expect(DIR_TILES[belt]).toHaveLength(4);
    DIR_TILES[belt].forEach((t, d) => { expect(BELT_TILES.get(t)).toBe(d); expect(PROPS[t].blocking).toBe(false); });
    expect(RECIPES.some((r) => r.id === belt)).toBe(true);
  });
  it("picks start, middle and end pictures from its neighbours", () => {
    // facing east (1): a belt east of it facing east makes it a start
    const at = (m: Record<string, number>) => (dx: number, dy: number) => m[`${dx},${dy}`] ?? -1;
    expect(beltVariant(1, at({}))).toBe("");
    expect(beltVariant(1, at({ "1,0": 1 }))).toBe("_start");
    expect(beltVariant(1, at({ "-1,0": 1 }))).toBe("_end");
    expect(beltVariant(1, at({ "1,0": 1, "-1,0": 1 }))).toBe("_middle");
    expect(beltVariant(1, at({ "1,0": 2 }))).toBe("");
  });
  it("pushes along at 0.18 of walking speed, pulling to its middle", () => {
    const [x, y] = beltPush(0, 3.5, 5.5, 3, 5);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(-0.18);
    const [x2] = beltPush(0, 3.2, 5.5, 3, 5); // off the middle line: pulled back east
    expect(x2).toBeGreaterThan(0);
  });
  it("carries an item a tile a second, stopping before a wall", () => {
    let p: [number, number] = [0.5, 0.5];
    for (let i = 0; i < 30; i++) p = beltCarry(p[0], p[1], 1, 0, 0, false, 1 / 60);
    expect(p[0]).toBeCloseTo(1, 1);
    expect(beltCarry(0.5, 0.5, 1, 0, 0, true, 1)).toEqual([0.5, 0.5]);
  });
});

describe("drills", () => {
  it("has crude and plain drills in four ways, with power", () => {
    for (const o of ["Drill", "CrudeDrill"]) {
      const tiles = DIR_TILES[ITEM_FROM_OBJECT[o]];
      expect(tiles).toHaveLength(4);
      tiles.forEach((t, d) => { expect(DRILL_TILES.get(t)).toEqual({ dir: d, crude: o === "CrudeDrill" }); expect(PROPS[t].blocking).toBe(true); });
    }
    expect(drillSheet(false, 3, true)).toEqual({ file: "drill_active_side.png", frames: 3, flip: true });
    expect(drillSheet(true, 0, false)).toEqual({ file: "drillCrude_inactive_up.png", frames: 1, flip: false });
  });
});

describe("explosive walls", () => {
  it("each biome's has its tile, health and blast", () => {
    for (const ts of [36, 59, 67, 68]) expect(EXPLOSIVE_WALLS[EXPLOSIVE_OF_TILESET[ts]]).toBeDefined();
    const t = EXPLOSIVE_OF_TILESET[36];
    expect(WALL_HP[t]).toBe(287);
    expect(EXPLOSIVE_WALLS[t]).toMatchObject({ fuse: 2.5, damage: 101, tileDamage: 644, radius: 2 });
    expect(EXPLOSIVE_WALLS[EXPLOSIVE_OF_TILESET[68]]).toMatchObject({ fuse: 0.7, radius: 4.5 });
    expect(EXPLOSIVE_WALLS[EXPLOSIVE_OF_TILESET[67]].rings).toEqual([[2, 0.4], [4, 0.6]]); // [data: SequenceExplosiveAuthoring]
  });
});

describe("instruments", () => {
  it("plays each key at the game's pitch", () => {
    const harp = INSTRUMENT_OF[ITEM_FROM_OBJECT.InstrumentHarp];
    expect(harp).toBeDefined();
    // the tone is an F sharp: key 6 (F#1) plays it as it is, key 0 (C1) half an octave down
    expect(noteSound(harp, 6)).toEqual({ sound: "harpTone", rate: 1 });
    expect(noteSound(harp, 0).rate).toBeCloseTo(2 ** (-6 / 12));
    expect(noteSound(harp, 18)).toEqual({ sound: "harpTone2", rate: 1 });
    const drum = INSTRUMENT_OF[ITEM_FROM_OBJECT.InstrumentDrumkit];
    expect(noteSound(drum, 13)).toEqual({ sound: "drumkitCs2", rate: 1 });
    for (const k of ["harpTone", "harpTone2", "drumkitCs2"]) expect(SOUND_FILES[k]).toBeDefined();
  });
});

describe("robot arms and splitters", () => {
  it("have a tile for each way", () => {
    DIR_TILES[ITEM_FROM_OBJECT.RobotArm].forEach((t, d) => { expect(ARM_TILES.get(t)).toBe(d); expect(PROPS[t].files[0]).toBe("robotArm_stand.png"); });
    DIR_TILES[ITEM_FROM_OBJECT.ConveyorBeltSplitter].forEach((t, d) => { expect(SPLIT_TILES.get(t)).toBe(d); expect(PROPS[t].blocking).toBe(false); });
  });
  it("lifts, turns to the other side and lowers", () => {
    expect(armPose(0, true, 0).sheet.file).toBe("robotArm_arm_idleUp.png");
    expect(armPose(0, true, 0.1).claw).toBe("robotArm_claw_goUp_closed.png");
    expect(armPose(0, true, 0.3).sheet.file).toBe("robotArm_arm_rotateDown.png");
    expect(armPose(0, true, 9).sheet.file).toBe("robotArm_arm_idleDown.png");
    expect(armPose(0, true, 9).claw).toBe("robotArm_claw_down_closed.png");
    expect(armPose(0, false, 9).sheet.file).toBe("robotArm_arm_idleUp.png"); // empty, back where it takes from
  });
  it("never asks for a picture that isn't there", () => {
    for (const d of [0, 1, 2, 3]) for (const h of [true, false]) for (let t = 0; t < 1; t += 0.01) {
      const p = armPose(d, h, t);
      expect(ARM_FILES).toContain(p.sheet.file);
      expect(ARM_FILES).toContain(p.claw);
      expect(p.frame).toBeLessThan(p.frames);
      expect(p.clawFrame).toBeLessThan(p.clawFrames);
      expect(p.at).toHaveLength(3);
      expect(p.itemY).toBeLessThan(0);
    }
  });
  it("sends things both ways, turn about", () => {
    expect([0, 1, 2].map((n) => splitDir(1, n))).toEqual([1, 3, 1]);
  });
  it("stores onto the same items first and says what didn't fit", () => {
    const c = [null, { id: "a", n: 8 }, { id: "b", n: 1 }];
    expect(stash(c, { id: "a", n: 5 }, 10)).toBe(0);
    expect(c).toEqual([{ id: "a", n: 3 }, { id: "a", n: 10 }, { id: "b", n: 1 }]);
    expect(stash(c, { id: "a", n: 9 }, 10)).toBe(2);
    expect(stash([null, null], { id: "a", n: 3 }, 10, 1, 2)).toBe(0);
  });
});
