import { Application, Container, Graphics, Rectangle, Sprite, Text, Texture } from "pixi.js";
import { ACTION_DELAY, AIR, AMBIENT, ANVIL, ARMOR, ASSETS_KEY, AUTOSAVE_SECONDS, BASE_MAX_HP, BASE_SPEED, BOSS_AGGRO_TILES, BOSS_ENRAGE, BOSS_HP, BOSS_LEAP_DAMAGE, BOSS_REGEN, CHEST, CHUNK, CHUNK_PX, CORE, ENEMY, ENEMY_REGEN, type EnemyKind, FIST_DAMAGE, FLECK, FLOOR_TINT, FOOD, FURNACE, GLOW, GROUND_SLIME_SLOW, HOTBAR_ITEMS, ITEM_COLOR, ITEM_LABEL, ITEM_TO_TILE, MAX_ENEMIES, MAX_HUNGER, MUSHROOM, PICKAXES, PLAZA_TINT, PUNCH_MINING, REACH, RECIPES, REGEN, ROOT, type Recipe, START_FOOD, STARVING_BELOW, SWING_TIME, SWORD_DAMAGE, SWORD_INTERVAL, type Station, TILE, TILES_PER_FOOD, TILE_TO_ITEM, TINBENCH, TIN_SWORD_DAMAGE, TORCH, WALL_HEAL_SECONDS, WALL_HP, WALL_REDUCTION, WELL_FED_AT, WORKBENCH, ZOOM, isBlocking, isSolid, rollDamage, ROOT_WOOD_CHANCE, ROOT_SEED_CHANCE , SKILL_XP, MINING_XP_TABLE } from "./config";
import { BOSS_POS, WORLD_SEED, setSeed, generate, inStartRoom, isGroundSlime, isPlaza, rnd, setStartScene, setupWorld, startCell, START, zoneOf } from "./worldgen";
import { parseStartScene, TILESET_ALIEN, TILESET_STONE } from "./startscene";
import { type SaveData, dbDelete, dbGet, dbSet } from "./db";
import { bitmapOf, ensureAssets } from "./assets";
import { showMenu } from "./menu";
import { initSound, play, sound, startSound, toggleMusic } from "./sound";
import { buildCharacter } from "./character";
import { type TileSet, buildTileSet, pickTile } from "./tiles";

let SAVE_KEY = "world:default"; // set when you pick a world in the menu
// ---------- Editable chunk store ----------
type Chunk = {
  key: string;
  cx: number;
  cy: number;
  data: Uint8Array;
  root: Container | null;
  sprites: Sprite[];
  ore: Graphics | null;
  decor: Graphics | null;
  faces: Graphics | null;
  props: Map<number, Sprite>;
  overlays: Map<number, Sprite>; // ground slime drawn over the floor
  torches: Map<number, { base: Sprite; flame: Sprite }>;
};
const chunks = new Map<string, Chunk>();
const edited = new Set<string>();
let savedChunks: Record<string, Uint8Array> = {};

function getChunk(cx: number, cy: number): Chunk {
  const key = `${cx},${cy}`;
  let c = chunks.get(key);
  if (!c) {
    let data: Uint8Array;
    if (savedChunks[key]) {
      data = new Uint8Array(savedChunks[key]);
      edited.add(key);
    } else {
      data = new Uint8Array(CHUNK * CHUNK);
      for (let y = 0; y < CHUNK; y++)
        for (let x = 0; x < CHUNK; x++)
          data[y * CHUNK + x] = generate(cx * CHUNK + x, cy * CHUNK + y);
    }
    c = { key, cx, cy, data, root: null, sprites: [], ore: null, decor: null, faces: null, props: new Map(), overlays: new Map(), torches: new Map() };
    chunks.set(key, c);
  }
  return c;
}
function getTile(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = getChunk(cx, cy);
  return c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)];
}
// Read a tile without creating or keeping a chunk (used for neighbors at chunk borders)
function tileAt(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const key = `${cx},${cy}`;
  const idx = (ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK);
  const c = chunks.get(key);
  if (c) return c.data[idx];
  const s = savedChunks[key];
  if (s) return s[idx];
  return generate(tx, ty);
}
function peekTile(tx: number, ty: number): number {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = chunks.get(`${cx},${cy}`);
  if (!c) return 0;
  return c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)];
}

// ---------- Rendering state (filled in once sprites are loaded) ----------
let tileSets: TileSet[] = [];
let torchBaseTex: Texture;
let flameTex: Texture[] = [];
let mushroomTex: Texture[] = [];
let chestTex: Texture | null = null;
// one texture per placed object type (roots, workbench, furnace, anvil)
const propTex: Record<number, Texture> = {};
let slimeFloorTex: Texture | null = null;
const flames: Sprite[] = [];
// Big roots in the start room: pieces cut from tileset_Dirt_bigRoot.png, each with the sides
// (north, east, south, west) where the root reaches the tile's edge, so neighbors join up
let bigRootPieces: { tex: Texture; sides: number }[] = [];
let alienSet: TileSet | null = null;
// Wall faces for each biome (dirt, clay, stone): five 16-pixel columns cut from the wall-face
// block of the biome's master template (dirt_tileset.png etc.). That block sits at x 0-80,
// y 224-288 in all three templates and is a seamless strip that darkens where it meets the floor.
let faceTex: Texture[][] = [];
async function cutFaces(buf: ArrayBuffer): Promise<Texture[]> {
  const canvas = await bitmapOf(buf);
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const top = 224 + 64 - 4 - FACE_H; // the lower part of the block, just above its darkest rows
  return [0, 1, 2, 3, 4].map((col) => new Texture({ source: base.source, frame: new Rectangle(col * 16, top, 16, FACE_H) }));
}

// Which floor a tile uses: the start room sets its own (dirt, stone or the alien walkway);
// everywhere else uses the biome's floor. rank: higher floors draw their border over lower ones.
// Cut the big-root sheet into 16x16 pieces and note which edges each piece reaches: a side
// counts when the piece has solid pixels in the middle stretch of that edge.
async function cutBigRoots(buf: ArrayBuffer): Promise<{ tex: Texture; sides: number }[]> {
  const canvas = await bitmapOf(buf);
  const W = canvas.width, H = canvas.height;
  const data = canvas.getContext("2d")!.getImageData(0, 0, W, H).data;
  const base = Texture.from(canvas);
  base.source.scaleMode = "nearest";
  const alpha = (x: number, y: number) => data[(y * W + x) * 4 + 3] > 128;
  const out: { tex: Texture; sides: number }[] = [];
  for (let ty = 0; ty < Math.floor(H / 16); ty++)
    for (let tx = 0; tx < Math.floor(W / 16); tx++) {
      const x0 = tx * 16, y0 = ty * 16;
      let filled = 0;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (alpha(x0 + x, y0 + y)) filled++;
      if (filled < 12) continue; // empty slot in the sheet
      const edge = (f: (k: number) => boolean) => {
        let n = 0;
        for (let k = 4; k < 12; k++) if (f(k)) n++;
        return n >= 2;
      };
      const sides = (edge((k) => alpha(x0 + k, y0)) ? 1 : 0) | (edge((k) => alpha(x0 + 15, y0 + k)) ? 2 : 0) |
        (edge((k) => alpha(x0 + k, y0 + 15)) ? 4 : 0) | (edge((k) => alpha(x0, y0 + k)) ? 8 : 0);
      out.push({ tex: new Texture({ source: base.source, frame: new Rectangle(x0, y0, 16, 16) }), sides });
    }
  return out;
}

function floorOf(tx: number, ty: number): { set: TileSet; rank: number; tint: number } {
  const sc = startCell(tx, ty);
  if (sc && sc.floor === TILESET_ALIEN) return { set: alienSet ?? tileSets[2], rank: 2, tint: 0xffffff };
  if (sc && sc.floor === TILESET_STONE) return { set: tileSets[2], rank: 1, tint: 0xffffff };
  if (!sc && !START && isPlaza(tx, ty)) return { set: tileSets[2], rank: 1, tint: PLAZA_TINT };
  return { set: tileSets[zoneOf(tx, ty)], rank: 0, tint: FLOOR_TINT };
}

// Pick the big-root piece whose reaching sides best match which neighbors are roots too
function bigRootTexture(tx: number, ty: number): Texture | null {
  if (bigRootPieces.length === 0) return null;
  const isRoot = (x: number, y: number) => tileAt(x, y) === ROOT && inStartRoom(x, y);
  const want = (isRoot(tx, ty - 1) ? 1 : 0) | (isRoot(tx + 1, ty) ? 2 : 0) | (isRoot(tx, ty + 1) ? 4 : 0) | (isRoot(tx - 1, ty) ? 8 : 0);
  let best: { tex: Texture; sides: number }[] = [];
  let bestD = 99;
  for (const p of bigRootPieces) {
    let d = 0;
    for (let b = 1; b < 16; b <<= 1) if ((p.sides & b) !== (want & b)) d++;
    if (d < bestD) {
      bestD = d;
      best = [p];
    } else if (d === bestD) best.push(p);
  }
  return best[Math.floor(rnd(tx + 41, ty + 7) * best.length) % best.length].tex;
}

function wantBits(tx: number, ty: number, selfSolid: boolean): number[] {
  // 1 where the neighbor is the opposite kind (floor next to a wall, or wall next to floor)
  const other = (x: number, y: number) => isSolid(tileAt(x, y)) !== selfSolid;
  const n = other(tx, ty - 1), e = other(tx + 1, ty), s = other(tx, ty + 1), w = other(tx - 1, ty);
  const ne = other(tx + 1, ty - 1) && !n && !e;
  const se = other(tx + 1, ty + 1) && !s && !e;
  const sw = other(tx - 1, ty + 1) && !s && !w;
  const nw = other(tx - 1, ty - 1) && !n && !w;
  return [n, e, s, w, ne, se, sw, nw].map((v) => (v ? 1 : 0));
}

function refreshCell(c: Chunk, tx: number, ty: number) {
  if (!c.root) return;
  const lx = tx - c.cx * CHUNK, ly = ty - c.cy * CHUNK;
  const i = ly * CHUNK + lx;
  const id = c.data[i];
  const set = tileSets[zoneOf(tx, ty)];
  const sp = c.sprites[i];
  const h = rnd(tx + 11, ty + 17);

  if (isSolid(id) && id !== CORE) {
    sp.texture = set.wall[pickTile(set, "wall", wantBits(tx, ty, true), h)];
    sp.tint = 0xffffff;
  } else {
    const want = id === CORE ? [0, 0, 0, 0, 0, 0, 0, 0] : wantBits(tx, ty, false);
    const fl = floorOf(tx, ty);
    // a floor gets a border where it meets a wall or a lower kind of floor (the alien walkway
    // over stone over dirt), the same way the floor sheets draw their edges against walls
    if (fl.rank > 0 && id !== CORE) {
      const lower = (x: number, y: number) => !isSolid(tileAt(x, y)) && floorOf(x, y).rank < fl.rank;
      const n = lower(tx, ty - 1), e = lower(tx + 1, ty), s = lower(tx, ty + 1), w = lower(tx - 1, ty);
      const extra = [n, e, s, w, lower(tx + 1, ty - 1) && !n && !e, lower(tx + 1, ty + 1) && !s && !e,
        lower(tx - 1, ty + 1) && !s && !w, lower(tx - 1, ty - 1) && !n && !w];
      for (let k = 0; k < 8; k++) if (extra[k]) want[k] = 1;
      // a corner bit only stands when neither of its sides is set
      for (const [k, a, b] of [[4, 0, 1], [5, 2, 1], [6, 2, 3], [7, 0, 3]]) if (want[a] || want[b]) want[k] = 0;
    }
    sp.texture = fl.set.ground[pickTile(fl.set, "ground", want, h)];
    sp.tint = fl.tint;
  }

  // ground slime lies on top of the floor
  const ov = c.overlays.get(i);
  const wantSlime = !isSolid(id) && slimeFloorTex !== null && isGroundSlime(tx, ty);
  if (wantSlime && !ov) {
    const o = new Sprite(slimeFloorTex as Texture);
    o.position.set(lx * TILE, ly * TILE);
    o.alpha = 0.92;
    c.root.addChild(o);
    c.overlays.set(i, o);
  } else if (!wantSlime && ov) {
    ov.destroy();
    c.overlays.delete(i);
  }

  const t = c.torches.get(i);
  if (id === TORCH && !t) {
    const base = new Sprite(torchBaseTex);
    base.anchor.set(0.5);
    base.position.set(lx * TILE + 8, ly * TILE + 8);
    const flame = new Sprite(flameTex[0]);
    flame.anchor.set(0.5);
    flame.position.set(lx * TILE + 8, ly * TILE + 3);
    c.root.addChild(base, flame);
    flames.push(flame);
    c.torches.set(i, { base, flame });
  } else if (id !== TORCH && t) {
    flames.splice(flames.indexOf(t.flame), 1);
    t.base.destroy();
    t.flame.destroy();
    c.torches.delete(i);
  }

  const prop = c.props.get(i);
  const isProp = (id === MUSHROOM && mushroomTex.length > 0) || (id === CHEST && chestTex !== null) || !!propTex[id];
  // roots in the start room are drawn as big roots that join up with their neighbors
  const bigRoot = id === ROOT && inStartRoom(tx, ty) ? bigRootTexture(tx, ty) : null;
  if (prop && bigRoot) prop.texture = bigRoot;
  if (isProp && !prop) {
    const tex = bigRoot
      ? bigRoot
      : id === CHEST
      ? (chestTex as Texture)
      : id === MUSHROOM
      ? mushroomTex[Math.floor(rnd(tx + 5, ty + 9) * mushroomTex.length) % mushroomTex.length]
      : propTex[id];
    const m = new Sprite(tex);
    m.anchor.set(0.5, 1);
    m.position.set(lx * TILE + 8, ly * TILE + (id === MUSHROOM ? 14 : 16));
    c.root.addChild(m);
    c.props.set(i, m);
  } else if (!isProp && prop) {
    prop.destroy();
    c.props.delete(i);
  }
}

