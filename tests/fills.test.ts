import { FINDS } from "../src/laterData";
import { waterShine } from "../src/water";
// What rooms put in their chests, on their tables and pedestals, the locked royal chests, and fences against walls
import { describe, expect, it } from "vitest";
import { CHEST_KINDS, GEN_PROP0, HOLDER_OF, holderTakes, ITEM_OF_OID, LOCKED_CHESTS, mirroredFace, mirroredTile, SCENE_OBJECT_TILES } from "../src/config";
import { GEN_PROPS } from "../src/propsData";
import { leanMask } from "../src/glass";
import { parseCustomScene, stamp } from "../src/scenes";

const slot = (oid: number, n: number, bundle = 0) => `    - requiredContentBundle:
        hasValue: ${bundle}
        value:
          m_low: 5
          m_high: 5
      item:
        objectID: ${oid}
        variation: 0
        amount: ${n}
`;
const over = (table: number, list: string) => `  - hasAnyInventoryOverride: 1
    hasLootTableOverride: ${table ? 1 : 0}
    hasItemsOverride: ${list ? 1 : 0}
    lootTableOverride: ${table}
    itemsToRemove: 0
    itemsOverride:${list ? `\n${list}` : " []\n"}`;
const room = `--- x
  sceneName: Test
  maps:
  - localPosition:
      x: 0
      y: 0
    tiles:
    - tileData:
        tileType: 1
        tileset: 0
      runs:
      - s: 0
        e: 3
  authObjects:
  - m_low: 1
    m_high: 2
  - m_low: 3
    m_high: 4
  - m_low: 5
    m_high: 6
  prefabPositions:
  - {x: 0, y: 0, z: 0}
  - {x: 1, y: 0, z: 0}
  - {x: 2, y: 0, z: 0}
  prefabInventoryOverrides:
${over(0, slot(5010, 1) + slot(0, 0) + slot(5167, 3) + slot(18999, 1, 1))}${over(300, "")}${over(0, "")}  references:
    version: 2
`;

describe("what rooms bury", () => {
  it("knows the Thread of Fate's dig spot and that some spots give only their own thing", () => {
    const all = Object.values(FINDS);
    expect(all.some((f) => f.items.some(([id]) => id === 8255))).toBe(true);
    expect(all.some((f) => f.only && f.items.some(([id]) => id === 4804))).toBe(true);
    expect(all.every((f) => f.chance > 0 && f.chance <= 1)).toBe(true);
  });
});
describe("water's light", () => {
  it("lights the sea's shore blue, more with more shore, and leaves dirt water dark", () => {
    const open = waterShine(10, 0)!, one = waterShine(10, 1)!, two = waterShine(10, 2)!;
    expect(one[2]).toBeGreaterThan(open[2] * 10);
    expect(two[2]).toBeGreaterThan(one[2]);
    expect(one[2]).toBeGreaterThan(one[1] * 3);
    expect(waterShine(0, 4)).toBeUndefined();
  });
});
describe("what rooms put in things", () => {
  const s = parseCustomScene(room)!;
  it("reads the items slot by slot, without a switched-off bundle's", () => {
    expect(s.objects.map((o) => o.items)).toEqual([[[5010, 1], [0, 0], [5167, 3]], undefined, undefined]);
    expect(s.objects.map((o) => o.loot)).toEqual([undefined, 300, undefined]);
  });
  it("keeps them when the room is placed", () => {
    const { objects } = stamp({ x: 10, z: 10, r: 3, scene: s, fx: 1, fz: 1 }, () => ({ size: [1, 1], corner: [0, 0] }));
    expect(objects[0].items).toHaveLength(3);
  });
  it("every kind of chest is itself and can be opened", () => {
    for (const n of ["ChestEntity", "CopperChestEntity", "IronChestEntity", "AncientChestEntity", "AncientChestWithEffectsEntity", "HiveChestEntity", "ScarletChestEntity", "KingGraveEntity", "QueenGraveEntity", "PrinceGraveEntity"])
      expect(CHEST_KINDS[SCENE_OBJECT_TILES[n]], n).toBeTruthy();
  });
  it("nothing goes in a broken core, and shells start with a jewel", () => {
    const at = (n: string) => HOLDER_OF[GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === n)];
    expect(holderTakes(at("BrokenCoreEntity"), "wood")).toBe(false);
    for (const n of ["LargeShellEntity", "ConchShellEntity", "TowerShellEntity"]) expect(ITEM_OF_OID[at(n).has![0][0]], n).toBeTruthy();
  });
  it("the royal chests hold their five things", () => {
    const royal = Object.values(LOCKED_CHESTS).filter((l) => l.items.length);
    expect(royal).toHaveLength(3);
    for (const l of royal) expect(l.items).toHaveLength(5);
  });
});

describe("mirrored rooms", () => {
  const at = (n: string) => GEN_PROP0 + GEN_PROPS.findIndex((g) => g.entity === n);
  it("turn what points somewhere, and only along the mirrored side", () => {
    expect(mirroredTile(at("TempleTurretLeftEntity"), -1, 1)).toBe(at("TempleTurretRightEntity"));
    expect(mirroredTile(at("TempleTurretLeftEntity"), 1, -1)).toBe(at("TempleTurretLeftEntity"));
    expect(mirroredTile(at("ConveyorBeltForwardEntity"), 1, -1)).toBe(at("ConveyorBeltBackwardEntity"));
    expect(mirroredTile(at("WallLightBulbFrontEntity"), -1, -1)).toBe(at("WallLightBulbEntity"));
    expect(mirroredTile(at("WallLightBulbFrontEntity"), -1, -1, false)).toBe(at("WallLightBulbFrontEntity"));
    expect(mirroredTile(at("PedestalEntity"), -1, -1)).toBe(at("PedestalEntity"));
  });
  it("turn chests and gates that face a way", () => {
    const chest = SCENE_OBJECT_TILES.CopperChestEntity;
    expect(mirroredFace(chest, undefined, -1, 1)).toBeUndefined();
    expect(mirroredFace(chest, undefined, 1, -1)).toBe(0);
    expect(mirroredFace(chest, 1, -1, 1)).toBe(3);
    expect(mirroredFace(at("PedestalEntity"), 1, 1, 1)).toBeUndefined();
  });
});

describe("a fence beside walls", () => {
  const wall = (...at: string[]) => (dx: number, dy: number) => at.includes(`${dx},${dy}`);
  it("leans on every wall when alone, on the one across from its only neighbour, and on none between two fences", () => {
    expect(leanMask(0, wall("1,0", "-1,0"))).toBe(1 | 16);
    expect(leanMask(1, wall("-1,0", "0,1"))).toBe(1 | 16);
    expect(leanMask(1, wall("0,1"))).toBe(1 | 4);
    expect(leanMask(1 | 16, wall("0,1"))).toBe(1 | 16);
  });
});
