// The small dark shadows every standing thing has on the ground under it. In the game each graphical prefab has a child
// sprite for it ("Shadow", "ShadowSprite", "StaticShadowSprite"; materials FloorShadowAmplify / StaticFloorShadowAmplify),
// black at 0.70 opacity, lying flat on the floor [data: shadowsData.ts, read by tools/extract-shadows.cjs]. At the default
// setting the game doesn't draw them: the lights trace their shapes instead (see LT_TYPES in pugLighting.ts). With the
// darkness off, or without WebGL2, they are drawn, which is the game's setting 1.
import { Rectangle, Sprite, Texture } from "pixi.js";
import { bitmapOf } from "./assets";
import {
  ALCHEMY, ANVIL, BED, CHEST, COOKINGPOT, COPPERBENCH, FURNACE, GEN_PROP0, GLURCH_CHEST, SALVAGE, SCENE_OBJECT_TILES, SPIKES, STORAGE, TILE,
  TINANVIL, TINBENCH, TORCH, WOODDOOR, WOODSPIKES, WORKBENCH, upright, BED_LIE, PROPS, SIDEWAYS, TURN_ART, type EnemyKind,
} from "./config";
import { GEN_PROPS } from "./propsData";
import { LIGHT_BOXES, SHADOWS, SHADOW_FILES, type ShadowDef } from "./shadowsData";

// which entity's shadow each tile uses
const TILE_ENTITY: Record<number, string> = {
  [ANVIL]: "CopperAnvil", [TINANVIL]: "TinAnvil", [WORKBENCH]: "WoodWorkBenchEntity", [COPPERBENCH]: "CopperWorkBenchEntity",
  [TINBENCH]: "TinWorkBenchEntity", [FURNACE]: "FurnaceEntity", [COOKINGPOT]: "CookingPotEntity", [ALCHEMY]: "AlchemyTableEntity",
  [SALVAGE]: "SalvageAndRepairStationEntity", [CHEST]: "ChestEntity", [STORAGE]: "ChestEntity", [GLURCH_CHEST]: "SlimeBossChestEntity",
  [TORCH]: "TorchEntity", [BED]: "BedEntity", [WOODDOOR]: "WoodDoorEntity", [WOODSPIKES]: "WoodSpikeTrapEntity", [SPIKES]: "SpikeTrapEntity",
};
for (const [entity, tile] of Object.entries(SCENE_OBJECT_TILES)) if (tile < GEN_PROP0) TILE_ENTITY[tile] ??= entity;
GEN_PROPS.forEach((g, i) => { TILE_ENTITY[GEN_PROP0 + i] = g.entity; });
export const tileEntity = (tile: number): string | undefined => TILE_ENTITY[upright(tile)];
/** A tile's ground shadows, by the way its object faces (north, east, south, west). */
export function tileShadows(tile: number, face = 2): ShadowDef[] | undefined {
  const defs = SHADOWS[tileEntity(tile) ?? ""];
  if (!defs) return defs;
  // [data: Bed.prefab OffsetFromEntityDirectionOrVariation: its ShadowSprite is at x 0 lengthways, 0.5 sideways]
  if (upright(tile) === BED) return defs.map((d) => ({ ...d, file: `bedPillow${BED_LIE[face].pic}.png`, x: face % 2 ? 0.5 : 0, sx: BED_LIE[face].flip }));
  if (upright(tile) === tile) return defs;
  // sideways: its side picture's shape, or its shadow's own side [approximation: at the same offset as facing south]
  return defs.map((d) => {
    const a = TURN_ART[tile]?.[d.file] ?? TURN_ART[tile]?.[PROPS[tile]?.files[0]], q = a && (face === 3 ? a[2] ?? a[1] : a[1]);
    return q ? { ...d, file: q[0], pivot: [q[1], q[2]], sx: face === 3 && !a[2] ? -1 : 1 } : d;
  });
}
const SIDE_FILES = new Set([...BED_LIE.map((b) => `bedPillow${b.pic}.png`), ...Object.values(SIDEWAYS).flatMap((t) => [1, 3].flatMap((f) => (tileShadows(t, f) ?? []).map((d) => d.file)))]);
/** The hidden boxes that make a tile's object block light (see LIGHT_BOXES). */
export const tileBoxes = (tile: number): number[][] | undefined => LIGHT_BOXES[TILE_ENTITY[tile]];
// the four hand-made enemies' entities; the read creatures are named after theirs
const KIND_ENTITY: Record<string, string> = { slime: "SlimeEntity", redslime: "AggressiveSlimeBlobEntity", larva: "LarvaEntity", shrooman: "MushroomEnemyEntity" };
export const kindShadow = (kind: EnemyKind): ShadowDef | undefined => SHADOWS[KIND_ENTITY[kind] ?? `${kind}Entity`]?.[0];

// the textures as black silhouettes
const black: Record<string, Texture> = {};
const cut = new Map<ShadowDef, Texture>();
export async function loadShadows(assets: Record<string, ArrayBuffer>) {
  await Promise.all([...new Set([...SHADOW_FILES, ...SIDE_FILES])].map(async (f) => {
    if (!assets[f] || black[f]) return;
    const c = await bitmapOf(assets[f]), g = c.getContext("2d")!;
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#000";
    g.fillRect(0, 0, c.width, c.height);
    const t = Texture.from(c);
    t.source.scaleMode = "nearest";
    black[f] = t;
  }));
}
function shadowTexture(d: ShadowDef): Texture | null {
  const base = black[d.file];
  if (!base || !d.rect) return base ?? null;
  let t = cut.get(d);
  if (!t) cut.set(d, t = new Texture({ source: base.source, frame: new Rectangle(d.rect[0], base.height - d.rect[1] - d.rect[3], d.rect[2], d.rect[3]) }));
  return t;
}
/** A shadow sprite's type: 0 Object, 1 Tall, 2 Short, 3 Soft, -1 always drawn as it is. */
export type ShadowSprite = Sprite & { kind?: number };
/** The shadow's sprite (null when the player's files don't have its texture); place it with placeShadow. */
export function shadowSprite(d: ShadowDef, depth: number): ShadowSprite | null {
  const t = shadowTexture(d);
  if (!t) return null;
  const s: ShadowSprite = new Sprite(t);
  s.kind = d.k ?? 0;
  s.anchor.set(d.pivot[0], 1 - d.pivot[1]);
  s.scale.set(d.sx, d.sy);
  s.alpha = d.a;
  s.zIndex = depth;
  return s;
}
/** Put a shadow under something standing at (x, y) pixels. Its edges land on whole pixels, like the sprites above it. */
export function placeShadow(s: Sprite, d: ShadowDef, x: number, y: number, flip = false) {
  const w = s.texture.width * Math.abs(d.sx), h = s.texture.height * Math.abs(d.sy), mirrored = d.sx < 0 !== flip;
  s.scale.x = Math.abs(d.sx) * (mirrored ? -1 : 1);
  const ax = (mirrored ? 1 - d.pivot[0] : d.pivot[0]) * w, ay = (1 - d.pivot[1]) * h;
  s.position.set(Math.round(x + d.x * TILE - ax) + ax, Math.round(y - d.y * TILE - ay) + ay);
}