function redrawOre(c: Chunk) {
  if (!c.ore) return;
  const g = c.ore;
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      const color = FLECK[id];
      if (!color) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      // ore only shows on exposed wall faces; wall tops are dark
      if (isSolid(tileAt(tx, ty + 1))) continue;
      for (let k = 0; k < 4; k++) {
        const fx = 2 + Math.floor(rnd(tx * 3 + k, ty + 5) * 10);
        const fy = 2 + Math.floor(rnd(tx + 9, ty * 3 + k) * 7);
        g.rect(x * TILE + fx, y * TILE + fy, 3, 2).fill(color);
      }
    }
}

// Wall faces: where a wall meets open floor to its south, draw a tall rocky front face
// (an approximation built from the sheet's own colors, with vertical cracks).
const FACE_H = 12;
const FACE_COLORS = [
  { base: [0x915b26, 0x8a5524], dark: 0x39341f, mid: 0x61481f, light: 0xb58047 }, // dirt biome
  { base: [0x80675f, 0x786058], dark: 0x35282a, mid: 0x4f3d3a, light: 0x9f877d }, // clay biome
  { base: [0x6f7480, 0x676c78], dark: 0x2c2f36, mid: 0x4a4e58, light: 0x9aa0ab }, // stone (ruins)
];
function redrawFaces(c: Chunk) {
  if (!c.faces) return;
  const g = c.faces;
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      if (!isSolid(id) || id === CORE) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      if (isSolid(tileAt(tx, ty + 1))) continue;
      const zone = zoneOf(tx, ty);
      const px = x * TILE, py = y * TILE;
      const faces = faceTex[zone];
      if (faces && faces.length) {
        // neighboring walls take neighboring columns, so the cobbles run on across a wall
        const col = ((tx % 5) + 5) % 5;
        g.texture(faces[col], 0xffffff, px, py, TILE, FACE_H);
        continue;
      }
      const pal = FACE_COLORS[zone];
      g.rect(px, py, TILE, FACE_H).fill(pal.base[rnd(tx + 2, ty + 9) > 0.5 ? 0 : 1]);
      g.rect(px, py, TILE, 1).fill(pal.mid);
      // vertical cracks and chips
      for (let k = 0; k < 2; k++) {
        const cx = 2 + Math.floor(rnd(tx * 5 + k, ty + 77) * 12);
        const top = 1 + Math.floor(rnd(tx + 31 + k, ty * 3) * 3);
        const len = 5 + Math.floor(rnd(tx * 3 + k, ty + 41) * 5);
        g.rect(px + cx, py + top, 1, len).fill(pal.dark);
        g.rect(px + cx + 1, py + top + 1, 1, Math.max(1, len - 3)).fill(pal.mid);
      }
      for (let k = 0; k < 3; k++) {
        const hx = 1 + Math.floor(rnd(tx * 7 + k, ty + 3) * 13);
        const hy = 2 + Math.floor(rnd(tx + 13, ty * 5 + k) * 8);
        g.rect(px + hx, py + hy, 2, 1).fill(pal.light);
      }
    }
}

// Pebbles, dirt specks and moss scattered on the open floor (purely cosmetic, same every time)
function redrawDecor(c: Chunk) {
  if (!c.decor) return;
  const g = c.decor;
  g.clear();
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const id = c.data[y * CHUNK + x];
      if (id !== AIR) continue;
      const tx = c.cx * CHUNK + x, ty = c.cy * CHUNK + y;
      if (isPlaza(tx, ty)) continue;
      const h = rnd(tx * 7 + 1, ty * 5 + 3);
      const px = x * TILE + 2 + Math.floor(rnd(tx + 21, ty + 4) * 9);
      const py = y * TILE + 3 + Math.floor(rnd(tx + 5, ty + 33) * 9);
      if (h < 0.05) {
        g.rect(px, py, 4, 3).fill(0x5e4030);
        g.rect(px, py, 4, 1).fill(0x8c6a55);
      } else if (h < 0.1) {
        g.rect(px, py, 2, 1).fill(0x4a2f22);
        g.rect(px + 3, py + 2, 1, 1).fill(0x4a2f22);
      } else if (h < 0.125 && zoneOf(tx, ty) === 0) {
        g.rect(px, py, 2, 2).fill(0x4f6b2f);
        g.rect(px + 2, py + 1, 2, 1).fill(0x6b8a3a);
        g.rect(px - 1, py + 2, 1, 1).fill(0x3b5222);
      }
    }
}

function buildChunkView(c: Chunk, layer: Container) {
  const root = new Container();
  root.position.set(c.cx * CHUNK_PX, c.cy * CHUNK_PX);
  c.root = root;
  c.sprites = [];
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) {
      const sp = new Sprite();
      sp.position.set(x * TILE, y * TILE);
      root.addChild(sp);
      c.sprites.push(sp);
    }
  c.decor = new Graphics();
  c.faces = new Graphics();
  c.ore = new Graphics();
  root.addChild(c.decor, c.faces, c.ore);
  layer.addChild(root);
  for (let y = 0; y < CHUNK; y++)
    for (let x = 0; x < CHUNK; x++) refreshCell(c, c.cx * CHUNK + x, c.cy * CHUNK + y);
  redrawDecor(c);
  redrawFaces(c);
  redrawOre(c);
}

function destroyChunkView(c: Chunk) {
  for (const t of c.torches.values()) {
    const k = flames.indexOf(t.flame);
    if (k >= 0) flames.splice(k, 1);
  }
  c.torches.clear();
  c.props.clear();
  c.overlays.clear();
  c.root?.destroy({ children: true });
  c.root = null;
  c.sprites = [];
  c.ore = null;
  c.decor = null;
  c.faces = null;
}

function setTile(tx: number, ty: number, v: number) {
  const cx = Math.floor(tx / CHUNK), cy = Math.floor(ty / CHUNK);
  const c = getChunk(cx, cy);
  c.data[(ty - cy * CHUNK) * CHUNK + (tx - cx * CHUNK)] = v;
  edited.add(c.key);
  // The tile and its 8 neighbors may need a different sprite now
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      const nc = chunks.get(`${Math.floor(nx / CHUNK)},${Math.floor(ny / CHUNK)}`);
      if (nc) refreshCell(nc, nx, ny);
    }
  redrawDecor(c);
  redrawFaces(c);
  redrawOre(c);
  // The wall above a changed tile may gain or lose its face; it can sit in the chunk above
  const above = chunks.get(`${cx},${Math.floor((ty - 1) / CHUNK)}`);
  if (above && above !== c) {
    redrawFaces(above);
    redrawOre(above);
  }
}

// ---------- Player ----------
// You start (and respawn) standing on the round platform just below the Core
const SPAWN = { x: 2, y: 18 };
const P = { x: SPAWN.x, y: SPAWN.y, w: 12, h: 12, kbx: 0, kby: 0, hurtT: 0, sinceHit: 99 };
const inv: Record<string, number> = {};
for (const k of Object.keys(ITEM_LABEL)) inv[k] = 0;
const stats = { hp: BASE_MAX_HP, hunger: START_FOOD, regenRate: 0, regenT: 0, walked: 0 };
// Max health: base + armor, +5% while well fed [wiki]
const maxHp = () => {
  let m = BASE_MAX_HP;
  for (const [k, a] of Object.entries(ARMOR)) if (inv[k] > 0) m += a.hp;
  return Math.round(m * foodMultiplier());
};
const armorTotal = () => Object.entries(ARMOR).reduce((n, [k, a]) => n + (inv[k] > 0 ? a.armor : 0), 0);
// Armor subtracts from each hit, but enemies always deal at least 25% of their damage [wiki]
const afterArmor = (dmg: number) => Math.max(Math.ceil(dmg * 0.25), dmg - armorTotal());
// Starving (food under 25) lowers damage and max health 1% per point; well fed (75+) adds 5% [wiki]
const foodMultiplier = () =>
  stats.hunger >= WELL_FED_AT ? 1.05 : stats.hunger < STARVING_BELOW ? 1 - (STARVING_BELOW - stats.hunger) / 100 : 1;
// Hotbar: placeable and edible items fill the first free slot when you get them
const hotbar: (string | null)[] = Array(10).fill(null);
function syncHotbar() {
  for (const it of Object.keys(inv))
    if (HOTBAR_ITEMS.has(it) && inv[it] > 0 && !hotbar.includes(it)) {
      const free = hotbar.indexOf(null);
      if (free >= 0) hotbar[free] = it;
    }
}
// Skills grow as you use them: mining speeds up digging, melee adds damage
const skills = { mining: 0, melee: 0 }; // experience points
let bossDefeated = false;
// cumulative XP needed for each level, per skill
const skillTables: Record<string, number[]> = {};
for (const [k, c] of Object.entries(SKILL_XP)) {
  let sum = 0;
  for (let n = 1; n <= 100; n++) sum += Math.pow(n, c.p);
  const scale = c.total / sum;
  const t = [0];
  for (let n = 1; n <= 100; n++) t.push(t[n - 1] + Math.pow(n, c.p) * scale);
  skillTables[k] = t;
}
skillTables.mining = [0, ...MINING_XP_TABLE]; // exact values
const skillLevelOf = (k: "mining" | "melee") => {
  const t = skillTables[k], xp = skills[k];
  let lvl = 0;
  while (lvl < 100 && xp >= t[lvl + 1]) lvl++;
  return lvl;
};

function hits(x: number, y: number): boolean {
  const x0 = Math.floor(x / TILE), x1 = Math.floor((x + P.w - 0.001) / TILE);
  const y0 = Math.floor(y / TILE), y1 = Math.floor((y + P.h - 0.001) / TILE);
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = x0; tx <= x1; tx++) if (isBlocking(getTile(tx, ty))) return true;
  return false;
}
function overlapsPlayer(tx: number, ty: number): boolean {
  return (
    P.x < (tx + 1) * TILE && P.x + P.w > tx * TILE &&
    P.y < (ty + 1) * TILE && P.y + P.h > ty * TILE
  );
}

