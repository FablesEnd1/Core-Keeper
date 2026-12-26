// Merchants [decompiled: SpawnMerchantSystem, DetectRoomSystem, MerchantBuyInventorySystem, InventoryUtility.GetCoinValue,
// SlimeMerchant / CavelingMerchant / FishingMerchant; data: merchantsData.ts]. One moves in where a free bed stands in a
// closed room together with its idol; it sells, and buys what you bring. Positions are in tiles, the feet's middle.
import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import { MERCHANT_ROWS, type MerchantClip, type MerchantRow } from "./merchantsData";
import { seasonNow } from "./season";
import { SEASON_LOOKS, SEASON_TIMES } from "./seasonData";

// The seasonal merchant [data: SeasonalMerchantEntity; decompiled: SeasonalMerchant]: comes for a calendar on the wall, dressed for the
// season, and instead of buying and selling makes things for the season's keepsakes. Drawn from the front, the side and behind
export const SEASONAL = "SeasonalMerchant";
export const EMOTE_WAIT: [number, number] = [3, 15]; // seconds between its waves
export const seasonalRow = (season: number): MerchantRow => {
  const clips: Record<string, MerchantClip> = {};
  for (const [name, pics] of Object.entries(SEASON_LOOKS[season] ?? SEASON_LOOKS[0])) {
    const [starts, stop] = SEASON_TIMES[name === "wave" && season === 7 ? "wave2" : name];
    pics.forEach(([file, glow, w, h, px, py], i) => {
      const keys = starts.map((t, k) => [t, k * w, 0, w, h, px, py]);
      clips[name + ["", "_side", "_up"][i]] = { stop, loop: name !== "wave", tracks: { SR: { file, keys }, ...(glow ? { Glow: { file: glow, keys } } : {}) } };
    });
  }
  return { name: SEASONAL, id: 3904, item: "Calendar", stock: [], speed: 10, walk: [2, 4], walkMax: 5, idle: [1.5, 3], stop: 1.5, clips: clips as MerchantRow["clips"] };
};
export const ROWS: MerchantRow[] = [...MERCHANT_ROWS, seasonalRow(seasonNow())];

export const ROOM_MAX = 64; // tiles [decompiled: DetectRoomSystem.maxRoomSizeSq]
export const ROOM_REACH = 16; // how far from the bed a free spot may lie
export const RESTOCK: [number, number] = [1500, 2100]; // seconds [decompiled: MIN / MAX_TIME_BEFORE_REFRESH]
export const BED_CHECK = 5; // SYSTEM_UPDATE_COOLDOWN
export const PLAYER_CLEAR = 2; // it doesn't jump away with you this near (distanceSqFromPlayer 4)
export const BED_LEASH = 30; // further from its bed it jumps back (distanceSqFromBedToTeleportBack 900)
export const TALK_REACH = 1.2; // [data: InteractableObject radius of every merchant]
// sprite, light and glow places on each [data: the graphical prefabs' SRPivot, SRLight, SREye and Point Light]
export const LOOKS: Record<string, { label: string; pivot: [number, number]; glow: Record<string, [number, number]>; light: { x: number; h: number; r: number; s: number; c: [number, number, number] }; pitch: number }> = {
  SlimeMerchant: { label: "Bearded Merchant", pivot: [0, 0.75], glow: {}, light: { x: 0.085, h: 1.326, r: 2, s: 0.5, c: [255, 200, 134] }, pitch: 0.8 },
  SeasonalMerchant: { label: "Seasonal Merchant", pivot: [0, 0], glow: { Glow: [0, 0] }, light: { x: 0, h: 0, r: 0, s: 0, c: [0, 0, 0] }, pitch: 1 },
  CavelingMerchant: { label: "Cloaked Merchant", pivot: [0, 1.4375], glow: { SRLight: [0, 0.0625], SREye: [0, 0.0625] }, light: { x: 0.102, h: 2.195, r: 4, s: 0.5, c: [32, 218, 255] }, pitch: 1 },
  CrystalMerchant: { label: "Crystal Merchant", pivot: [0, 0.125], glow: { Glow: [0, 0], Holo: [0, 0] }, light: { x: 0, h: 1.3125, r: 2, s: 0.5, c: [32, 218, 255] }, pitch: 1 },
  VoidMerchant: { label: "Void Merchant", pivot: [0, 0.125], glow: {}, light: { x: -0.0625, h: 2.1875, r: 3, s: 0.5, c: [207, 182, 255] }, pitch: 1 },
  CobraMerchant: { label: "Cobra", pivot: [0, 0.125], glow: {}, light: { x: -0.0625, h: 2.1875, r: 3, s: 0.5, c: [255, 200, 134] }, pitch: 1 },
  FishingMerchant: { label: "Fishing Merchant", pivot: [-0.1875, 1.1875], glow: { SRLight: [0.28125, 0.625] }, light: { x: 0.09, h: 1.846, r: 4, s: 0.5, c: [255, 188, 57] }, pitch: 1 },
};
export const MERCHANT_FILES = [...new Set([...MERCHANT_ROWS, ...Object.keys(SEASON_LOOKS).map((s) => seasonalRow(Number(s)))].flatMap((r) => Object.values(r.clips).flatMap((c) => Object.values(c.tracks).flatMap((t) => [t.file, ...t.keys.flatMap((k) => (typeof k[7] === "string" ? [k[7]] : []))]))))];
// how they greet you, and what you hear as they show they have something new [decompiled: PlayInteractSound; data: SpriteObjectAnimationEventEffects]
export const VOICES: Record<string, [string, string?]> = { CrystalMerchant: ["crystalMerchantInteract", "crystalMerchantScannerOpen"], VoidMerchant: ["voidMerchantInteractSfx", "voidMerchantEmoteSfx"], CobraMerchant: ["cobraMerchantInteractSfx", "DtDSfxCobraLaugh"] };