async function loadSave() {
  try {
    const s: SaveData | undefined = await dbGet(SAVE_KEY);
    if (!s) return;
    P.x = s.player.x;
    P.y = s.player.y;
    if (typeof s.player.hp === "number") stats.hp = s.player.hp;
    if (typeof s.player.hunger === "number") stats.hunger = s.player.hunger;
    for (const k of Object.keys(s.inv)) inv[k] = s.inv[k];
    savedChunks = s.chunks ?? {};
    for (const e of s.explored ?? []) explored.add(e);
    if (s.skills) Object.assign(skills, s.skills);
    bossDefeated = !!s.bossDefeated;
    if (s.hotbar) s.hotbar.forEach((v, i) => (hotbar[i] = v));
  } catch (err) {
    console.warn("Could not load save:", err);
  }
}
async function writeSave() {
  const out: Record<string, Uint8Array> = {};
  for (const key of edited) {
    const c = chunks.get(key);
    out[key] = c ? new Uint8Array(c.data) : savedChunks[key];
  }
  const data: SaveData = {
    player: { x: P.x, y: P.y, hp: stats.hp, hunger: stats.hunger },
    inv: { ...inv },
    chunks: out,
    explored: [...explored],
    skills: { ...skills },
    bossDefeated,
    hotbar: [...hotbar],
  };
  try {
    await dbSet(SAVE_KEY, data);
  } catch (err) {
    console.warn("Could not save:", err);
  }
}

// ---------- Crafting ----------
function canCraft(r: Recipe): boolean {
  if (r.unique && (inv[r.id] ?? 0) > 0) return false;
  return Object.entries(r.cost).every(([item, n]) => (inv[item] ?? 0) >= n);
}
function costText(r: Recipe): string {
  return Object.entries(r.cost)
    .map(([item, n]) => `${n} ${ITEM_LABEL[item] ?? item}`)
    .join(", ");
}

// ---------- HUD drawing helpers ----------
function drawIcon(g: Graphics, item: string, x: number, y: number, s: number) {
  const u = s / 16;
  if (item === "torch") {
    g.rect(x + 7 * u, y + 6 * u, 2 * u, 8 * u).fill(0x8a5a2b);
    g.rect(x + 6 * u, y + 2 * u, 4 * u, 4 * u).fill(0xffc15a);
  } else if (item === "dirt") {
    g.rect(x + 3 * u, y + 3 * u, 10 * u, 10 * u).fill(0x91592a);
  } else if (item === "clay") {
    g.rect(x + 3 * u, y + 3 * u, 10 * u, 10 * u).fill(0x80675f);
  } else if (item === "stone") {
    g.rect(x + 3 * u, y + 3 * u, 10 * u, 10 * u).fill(0x8a8f99);
  } else if (item === "meat") {
    g.rect(x + 4 * u, y + 5 * u, 8 * u, 6 * u).fill(0xe8b0a0);
    g.rect(x + 5 * u, y + 6 * u, 6 * u, 2 * u).fill(0xc97a6a);
    g.rect(x + 11 * u, y + 7 * u, 2 * u, 2 * u).fill(0xf2e6d8);
  }
}
function drawBar(g: Graphics, x: number, y: number, w: number, h: number, ratio: number, fill: number) {
  g.rect(x, y, w, h).fill(0x2a1d12);
  g.rect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, ratio)), h - 4).fill(fill);
  for (let k = 1; k <= 3; k++) g.rect(x + (w * k) / 4 - 1, y + 2, 2, h - 4).fill(0x3a2210);
  g.rect(x, y, w, h).stroke({ width: 2, color: 0xb8763a });
}

// Minimap: shows the parts of the world you have been near (one cell = 4x4 tiles)
const explored = new Set<string>();
const MINI_W = 210, MINI_H = 120, MINI_PX = 3, MINI_TILES = 4;

type LightState = {
  ctx: CanvasRenderingContext2D;
  img: ImageData;
  tex: Texture;
  gctx: CanvasRenderingContext2D;
  gimg: ImageData;
  gtex: Texture;
  cols: number;
  rows: number;
};

async function main() {
  const assets = await ensureAssets();
  const chosen = await showMenu(assets);
  SAVE_KEY = `world:${chosen.id}`;
  setSeed(chosen.seed);
  // the start room comes from the game's own StartScene data in the player's files
  const text = (n: string) => (assets[n] ? new TextDecoder().decode(assets[n]) : undefined);
  const sceneText = text("StartScene.asset");
  const scene = sceneText ? parseStartScene(sceneText) : null;
  if (!scene) console.warn("StartScene.asset not found or not readable; using the simple start area.");
  setStartScene(scene, text("MushroomEntity.asset"));
  setupWorld();
  await loadSave();
  syncHotbar();

  const app = new Application();
  await app.init({ resizeTo: window, background: "#050404", roundPixels: true });
  document.body.style.margin = "0";
  document.body.style.overflow = "hidden";
  app.canvas.style.display = "block";
  document.body.appendChild(app.canvas);
  app.canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  // Turn the player's files into textures
  tileSets = [await buildTileSet(assets, "Dirt"), await buildTileSet(assets, "Clay"), await buildTileSet(assets, "Stone")];
  if (assets["tileset_Alien_ground.png"] && assets["tileset_Alien_wall.png"]) alienSet = await buildTileSet(assets, "Alien");
  if (assets["tileset_Dirt_bigRoot.png"]) bigRootPieces = await cutBigRoots(assets["tileset_Dirt_bigRoot.png"]);
  faceTex = [];
  for (const file of ["dirt_tileset.png", "clay_tileset.png", "stone_tileset.png"])
    faceTex.push(assets[file] ? await cutFaces(assets[file]) : []);
  const coreCanvas = await bitmapOf(assets["coreBase.png"]);
  const coreTex = Texture.from(coreCanvas);
  coreTex.source.scaleMode = "nearest";
  const torchCanvas = await bitmapOf(assets["Torch.png"]);
  torchBaseTex = Texture.from(torchCanvas);
  torchBaseTex.source.scaleMode = "nearest";
  const flameCanvas = await bitmapOf(assets["TorchFire_idle.png"]);
  const flameBase = Texture.from(flameCanvas);
  flameBase.source.scaleMode = "nearest";
  flameTex = [];
  for (let i = 0; i < Math.floor(flameCanvas.width / 32); i++)
    flameTex.push(new Texture({ source: flameBase.source, frame: new Rectangle(i * 32, 0, 32, 32) }));
  initSound(assets);
  const nearestTex = async (file: string) => {
    const t = Texture.from(await bitmapOf(assets[file]));
    t.source.scaleMode = "nearest";
    return t;
  };
  mushroomTex = [await nearestTex("mushroom_.png"), await nearestTex("mushroom_2.png"), await nearestTex("mushroom_3.png")];
  chestTex = await nearestTex("chestCopper.png");
  propTex[WORKBENCH] = await nearestTex("workbenchWood_down.png");
  propTex[FURNACE] = await nearestTex("furnace.png");
  propTex[ANVIL] = await nearestTex("anvilCopper.png");
  propTex[TINBENCH] = await nearestTex("workbenchTin_down.png");
  {
    const r = await nearestTex("plant_root_ripe.png"); // 8 frames of 19x14; the first one is used
    propTex[ROOT] = new Texture({ source: r.source, frame: new Rectangle(0, 0, 19, 14) });
    const gs = await nearestTex("tileset_Dirt_groundSlime.png"); // a plain slime tile from the sheet
    slimeFloorTex = new Texture({ source: gs.source, frame: new Rectangle(32, 0, 16, 16) });
  }
  // Larva: three 4-frame strips of 16x16 (facing down, side (right), up)
  const strip = async (file: string) => {
    const t = await nearestTex(file);
    return [0, 1, 2, 3].map((i) => new Texture({ source: t.source, frame: new Rectangle(i * 16, 0, 16, 16) }));
  };
  const larvaDown = await strip("larva_move.png");
  const larvaSide = await strip("larva_move_side.png");
  const larvaUp = await strip("larva_move_up.png");
  // Orange slime: one 10-frame strip of 16x13
  const slimeSheet = await nearestTex("slimeBlob_orange_move.png");
  const slimeFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: slimeSheet.source, frame: new Rectangle(i * 16, 0, 16, 13) }));
  // Red slime: 10 frames of 23x18; shrooman: 9 frames of 19x17 (one strip, flipped for left)
  const redSheet = await nearestTex("slimeBlob_red_move.png");
  const redFrames = Array.from({ length: 10 }, (_, i) =>
    new Texture({ source: redSheet.source, frame: new Rectangle(i * 23, 0, 23, 18) }));
  const shroomSheet = await nearestTex("shrooman_move.png");
  const shroomFrames = Array.from({ length: 9 }, (_, i) =>
    new Texture({ source: shroomSheet.source, frame: new Rectangle(i * 19, 0, 19, 17) }));
  // Giant slime boss: 4 columns x 5 rows of 100x95 frames
  const bossSheet = await nearestTex("boss_slime.png");
  const bf = (c: number, r: number) => new Texture({ source: bossSheet.source, frame: new Rectangle(c * 100, r * 95, 100, 95) });
  const bossIdle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => bf(i % 4, Math.floor(i / 4)));
  const bossSquash = [0, 1, 2, 3].map((i) => bf(i, 2));
  const bossAir = bf(2, 3);
  const bossLand = [bf(0, 4), bf(1, 4), bf(2, 4), bf(3, 3)];

  const minerCanvas = await buildCharacter(assets);
  const minerBase = Texture.from(minerCanvas);
  minerBase.source.scaleMode = "nearest";
  // Sheet rows: 0 = standing (down, down, up), 1 = walk down, 2 = walk sideways (facing right), 3 = walk up
  const mframe = (col: number, row: number) =>
    new Texture({ source: minerBase.source, frame: new Rectangle(col * 26, row * 26, 26, 26) });
  const walkDown = [0, 1, 2, 3, 4, 5].map((c) => mframe(c, 1));
  const walkSide = [0, 1, 2, 3, 4, 5].map((c) => mframe(c, 2));
  const walkUp = [0, 1, 2, 3, 4, 5].map((c) => mframe(c, 3));
  const standDown = mframe(0, 0), standUp = mframe(2, 0);

  const world = new Container();
  world.scale.set(ZOOM);
  const chunkLayer = new Container();
  const decor = new Container();
  const overlay = new Graphics();
  const playerSpr = new Sprite(standDown);
  playerSpr.anchor.set(0.5, 0.9);
  // The Core room. Every sprite comes from the player's own files; the offsets and anchor points
  // below are numbers read from the game's own data for the Core object (TheCore prefab and the
  // core / coreBase / coreRoot sprite assets). Those offsets are in tiles from the Core's center,
  // with x to the right, z to the north and y as height above the floor. On screen, north and
  // height both point up, so a point lands at (x, -(z + y)) tiles from the center.
  // The Core's center is the middle of its 5x5 tiles: pixel (8, -40).
  const CORE_CX = 8, CORE_CY = -40;
  // place a sprite so its anchor point (ax, ay: 0..1, measured from the image's bottom-left like
  // the game's data) sits at offset (x, y, z) from the Core's center
  const placeOnCore = (spr: Sprite, x: number, y: number, z: number, ax: number, ay: number) => {
    spr.anchor.set(ax, 1 - ay);
    spr.position.set(CORE_CX + x * TILE, CORE_CY - (z + y) * TILE);
  };
  // "Platform": the square base, anchored at its middle, flush with the floor
  const coreSpr = new Sprite(coreTex);
  placeOnCore(coreSpr, 0, 0.0625, 0, 0.5, 0.5);
  const coreGlowSpr = new Sprite(await nearestTex("coreBase_emissive.png"));
  placeOnCore(coreGlowSpr, 0, 0.0625, 0, 0.5, 0.5);
  coreGlowSpr.blendMode = "add";
  // "Main": the Core itself, standing on its bottom-center point a little south of the middle
  const coreTopSpr = new Sprite(await nearestTex("core_active.png"));
  placeOnCore(coreTopSpr, 0, 0.25, -1.625, 0.5, 0);
  // The game's Core object also has a "Plaza" sprite, but it is switched off there; the stone
  // platform you start on is part of the start room's floor. Until that floor is built from the
  // start room data, corePlaza stands in for it, centered just below the base.
  const plazaSpr = new Sprite(await nearestTex("corePlaza.png"));
  plazaSpr.position.set(8 - 24, 0);
  plazaSpr.visible = !START; // with the real start room loaded, its alien floor is the platform
  // The four roots: which picture each uses follows from its anchor point in the coreRoot data
  // (each anchor sits on the side of the picture that touches the base). [file, x, y, z, ax, ay]
  const ROOTS_HEIGHT = 0.2; // the roots' group sits this high above the floor
  const ROOT_PLACES: [string, number, number, number, number, number][] = [
    ["coreRoot_4.png", -1, 0.125, 2.9375, 0.33333334, 0.9736842], // top, hanging down over the base
    ["coreRoot_.png", -2.9375, 0.126, -0.875, 0, 0.16666667], // left, reaching right
    ["coreRoot_2.png", 2.0625, 0.126, -2.875, 0.88235295, 0.01754386], // bottom, growing up
    ["coreRoot_3.png", 2.8125, 0.125, 0.875, 0.9736842, 0.31428573], // right, reaching left
  ];
  decor.addChild(plazaSpr, coreSpr, coreGlowSpr);
  const coreRootSprs: Sprite[] = [];
  for (const [file, x, y, z, ax, ay] of ROOT_PLACES) {
    const r = new Sprite(await nearestTex(file));
    placeOnCore(r, x, ROOTS_HEIGHT + y, z, ax, ay);
    decor.addChild(r);
    coreRootSprs.push(r);
  }
  decor.addChild(coreTopSpr); // the Core stands in front of the roots
  (window as any).__coreRoom = { coreTopSpr, plazaSpr, coreGlowSpr, coreRootSprs }; // for tuning from the console
  const lightSprite = new Sprite();
  lightSprite.visible = false;
  const glowSprite = new Sprite();
  glowSprite.visible = false;
  glowSprite.blendMode = "add";
  const entityLayer = new Container();
  const pickupGfx = new Graphics();
  world.addChild(chunkLayer, decor, pickupGfx, entityLayer, playerSpr, glowSprite, lightSprite, overlay);

  // ----- Enemies, pickups -----
  type Larva = {
    kind: EnemyKind;
    aggro: boolean;
    lastHit: number;
    x: number; y: number; hp: number; spr: Sprite; dir: "down" | "up" | "side";
    anim: number; hurtT: number; atkCd: number; wanderT: number; wx: number; wy: number; kbx: number; kby: number;
  };
  const larvae: Larva[] = [];
  const LW = 10, LH = 8; // larva hitbox
  const larvaHits = (x: number, y: number) => {
    const x0 = Math.floor((x - LW / 2) / TILE), x1 = Math.floor((x + LW / 2 - 0.001) / TILE);
    const y0 = Math.floor((y - LH / 2) / TILE), y1 = Math.floor((y + LH / 2 - 0.001) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) if (isSolid(peekTile(tx, ty)) || !chunkLoaded(tx, ty)) return true;
    return false;
  };
  const chunkLoaded = (tx: number, ty: number) => chunks.has(`${Math.floor(tx / CHUNK)},${Math.floor(ty / CHUNK)}`);
  const spawnLarva = (x: number, y: number, kind: EnemyKind = "larva") => {
    const first = kind === "slime" ? slimeFrames[0] : kind === "redslime" ? redFrames[0] : kind === "shrooman" ? shroomFrames[0] : larvaDown[0];
    const spr = new Sprite(first);
    spr.anchor.set(0.5, kind === "larva" ? 0.7 : 0.8);
    entityLayer.addChild(spr);
    larvae.push({ kind, aggro: ENEMY[kind].aggressive, lastHit: 0, x, y, hp: ENEMY[kind].hp, spr, dir: "down", anim: Math.random() * 10, hurtT: 0, atkCd: 0.5, wanderT: 0, wx: 0, wy: 0, kbx: 0, kby: 0 });
  };
  const removeLarva = (l: Larva) => {
    l.spr.destroy();
    larvae.splice(larvae.indexOf(l), 1);
  };
  type Pickup = { item: string; x: number; y: number; vx: number; vy: number; t: number };
  const pickups: Pickup[] = [];
  const drop = (item: string, x: number, y: number) =>
    pickups.push({ item, x, y, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 30, t: 0 });

  // ----- Boss -----
  const boss = {
    active: false, x: (BOSS_POS.x + 0.5) * TILE, y: (BOSS_POS.y + 0.5) * TILE, hp: BOSS_HP, aggro: false,
    state: "idle" as "idle" | "squash" | "air" | "land", t: 0, sx: 0, sy: 0, ex: 0, ey: 0,
    hurtT: 0, touchCd: 0, anim: 0, spr: null as Sprite | null, lastHit: 0,
  };
  const bossBar = new Graphics();
  const bossName = new Text({
    text: "Glurch the Abominous Mass",
    style: { fill: 0xffe0c0, fontSize: 18, fontFamily: "monospace", fontWeight: "bold" },
  });
  bossBar.visible = false;
  bossName.visible = false;
  const startBoss = () => {
    boss.active = true;
    boss.hp = BOSS_HP;
    boss.state = "idle";
    boss.t = 0;
    boss.aggro = false;
    boss.x = (BOSS_POS.x + 0.5) * TILE;
    boss.y = (BOSS_POS.y + 0.5) * TILE;
    const spr = new Sprite(bossIdle[0]);
    spr.anchor.set(0.5, 0.82);
    entityLayer.addChild(spr);
    boss.spr = spr;
  };
  const endBoss = (killed: boolean) => {
    boss.active = false;
    boss.spr?.destroy();
    boss.spr = null;
    if (killed) {
      bossDefeated = true;
      play("bossDeath", 0.8, 0);
      // [wiki] Glurch always drops its eye; its loot also includes slime and copper and tin ore
      // (amounts [guess]; its accessories and chest aren't in this version)
      const loot: [string, number][] = [["glurcheye", 1], ["slime", 10], ["copper", 12], ["tin", 6]];
      for (const [item, n] of loot) for (let k = 0; k < n; k++) drop(item, boss.x + (Math.random() - 0.5) * 30, boss.y - 10);
      popup("Glurch defeated!", boss.x - 30, boss.y - 50, 0xffd27a);
      needsSave = true;
    }
  };

  const deathText = new Text({
    text: "You fainted...",
    style: { fill: 0xf0e0c8, fontSize: 40, fontFamily: "monospace", fontWeight: "bold" },
  });
  deathText.visible = false;
  // Floating damage numbers (screen space, follow a world position)
  type Popup = { t: Text; wx: number; wy: number; age: number };
  const popups: Popup[] = [];
  const popupLayer = new Container();
  const popup = (text: string, wx: number, wy: number, color: number) => {
    const t = new Text({
      text,
      style: { fill: color, fontSize: 22, fontFamily: "monospace", fontWeight: "bold" },
    });
    popupLayer.addChild(t);
    popups.push({ t, wx: wx + (Math.random() - 0.5) * 6, wy, age: 0 });
  };

  const gainSkill = (k: "mining" | "melee", xp: number) => {
    const before = skillLevelOf(k);
    skills[k] += xp;
    const after = skillLevelOf(k);
    if (after > before) {
      popup(`${k === "mining" ? "Mining" : "Melee"} level ${after}!`, P.x + P.w / 2 - 20, P.y - 6, 0x8fe08f);
      play("craft", 0.4, 0);
    }
  };

  // Armor blocks a flat amount of each hit (never below 1)
  const hurtPlayer = (dmg: number) => {
    const d = afterArmor(dmg);
    stats.hp -= d;
    P.hurtT = 0.3;
    P.sinceHit = 0;
    popup(String(d), P.x + P.w / 2, P.y - 8, 0xff5a4a);
    play("playerHurt", 0.7);
  };

  // Full map (M)
  let mapOpen = false;
  let mapTimer = 0;
  const bigMap = new Graphics();
  bigMap.visible = false;
  const mapTitle = new Text({
    text: "Map   (M or Esc to close)",
    style: { fill: 0xe0d6c4, fontSize: 14, fontFamily: "monospace" },
  });
  mapTitle.visible = false;

  // Inventory screen (Tab)
  let invOpen = false;
  const invUI = new Container();
  const invBg = new Graphics();
  const invTitle = new Text({
    text: "Inventory   (Tab or Esc to close)",
    style: { fill: 0xffffff, fontSize: 14, fontFamily: "monospace" },
  });
  const INV_ORDER = [
    "wood", "dirt", "clay", "stone", "copper", "tin", "iron", "copperbar", "tinbar",
    "torch", "mushroom", "meat", "slime", "scrap", "workbench", "furnace", "anvil",
    "woodpick", "pickaxe", "tinpickaxe", "sword", "helm", "chestplate", "pants", "glurcheye",
  ];
  const invTexts = INV_ORDER.map(
    () => new Text({ text: "", style: { fill: 0xe0d6c4, fontSize: 13, fontFamily: "monospace" } })
  );
  invUI.addChild(invBg, invTitle, ...invTexts);
  invUI.visible = false;

  let deathT = 0;
  // handy for debugging from the browser console
  (window as any).__cavekit = { larvae, pickups, P, stats, inv, world, spawnLarva, ZOOM, sound, setTile, getTile, boss, seed: WORLD_SEED, saveKey: SAVE_KEY,
    craft: (id: string) => doCraft(RECIPES.find((r) => r.id === id)!), smelting: () => smelting, bossPos: () => BOSS_POS, hotbar };
  let spawnTimer = 2;
  let shake = 0; // screen shake near Glurch
  // a short hint for a brand new world: you start with nothing, like the real game
  const hint = "Mine the roots around the Core for wood, then press C: make a wood pickaxe and a workbench.";
  let hintT = inv.wood === 0 && inv.woodpick === 0 && inv.workbench === 0 ? 25 : 0;
  let swingT = 0;
  const wallDamage = new Map<string, { dmg: number; last: number }>();
  let attackCd = 0;
  let stepT = 0;
  let eatCd = 0;
  let lowHpWarned = false;
  app.stage.addChild(world);

  // HUD
  const hud = new Graphics();
  const helpText = new Text({
    text: "WASD: move   Left click: mine / attack / pick up   Right click: place / eat   1-0 or wheel: hotbar   C: crafting   N: music   L: darkness   F9: wipe save   F8: pick files again",
    style: { fill: 0x9a8f80, fontSize: 12, fontFamily: "monospace" },
  });
  helpText.position.set(10, 8);
  const statsText = new Text({
    text: "",
    style: { fill: 0xe0d6c4, fontSize: 14, fontFamily: "monospace", lineHeight: 20 },
  });
  const slotNums = Array.from({ length: 10 }, (_, i) =>
    new Text({ text: String((i + 1) % 10), style: { fill: 0xcfc2ad, fontSize: 13, fontFamily: "monospace" } })
  );
  const slotCounts = Array.from({ length: 10 }, () =>
    new Text({ text: "", style: { fill: 0xffffff, fontSize: 16, fontFamily: "monospace", fontWeight: "bold" } })
  );
  const mini = new Graphics();
  const slotIcons = Array.from({ length: 10 }, () => {
    const s = new Sprite(torchBaseTex);
    s.anchor.set(0.5);
    s.visible = false;
    return s;
  });
  app.stage.addChild(hud, mini, helpText, statsText, ...slotIcons, ...slotNums, ...slotCounts, bossBar, bossName, popupLayer, deathText, invUI, bigMap, mapTitle);
  let miniTimer = 0;

  // ----- Lighting: a tiny canvas (1 pixel per tile) stretched over the screen -----
  let light: LightState | null = null;
  const buildLight = (cols: number, rows: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(cols, rows);
    const tex = Texture.from(canvas);
    const gcanvas = document.createElement("canvas");
    gcanvas.width = cols;
    gcanvas.height = rows;
    const gctx = gcanvas.getContext("2d")!;
    const gimg = gctx.createImageData(cols, rows);
    const gtex = Texture.from(gcanvas);
    if (light) {
      light.tex.destroy(true);
      light.gtex.destroy(true);
    }
    lightSprite.texture = tex;
    lightSprite.width = cols * TILE;
    lightSprite.height = rows * TILE;
    glowSprite.texture = gtex;
    glowSprite.width = cols * TILE;
    glowSprite.height = rows * TILE;
    light = { ctx, img, tex, gctx, gimg, gtex, cols, rows };
  };
  let darkness = true;
  let torchList: { x: number; y: number }[] = [];
  let torchScan = 0;

  // ----- Crafting panel UI -----
  const PANEL_W = 560;
  const ROW_H = 40;
  const craftUI = new Container();
  const craftBg = new Graphics();
  const craftTitle = new Text({
    text: "Crafting   (C or Esc to close, click to craft)",
    style: { fill: 0xffffff, fontSize: 14, fontFamily: "monospace" },
  });
  const rowTexts = RECIPES.map(
    () =>
      new Text({
        text: "",
        style: { fill: 0xffffff, fontSize: 13, fontFamily: "monospace", lineHeight: 16 },
      })
  );
  craftUI.addChild(craftBg, craftTitle, ...rowTexts);
  craftUI.visible = false;
  app.stage.addChild(craftUI);

  const panelRect = () => {
    const h = 44 + RECIPES.length * ROW_H + 10;
    return {
      x: Math.round((app.screen.width - PANEL_W) / 2),
      y: Math.round((app.screen.height - h) / 2),
      w: PANEL_W,
      h,
    };
  };
  const inPanel = (r: { x: number; y: number; w: number; h: number }, px: number, py: number) =>
    px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

  // ----- State -----
  let selected = 0;
  let craftOpen = false;
  let cooldown = 0;
  let saveTimer = 0;
  let needsSave = false;
  let target: { tx: number; ty: number; progress: number } | null = null;
  let clock = 0;
  let walkClock = 0;
  let facing: "down" | "up" | "side" = "down";

  // Stations: recipes that need one only work while you stand within a few tiles of it
  const STATION_TILE: Record<Station, number> = { hand: AIR, workbench: WORKBENCH, anvil: ANVIL, furnace: FURNACE, tinbench: TINBENCH };
  const STATION_NAME: Record<Station, string> = { hand: "", workbench: "Basic workbench", anvil: "Copper anvil", furnace: "Furnace", tinbench: "Tin workbench" };
  const nearStation = (st: Station) => {
    if (st === "hand") return true;
    const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) if (peekTile(ptx + dx, pty + dy) === STATION_TILE[st]) return true;
    return false;
  };
  // Furnace smelting takes time; bars arrive one after another
  const smelting: { id: string; t: number }[] = [];
  const doCraft = (r: Recipe) => {
    if (!canCraft(r) || !nearStation(r.station)) return;
    for (const [item, n] of Object.entries(r.cost)) inv[item] -= n;
    if (r.time) smelting.push({ id: r.id, t: r.time });
    else {
      inv[r.id] = (inv[r.id] ?? 0) + (r.gives ?? 1);
      syncHotbar();
    }
    play("craft", 0.6);
    needsSave = true;
  };

  // ----- Input -----
  const keys = new Set<string>();
  // ----- Pause menu (Esc when nothing else is open) -----
  let paused = false;
  const pauseEl = document.createElement("div");
  pauseEl.style.cssText =
    "position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;" +
    "background:rgba(3,5,10,0.72);font-family:monospace;color:#d8e6ff;z-index:5";
  const pauseBtn = (text: string, onClick: () => void) => {
    const b = document.createElement("div");
    b.textContent = text;
    b.style.cssText =
      "padding:10px 22px;min-width:280px;text-align:center;background:#111722;border:2px solid #3f6fb8;" +
      "border-radius:6px;cursor:pointer;font-size:18px";
    b.onmouseenter = () => (b.style.background = "#1b2738");
    b.onmouseleave = () => (b.style.background = "#111722");
    b.onclick = onClick;
    return b;
  };
  const pauseTitle = document.createElement("div");
  pauseTitle.textContent = "Paused";
  pauseTitle.style.cssText = "font-size:34px;font-weight:bold;letter-spacing:4px;text-shadow:0 0 14px #3b8cff";
  const setPaused = (v: boolean) => {
    paused = v;
    pauseEl.style.display = v ? "flex" : "none";
    mouse.left = mouse.right = false;
    keys.clear();
  };
  pauseEl.append(
    pauseTitle,
    pauseBtn("Resume", () => setPaused(false)),
    pauseBtn("Save and quit to menu", async () => {
      await writeSave();
      location.reload();
    })
  );
  document.body.appendChild(pauseEl);

  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "escape" && !invOpen && !mapOpen && !craftOpen) {
      setPaused(!paused);
      return;
    }
    if (paused) return;
    keys.add(k);
    startSound();
    if (k.length === 1 && k >= "0" && k <= "9") {
      selected = k === "0" ? 9 : parseInt(k, 10) - 1;
      play("select", 0.4, 0);
    }
    if (k === "n" && !e.repeat) toggleMusic();
    if (k === "c" && !e.repeat) craftOpen = !craftOpen;
    if (k === "tab") {
      e.preventDefault();
      if (!e.repeat) {
        invOpen = !invOpen;
        play("select", 0.4, 0);
      }
    }
    if (k === "escape") {
      invOpen = false;
      mapOpen = false;
    }
    if (k === "m" && !e.repeat) {
      mapOpen = !mapOpen;
      mapTimer = 0;
    }
    if (k === "l" && !e.repeat) darkness = !darkness;
    if (k === "escape") craftOpen = false;
    if (k === "f9") dbDelete(SAVE_KEY).then(() => location.reload());
    if (k === "f8") dbDelete(ASSETS_KEY).then(() => location.reload());
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  const mouse = { x: 0, y: 0, left: false, right: false };
  app.canvas.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  app.canvas.addEventListener("pointerdown", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    startSound();
    // Inventory: clicking an item puts it in the selected hotbar slot
    if (invOpen && e.button === 0) {
      const cols = 4, cw = 170, ch = 34;
      const pw = cols * cw + 20, ph = 44 + Math.ceil(INV_ORDER.length / cols) * ch + 10;
      const px = Math.round((app.screen.width - pw) / 2), py = Math.round((app.screen.height - ph) / 2);
      if (mouse.x >= px && mouse.x <= px + pw && mouse.y >= py && mouse.y <= py + ph) {
        const col = Math.floor((mouse.x - px - 10) / cw), row = Math.floor((mouse.y - py - 44) / ch);
        const item = INV_ORDER[row * cols + col];
        if (col >= 0 && col < cols && row >= 0 && item && HOTBAR_ITEMS.has(item) && inv[item] > 0) {
          const was = hotbar.indexOf(item);
          if (was >= 0) hotbar[was] = hotbar[selected];
          hotbar[selected] = item;
          play("select", 0.4, 0);
          needsSave = true;
        }
        return;
      }
    }
    if (craftOpen) {
      const r = panelRect();
      if (inPanel(r, mouse.x, mouse.y)) {
        if (e.button === 0) {
          RECIPES.forEach((rec, i) => {
            const ry = r.y + 44 + i * ROW_H;
            if (mouse.y >= ry && mouse.y < ry + ROW_H - 6) doCraft(rec);
          });
        }
        return;
      }
    }
    if (e.button === 0) mouse.left = true;
    if (e.button === 2) mouse.right = true;
  });
  addEventListener("pointerup", () => {
    mouse.left = false;
    mouse.right = false;
  });
  app.canvas.addEventListener("wheel", (e) => {
    selected = (selected + (e.deltaY > 0 ? 1 : -1) + 10) % 10;
  });

  const SLOT = 56, GAP = 8;
  // Save when the tab is hidden or closed (hidden fires earlier and more reliably than unload)
  addEventListener("beforeunload", () => {
    writeSave();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") writeSave();
  });

  app.ticker.add((t) => {
    if (paused) return;
    const dt = Math.min(t.deltaMS / 1000, 0.05);
    clock += dt;
    hintT = Math.max(0, hintT - dt);
    const tilePx = TILE * ZOOM;

    // ground slime slows you down [wiki]
    const onSlime = isGroundSlime(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h - 2) / TILE));
    const speed = BASE_SPEED * (onSlime ? GROUND_SLIME_SLOW : 1);

    // Movement with collision (each axis separately)
    let ax = 0, ay = 0;
    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if (keys.has("d") || keys.has("arrowright")) ax += 1;
    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;
    if (ax !== 0 && ay !== 0) { ax *= Math.SQRT1_2; ay *= Math.SQRT1_2; }
    if (deathT > 0) { ax = 0; ay = 0; }
    const dx = (ax * speed + P.kbx) * dt, dy = (ay * speed + P.kby) * dt;
    const ox = P.x, oy = P.y;
    if (!hits(P.x + dx, P.y)) P.x += dx;
    if (!hits(P.x, P.y + dy)) P.y += dy;
    // food goes down with distance walked [wiki]
    if (deathT <= 0) {
      stats.walked += Math.hypot(P.x - ox, P.y - oy) / TILE;
      while (stats.walked >= TILES_PER_FOOD) {
        stats.walked -= TILES_PER_FOOD;
        stats.hunger = Math.max(0, stats.hunger - 1);
      }
    }
    const kbDecay = Math.pow(0.002, dt);
    P.kbx *= kbDecay;
    P.kby *= kbDecay;
    const moving = ax !== 0 || ay !== 0;
    if (moving) needsSave = true;

    // Footsteps
    stepT -= dt;
    if (moving && stepT <= 0) {
      stepT = 0.33;
      const z = zoneOf(Math.floor((P.x + P.w / 2) / TILE), Math.floor((P.y + P.h) / TILE));
      play(z === 0 ? "stepDirt" : "stepClay", 0.25, 0.15);
    }

    // Camera follows the player
    world.position.set(
      Math.round(app.screen.width / 2 - (P.x + P.w / 2) * ZOOM + (Math.random() - 0.5) * shake * 2),
      Math.round(app.screen.height / 2 - (P.y + P.h / 2) * ZOOM + (Math.random() - 0.5) * shake * 2)
    );

    // Load and build nearby chunks, unload far ones
    const radius = Math.ceil(Math.max(app.screen.width, app.screen.height) / 2 / ZOOM / CHUNK_PX);
    const pcx = Math.floor((P.x + P.w / 2) / CHUNK_PX);
    const pcy = Math.floor((P.y + P.h / 2) / CHUNK_PX);
    const need = new Set<string>();
    for (let oy = -radius; oy <= radius; oy++)
      for (let ox = -radius; ox <= radius; ox++) {
        const c = getChunk(pcx + ox, pcy + oy);
        need.add(c.key);
        if (!c.root) buildChunkView(c, chunkLayer);
      }
    for (const c of chunks.values())
      if (!need.has(c.key)) {
        destroyChunkView(c);
        if (!edited.has(c.key)) chunks.delete(c.key);
      }

    // Animate torch flames
    const fi = Math.floor(clock * 10) % Math.max(1, flameTex.length);
    for (const f of flames) f.texture = flameTex[fi];

    // Player sprite: pick the facing from the movement, then the walk frame
    if (moving) {
      if (Math.abs(ay) > Math.abs(ax)) facing = ay > 0 ? "down" : "up";
      else {
        facing = "side";
        playerSpr.scale.x = ax < 0 ? -1 : 1;
      }
    }
    walkClock = moving ? walkClock + dt : 0;
    const wf = Math.floor(walkClock * 10) % 6;
    if (facing === "down") playerSpr.texture = moving ? walkDown[wf] : standDown;
    else if (facing === "up") playerSpr.texture = moving ? walkUp[wf] : standUp;
    else playerSpr.texture = walkSide[moving ? wf : 0];
    playerSpr.position.set(P.x + P.w / 2, P.y + P.h);

    // Hovered tile
    const wx = (mouse.x - world.x) / ZOOM, wy = (mouse.y - world.y) / ZOOM;
    const htx = Math.floor(wx / TILE), hty = Math.floor(wy / TILE);
    const pcxPx = P.x + P.w / 2, pcyPx = P.y + P.h / 2;
    const dist = Math.hypot((htx + 0.5) * TILE - pcxPx, (hty + 0.5) * TILE - pcyPx);
    const inReach = dist <= REACH;
    const tileHere = getTile(htx, hty);
    const overPanel = craftOpen && inPanel(panelRect(), mouse.x, mouse.y);

    // Attacking: a left click near an enemy hits it instead of mining
    attackCd -= dt;
    let attacking = false;
    // copper sword [wiki] or bare fists [guess]; melee skill adds a little [guess]; well fed adds 5% [wiki]
    const meleeDamage = () => {
      // the weapon you are holding (selected hotbar slot); otherwise fists
      const heldW = hotbar[selected];
      const base = heldW === "tinsword" && inv.tinsword > 0 ? rollDamage(TIN_SWORD_DAMAGE as [number, number])
        : heldW === "sword" && inv.sword > 0 ? rollDamage(SWORD_DAMAGE as [number, number]) : FIST_DAMAGE;
      // melee skill: +0.5% melee damage per level [wiki, from a player's damage guide]
      return Math.round(base * (1 + skillLevelOf("melee") * 0.005) * foodMultiplier());
    };
    const attackInterval = (hotbar[selected] === "sword" && inv.sword > 0) || (hotbar[selected] === "tinsword" && inv.tinsword > 0) ? SWORD_INTERVAL : 0.5;
    if (!overPanel && mouse.left && deathT <= 0) {
      let best: Larva | null = null, bestD = 14;
      for (const l of larvae) {
        const dm = Math.hypot(l.x - wx, l.y - wy);
        if (dm < bestD && Math.hypot(l.x - pcxPx, l.y - pcyPx) <= REACH + 8) { best = l; bestD = dm; }
      }
      const bcx = boss.x, bcy = boss.y - 18;
      if (!best && boss.active && boss.state !== "air" && Math.hypot(bcx - wx, bcy - wy) < 34 && Math.hypot(bcx - pcxPx, bcy - pcyPx) <= REACH + 34) {
        attacking = true;
        if (attackCd <= 0) {
          attackCd = attackInterval;
          const dmg = meleeDamage();
          gainSkill("melee", 1);
          boss.hp -= dmg;
          boss.hurtT = 0.15;
          boss.aggro = true;
          boss.lastHit = clock;
          popup(String(dmg), bcx, bcy - 20, 0xffffff);
          play("slimeHurt", 0.7, 0.05, 0.7);
          if (boss.hp <= 0) endBoss(true);
        }
      }
      if (best) {
        attacking = true;
        if (attackCd <= 0) {
          attackCd = attackInterval;
          const dmg = meleeDamage();
          gainSkill("melee", 1);
          best.hp -= dmg;
          best.hurtT = 0.2;
          best.aggro = true; // [wiki] orange slimes only fight back once hit
          best.lastHit = clock;
          popup(String(dmg), best.x, best.y - 10, 0xffffff);
          const d = Math.max(1, Math.hypot(best.x - pcxPx, best.y - pcyPx));
          best.kbx = ((best.x - pcxPx) / d) * 200;
          best.kby = ((best.y - pcyPx) / d) * 200;
          const spec = ENEMY[best.kind];
          if (best.hp <= 0) {
            play(spec.death, 0.7);
            if (best.kind === "slime") {
              // [wiki] orange slime drops: Slime 66.73%, Scrap Parts 11.72% (seeds and rarer drops aren't in yet)
              const r = Math.random();
              if (r < 0.6673) drop("slime", best.x, best.y);
              else if (r < 0.6673 + 0.1172) drop("scrap", best.x, best.y);
            } else if (best.kind === "redslime") {
              if (Math.random() < 0.6673) drop("slime", best.x, best.y); // [guess] like orange slimes
            } else if (best.kind === "larva") {
              if (Math.random() < 0.6) drop("meat", best.x, best.y); // [guess]
            } else if (Math.random() < 0.5) drop("mushroom", best.x, best.y); // shrooman [guess]
            removeLarva(best);
          } else play(spec.hurt, 0.6);
        }
      }
    }

    // Walls heal after a few seconds without being hit [wiki]
    for (const [k, w] of wallDamage) if (clock - w.last > WALL_HEAL_SECONDS) wallDamage.delete(k);

    // Mining and picking things up
    const mineable = tileHere !== AIR && tileHere !== CORE;
    swingT -= dt;
    if (!attacking && !overPanel && mouse.left && inReach && mineable && deathT <= 0) {
      const cx = (htx + 0.5) * TILE, cy = (hty + 0.5) * TILE;
      if (tileHere === CHEST) {
        // open a chest: a handful of useful things spill out (contents [guess])
        const loot: [string, number, number][] = zoneOf(htx, hty) === 0
          ? [["copper", 3, 7], ["torch", 2, 5], ["mushroom", 1, 3], ["wood", 2, 4]]
          : [["tin", 2, 5], ["copper", 2, 5], ["torch", 2, 4], ["meat", 1, 2]];
        for (const [item, lo, hi] of loot) {
          const n = lo + Math.floor(Math.random() * (hi - lo + 1));
          for (let k = 0; k < n; k++) drop(item, cx, cy);
        }
        play("chest", 0.7, 0);
        setTile(htx, hty, AIR);
        needsSave = true;
        target = null;
      } else if (tileHere === ROOT) {
        // [player-sourced] a standard root has a 32.46% chance to drop 1 wood
        // and a 3.89% chance to drop a root seed
        if (Math.random() < ROOT_WOOD_CHANCE) drop("wood", cx, cy);
        if (Math.random() < ROOT_SEED_CHANCE) drop("rootseed", cx, cy);
        play("dirtHit", 0.5, 0.1, 1.3);
        setTile(htx, hty, AIR);
        needsSave = true;
        target = null;
      } else if (!isSolid(tileHere)) {
        // torches, mushrooms and placed stations are picked up straight away
        const item = TILE_TO_ITEM[tileHere];
        if (item) drop(item, cx, cy);
        setTile(htx, hty, AIR);
        torchScan = 0;
        needsSave = true;
        target = null;
      } else if (swingT <= 0) {
        swingT = SWING_TIME;
        const key = `${htx},${hty}`;
        const hp = WALL_HP[tileHere] ?? 150;
        // the pickaxe you are holding (selected hotbar slot); otherwise bare hands
        const pick = PICKAXES.find((p) => p.id === hotbar[selected] && inv[p.id] > 0) ?? null;
        const lvl = skillLevelOf("mining");
        // pickaxes lose the wall's flat reduction from every swing; bare hands ignore it [wiki]
        const dmg = pick ? pick.mining + lvl - (WALL_REDUCTION[tileHere] ?? 0) : PUNCH_MINING;
        if (dmg <= 0) {
          popup("Too hard", cx - 12, cy - 6, 0xb0a090);
          play("dirtHit", 0.25, 0.05, 0.6);
          target = null;
        } else {
          const w = wallDamage.get(key) ?? { dmg: 0, last: clock };
          w.dmg += dmg;
          w.last = clock;
          wallDamage.set(key, w);
          target = { tx: htx, ty: hty, progress: w.dmg / hp };
          play(w.dmg === dmg ? "digStart" : "dirtHit", 0.3, 0.15);
          // mining xp only when the pickaxe is well above the wall's reduction [wiki]
          if (pick && pick.mining + lvl >= (WALL_REDUCTION[tileHere] ?? 0) + 12) gainSkill("mining", 1);
          if (w.dmg >= hp) {
            const item = TILE_TO_ITEM[tileHere];
            if (item) drop(item, cx, cy);
            play(FLECK[tileHere] ? "ore" : "dirtHit", 0.6);
            wallDamage.delete(key);
            setTile(htx, hty, AIR);
            target = null;
            needsSave = true;
          }
        }
      }
    } else if (!mouse.left) {
      target = null;
    }

    // Eating: right click with food selected; food points plus healing over time [wiki values]
    eatCd -= dt;
    const held = hotbar[selected];
    if (!overPanel && mouse.right && held && FOOD[held] && eatCd <= 0 && (inv[held] ?? 0) > 0 && deathT <= 0) {
      if (stats.hunger < MAX_HUNGER - 1 || stats.hp < maxHp()) {
        inv[held]--;
        stats.hunger = Math.min(MAX_HUNGER, stats.hunger + FOOD[held].hunger);
        stats.regenRate = FOOD[held].regen;
        stats.regenT = FOOD[held].seconds;
        play("eat", 0.6);
        eatCd = 0.6;
        needsSave = true;
      }
    }

    // ----- Enemies -----
    spawnTimer -= dt;
    if (spawnTimer <= 0 && deathT <= 0) {
      spawnTimer = 4;
      if (larvae.length < MAX_ENEMIES) {
        for (let tries = 0; tries < 12; tries++) {
          const ang = Math.random() * Math.PI * 2, dd = (11 + Math.random() * 9) * TILE;
          const sx = pcxPx + Math.cos(ang) * dd, sy = pcyPx + Math.sin(ang) * dd;
          const stx = Math.floor(sx / TILE), sty = Math.floor(sy / TILE);
          if (!chunkLoaded(stx, sty) || peekTile(stx, sty) !== AIR) continue;
          if (isPlaza(stx, sty) || inStartRoom(stx, sty) || Math.hypot(stx, sty) < 14) continue;
          if (torchList.some((tq) => Math.hypot(tq.x - stx, tq.y - sty) < 8)) continue;
          if (larvaHits(sx, sy)) continue;
          // [wiki] orange slimes appear on ground slime in the Underground; larvae live in the Clay Caves.
          // (Shroomans, red slimes, cavelings and other early enemies aren't in yet.)
          // Underground: orange and red slimes on ground slime, shroomans elsewhere (the mix is [guess])
          const zz = zoneOf(stx, sty);
          if (zz === 2) continue;
          let kind: EnemyKind = "larva";
          if (zz === 0) {
            if (isGroundSlime(stx, sty)) kind = Math.random() < 0.8 ? "slime" : "redslime";
            else if (Math.random() < 0.35) kind = "shrooman";
            else continue;
          }
          spawnLarva(sx, sy, kind);
          break;
        }
      }
    }
    for (const l of [...larvae]) {
      const ddx = pcxPx - l.x, ddy = pcyPx - l.y;
      const dp = Math.hypot(ddx, ddy);
      if (dp > 34 * TILE) { removeLarva(l); continue; }
      let vx = 0, vy = 0;
      const spec = ENEMY[l.kind];
      // heal when left alone [wiki]
      if (l.hp < spec.hp && clock - l.lastHit >= 5) {
        l.hp = Math.min(spec.hp, l.hp + spec.hp * ENEMY_REGEN);
        l.lastHit = clock;
      }
      if (l.aggro && dp < 8 * TILE && deathT <= 0) {
        // slimes leap in short bursts with a pause between; the others walk or charge straight in
        const hop = spec.hops ? (Math.sin((l.anim / 10) * Math.PI * 2) > 0.6 ? 1 : 0) : 1;
        vx = (ddx / dp) * spec.speed * hop;
        vy = (ddy / dp) * spec.speed * hop;
      } else {
        l.wanderT -= dt;
        if (l.wanderT <= 0) {
          l.wanderT = 1.5 + Math.random() * 2;
          const a = Math.random() * Math.PI * 2, moveIt = Math.random() < 0.6;
          l.wx = moveIt ? Math.cos(a) * spec.idle : 0;
          l.wy = moveIt ? Math.sin(a) * spec.idle : 0;
        }
        vx = l.wx;
        vy = l.wy;
      }
      const mx = (vx + l.kbx) * dt, my = (vy + l.kby) * dt;
      if (!larvaHits(l.x + mx, l.y)) l.x += mx; else l.wx = -l.wx;
      if (!larvaHits(l.x, l.y + my)) l.y += my; else l.wy = -l.wy;
      l.kbx *= kbDecay;
      l.kby *= kbDecay;
      // contact damage
      l.atkCd -= dt;
      const touching = Math.abs(l.x - pcxPx) < (LW + P.w) / 2 + 1 && Math.abs(l.y - pcyPx) < (LH + P.h) / 2 + 1;
      if (touching && l.aggro && l.atkCd <= 0 && deathT <= 0) {
        l.atkCd = 1;
        hurtPlayer(rollDamage(spec.damage));
        const d = Math.max(1, dp);
        P.kbx = (ddx / d) * 180;
        P.kby = (ddy / d) * 180;
      }
      // animation
      if (l.kind === "slime" || l.kind === "redslime") {
        l.anim += dt * 10; // slimes always wobble
        const fr = l.kind === "slime" ? slimeFrames : redFrames;
        l.spr.texture = fr[Math.floor(l.anim) % fr.length];
      } else if (l.kind === "shrooman") {
        if (Math.abs(vx) > 1) l.spr.scale.x = vx < 0 ? -1 : 1;
        if (Math.abs(vx) + Math.abs(vy) > 1) l.anim += dt * 10;
        l.spr.texture = shroomFrames[Math.floor(l.anim) % shroomFrames.length];
      } else {
        const mv = Math.abs(vx) + Math.abs(vy) > 1;
        if (mv) {
          if (Math.abs(vy) > Math.abs(vx)) l.dir = vy > 0 ? "down" : "up";
          else {
            l.dir = "side";
            l.spr.scale.x = vx < 0 ? -1 : 1;
          }
          l.anim += dt * 8;
        }
        const frames = l.dir === "down" ? larvaDown : l.dir === "up" ? larvaUp : larvaSide;
        l.spr.texture = frames[Math.floor(l.anim) % 4];
      }
      l.spr.position.set(Math.round(l.x), Math.round(l.y));
      l.hurtT -= dt;
      l.spr.tint = l.hurtT > 0 ? 0xff6060 : 0xffffff;
    }

    // ----- Boss fight (Glurch) -----
    // [wiki] it waits in its slime area, bouncing in place; the ground shakes more as you get close;
    // it only attacks once you're within about 5 tiles, then jumps onto you, smashing walls,
    // and jumps faster once badly hurt.
    const toBoss = Math.hypot(pcxPx / TILE - BOSS_POS.x, pcyPx / TILE - BOSS_POS.y);
    if (!boss.active && !bossDefeated && toBoss < 22 && deathT <= 0) startBoss();
    if (boss.active && (Math.hypot(pcxPx - boss.x, pcyPx - boss.y) > 45 * TILE || deathT > 0)) endBoss(false); // resets if you leave or faint
    shake = 0;
    if (!bossDefeated) {
      const dShake = boss.active ? Math.hypot(pcxPx - boss.x, pcyPx - boss.y) / TILE : toBoss;
      if (dShake < 30) shake = (1 - dShake / 30) * (boss.state === "land" && boss.t < 0.2 ? 9 : 3);
    }
    if (boss.active && boss.spr) {
      boss.t += dt;
      boss.anim += dt;
      const enraged = boss.hp < BOSS_HP * BOSS_ENRAGE;
      if (boss.hp < BOSS_HP && clock - boss.lastHit >= 5) {
        boss.hp = Math.min(BOSS_HP, boss.hp + BOSS_HP * BOSS_REGEN); // heals 10% when left alone [wiki]
        boss.lastHit = clock;
      }
      const distP = Math.hypot(pcxPx - boss.x, pcyPx - boss.y);
      if (!boss.aggro && distP < BOSS_AGGRO_TILES * TILE) boss.aggro = true;
      let lift = 0;
      if (boss.state === "idle") {
        boss.spr.texture = bossIdle[Math.floor(boss.anim * 8) % bossIdle.length];
        if (boss.t > (enraged ? 0.7 : 1.3)) { boss.state = "squash"; boss.t = 0; }
      } else if (boss.state === "squash") {
        boss.spr.texture = bossSquash[Math.min(3, Math.floor(boss.t / 0.09))];
        if (boss.t > 0.36) {
          boss.state = "air";
          boss.t = 0;
          boss.sx = boss.x; boss.sy = boss.y;
          // jump onto the player once angry; before that it just bounces in place
          if (boss.aggro) {
            const dx = pcxPx - boss.x, dy = pcyPx + 6 - boss.y, dd = Math.hypot(dx, dy), maxJump = 7 * TILE;
            boss.ex = dd > maxJump ? boss.x + (dx / dd) * maxJump : pcxPx;
            boss.ey = dd > maxJump ? boss.y + (dy / dd) * maxJump : pcyPx + 6;
          } else {
            boss.ex = boss.x; boss.ey = boss.y;
          }
        }
      } else if (boss.state === "air") {
        const k = Math.min(1, boss.t / (enraged ? 0.7 / 1.5 : 0.7)); // leap speed 150, enraged 225 [wiki]
        boss.x = boss.sx + (boss.ex - boss.sx) * k;
        boss.y = boss.sy + (boss.ey - boss.sy) * k;
        lift = Math.sin(k * Math.PI) * (boss.aggro ? 40 : 14);
        boss.spr.texture = bossAir;
        if (k >= 1) {
          boss.state = "land";
          boss.t = 0;
          play("dirtHit", 1, 0.05, 0.5);
          if (boss.aggro) {
            // smash nearby walls
            const btx = Math.floor(boss.x / TILE), bty = Math.floor(boss.y / TILE);
            for (let yy = -2; yy <= 1; yy++)
              for (let xx = -2; xx <= 2; xx++) {
                const t2 = getTile(btx + xx, bty + yy);
                if (isSolid(t2) && t2 !== CORE) setTile(btx + xx, bty + yy, AIR);
              }
            if (Math.hypot(pcxPx - boss.x, pcyPx - boss.y) < 40) {
              hurtPlayer(rollDamage(BOSS_LEAP_DAMAGE));
              const d = Math.max(1, Math.hypot(pcxPx - boss.x, pcyPx - boss.y));
              P.kbx = ((pcxPx - boss.x) / d) * 260;
              P.kby = ((pcyPx - boss.y) / d) * 260;
            }
          }
        }
      } else {
        boss.spr.texture = bossLand[Math.min(3, Math.floor(boss.t / 0.1))];
        if (boss.t > 0.4) { boss.state = "idle"; boss.t = 0; }
      }
      // its only listed attack is the leap; standing against it just pushes you away
      if (boss.state !== "air" && Math.hypot(pcxPx - boss.x, pcyPx - (boss.y - 10)) < 26) {
        const d = Math.max(1, Math.hypot(pcxPx - boss.x, pcyPx - boss.y));
        P.kbx = ((pcxPx - boss.x) / d) * 120;
        P.kby = ((pcyPx - boss.y) / d) * 120;
      }
      boss.spr.position.set(Math.round(boss.x), Math.round(boss.y - lift));
      boss.hurtT -= dt;
      boss.spr.tint = boss.hurtT > 0 ? 0xff9090 : 0xffffff;
    }
    bossBar.visible = bossName.visible = boss.active;
    if (boss.active) {
      const bw = 520, bx = Math.round((app.screen.width - bw) / 2), by = 64;
      bossBar.clear();
      bossBar.rect(bx, by, bw, 18).fill(0x2a1d12);
      bossBar.rect(bx + 2, by + 2, (bw - 4) * Math.max(0, boss.hp / BOSS_HP), 14).fill(0xd8641c);
      bossBar.rect(bx, by, bw, 18).stroke({ width: 2, color: 0xb8763a });
      bossName.position.set(bx, by - 26);
    }

    // ----- Pickups fly to the player -----
    pickupGfx.clear();
    for (const p of [...pickups]) {
      p.t += dt;
      if (p.t < 0.25) {
        p.vy += 300 * dt;
      } else {
        const ddx = pcxPx - p.x, ddy = pcyPx - p.y, d = Math.max(1, Math.hypot(ddx, ddy));
        const sp = 60 + p.t * 320;
        p.vx = (ddx / d) * sp;
        p.vy = (ddy / d) * sp;
        if (d < 7) {
          inv[p.item] = (inv[p.item] ?? 0) + 1;
          syncHotbar();
          pickups.splice(pickups.indexOf(p), 1);
          play("pickup", 0.3, 0.1);
          needsSave = true;
          continue;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const c = ITEM_COLOR[p.item] ?? 0xffffff;
      pickupGfx.rect(p.x - 3, p.y - 3, 6, 6).fill(0x1a1410);
      pickupGfx.rect(p.x - 2, p.y - 2, 4, 4).fill(c);
    }

    // ----- Survival -----
    if (deathT <= 0) {
      P.sinceHit += dt;
      const mh = maxHp();
      if (stats.hunger >= STARVING_BELOW && P.sinceHit > 4) stats.hp = Math.min(mh, stats.hp + REGEN * dt);
      // healing over time from food
      if (stats.regenT > 0) {
        stats.regenT -= dt;
        stats.hp = Math.min(mh, stats.hp + stats.regenRate * dt);
      }
      if (stats.hp > mh) stats.hp = mh;
      if (stats.hp < mh * 0.25 && !lowHpWarned) {
        lowHpWarned = true;
        play("lowHealth", 0.6, 0);
      }
      if (stats.hp > mh * 0.4) lowHpWarned = false;
      if (stats.hp <= 0) {
        stats.hp = 0;
        deathT = 3;
        target = null;
      }
    } else {
      deathT -= dt;
      if (deathT <= 0) {
        P.x = SPAWN.x;
        P.y = SPAWN.y;
        P.kbx = P.kby = 0;
        stats.hunger = START_FOOD; // [wiki] respawning resets food to 70
        stats.hp = maxHp();
        for (const l of [...larvae]) removeLarva(l);
        needsSave = true;
      }
    }
    // Damage numbers float up and fade
    for (const p of [...popups]) {
      p.age += dt;
      p.t.position.set(
        Math.round(world.x + p.wx * ZOOM - 8),
        Math.round(world.y + (p.wy - p.age * 18) * ZOOM - 12)
      );
      p.t.alpha = Math.max(0, 1 - p.age / 0.8);
      if (p.age > 0.8) {
        p.t.destroy();
        popups.splice(popups.indexOf(p), 1);
      }
    }

    deathText.visible = deathT > 0;
    deathText.position.set(Math.round(app.screen.width / 2 - 150), Math.round(app.screen.height / 2 - 120));
    P.hurtT -= dt;
    playerSpr.tint = P.hurtT > 0 ? 0xff7070 : 0xffffff;
    playerSpr.alpha = deathT > 0 ? 0.4 : 1;

    // Placing (uses the selected hotbar slot)
    cooldown -= dt;
    if (!overPanel && cooldown <= 0 && inReach && mouse.right && tileHere === AIR && deathT <= 0) {
      const item = hotbar[selected];
      const newTile = item ? ITEM_TO_TILE[item] : undefined;
      if (item && newTile !== undefined && (inv[item] ?? 0) > 0 && !(isBlocking(newTile) && overlapsPlayer(htx, hty))) {
        inv[item]--;
        setTile(htx, hty, newTile);
        if (newTile === TORCH) torchScan = 0;
        cooldown = ACTION_DELAY;
        needsSave = true;
      }
    }

    // ----- Lighting -----
    const cols = Math.ceil(app.screen.width / tilePx) + 3;
    const rows = Math.ceil(app.screen.height / tilePx) + 3;
    lightSprite.visible = darkness;
    glowSprite.visible = darkness && GLOW > 0;
    if (darkness) {
      if (!light || light.cols !== cols || light.rows !== rows) buildLight(cols, rows);
      const L = light as LightState;
      const fx = Math.floor(-world.x / tilePx) - 1;
      const fy = Math.floor(-world.y / tilePx) - 1;

      torchScan -= dt;
      if (torchScan <= 0) {
        torchScan = 0.25;
        torchList = [];
        for (let ty = fy - 9; ty < fy + rows + 9; ty++)
          for (let tx = fx - 9; tx < fx + cols + 9; tx++)
            if (peekTile(tx, ty) === TORCH) torchList.push({ x: tx, y: ty });
      }

      type Src = { x: number; y: number; r: number; s: number; c: number[] };
      const WARM = [255, 150, 70];
      const TORCH_LIGHT = [255, 238, 204];
      const srcs: Src[] = [
        { x: (P.x + P.w / 2) / TILE, y: (P.y + P.h / 2) / TILE, r: 7, s: 1, c: WARM },
        // the Core's light, from its data: a point light 1.69 tiles south of the Core's middle,
        // range 5.5 tiles, color (0.31, 0.87, 1.0), flickering between 90% and 110%
        { x: 0.5, y: -2.5 + 1.69, r: 5.5, s: 1 + Math.sin(clock * 5.3) * 0.06 + Math.sin(clock * 13.1) * 0.04, c: [79, 221, 255] },
      ];
      for (const tq of torchList) {
        // gentle flicker, different for each torch
        const fl = 1 + Math.sin(clock * 9 + tq.x * 1.7 + tq.y * 2.3) * 0.04 + Math.sin(clock * 23 + tq.x) * 0.03;
        // torch light from the torch's data: range 5 tiles, color (1, 0.93, 0.8), brightness
        // flickering between 0.5 and 0.65
        srcs.push({ x: tq.x + 0.5, y: tq.y + 0.5, r: 5, s: 0.575 + (fl - 1) * 1.07, c: TORCH_LIGHT });
      }

      const data = L.img.data;
      const gdata = L.gimg.data;
      let k = 0;
      for (let j = 0; j < rows; j++) {
        const ty = fy + j + 0.5;
        for (let i = 0; i < cols; i++) {
          const tx = fx + i + 0.5;
          let lit = AMBIENT;
          let gr = 0, gg = 0, gb = 0;
          for (const s of srcs) {
            const ddx = tx - s.x, ddy = ty - s.y;
            const d2 = ddx * ddx + ddy * ddy;
            if (d2 < s.r * s.r) {
              const f = 1 - Math.sqrt(d2) / s.r;
              const w = s.s * f * f;
              lit += w;
              gr += s.c[0] * w;
              gg += s.c[1] * w;
              gb += s.c[2] * w;
            }
          }
          if (lit > 1) lit = 1;
          data[k] = 0;
          data[k + 1] = 0;
          data[k + 2] = 0;
          data[k + 3] = Math.round((1 - lit) * 242);
          gdata[k] = Math.min(255, gr * GLOW);
          gdata[k + 1] = Math.min(255, gg * GLOW);
          gdata[k + 2] = Math.min(255, gb * GLOW);
          gdata[k + 3] = 255;
          k += 4;
        }
      }
      L.ctx.putImageData(L.img, 0, 0);
      L.tex.source.update();
      L.gctx.putImageData(L.gimg, 0, 0);
      L.gtex.source.update();
      lightSprite.position.set(fx * TILE, fy * TILE);
      glowSprite.position.set(fx * TILE, fy * TILE);
    }

    // Overlay: mining progress and hover box (in world space)
    overlay.clear();
    if (target && getTile(target.tx, target.ty) !== AIR) {
      const ratio = Math.min(1, target.progress);
      overlay
        .rect(target.tx * TILE, target.ty * TILE, TILE, TILE)
        .fill({ color: 0x000000, alpha: 0.65 * ratio });
    }
    if (!overPanel) {
      overlay
        .rect(htx * TILE, hty * TILE, TILE, TILE)
        .stroke({ width: 1, color: inReach ? 0x66ff66 : 0xff6666 });
    }

    // ----- Minimap -----
    miniTimer -= dt;
    if (miniTimer <= 0) {
      miniTimer = 0.3;
      const ptx = Math.floor((P.x + P.w / 2) / TILE), pty = Math.floor((P.y + P.h / 2) / TILE);
      const pcx2 = Math.floor(ptx / MINI_TILES), pcy2 = Math.floor(pty / MINI_TILES);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) explored.add(`${pcx2 + dx},${pcy2 + dy}`);
      const mx = app.screen.width - MINI_W - 40, my = 60;
      mini.clear();
      mini.rect(mx, my, MINI_W, MINI_H).fill(0x000000);
      const halfX = Math.floor(MINI_W / MINI_PX / 2), halfY = Math.floor(MINI_H / MINI_PX / 2);
      for (let dy = -halfY; dy < halfY; dy++)
        for (let dx = -halfX; dx < halfX; dx++) {
          const ccx = pcx2 + dx, ccy = pcy2 + dy;
          if (!explored.has(`${ccx},${ccy}`)) continue;
          const t = tileAt(ccx * MINI_TILES + 2, ccy * MINI_TILES + 2);
          mini
            .rect(mx + (dx + halfX) * MINI_PX, my + (dy + halfY) * MINI_PX, MINI_PX, MINI_PX)
            .fill(isSolid(t) ? 0x3a2a1e : [0xa8683a, 0x9a7f76, 0x8a8f99][zoneOf(ccx * MINI_TILES, ccy * MINI_TILES)]);
        }
      // the Core (blue) and you (green)
      const coreDx = Math.floor(0 / MINI_TILES) - pcx2, coreDy = Math.floor(-3 / MINI_TILES) - pcy2;
      if (Math.abs(coreDx) < halfX && Math.abs(coreDy) < halfY)
        mini.rect(mx + (coreDx + halfX) * MINI_PX - 1, my + (coreDy + halfY) * MINI_PX - 1, 6, 6).fill(0x58b8ff);
      mini.rect(mx + halfX * MINI_PX - 1, my + halfY * MINI_PX - 1, 5, 5).fill(0x6dff6d);
      mini.rect(mx, my, MINI_W, MINI_H).stroke({ width: 3, color: 0xb8763a });
    }

    // ----- Full map -----
    bigMap.visible = mapOpen;
    mapTitle.visible = mapOpen;
    if (mapOpen) {
      mapTimer -= dt;
      if (mapTimer <= 0) {
        mapTimer = 0.5;
        const W = app.screen.width, Hh = app.screen.height, cell = 6;
        const pcx3 = Math.floor((P.x + P.w / 2) / TILE / MINI_TILES), pcy3 = Math.floor((P.y + P.h / 2) / TILE / MINI_TILES);
        bigMap.clear();
        bigMap.rect(0, 0, W, Hh).fill({ color: 0x0b0806, alpha: 0.94 });
        for (const key of explored) {
          const [ex, ey] = key.split(",").map(Number);
          const sx = W / 2 + (ex - pcx3) * cell, sy = Hh / 2 + (ey - pcy3) * cell;
          if (sx < 0 || sy < 0 || sx > W || sy > Hh) continue;
          const t = tileAt(ex * MINI_TILES + 2, ey * MINI_TILES + 2);
          bigMap.rect(sx, sy, cell, cell).fill(isSolid(t) ? 0x3a2a1e : [0xa8683a, 0x9a7f76, 0x8a8f99][zoneOf(ex * MINI_TILES, ey * MINI_TILES)]);
        }
        const csx = W / 2 + (0 - pcx3) * cell, csy = Hh / 2 + (-1 - pcy3) * cell;
        bigMap.rect(csx - 3, csy - 3, 8, 8).fill(0x58b8ff);
        bigMap.rect(W / 2 - 3, Hh / 2 - 3, 7, 7).fill(0x6dff6d);
      }
      mapTitle.position.set(20, 20);
    }

    // ----- HUD (screen space) -----
    hud.clear();
    drawBar(hud, 40, 50, 340, 26, stats.hp / maxHp(), 0xc9423e);
    drawBar(hud, 40, 82, 340, 18, stats.hunger / MAX_HUNGER, 0xe0701c);

    const total = 10 * SLOT + 9 * GAP;
    const x0 = Math.round((app.screen.width - total) / 2);
    const y0 = app.screen.height - SLOT - 24;
    for (let i = 0; i < 10; i++) {
      const sx = x0 + i * (SLOT + GAP);
      hud.rect(sx, y0, SLOT, SLOT).fill(0x2a1d12);
      hud.rect(sx, y0, SLOT, SLOT).stroke({ width: 3, color: i === selected ? 0xe8e4dc : 0x8a5a2b });
      const item = hotbar[i];
      const count = item ? inv[item] ?? 0 : 0;
      // real sprites where the item has one in the world
      const iconTex = !item || count <= 0 ? null
        : item === "torch" ? torchBaseTex
        : item === "mushroom" ? mushroomTex[0]
        : ITEM_TO_TILE[item] !== undefined && propTex[ITEM_TO_TILE[item]] ? propTex[ITEM_TO_TILE[item]]
        : null;
      slotIcons[i].visible = !!iconTex;
      if (iconTex) {
        slotIcons[i].texture = iconTex;
        slotIcons[i].position.set(sx + SLOT / 2, y0 + SLOT / 2);
        slotIcons[i].scale.set(item === "torch" ? (SLOT / 32) * 0.85 : 2.6);
      } else if (item && count > 0) drawIcon(hud, item, sx, y0, SLOT);
      slotNums[i].position.set(sx + SLOT - 14, y0 + 3);
      slotCounts[i].text = item && count > 0 ? String(count) : "";
      slotCounts[i].position.set(sx + 5, y0 + SLOT - 22);
    }

    const gear = RECIPES.filter((r) => r.unique && (inv[r.id] ?? 0) > 0).map((r) => r.name);
    statsText.text =
      `Wood ${inv.wood}   Copper ore ${inv.copper}   Copper bar ${inv.copperbar}   Tin ore ${inv.tin}   Tin bar ${inv.tinbar}\n` +
      `Gear: ${gear.length ? gear.join(", ") : "none"}   Armor ${armorTotal()}   Health ${Math.ceil(stats.hp)}/${maxHp()}` +
      (stats.hunger >= WELL_FED_AT ? "   Well fed" : "") + (hintT > 0 ? `\n\n${hint}` : "");

    // Inventory screen
    invUI.visible = invOpen;
    if (invOpen) {
      const cols = 4, cw = 170, ch = 34;
      const pw = cols * cw + 20, ph = 44 + Math.ceil(INV_ORDER.length / cols) * ch + 10;
      const px = Math.round((app.screen.width - pw) / 2), py = Math.round((app.screen.height - ph) / 2);
      invBg.clear();
      invBg.roundRect(px, py, pw, ph, 8).fill({ color: 0x1c1714, alpha: 0.96 }).stroke({ width: 2, color: 0x6b5744 });
      invTitle.text = `Inventory   Mining ${skillLevelOf("mining")}   Melee ${skillLevelOf("melee")}   Click an item to put it in hotbar slot ${(selected + 1) % 10}   (Tab/Esc closes)`;
      invTitle.position.set(px + 14, py + 14);
      INV_ORDER.forEach((item, i) => {
        const cx = px + 10 + (i % cols) * cw, cy = py + 44 + Math.floor(i / cols) * ch;
        const n = inv[item] ?? 0;
        invBg.rect(cx, cy, 26, 26).fill(0x2a1d12).stroke({ width: 2, color: 0x8a5a2b });
        if (n > 0) invBg.rect(cx + 7, cy + 7, 12, 12).fill(ITEM_COLOR[item] ?? 0xb8a890);
        const label = ITEM_LABEL[item] ?? RECIPES.find((r) => r.id === item)?.name ?? item;
        invTexts[i].text = `${label} x${n}`;
        invTexts[i].alpha = n > 0 ? 1 : 0.4;
        invTexts[i].position.set(cx + 32, cy + 6);
      });
    }
    statsText.position.set(40, 112);

    // Furnace queue
    if (smelting.length) {
      smelting[0].t -= dt;
      if (smelting[0].t <= 0) {
        const done = smelting.shift()!;
        inv[done.id] = (inv[done.id] ?? 0) + 1;
        popup(`+1 ${ITEM_LABEL[done.id]}`, P.x - 10, P.y - 10, 0xffd27a);
        play("pickup", 0.4, 0.05);
        needsSave = true;
      }
    }

    // Crafting panel
    craftUI.visible = craftOpen;
    if (craftOpen) {
      const r = panelRect();
      craftBg.clear();
      craftBg
        .roundRect(r.x, r.y, r.w, r.h, 8)
        .fill({ color: 0x1c1714, alpha: 0.96 })
        .stroke({ width: 2, color: 0x6b5744 });
      craftTitle.position.set(r.x + 14, r.y + 14);
      craftTitle.text =
        "Crafting   (C or Esc to close, click to craft)" +
        (smelting.length ? `   Furnace: ${smelting.length} smelting, next in ${Math.ceil(smelting[0].t)}s` : "");
      RECIPES.forEach((rec, i) => {
        const ry = r.y + 44 + i * ROW_H;
        const near = nearStation(rec.station);
        const ok = canCraft(rec) && near;
        const owned = !!rec.unique && (inv[rec.id] ?? 0) > 0;
        const hover =
          ok && mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= ry && mouse.y < ry + ROW_H - 6;
        craftBg
          .roundRect(r.x + 10, ry, r.w - 20, ROW_H - 6, 6)
          .fill(hover ? 0x3a2f26 : 0x2a221c);
        rowTexts[i].position.set(r.x + 20, ry + 5);
        rowTexts[i].text =
          `${rec.name}  -  ${rec.desc}\nCost: ${costText(rec)}` +
          (owned ? "   [OWNED]" : !near ? `   [needs ${STATION_NAME[rec.station]} nearby]` : ok ? "   [CLICK TO CRAFT]" : "");
        rowTexts[i].alpha = ok || owned ? 1 : 0.45;
      });
    }

    // Autosave
    saveTimer += dt;
    // health and hunger change all the time, so save on every interval
    // (after mining, crafting or picking things up, save within a second)
    if (saveTimer >= AUTOSAVE_SECONDS || (needsSave && saveTimer >= 1)) {
      saveTimer = 0;
      needsSave = false;
      writeSave();
    }
  });
}
main();