// The room around a bed: everything reached without crossing a wall or a door, up to 64 tiles
export function detectRoom(bx: number, by: number, wall: (x: number, y: number) => boolean, free: (x: number, y: number) => boolean) {
  const seen = new Set<string>(), queue: [number, number][] = [[bx, by]], cells: [number, number][] = [], empty: [number, number][] = [];
  for (let i = 0; i < queue.length && cells.length <= ROOM_MAX; i++) {
    const [x, y] = queue[i], k = `${x},${y}`;
    if (seen.has(k)) continue;
    seen.add(k);
    if (wall(x, y)) continue;
    if (free(x, y) && (x - bx) ** 2 + (y - by) ** 2 <= ROOM_REACH ** 2) empty.push([x, y]);
    cells.push([x, y]);
    queue.push([x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
  }
  return cells.length > ROOM_MAX ? null : { cells, empty };
}

// What an item is worth in ancient coins, one of it [decompiled: InventoryUtility.GetCoinValue]
export const raritySell = (rarity: number) => 1 + Math.max(0, rarity) * 5;
const roundEven = (v: number) => { const f = Math.floor(v), d = v - f; return d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f; }; // [Unity's math.round]
export type Worth = { id: number; sell: number; rarity: number };
// jitter: -0.1 to 0.1, by the item's id; cost: what it's made from; parts: a dish's two ingredients' own values
export function coinValue(it: Worth, cost: { it: Worth; n: number }[], jitter: number, buy: boolean, mult = 1, parts?: [number, number]): number {
  if (it.rarity >= 4) return 0; // legendary
  let v = it.sell < 0 ? raritySell(it.rarity) : it.sell;
  if (parts) v = parts[0] + parts[1];
  else {
    let made = 0;
    for (const c of cost) if (c.it.sell !== 0) made += raritySell(c.it.rarity) * c.n;
    if (made > 0) v = roundEven(Math.max(1, v * 0.3) + made);
  }
  v = Math.max(1, v + roundEven(v * jitter));
  return buy ? roundEven(Math.max(1, v) * 5 * mult) : v;
}

export type StockSlot = { id: string; n: number } | null;
export type MerchantSave = { name: string; x: number; y: number; bed?: string; stock: StockSlot[]; t: number; fresh?: boolean };
export interface MerchantHost {
  T: number;
  layer: Container; glow: Container;
  tex(file: string): Texture | undefined;
  player(): { x: number; y: number };
  blocked(tx: number, ty: number): boolean;
  item(objectName: string): string | undefined; // our id for a game item
  allowed(requirement: number): boolean; // MerchantItemRequirement
  hail?(m: Merchant): void; // the seasonal one calls out as it waves
}

export class Merchant {
  row: MerchantRow;
  x: number; y: number;
  bed?: string;
  stock: StockSlot[] = [];
  t = 0; // seconds until it restocks
  fresh: boolean; // it has something new and waves
  private mode: "idle" | "walk" = "idle";
  private wait = 1;
  private to = { x: 0, y: 0 };
  private flip = 1;
  private side: "" | "_side" | "_up" = ""; // which way the seasonal one faces
  private clipName: "idle" | "move" | "wave" = "idle";
  private clipT = 0;
  private waveWait = 0;
  private allowedWas = -1;
  sprites: Sprite[] = [];
  shadow = new Sprite();
  private parts: Record<string, Sprite> = {};
  private h: MerchantHost;
  name: string;
  constructor(h: MerchantHost, name: string, at: { x: number; y: number }, s?: MerchantSave) {
    this.h = h; this.name = name;
    this.row = ROWS.find((r) => r.name === name)!;
    this.x = s?.x ?? at.x; this.y = s?.y ?? at.y;
    this.bed = s?.bed; this.t = s?.t ?? 0; this.fresh = s?.fresh ?? false;
    if (s) { this.stock = s.stock.map((v) => (v ? { ...v } : null)); this.allowedWas = this.allowedCount(); }
    for (const k of ["SR", ...Object.keys(LOOKS[name].glow)]) {
      const sp = new Sprite(Texture.EMPTY);
      this.parts[k] = sp;
      (k === "SR" ? h.layer : h.glow).addChild(sp);
      if (k === "SR") this.sprites.push(sp); else sp.blendMode = "add";
    }
  }
  get label() { return LOOKS[this.name].label; }
  get seasonal() { return this.name === SEASONAL; }
  private get turns() { return !!this.row.clips.idle_side; } // drawn from more than one side
  private get once() { return this.seasonal || !!VOICES[this.name]; } // its wave is one long one
  private face(dx: number, dy: number) {
    if (Math.abs(dx) > (this.mode === "walk" ? 0.05 : 0.1)) this.flip = dx < 0 ? -1 : 1;
    if (this.turns) this.side = Math.abs(dx) >= Math.abs(dy) ? "_side" : dy < 0 ? "_up" : "";
  }
  save(): MerchantSave { return { name: this.name, x: this.x, y: this.y, bed: this.bed, stock: this.stock, t: this.t, fresh: this.fresh }; }
  private allowedCount() { return this.row.stock.filter((s) => this.h.allowed(s[2])).length; }
  restock(rnd = Math.random) {
    this.t = RESTOCK[0] + rnd() * (RESTOCK[1] - RESTOCK[0]);
    this.stock = this.row.stock.filter((s) => s[1] > 0 && this.h.allowed(s[2])).flatMap(([obj, n]) => { const id = this.h.item(obj); return id ? [{ id, n }] : []; });
  }
  moveTo(x: number, y: number) { this.x = x; this.y = y; this.mode = "idle"; this.wait = 1; }
  update(dt: number, busy: boolean) {
    this.t -= dt;
    // new wares come as the world opens up, and it lets you know
    const n = this.allowedCount();
    if (n !== this.allowedWas || this.t <= 0) {
      if (this.allowedWas >= 0 && n > this.allowedWas) this.fresh = true;
      this.allowedWas = n;
      this.restock();
    }
    const p = this.h.player(), near = Math.hypot(p.x - this.x, p.y - this.y);
    if (near > 30) { for (const s of Object.values(this.parts)) s.visible = false; return; }
    this.waveWait -= dt;
    if (busy || near <= this.row.stop) {
      // it stops for you and turns to you
      this.mode = "idle"; this.wait = Math.max(this.wait, 0.5);
      this.face(p.x - this.x, p.y - this.y);
    } else if (this.mode === "idle") {
      if ((this.wait -= dt) <= 0) {
        const a = Math.random() * Math.PI * 2, d = this.row.walk[0] + Math.random() * (this.row.walk[1] - this.row.walk[0]);
        this.to = { x: this.x + Math.cos(a) * d, y: this.y + Math.sin(a) * d };
        this.mode = "walk"; this.wait = this.row.walkMax;
      }
    } else {
      const dx = this.to.x - this.x, dy = this.to.y - this.y, d = Math.hypot(dx, dy), sp = (this.row.speed / 10) * dt;
      const nx = this.x + (dx / (d || 1)) * sp, ny = this.y + (dy / (d || 1)) * sp;
      const hit = (x: number, y: number) => [-0.3, 0.3].some((i) => [-0.2, 0.2].some((j) => this.h.blocked(Math.floor(x + i), Math.floor(y + j))));
      if (d < sp * 1.5 || (this.wait -= dt) <= 0 || (hit(nx, ny) && !hit(this.x, this.y))) { this.mode = "idle"; this.wait = this.row.idle[0] + Math.random() * (this.row.idle[1] - this.row.idle[0]); }
      else { this.x = nx; this.y = ny; this.face(dx, dy); }
    }
    if (this.clipName === "wave" && this.clipT >= this.row.clips.wave.stop * (this.once ? 1 : 2)) this.play("idle");
    if (this.clipName !== "wave") {
      if (this.seasonal && this.mode === "idle" && this.waveWait <= 0) { this.waveWait = EMOTE_WAIT[0] + Math.random() * (EMOTE_WAIT[1] - EMOTE_WAIT[0]); this.play("wave"); this.h.hail?.(this); } else
      if (this.fresh && this.mode === "idle" && this.waveWait <= 0) { this.waveWait = 3 + Math.random() * 2 + (this.once ? this.row.clips.wave.stop / 0.8 : 0); this.play("wave"); if (VOICES[this.name]) this.h.hail?.(this); }
      else this.play(this.mode === "walk" ? "move" : "idle");
    }
    this.clipT += dt * 0.8; // [decompiled: NPC.GetAnimSpeed]
    this.draw();
  }
  private play(name: "idle" | "move" | "wave") { if (this.clipName !== name) { this.clipName = name; this.clipT = 0; } }
  private draw() {
    const T = this.h.T, look = LOOKS[this.name], clip = (this.row.clips as Record<string, MerchantClip>)[this.clipName + this.side] ?? this.row.clips[this.clipName], flip = this.turns && this.side !== "_side" ? 1 : this.flip, t = clip.stop ? this.clipT % clip.stop : 0;
    for (const [k, sp] of Object.entries(this.parts)) {
      const tr = clip.tracks[k];
      sp.visible = !!tr;
      if (!tr) continue;
      const key = [...tr.keys].reverse().find((q) => +q[0] <= t + 1e-4) ?? tr.keys[0], tx = this.cut(typeof key[7] === "string" ? key[7] : tr.file, key as number[]);
      if (tx) sp.texture = tx;
      sp.anchor.set(+key[5], 1 - +key[6]);
      const off = look.glow[k] ?? [0, 0];
      sp.scale.x = flip;
      sp.position.set(Math.round((this.x + (look.pivot[0] + off[0]) * flip) * T), Math.round((this.y - look.pivot[1] - off[1]) * T));
      sp.zIndex = this.y * T;
    }
  }
  private static cuts = new Map<string, Texture>();
  private cut(file: string, [, x, y, w, h]: number[]) {
    const k = `${file},${x},${y}`, base = this.h.tex(file);
    if (!base) return undefined;
    let t = Merchant.cuts.get(k);
    if (!t) Merchant.cuts.set(k, t = new Texture({ source: base.source, frame: new Rectangle(x, y, w, h) }));
    return t;
  }
  light() { const l = LOOKS[this.name].light; return { x: this.x + l.x * this.flip, y: this.y, h: l.h, r: l.r, s: l.s, c: l.c }; }
}
