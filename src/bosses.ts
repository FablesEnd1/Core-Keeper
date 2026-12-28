// ---------- The bosses of the rooms before the wall: Ghorm and the Hive Mother ----------
// (Glurch is in game.ts.) Positions here are in tiles, y down, like the rest of the edition; the game
// talks to the world through BossHost, so the movement can be tested on its own.
import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import { showHit } from "./flash";

export type BossHost = {
  T: number; // pixels in a tile
  layer: Container;
  tex: (file: string) => Texture | undefined;
  player: () => { x: number; y: number; alive: boolean }; // tiles
  hurt: (dmg: number, fromX: number, fromY: number, push: number, burn?: number, leaves?: "poison" | "slip") => void; // burn: sets you on fire, this much each time
  hurtEnemies: (x: number, y: number, r: number, dmg: number) => void;
  smash: (tx: number, ty: number) => void; // a tile takes 10000 damage and drops nothing
  ground: (tx: number, ty: number, dug: number, slime: number) => void; // chances of dug-up ground and slime
  slime: (tx: number, ty: number, tileset: number) => void;
  shake: (dur: number, amp: number) => void;
  puff: (name: string, x: number, y: number, n: number, up?: number) => void;
  sfx: (name: string, x: number, y: number) => void;
  spawn: (kind: string, x: number, y: number) => void;
  creature: (kind: string, x: number, y: number) => Mob | null; // one of the game's own creatures, steered from here
  gone: (m: Mob) => boolean; remove: (m: Mob) => void;
  glow: Container; // drawn over the darkness
  free: (tx: number, ty: number) => boolean; // open floor
  died: (b: Boss) => void; // its loot
  crush: (x: number, y: number, r: number) => void; // the walls and roots around a spot break, dropping nothing
  flood: (x: number, y: number, set: number) => void; // a slime boss's landing leaves slime of its own kind (a tileset)
  shove: (x: number, y: number) => void; // pushes you away from a spot
  count: (kind: string, x: number, y: number, r: number) => number; // creatures of a kind near a spot
  loop: (key: string, effect: string, x: number, y: number) => void; // an effect that goes on for as long as this is called every frame
  ripple: (x: number, y: number) => void; // the water there stirs
  sand: (tx: number, ty: number) => void; // all there breaks, dropping nothing, and it becomes desert
  drain: (part: number) => void; // takes a part of your full health, whatever you wear
  say: (text: string, x: number, y: number, dur: number, voice?: import("./speech").Voice) => void; // words over a spot
  file: (f: string) => ArrayBuffer | undefined; // a file of the export as it is
  wall: (tx: number, ty: number) => boolean;
  sea: (tx: number, ty: number) => void; // whatever is there breaks and becomes water
  water: (tx: number, ty: number) => boolean;
  biome: (tx: number, ty: number) => number; // the game's Biome
  bait: (object: number, x: number, y: number, r: number) => { x: number; y: number } | null; // the nearest of an object standing about
  block: (boxes: [number, number, number, number][]) => void; // solid things a boss has put up
  slew: () => void; // a piece of a boss that counts as a kill of its own
  openRoof: (tx: number, ty: number) => void; // lets the daylight in
  lava?: (tx: number, ty: number) => boolean;
  item?: (object: string, n: number, x: number, y: number) => void; // drops one of the game's things
  burn?: (x: number, y: number) => void; // leaves a fire on the ground
};
// a creature under a boss's control (positions in pixels, as creatures have them)
export type Mob = { x: number; y: number; hp: number; act?: string; actT?: number; spr: Sprite; still?: boolean; melee?: boolean; playReset?: boolean; aggro: boolean };
export type BossSave = { dead?: boolean; hp?: number; x?: number; y?: number; i?: number };
/** Whether you have beaten it. Until you wake or call them the Commander and Nimruza count as dead too; their save has i once they really fell. */
export const beaten = (id: string, s: BossSave | undefined) => !!s?.dead && (!!s.i || (id !== "commander" && id !== "nimruza"));
export type BossPart = { x: number; y: number; r: number };
// a piece's own bar: x, y: where the bar is; w: pixels wide; k: how full
export type PieceBar = { x: number; y: number; w: number; k: number; name?: [string, string] };
export interface Boss {
  id: string; name: string; hp: number; max: number; x: number; y: number;
  near: boolean; // close enough to be simulated and drawn
  fighting: boolean; // its health bar shows
  noBar?: boolean; // none now
  pieceBars?(): PieceBar[]; // what else of it has a bar
  tags?: { x: number; y: number }[]; // its bars are on its pieces, these: only its name goes over them
  dying: number; // seconds since it died, or -1
  dead: boolean;
  sprites: Sprite[];
  shadows: { sprite: Sprite; x: number; y: number }[];
  parts(): BossPart[]; // what weapons hit
  hit(dmg: number, x: number, y: number): boolean; // false when the hit does nothing
  update(dt: number): void;
  hum(add: (sound: string, x: number, y: number) => void): void;
  lights?(): { x: number; y: number; h: number; r: number; s: number; c: [number, number, number] }[];
  save(): BossSave;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
// A boss only heals once it has left the fight: `wait` seconds after that for the first time, then every 5 s. A hit or a new fight
// starts the wait again. wait: the time to leave a fight (3 s, or the prefab's own) and the prefab's delay
// [data: HealthAuthoring, OverrideLeaveCombatTime; decompiled: HealthRegenerationSystem, IsInCombatSystem]
export class Rest {
  readonly wait: number; private t: number;
  constructor(wait: number) { this.wait = this.t = wait; }
  busy() { this.t = this.wait; }
  due(dt: number) { if ((this.t -= dt) > 0) return false; this.t += 5; return true; }
}
// getting enraged stops whatever a boss does for so long [data: EnrageStateAuthoring duration; decompiled: EnrageStateSystem]
export const RAGE = 2;
// Where a shot of a rain comes down: a random corner of a square, at least `min` out, in the middle of a tile. One that can't land there
// strays on from that spot, and is lost after ten tries [decompiled: ShootMortarProjectileStateSystem]
export function scatter(x: number, y: number, min: number, max: number, ok: (tx: number, ty: number) => boolean, rand = Math.random) {
  for (let i = 0; i < 10; i++) {
    const k = rand() * (max - min), dx = (rand() * 2 - 1) * k, dy = (rand() * 2 - 1) * k, d = Math.hypot(dx, dy) || 1;
    x += dx + (dx / d) * min; y += dy + (dy / d) * min;
    const tx = Math.floor(x), ty = Math.floor(y);
    if (ok(tx, ty)) return { x: tx + 0.5, y: ty + 0.5 };
  }
  return null;
}

// ===== King Slime [data: KingSlimeBossEntity, KingSlime.prefab; decompiled: SlimeBossSystem, KingSlime] =====
// Only there once called with its crown idol at Glurch's place. It fights the way Glurch does (see the numbers in config.ts), and
// loses a royal slime with every 2.898% of its health
export const KING = {
  hp: 24188, regen: 0.15, damage: 158, enrage: 0.3, calm: 0.5, tint: 0xff7c7c,
  windup: [0.65, 0.43], air: [0.4, 0.2], speed: [15, 22.5], after: [0.5, 0.2], land: 0.35, crush: 3.5, // [calm, enraged]
  box: [2.5, 1.5], reach: 0.3, push: 2, body: 1.6,
  notice: 6, noticeHurt: 20, leash: 25, rest: 10, near: 45,
  blobAt: 0.02898, blobs: 12, blobsIn: 15, // [guess: how far off a blob still counts]
  chest: 178, dyingFor: 3.2, restFor: 1.1, // [data: DeathStateAuthoring timeBeforeLootDrop; 1 s to leave a fight and 0.1]
};
export const KING_FILES = ["king_slime.png"];
// when each of the idle clip's 8 pictures starts; the clip is 1.5 s long
const KING_IDLE = [0, 0.375, 0.5, 0.625, 0.75, 1.125, 1.25, 1.375];
// how many blobs a hit shakes loose
export const kingBlobs = (before: number, after: number, max: number) => Math.floor((max - after) / (max * KING.blobAt) + 1e-6) - Math.floor((max - before) / (max * KING.blobAt) + 1e-6);

type Seen = { x: number; y: number; alive: boolean };
// a sheet of 19 pictures, four in a row; its pivot from the bottom left; what bursts out of it; the colour it shines
export type SlimeLook = { file: string; w: number; h: number; px: number; py: number; splat: string[]; light?: [number, number, number]; under?: string; over?: string; slime?: number };
const KING_LOOK: SlimeLook = { file: "king_slime.png", w: 93, h: 100, px: 0.516129, py: 0.35, splat: ["BlueSlime", "BlueSlimeSmall"] };
export class KingSlime implements Boss {
  leaves?: "poison" | "slip"; // what its landing on you leaves behind
  id = "king"; name = "King Slime";
  readonly K: typeof KING; readonly look3: SlimeLook;
  hp: number; max: number; damage: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead: boolean; enraged = false;
  sprites: Sprite[] = [];
  shadows: Boss["shadows"] = [];
  state: "cast" | "idle" | "windup" | "air" | "land" | "after" | "enrage" = "idle";
  protected home: { x: number; y: number };
  protected t = 0; protected idleT = 0; protected restT = 0; protected rest = new Rest(KING.restFor); protected hurtT = 0;
  protected from = { x: 0, y: 0 }; protected to = { x: 0, y: 0 }; protected airT = 0.4; protected owed = 0;
  protected frames: Texture[] = []; protected lows: Texture[] = []; protected cracks: Texture[] = [];
  protected host: BossHost; protected scale: { hp: number; damage: number };
  // what the bigger ones do besides jumping (see BigSlime)
  protected wants(_P: Seen, _dist: number) { return false; }
  protected casting(_dt: number, _P: Seen) { return true; }
  protected shotsMove(_dt: number, _P: Seen) { /* nothing flies */ }
  protected stopped() { /* nothing to break off */ }
  protected drop() { /* nothing to clear */ }
  constructor(host: BossHost, home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave, kind: Partial<typeof KING> = {}, look: SlimeLook = KING_LOOK) {
    this.K = { ...KING, ...kind }; this.look3 = look; this.scale = scale;
    this.host = host; this.home = home;
    this.max = Math.round(this.K.hp * scale.hp); this.damage = this.K.damage * scale.damage;
    this.hp = saved?.hp ?? this.max;
    this.x = saved?.x ?? home.x; this.y = saved?.y ?? home.y;
    this.dead = saved ? !!saved.dead : true;
  }
  call(at?: { x: number; y: number }) {
    if (at) this.home = at;
    this.dead = this.enraged = this.fighting = false; this.dying = -1; this.hp = this.max;
    this.x = this.home.x; this.y = this.home.y; this.state = "idle"; this.t = this.restT = this.owed = 0; this.rest.busy();
  }
  parts() { return !this.dead && this.near && this.dying < 0 && this.state !== "air" ? [{ x: this.x, y: this.y - 1, r: this.K.body }] : []; }
  hit(dmg: number) {
    const before = this.hp;
    this.hp = Math.max(0, this.hp - dmg);
    if (this.id === "king") this.owed += kingBlobs(before, this.hp, this.max);
    this.rest.busy(); this.hurtT = 0.15; this.fighting = true;
    this.host.sfx("slimeHurt", this.x, this.y);
    if (this.hp <= 0) this.dying = 0;
    return true;
  }
  update(dt: number) {
    if (this.dead) return;
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y);
    this.near = dist < this.K.near;
    const after = P.alive && dist < (this.hp < this.max ? this.K.noticeHurt : this.K.notice) && Math.hypot(P.x - this.home.x, P.y - this.home.y) <= this.K.leash;
    if (after) this.rest.busy(); else if (this.dying < 0 && this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * this.K.regen);
    if (!this.near) { this.fighting = false; this.clear(); return; }
    this.t += dt; this.idleT += dt; this.hurtT -= dt;
    if (this.dying >= 0) {
      const was = this.dying;
      this.dying += dt;
      this.shotsMove(dt, P);
      // [data: SlimeBossDeath clip: the explosion begins at 2.55 s, it bursts at 3.15 s]
      if (was < 2.55 && this.dying >= 2.55) { this.host.puff("BossExplosionRed", this.x, this.y, 10, 0.75); this.host.sfx("bossDeathAnticipation", this.x, this.y); }
      if (this.dying < this.K.dyingFor) { this.draw(0); return; }
      for (const p of this.look3.splat) this.host.puff(p, this.x, this.y, 10, 0.75);
      this.host.sfx("slimeBigSplat", this.x, this.y);
      this.host.shake(0.5, 3);
      this.dead = true; this.near = this.fighting = false;
      this.clear();
      this.host.died(this);
      return;
    }
    for (; this.owed > 0; this.owed--) {
      if (this.host.count("RoyalSlimeBlob", this.x, this.y, this.K.blobsIn) >= this.K.blobs) continue;
      const a = Math.random() * Math.PI * 2, bx = this.x + Math.cos(a) * 2, by = this.y + Math.sin(a) * 2;
      const open = this.host.free(Math.floor(bx), Math.floor(by));
      this.host.spawn("RoyalSlimeBlob", open ? bx : this.x, open ? by : this.y);
    }
    this.shotsMove(dt, P);
    if (!this.enraged && this.hp <= this.max * this.K.enrage) {
      // it stands there shaking, even out of the middle of a leap (which then hits nothing)
      this.enraged = true; this.stopped(); this.state = "enrage"; this.t = 0;
      this.host.sfx("glurchRage", this.x, this.y); // [data: SlimeBossEnrage clip; decompiled: SlimeBoss.AE_EnrageSound]
    } else if (this.enraged && this.hp >= this.max * this.K.calm) this.enraged = false;
    const e = this.enraged ? 1 : 0;
    this.fighting = after || (this.fighting && dist < 25);
    let lift = 0;
    if (this.state === "idle") {
      this.restT = Math.max(0, this.restT - dt);
      const atHome = Math.hypot(this.x - this.home.x, this.y - this.home.y) < 2;
      if (after && this.wants(P, dist)) { this.state = "cast"; this.t = 0; }
      else if (after || (!atHome && this.restT <= 0)) { this.state = "windup"; this.t = 0; this.host.sfx("slimeAnticipation", this.x, this.y); }
      else if (atHome && this.restT <= 0) this.restT = this.K.rest;
    } else if (this.state === "enrage") { if (this.t >= RAGE) { this.state = "idle"; this.t = 0; }
    } else if (this.state === "cast") { if (this.casting(dt, P)) { this.state = "idle"; this.t = 0; }
    } else if (this.state === "windup") {
      if (this.t >= this.K.windup[e]) {
        const g = after ? P : this.home, dx = g.x - this.x, dy = g.y - this.y, d = Math.hypot(dx, dy), go = Math.min(d, this.K.speed[e] * this.K.air[e]);
        this.from = { x: this.x, y: this.y };
        this.to = d > 0 ? { x: this.x + (dx / d) * go, y: this.y + (dy / d) * go } : { ...this.from };
        this.airT = Math.max(0.2, go / this.K.speed[e]); // [decompiled: SlimeBossSystem: it can't land in the first 0.2 s]
        this.state = "air"; this.t = 0;
        this.host.sfx("jump2", this.x, this.y);
      }
    } else if (this.state === "air") {
      const k = Math.min(1, this.t / this.airT);
      this.x = lerp(this.from.x, this.to.x, k); this.y = lerp(this.from.y, this.to.y, k);
      lift = Math.sin(k * Math.PI) * 1.5;
      if (k >= 1) {
        this.state = "land"; this.t = 0;
        this.host.sfx("slimeBossImpact", this.x, this.y);
        this.host.shake(0.2, 4 * (1 - Math.min(50, dist) / 50));
        this.host.puff("SlimeBoss/Explosion", this.x, this.y, 1);
      }
    } else if (this.state === "land") {
      if (this.t >= this.K.land) {
        // everything in a 5 x 3 box half a tile south of it is hit
        const [hw, hh] = this.K.box, cy = this.y + 0.5;
        const nx = Math.max(this.x - hw, Math.min(P.x, this.x + hw)), ny = Math.max(cy - hh, Math.min(P.y, cy + hh));
        if (P.alive && Math.hypot(P.x - nx, P.y - ny) <= this.K.reach) this.host.hurt(this.damage, this.x, this.y, this.K.push, undefined, this.leaves);
        this.host.flood(this.x, this.y, this.look3.slime ?? 0);
        this.state = "after"; this.t = 0;
      }
    } else if (this.t >= this.K.after[e]) { this.state = "idle"; this.t = 0; }
    if (this.state === "air" || this.state === "land") this.host.crush(this.x, this.y, this.K.crush);
    if (this.state !== "air" && P.alive && Math.hypot(P.x - this.x, P.y - this.y + 0.6) < this.K.body) this.host.shove(this.x, this.y);
    this.draw(lift);
  }
  // which of the sheet's 19 pictures shows
  look(): number {
    if (this.state === "windup") return Math.min(13, 8 + Math.floor((this.t * (this.enraged ? 1.5 : 1)) / 0.0833));
    if (this.state === "air") return this.t < 0.04 ? 14 : 15;
    if (this.state === "land") return this.t < 0.25 ? 15 : this.t < 0.2917 ? 16 : this.t < 0.3333 ? 17 : 18;
    const t = this.idleT % 1.5;
    let i = 0;
    while (i < 7 && t >= KING_IDLE[i + 1]) i++;
    return i;
  }
  protected draw(lift: number) {
    const L = this.look3, base = this.host.tex(L.file), T = this.host.T;
    if (!base) return;
    if (!this.frames.length) this.frames = Array.from({ length: 19 }, (_, i) => new Texture({ source: base.source, frame: new Rectangle((i % 4) * L.w, Math.floor(i / 4) * L.h, L.w, L.h) }));
    if (!this.sprites.length) {
      const s = new Sprite();
      s.anchor.set(L.px, 1 - L.py + 8 / L.h); // [data: pivot; its SRPivot lifts it half a tile]
      this.host.layer.addChild(s);
      this.sprites = [s];
      this.shadows = [{ sprite: new Sprite(), x: 0, y: 0 }];
    }
    const s = this.sprites[0], X = Math.round(this.x * T), Y = Math.round(this.y * T);
    s.texture = this.frames[this.look()];
    s.position.set(X, Y - Math.round(lift * T));
    // [data: SlimeBossEnrage and SlimeBossDeath clips: it throbs, and squashes down before it bursts]
    const d = this.dying, wob = (this.state === "enrage" || d >= 0) && Math.floor((d >= 0 ? d : this.t) * 12) % 2 ? 0.95 : 1;
    s.scale.set(d > 2.75 ? 1.277 : wob, d > 2.75 ? 0.817 : wob);
    s.zIndex = this.y * T;
    s.tint = this.enraged ? this.K.tint : 0xffffff; showHit(s, this.hurtT);
    // Igneous: the lava it lies in shows behind its rim [data: SRLava, 0.375 further back], the cracks in its crust glow
    // [data: LavaSlimeBoss.mat's second picture, _OverlayIntensity 2]
    const low = L.under && this.host.tex(L.under);
    if (low) {
      if (this.sprites.length < 2) { const g = new Sprite(), c = new Sprite(); g.anchor.set(0.4945, 1 - 1.2414); c.anchor.copyFrom(s.anchor); c.blendMode = "add"; this.host.layer.addChild(g); this.host.glow.addChild(c); this.sprites.push(g, c); const rip = this.host.tex(L.over!); if (rip) this.cracks = Array.from({ length: 19 }, (_, i) => new Texture({ source: rip.source, frame: new Rectangle((i % 4) * L.w, Math.floor(i / 4) * L.h, L.w, L.h) })); this.lows = Array.from({ length: 19 }, (_, i) => new Texture({ source: low.source, frame: new Rectangle((i % 4) * 91, Math.floor(i / 4) * 29, 91, 29) })); }
      const g = this.sprites[1];
      g.texture = this.lows[this.look()]; g.position.set(s.x, s.y - 0.5 * T); g.zIndex = s.zIndex - 0.5; g.scale.copyFrom(s.scale);
      const c = this.sprites[2];
      c.texture = this.cracks[this.look()] ?? Texture.EMPTY; c.position.copyFrom(s.position); c.scale.copyFrom(s.scale);
    }
    const o = this.shadows[0];
    o.sprite.texture = s.texture; o.sprite.anchor.copyFrom(s.anchor); o.x = X; o.y = Y;
  }
  protected clear() {
    this.drop();
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.shadows = [];
  }
  hum() { /* it makes no sound of its own */ }
  save(): BossSave { return this.dead ? { dead: true } : { hp: this.hp, x: this.x, y: this.y }; }
}

// ===== Ivy, Morpha and Igneous [data: PoisonSlimeBossEntity, SlipperySlimeBossEntity, LavaSlimeBossEntity; decompiled: SlimeBossSystem] =====
// They jump like Glurch. Ivy also rains acid once hurt, Morpha blows bubbles that hang in the air, and Igneous throws fire; every
// fourth time it calls in fire from around it instead, each worth a fifth of its health unless you shoot it down first.
export const IVY = { hp: 39155, damage: 220, chest: 174, loot: 14, rain: { cd: [10, 20], n: [12, 14], antic: 0.1, every: 0.1, end: 1, spread: [3, 8], air: 2, down: 0.85, r: 1, damage: 80, below: 0.9, range: 15, blob: 0.25, blobs: 15, near: 8 } };
export const MORPHA = { hp: 84551, damage: 285, chest: 176, loot: 15, bubble: { cd: [3, 6], antic: 0.5, time: 3, end: 0.5, every: [0.1, 0.1], spread: 180, damage: 184, speed: 4, r: 0.3, life: 10 } };
export const IGNEOUS = { hp: 160799, damage: 384, chest: 179, loot: 609, enrage: 0.5, calm: 0.7,
  // (its 0.2 s between shots is overwritten every frame by the mending fire's pace; spread is to each side) [decompiled: SlimeBossSystem, RangeAttackStateSystem]
  fire: { cd: [5, 7], antic: 1, time: 1, end: 2, every: [0.275, 0.183], spread: 40, damage: 497, speed: 13, r: 0.5, life: 3 },
  mend: { time: 1, end: 3.5, every: [0.275, 0.183], from: [8, 12], speed: 5, r: 0.3, life: 10, heal: 0.2 } };
export const SLIME_LOOKS: Record<"ivy" | "morpha" | "igneous", SlimeLook> = {
  ivy: { file: "boss_slime_poison.png", w: 100, h: 95, px: 0.48, py: 0.3579, splat: ["PurpleSlime", "PurpleSlimeSmall"], light: [243, 129, 255], slime: 8 },
  morpha: { file: "boss_slime_blue.png", w: 100, h: 95, px: 0.48, py: 0.3579, splat: ["BlueSlime", "BlueSlimeSmall"], light: [129, 176, 255], slime: 10 },
  igneous: { file: "boss_slime_lava.png", w: 102, h: 97, px: 0.4902, py: 0.3711, splat: ["LavaSlime", "LavaSlimeSmall"], light: [255, 153, 129], slime: 3, under: "boss_slime_lava_ground.png", over: "boss_slime_lava_ripples.png" },
};
export const SLIME_FILES = [...Object.values(SLIME_LOOKS).flatMap((l) => [l.file, l.under, l.over].filter((f): f is string => !!f)), "slimeBubbleProjectile_idle.png", "fireballProjectile_idle.png", "fireballChargedProjectile_idle.png", "PoisonSplat.png"];
// how fast a bubble still goes, of its full speed, after t of its life [data: speedCurve1: half, full at 0.035, still from 0.3 on]
export const bubbleSpeed = (t: number) => { if (t < 0.035) return 0.5 + (0.5 * t) / 0.035; if (t >= 0.3) return 0; const k = (t - 0.035) / 0.265; return 1 - k * k * (3 - 2 * k); };
type Shot = { x: number; y: number; vx: number; vy: number; t: number; kind: "bubble" | "fire" | "mend"; spr: Sprite; glow?: Sprite };
type Rain = { x: number; y: number; t: number; hit: boolean; warn: Sprite; blob: Sprite };
export class BigSlime extends KingSlime {
  shots: Shot[] = []; rain: Rain[] = [];
  private cd: number; private met = false; private left = 0; private nextT = 0; private round = 0; private sheets = new Map<string, Texture>();
  readonly what: "ivy" | "morpha" | "igneous";
  constructor(host: BossHost, what: "ivy" | "morpha" | "igneous", home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    const D = { ivy: IVY, morpha: MORPHA, igneous: IGNEOUS }[what];
    super(host, home, scale, saved ?? {}, { hp: D.hp, damage: D.damage, chest: D.chest, ...(what === "igneous" ? { enrage: IGNEOUS.enrage, calm: IGNEOUS.calm } : {}) }, SLIME_LOOKS[what]);
    if (what === "morpha") this.leaves = "slip"; // [data: SlipperySlimeBossEntity ApplySlippery 753]
    this.what = what;
    this.id = what;
    this.name = { ivy: "Ivy the Poisonous Mass", morpha: "Morpha the Aquatic Mass", igneous: "Igneous the Molten Mass" }[what];
    this.cd = this.pause();
  }
  // how long until it casts again, from the end of the last one, the first time as well; half as long for Ivy when enraged
  // [decompiled: ShootMortarProjectileStateSystem.SetCooldown, RangeAttackStateSystem.UpdateCeasingToShoot]
  private pause() { const c = this.what === "ivy" ? IVY.rain.cd : this.what === "morpha" ? MORPHA.bubble.cd : IGNEOUS.fire.cd; return rnd(c[0], c[1]) / (this.what === "ivy" && this.enraged ? 2 : 1); }
  call(at?: { x: number; y: number }) { super.call(at); this.cd = this.pause(); this.met = false; this.round = 0; }
  protected stopped() { if (this.state === "cast") this.cd = this.pause(); }
  parts() { return [...super.parts(), ...(this.near ? this.shots.filter((s) => s.kind === "mend").map((s) => ({ x: s.x, y: s.y - 0.5, r: 0.5 })) : [])]; }
  hit(dmg: number, x = this.x, y = this.y) {
    const m = this.shots.find((s) => s.kind === "mend" && s.x === x && s.y - 0.5 === y);
    if (m) { this.host.puff("Explosion_Medium", m.x, m.y, 1, 0.5); this.host.sfx("igneousHit", m.x, m.y); this.end(m); return true; }
    return super.hit(dmg);
  }
  protected wants(_P: Seen, dist: number) {
    if (this.cd > 0) return false;
    if (this.what === "ivy") {
      const R = IVY.rain;
      if (this.hp > this.max * R.below || dist > R.range) return false;
      this.left = Math.round(rnd(R.n[0], R.n[1]));
    }
    this.nextT = this.what === "ivy" ? IVY.rain.antic : 0;
    this.host.sfx("slimeAnticipation", this.x, this.y);
    return true;
  }
  protected casting(dt: number, P: Seen) { if (!this.cast(dt, P)) return false; this.cd = this.pause(); return true; }
  private cast(dt: number, P: Seen) {
    this.nextT -= dt;
    if (this.what === "ivy") {
      const R = IVY.rain;
      if (Math.hypot(P.x - this.x, P.y - this.y) > R.range) return true; // it gives up when you get away
      if (this.nextT > 0) return false;
      if (this.left <= 0) return true;
      this.nextT = --this.left ? R.every : R.end;
      const make = () => { const s = new Sprite(); s.anchor.set(0.5); this.host.layer.addChild(s); return s; }, at = scatter(this.x, this.y, R.spread[0], R.spread[1], this.host.free);
      if (at) this.rain.push({ ...at, t: 0, hit: false, warn: make(), blob: make() });
      this.host.sfx("jump2", this.x, this.y);
      return false;
    }
    const heals = this.what === "igneous" && this.round % 4 === 0, B = this.what === "morpha" ? MORPHA.bubble : IGNEOUS.fire, M = IGNEOUS.mend;
    const antic = heals ? 0 : B.antic, time = heals ? M.time : B.time, end = heals ? M.end : B.end;
    if (this.t >= antic && this.t < antic + time && this.nextT <= 0) {
      this.nextT = (heals ? M : B).every[this.enraged ? 1 : 0];
      if (heals) {
        const a = Math.random() * Math.PI * 2, r = rnd(M.from[0], M.from[1]);
        this.shoot("mend", this.x + Math.cos(a) * r, this.y + Math.sin(a) * r, 0, 0);
      } else {
        const a = Math.atan2(P.y - this.y, P.x - this.x) + ((Math.random() * 2 - 1) * B.spread * Math.PI) / 180;
        this.shoot(this.what === "morpha" ? "bubble" : "fire", this.x, this.y, Math.cos(a) * B.speed, Math.sin(a) * B.speed);
      }
    }
    if (this.t < antic + time + end) return false;
    this.round++;
    return true;
  }
  private shoot(kind: Shot["kind"], x: number, y: number, vx: number, vy: number) {
    const spr = new Sprite();
    spr.anchor.set(0.5);
    this.host.layer.addChild(spr);
    const s: Shot = { x, y, vx, vy, t: 0, kind, spr };
    if (kind !== "bubble") { s.glow = this.host.glow.addChild(new Sprite()); s.glow.anchor.set(0.5); s.glow.blendMode = "add"; }
    if (kind === "mend") this.host.puff("Explosion_Medium", x, y, 1, 0.5);
    this.host.sfx(kind === "bubble" ? "bubbleShoot" : "igneousFire", x, y);
    this.shots.push(s);
  }
  private end(s: Shot) { s.spr.destroy(); s.glow?.destroy(); this.shots.splice(this.shots.indexOf(s), 1); }
  protected shotsMove(dt: number, P: Seen) {
    const T = this.host.T;
    // (Igneous's first wait starts with its first fight [data: onlyAttackWhenInCombat])
    if (this.state !== "cast" && (this.met ||= this.fighting || this.what !== "igneous")) this.cd -= dt;
    for (const s of [...this.shots]) {
      s.t += dt;
      const B = s.kind === "bubble" ? MORPHA.bubble : s.kind === "fire" ? IGNEOUS.fire : IGNEOUS.mend, dmg = s.kind === "bubble" ? MORPHA.bubble.damage : IGNEOUS.fire.damage;
      if (s.kind === "mend") {
        // it speeds up all the way in [data: speedCurve1 is a straight line over its 10 s]
        const dx = this.x - s.x, dy = this.y - s.y, d = Math.max(0.01, Math.hypot(dx, dy)), v = B.speed * (s.t / B.life);
        s.vx = (dx / d) * v; s.vy = (dy / d) * v;
        if (d < 1.5 && this.dying < 0) { this.hp = Math.min(this.max, this.hp + this.max * IGNEOUS.mend.heal); this.host.puff("Explosion_Medium", s.x, s.y, 1, 0.5); this.host.sfx("igneousHit", s.x, s.y); this.end(s); continue; }
      }
      const k = s.kind === "bubble" ? bubbleSpeed(s.t / B.life) : 1;
      s.x += s.vx * k * dt; s.y += s.vy * k * dt;
      const hit = P.alive && s.t > 0.05 && Math.hypot(P.x - s.x, P.y - s.y) <= B.r + 0.3;
      if (hit) this.host.hurt(dmg * this.scale.damage, s.x, s.y, 0, s.kind === "fire" ? 9 : undefined);
      if (hit || s.t >= B.life || (s.kind !== "mend" && this.host.wall(Math.floor(s.x), Math.floor(s.y)))) {
        this.host.puff(s.kind === "bubble" ? "BlueSlimeSmall" : "Explosion_Medium", s.x, s.y, s.kind === "bubble" ? 4 : 1, 0.5);
        this.host.sfx(s.kind === "bubble" ? "slimeHurt" : "igneousHit", s.x, s.y);
        this.end(s);
        continue;
      }
      const [file, n] = s.kind === "bubble" ? ["slimeBubbleProjectile_idle.png", 6] as const : s.kind === "fire" ? ["fireballProjectile_idle.png", 6] as const : ["fireballChargedProjectile_idle.png", 6] as const;
      s.spr.texture = this.cell(file, Math.floor(s.t * 10) % n, n);
      if (s.kind !== "bubble") s.spr.rotation = Math.atan2(s.vy, s.vx);
      s.spr.position.set(Math.round(s.x * T), Math.round((s.y - 0.5) * T)); s.spr.zIndex = s.y * T;
      if (s.glow) { s.glow.texture = s.spr.texture; s.glow.position.copyFrom(s.spr.position); s.glow.rotation = s.spr.rotation; s.glow.alpha = 0.8; }
    }
    const R = IVY.rain, land = R.air + R.down;
    for (const r of [...this.rain]) {
      r.t += dt;
      if (!r.hit && r.t >= land) {
        r.hit = true;
        if (P.alive && Math.hypot(P.x - r.x, P.y - r.y) <= R.r + 0.2) this.host.hurt(R.damage * this.scale.damage, r.x, r.y, 0);
        this.host.puff("PoisonSlimeExplosion", r.x, r.y, 20, 0.5);
        this.host.sfx("larvaHiveBossMortarProjectileImpact", r.x, r.y);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.hypot(i, j) <= R.r) this.host.slime(Math.floor(r.x) + i, Math.floor(r.y) + j, 6);
        // [data: SpawnOnDeath 3021, a quarter of the time, at most 15 within 8 tiles]
        if (Math.random() < R.blob && this.host.free(Math.floor(r.x), Math.floor(r.y)) && this.host.count("PoisonSlimeBlob", r.x, r.y, R.near) < R.blobs) this.host.spawn("PoisonSlimeBlob", r.x, r.y);
      }
      if (r.t >= land + 0.6) { r.warn.destroy(); r.blob.destroy(); this.rain.splice(this.rain.indexOf(r), 1); continue; }
      r.warn.visible = !r.hit;
      r.warn.texture = this.cell("MortarWarning.png", Math.min(7, Math.floor((r.t / land) * 8)), 8);
      r.warn.position.set(Math.round(r.x * T), Math.round(r.y * T)); r.warn.zIndex = -1e6;
      if (r.hit) {
        // [data: PoisonSplat.png, 4 x 3 pictures of 40]
        const i = Math.min(11, Math.floor((r.t - land) * 20)), t = this.host.tex("PoisonSplat.png");
        if (t) r.blob.texture = this.cut("PoisonSplat.png", i, (i % 4) * 40, Math.floor(i / 4) * 40, 40, 40);
        r.blob.position.set(Math.round(r.x * T), Math.round((r.y - 0.3) * T));
      } else {
        const up = r.t < 0.5, h = up ? r.t * 30 : r.t > R.air ? (1 - (r.t - R.air) / R.down) * 15 : 99;
        r.blob.visible = h < 20;
        r.blob.texture = this.cell("AcidProjectile.png", Math.floor(r.t * 30) % 4, 4);
        r.blob.position.set(Math.round((up ? this.x : r.x) * T), Math.round(((up ? this.y - 1 : r.y) - h) * T));
      }
      r.blob.zIndex = r.y * T + 1;
    }
  }
  private cut(file: string, i: number, x: number, y: number, w: number, h: number) {
    const k = `${file}#${i}`, was = this.sheets.get(k);
    if (was) return was;
    const t = this.host.tex(file)!, n = new Texture({ source: t.source, frame: new Rectangle(x, y, w, h) });
    this.sheets.set(k, n);
    return n;
  }
  private cell(file: string, i: number, n: number) {
    const t = this.host.tex(file);
    if (!t) return Texture.EMPTY;
    const w = Math.floor(t.width / n);
    return this.cut(file, i, i * w, 0, w, t.height);
  }
  protected drop() {
    for (const s of [...this.shots]) this.end(s);
    for (const r of this.rain) { r.warn.destroy(); r.blob.destroy(); }
    this.rain = [];
    if (this.state === "cast") this.state = "idle";
  }
  lights() {
    if (!this.near || !this.sprites.length) return [];
    const l: { x: number; y: number; h: number; r: number; s: number; c: [number, number, number] }[] = [{ x: this.x, y: this.y - 0.75, h: 1.5, r: 10, s: 0.65, c: this.look3.light! }];
    for (const s of this.shots) if (s.kind !== "bubble") l.push({ x: s.x, y: s.y, h: 0.5, r: 3, s: 0.8, c: [255, 163, 60] });
    return l;
  }
}

// ===== Omoroth the Sea Titan [data: OctopusBossEntity, OctopusTentacleEntity, OctopusBossProjectileEntity, its animation clips;
// decompiled: OctopusBossSystem, TeleportStateRequest, Fishing] =====
// It hides under the water until you fish it up with its bait at one of its five pools. It dives from pool to pool, sends out
// whirlwinds that fly off and come back, and raises tentacles around you.
export const OMOROTH = {
  hp: 90772, chest: 287, loot: 526, enrage: 0.5, calm: 0.8, regen: 0.2, leave: 22,
  rise: 1, dive: 1.333, under: 3, hop: [6, 10], hopFirst: 4,
  shot: { damage: 205, speed: 4, r: 0.4, life: 10, spread: 70, antic: 0.5, time: 3, end: 0.5, cd: [3, 1], every: [0.25, 0.15], mul: [0.9, 1.2] },
  arm: { cd: [6, 8], each: [3, 4], max: 15, from: [2, 7], reach: 20, hold: 3, hp: 688, life: 90, spawn: 1.2, antic: 0.6, hit: 0.1, next: [2, 3], near: 4, front: 1.5, half: 1, long: 1.5, damage: 248 },
};
export const OMOROTH_FILES = ["Octopus_boss_body.png", "omorothTentacle_attack.png", "omorothTentacle_attack_side.png", "omorothTentacle_attack_up.png", "omorothTentacle_idle.png", "omorothTentacle_idle_side.png", "omorothTentacle_idle_up.png", "omorothTentacle_spawn.png"];
// how fast a whirlwind goes, of its full speed, after a part of its life: out, then back [data: speedCurve1]
const WHIRL: [number, number][] = [[0, 0.5], [0.07, 1], [0.497, -0.014], [0.692, -1], [1, -0.8]];
export function whirlSpeed(t: number): number {
  for (let i = 1; i < WHIRL.length; i++) if (t <= WHIRL[i][0]) { const [a, u] = WHIRL[i - 1], [b, v] = WHIRL[i], k = (t - a) / (b - a); return u + (v - u) * k; }
  return WHIRL[WHIRL.length - 1][1];
}
type Whirl = { id: number; x: number; y: number; dx: number; dy: number; v: number; t: number };
type Arm = { x: number; y: number; t: number; age: number; hp: number; state: "spawn" | "idle" | "attack"; dir: [number, number]; cd: number; hit: boolean; flash: number; spr: Sprite };
export class Omoroth implements Boss {
  id = "omoroth"; name = "Omoroth the Sea Titan";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  here = false; // out of the water
  state: "rise" | "idle" | "shoot" | "raise" | "dive" | "enrage" = "idle";
  t = 0; whirls: Whirl[] = []; arms: Arm[] = [];
  private pools: { x: number; y: number }[]; private pool = 0;
  protected host: BossHost; protected scale: { hp: number; damage: number };
  private hopCd = 4; private shotCd = 3; private armCd = 6; private nextT = 0; private rest = new Rest(8); /* 3 + 5 */ private away = 10; private hurtT = 0; protected clock = 0; private ids = 0; private boomed = false;
  private frames = new Map<string, Texture>();
  constructor(host: BossHost, pools: { x: number; y: number }[], scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.pools = pools;
    this.x = pools[0].x; this.y = pools[0].y;
    this.max = Math.round(OMOROTH.hp * scale.hp);
    this.hp = saved?.hp ?? this.max;
    this.dead = !!saved?.dead;
    if (saved?.i) { this.here = true; this.pool = Math.min(pools.length - 1, saved.i - 1); this.place(); }
  }
  // is a hook there in one of its pools? [data: the pools catch it within half a tile; approximation: 1.5 tiles]
  poolAt(x: number, y: number) { return this.pools.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 1.5); }
  private place() { const p = this.pools[this.pool]; this.x = p.x + 0.5; this.y = p.y; } // [data: its middle is half a tile to the right]
  come(pool = 0) {
    if (this.here) return false;
    this.here = true; this.dead = false; this.dying = -1; this.enraged = false; this.hp = this.max; this.away = 10; this.boomed = false;
    this.pool = pool; this.place();
    this.hopCd = rnd(OMOROTH.hop[0], OMOROTH.hop[1]) + OMOROTH.hopFirst; this.shotCd = OMOROTH.shot.cd[0]; this.armCd = OMOROTH.arm.cd[0]; this.rest.busy();
    this.set("rise");
    this.splash();
    return true;
  }
  private set(s: Omoroth["state"]) { this.state = s; this.t = 0; }
  private splash() { this.host.sfx("omorothSplash", this.x, this.y); this.host.sfx("omorothSplash2", this.x, this.y); }
  private get gone() { return this.state === "dive" && this.t >= 1; }
  parts() {
    if (!this.near || !this.here || this.dying >= 0) return [];
    const p = this.arms.map((a) => ({ x: a.x, y: a.y - 0.6, r: 0.6 }));
    if (!this.gone) p.push({ x: this.x, y: this.y - 1, r: 2 });
    return p;
  }
  hit(dmg: number, x: number, y: number) {
    const a = this.arms.find((q) => q.x === x && q.y - 0.6 === y);
    if (a) {
      a.hp -= dmg; a.flash = 0.15;
      this.host.sfx("slimeHurt", a.x, a.y);
      if (a.hp <= 0) this.lose(a);
      return true;
    }
    if (!this.here || this.dying >= 0 || this.gone) return false;
    this.hp = Math.max(0, this.hp - dmg);
    this.rest.busy(); this.hurtT = 0.15;
    if (this.hp <= 0) {
      this.dying = 0; this.set("idle"); this.whirls = [];
      for (const q of [...this.arms]) this.lose(q);
    }
    return true;
  }
  protected lose(a: Arm) { this.host.puff("OmorothDeathFlesh", a.x, a.y, 5, 0.5); a.spr.destroy(); this.arms.splice(this.arms.indexOf(a), 1); }
  update(dt: number) {
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y), O = OMOROTH;
    this.near = dist < 45;
    if (!this.near) {
      this.clear(); this.fighting = false;
      // left alone it heals and sinks away again
      if (this.here && this.dying < 0) { this.hp = Math.min(this.max, this.hp + (this.max * O.regen * dt) / 5); if (this.hp >= this.max) this.here = false; }
      return;
    }
    this.clock += dt; this.hurtT -= dt;
    // [data: OctopusTeleportLocation's RippleCircle; approximation: how often]
    if (this.clock % 0.8 < dt) for (const p of this.pools) if (Math.hypot(p.x - P.x, p.y - P.y) < 20) this.host.ripple(p.x + 0.5, p.y - 0.5);
    if (!this.here) { this.fighting = false; if (this.sprites.length) this.clear(); return; }
    this.fighting = this.dying < 0 && P.alive && dist < O.leave;
    this.moveWhirls(dt, P); this.moveArms(dt, P);
    this.t += dt;
    if (this.dying >= 0) {
      this.dying += dt;
      if (this.dying >= 2.55 && !this.boomed) { this.boomed = true; this.host.puff("BossExplosionBlue", this.x, this.y, 10, 1.5); this.host.sfx("bossDeathAnticipation", this.x, this.y); }
      if (this.dying >= 3.15) {
        this.host.shake(0.5, 3);
        for (const p of ["OmorothDeathCarapace", "OmorothDeathFlesh"]) this.host.puff(p, this.x, this.y, 10, 1.5);
        this.host.sfx("slimeBigSplat", this.x, this.y);
        this.dead = true; this.here = false; this.dying = -1; this.clear();
        this.host.died(this);
        return;
      }
      this.draw();
      return;
    }
    if (!this.fighting) {
      this.away -= dt;
      if (this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * O.regen);
      if (this.hp >= this.max && this.away <= 0 && this.state === "idle") { this.set("dive"); this.splash(); this.away = -99; }
      if (this.state === "dive" && this.away < -50 && this.t >= O.dive) { this.here = false; this.clear(); return; }
    } else if (this.away > -50) { this.rest.busy(); this.away = 10; }
    const e = this.hp <= this.max * O.enrage ? true : this.hp >= this.max * O.calm ? false : this.enraged;
    if (e !== this.enraged) {
      this.enraged = e;
      if (e && this.state !== "dive") {
        if (this.state === "shoot") this.shotCd = O.shot.cd[1]; else if (this.state === "raise") this.armCd = rnd(O.arm.cd[0], O.arm.cd[1]); // what it broke off counts as done
        this.set("enrage"); this.host.sfx("omorothRage", this.x, this.y);
      }
    }
    const k = this.enraged ? 1 : 0, S = O.shot, A = O.arm;
    if (this.state !== "dive") { this.hopCd -= dt; if (this.state !== "shoot") this.shotCd -= dt; if (this.state !== "raise") this.armCd -= dt; }
    switch (this.state) {
      case "rise": if (this.t >= O.rise) this.set("idle"); break;
      case "enrage": if (this.t >= RAGE) this.set("idle"); break;
      case "idle":
        if (!this.fighting) break;
        if (this.hopCd <= 0 && this.pools.length > 1) { this.set("dive"); this.splash(); }
        else if (this.armCd <= 0 && dist < A.reach) { this.set("raise"); this.raise(P); }
        else if (this.shotCd <= 0) { this.set("shoot"); this.nextT = 0; this.host.sfx("omorothAttack", this.x, this.y); }
        break;
      case "shoot":
        this.nextT -= dt;
        if (this.t >= S.antic && this.t < S.antic + S.time && this.nextT <= 0) {
          this.nextT = S.every[k];
          const a = Math.atan2(P.y - this.y, P.x - this.x) + (rnd(-S.spread, S.spread) * Math.PI) / 180;
          this.whirls.push({ id: ++this.ids, x: this.x, y: this.y, dx: Math.cos(a), dy: Math.sin(a), v: S.speed * S.mul[k], t: 0 });
        }
        if (this.t >= S.antic + S.time + S.end) { this.shotCd = S.cd[k]; this.set("idle"); }
        break;
      case "raise": if (this.t >= A.hold) { this.armCd = rnd(A.cd[0], A.cd[1]); this.set("idle"); } break;
      case "dive":
        if (this.away > -50 && this.t >= O.under) {
          this.pool = (this.pool + 1 + Math.floor(Math.random() * (this.pools.length - 1))) % this.pools.length;
          this.place(); this.set("rise"); this.splash(); this.hopCd = rnd(O.hop[0], O.hop[1]);
        }
    }
    if (this.state === "rise" || (this.state === "dive" && this.t < 1)) this.host.loop("omorothwater", "OctopusBoss/WaterEffects", this.x, this.y + 0.5);
    this.draw();
  }
  // tentacles come up 2 to 7 tiles from you, on open ground or water, not on top of each other
  private raise(P: { x: number; y: number }) {
    const A = OMOROTH.arm;
    for (let i = 0; i < A.each[this.enraged ? 1 : 0] && this.arms.length < A.max; i++)
      for (let j = 0; j < 5; j++) {
        const r = rnd(A.from[0], A.from[1]), x = Math.floor(P.x + rnd(-1, 1) * r) + 0.5, y = Math.floor(P.y + rnd(-1, 1) * r) + 0.5;
        if (this.host.wall(Math.floor(x), Math.floor(y)) || this.arms.some((a) => Math.abs(a.x - x) <= 1 && Math.abs(a.y - y) <= 1)) continue;
        this.grow(x, y);
        break;
      }
  }
  grow(x: number, y: number) {
    const A = OMOROTH.arm, spr = new Sprite();
    this.host.layer.addChild(spr);
    this.arms.push({ x, y, t: 0, age: 0, hp: A.hp, state: "spawn", dir: [0, 1], cd: rnd(A.next[0], A.next[1]), hit: false, flash: 0, spr });
    this.wet(x, y);
  }
  private wet(x: number, y: number) { this.host.puff("WaterSplash", x, y, 20); this.host.puff("WaterSplashMist", x, y, 20); this.host.sfx("omorothArm", x, y); }
  protected moveArms(dt: number, P: { x: number; y: number; alive: boolean }) {
    const A = OMOROTH.arm, T = this.host.T;
    for (const a of [...this.arms]) {
      a.t += dt; a.age += dt; a.flash -= dt;
      if (a.age > A.life) { this.lose(a); continue; }
      const dx = P.x - a.x, dy = P.y - a.y;
      if (a.state === "spawn" && a.t >= A.spawn) { a.state = "idle"; a.t = 0; }
      if (a.state === "idle") {
        a.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy) || 1];
        if ((a.cd -= dt) <= 0 && P.alive && Math.hypot(dx, dy) < A.near) { a.state = "attack"; a.t = 0; a.hit = false; }
      } else if (a.state === "attack") {
        if (!a.hit && a.t >= A.antic) {
          a.hit = true;
          const hx = a.x + a.dir[0] * A.front, hy = a.y + a.dir[1] * A.front, along = Math.abs(a.dir[0] ? P.x - hx : P.y - hy), across = Math.abs(a.dir[0] ? P.y - hy : P.x - hx);
          if (P.alive && along <= A.long + 0.3 && across <= A.half + 0.3) this.host.hurt(A.damage * this.scale.damage, a.x, a.y, 3);
          // [data: hitTiles, 58800 damage: walls in the way break]
          for (let i = 1; i <= 2; i++) { const tx = Math.floor(a.x + a.dir[0] * i), ty = Math.floor(a.y + a.dir[1] * i); if (this.host.wall(tx, ty)) this.host.smash(tx, ty); }
          if (this.host.free(Math.floor(hx), Math.floor(hy))) this.host.puff("DirtImpact", a.x + a.dir[0] * 2, a.y + a.dir[1] * 2, 8); else this.wet(a.x + a.dir[0] * 2, a.y + a.dir[1] * 2);
        }
        if (a.t >= 0.95) { a.state = "idle"; a.t = 0; a.cd = rnd(A.next[0], A.next[1]); }
      }
      // [data: omorothTentacle: front, side and back sheets, 6 at rest at 10 a second, 10 to strike, 8 to come up]
      const s = a.spr, view = a.dir[0] ? "_side" : a.dir[1] < 0 ? "_up" : "";
      const set = (file: string, n: number, i: number, px: number, py: number) => { s.texture = this.cell(file, n, i); s.anchor.set(px, 1 - py); };
      if (a.state === "spawn") set("omorothTentacle_spawn.png", 8, Math.min(7, Math.floor(a.t * 6.7)), 0.353, 0.046);
      else if (a.state === "idle") set(`omorothTentacle_idle${view}.png`, 6, Math.floor(this.clock * 6 + a.x) % 6, view === "_side" ? 0.28 : 0.545, view === "_side" ? 0.064 : 0.109);
      else set(`omorothTentacle_attack${view}.png`, 10, a.t < A.antic ? Math.floor((a.t / A.antic) * 5) : Math.min(9, 5 + Math.floor((a.t - A.antic) / 0.07)), view === "_side" ? 0.435 : 0.545, view === "_side" ? 0.064 : view === "_up" ? 0.307 : 0.474);
      s.scale.x = a.state !== "spawn" && a.dir[0] < 0 ? -1 : 1;
      s.position.set(Math.round(a.x * T), Math.round((a.y - 0.3) * T)); s.zIndex = a.y * T;
      showHit(s, a.flash);
    }
  }
  private moveWhirls(dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = OMOROTH.shot;
    for (const w of [...this.whirls]) {
      w.t += dt;
      if (w.t >= S.life) { this.whirls.splice(this.whirls.indexOf(w), 1); continue; }
      const v = w.v * whirlSpeed(w.t / S.life);
      w.x += w.dx * v * dt; w.y += w.dy * v * dt;
      if (P.alive && Math.hypot(P.x - w.x, P.y - w.y) <= S.r + 0.3) this.host.hurt(S.damage * this.scale.damage, w.x, w.y, 0);
      this.host.loop(`omorothwind${w.id}`, "OctopusBossProjectile/Particles", w.x, w.y);
    }
  }
  private cell(file: string, n: number, i: number) {
    const k = `${file}#${i}`, was = this.frames.get(k), t = this.host.tex(file);
    if (was || !t) return was ?? Texture.EMPTY;
    const w = Math.floor(t.width / n), f = new Texture({ source: t.source, frame: new Rectangle(w * i, 0, w, t.height) });
    this.frames.set(k, f);
    return f;
  }
  // which of the body's 14 pictures shows and how far it has sunk, in tiles [data: the clips]
  private look(): [number, number] {
    const t = this.t;
    if (this.dying >= 0) return [0, 0];
    if (this.state === "rise") return [[11, 10, 9, 8, 7, 6, 5, 4, 3, 0][Math.min(9, Math.floor(t / 0.111))], t < 0.333 ? 5 - 7.5 * t : t < 1 ? 2.5 - ((t - 0.333) / 0.667) * 2.5 : 0];
    if (this.state === "dive") return t >= 1 ? [-1, 5] : [t < 0.167 ? 3 : t < 0.278 ? 4 : t < 0.333 ? 5 : t < 0.444 ? 6 : t < 0.556 ? 7 : t < 0.667 ? 8 : t < 0.778 ? 9 : t < 0.889 ? 10 : 11, t < 0.333 ? t * 2.083 : t < 0.667 ? 0.694 + (t - 0.333) * 5.418 : 2.5 + (t - 0.667) * 7.5];
    if (this.state === "shoot") return [12 + (Math.floor(t * 10) % 2), 0];
    const c = this.clock % 1.25;
    return [c < 0.5 ? 0 : c < 0.625 ? 1 : c < 1.125 ? 2 : 1, 0];
  }
  private draw() {
    const base = this.host.tex("Octopus_boss_body.png"), T = this.host.T;
    if (!base) return;
    if (!this.sprites.length) { const s = new Sprite(); s.anchor.set(0.5); this.host.layer.addChild(s); this.sprites = [s]; }
    const s = this.sprites[0], [i, down] = this.look(), k = `body${i}`;
    let f = this.frames.get(k);
    if (!f && i >= 0) { f = new Texture({ source: base.source, frame: new Rectangle((i % 4) * 90, Math.floor(i / 4) * 90, 90, 90) }); this.frames.set(k, f); }
    s.visible = i >= 0;
    if (f) s.texture = f;
    const d = this.dying, wob = this.state === "enrage" || (d >= 0 && d < 2.667) ? (Math.floor(this.t * 12) % 2 ? 0.95 : 1) : 1;
    s.scale.set(d > 2.667 ? 1.277 : wob, d > 2.667 ? 0.817 : wob);
    s.position.set(Math.round(this.x * T), Math.round((this.y - 1.75 + down) * T)); s.zIndex = this.y * T;
    s.tint = this.enraged ? 0xff7c7c : 0xffffff; showHit(s, this.hurtT); // [approximation: the slimes' enraged colour]
  }
  private clear() {
    for (const s of this.sprites) s.destroy();
    for (const a of this.arms) a.spr.destroy();
    this.sprites = []; this.arms = []; this.whirls = [];
  }
  // only its tentacles shine, pink and flickering; the body has no light of its own [data: OctopusTentacle PugCheapLight, LightFlickerEffect 0.6 to 1]
  lights() {
    if (!this.near || !this.here) return [];
    return this.arms.map((a) => ({ x: a.x, y: a.y - 0.25, h: 1.11, r: 2, s: 0.8 + 0.2 * Math.sin(this.clock * 9 + a.x * 5), c: [255, 150, 251] as [number, number, number] }));
  }
  hum(add: (sound: string, x: number, y: number) => void) { for (const w of this.whirls.slice(0, 4)) add("omorothWind", w.x, w.y); }
  save(): BossSave { return this.dead ? { dead: true } : { hp: this.hp, i: this.here ? this.pool + 1 : 0 }; }
}

// The same tentacles without him: they come up around you in the Sunken Sea now and then (see events.ts)
export class SeaArms extends Omoroth {
  constructor(host: BossHost, scale: { hp: number; damage: number }) { super(host, [{ x: 1e6, y: 1e6 }], scale); this.id = "seaarms"; this.name = "Tentacle"; }
  parts() { return this.arms.map((a) => ({ x: a.x, y: a.y - 0.6, r: 0.6 })); }
  update(dt: number) {
    const P = this.host.player();
    this.clock += dt;
    for (const a of [...this.arms]) if (Math.hypot(a.x - P.x, a.y - P.y) > 45) this.lose(a);
    this.near = this.here = this.arms.length > 0;
    this.moveArms(dt, P);
  }
}

// ===== Ra-Akar the Sand Titan [data: ScarabBossEntity, SandExplosionEntity, ScarabBossProjectileEntity, its animation clips;
// decompiled: ScarabBossSystem, ScarabBossAppearStateRequest] =====
// It comes up at a Thumper set down near its place. It screams bursts of sand out of the ground in patterns, spits balls of
// energy that turn after you, and digs itself in to charge around, turning all in its way to desert.
export const RAAKAR = {
  hp: 160799, chest: 286, loot: 607, enrage: 0.5, calm: 0.8, regen: 0.15, regenAfter: 10, leave: 30, lure: 10, wait: 3, rise: 1,
  burst: { cd: [2, 3], first: 0.5, down: 1, show: 0.2, r: 1.5, damage: 195 },
  ball: { cd: [4, 6], antic: 0.6, time: 3, end: 2, every: 0.5, damage: 248, speed: 10, life: 10, r: 0.4 },
  dig: { cd: [7, 9], bury: 1, up: 1, turns: [3, 5], wander: 10, speed: [8, 12], damage: 174, r: 2, sand: 4 },
};
export const RAAKAR_FILES = ["Scarab_boss.png", "Scarab_boss_butt.png", "Scarab_boss_blue_eyes.png", "Scarab_boss_blue_ball.png", "triangleProjectile_idle.png"];
// where and when the sand bursts, for one of its seven patterns: seconds from the start, and the place from it (or from you)
export type Burst = { at: number; x: number; y: number; you?: boolean; scarab?: boolean };
export function raakarBursts(kind: number, rand: () => number): Burst[] {
  const out: Burst[] = [], add = (at: number, deg: number, r: number, more: Partial<Burst> = {}) => { const a = (deg * Math.PI) / 180; out.push({ at, x: Math.sin(a) * r, y: -Math.cos(a) * r, ...more }); };
  if (kind < 2) {
    // rings one after another, outwards or inwards
    const rings = [[8, 5], [10, 8], [14, 11], [20, 14]];
    (kind ? rings.reverse() : rings).forEach(([n, r], i) => { for (let j = 0; j < n; j++) add(kind && i === 3 && j === 7 ? 4 : i, (j * 360) / n, r); }); // (inwards the last one comes by itself: 20 x (25/34)^3 is just under 8)
  } else if (kind < 4) {
    // an arm that turns once around
    const from = rand() * 360;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) add(i * 0.5, from + (kind === 3 ? -30 : 30) * i, 5 + j * 4);
  } else if (kind === 4) for (let i = 0; i < 6; i++) out.push({ at: i * 0.5, x: 0, y: 0, you: true });
  else if (kind === 5) for (let i = 0; i < 20; i++) add(i * 0.05, rand() * 360, 6 + rand() * 10);
  else for (let i = 0; i < 5; i++) add(0, rand() * 360, 6 + rand() * 3, { scarab: true });
  return out;
}
const SCREAM = [8, 9, 9, 9, 10, 11, 12, 11, 12, 11, 12, 11, 12, 11, 12, 11, 12, 11, 24, 25, 13];
export class Raakar implements Boss {
  id = "raakar"; name = "Ra-Akar the Sand Titan";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  here = false;
  state: "wait" | "rise" | "idle" | "scream" | "spit" | "bury" | "dig" | "up" | "enrage" | "leave" = "idle";
  t = 0; sand: { id: number; x: number; y: number; t: number; hit: boolean; scarab: boolean }[] = []; balls: { x: number; y: number; t: number; spr: Sprite; glow: Sprite }[] = [];
  private plan: Burst[] = []; private lastAt = 0; private count = 2; private turns = 0; private to = { x: 0, y: 0 };
  private host: BossHost; private scale: { hp: number; damage: number }; private home: { x: number; y: number };
  private burstCd = 1; private ballCd = 4; private digCd = 7; private nextT = 0; private quiet = 0; private rest = new Rest(3 + RAAKAR.regenAfter); private hurtT = 0; private clock = 0; private ids = 0; private boomed = false; private digT = 0;
  private frames = new Map<string, Texture>();
  constructor(host: BossHost, home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.home = home;
    this.x = saved?.x ?? home.x; this.y = saved?.y ?? home.y;
    this.max = Math.round(RAAKAR.hp * scale.hp);
    this.hp = saved?.hp ?? this.max;
    this.here = !!saved?.i;
    this.dead = !!saved?.dead;
  }
  // a Thumper stands there: in 3 seconds it comes up under it
  come(at: { x: number; y: number }) {
    if (this.here) return false;
    this.here = true; this.dead = false; this.dying = -1; this.enraged = false; this.hp = this.max; this.boomed = false;
    this.x = at.x; this.y = at.y; this.count = 2; this.quiet = 0; this.rest.busy();
    this.burstCd = 1; this.ballCd = RAAKAR.ball.cd[0]; this.digCd = RAAKAR.dig.cd[0];
    this.set("wait");
    return true;
  }
  private set(s: Raakar["state"]) { this.state = s; this.t = 0; }
  private get mid() { return { x: this.x + 0.5, y: this.y }; } // [data: its middle is half a tile to the right]
  parts() {
    if (!this.near || !this.here || this.dying >= 0 || this.state === "wait") return [];
    return [{ x: this.mid.x, y: this.y - 0.8, r: this.state === "dig" ? 1.8 : 2.6 }];
  }
  hit(dmg: number) {
    if (!this.here || this.dying >= 0 || this.state === "wait") return false;
    this.hp = Math.max(0, this.hp - dmg);
    this.quiet = 0; this.rest.busy(); this.hurtT = 0.15;
    if (this.hp <= 0) { this.dying = 0; this.set("idle"); this.plan = []; this.sand = []; for (const b of [...this.balls]) this.drop(b); }
    else this.host.sfx("raakarHurt", this.mid.x, this.y);
    return true;
  }
  private drop(b: Raakar["balls"][number]) { b.spr.destroy(); b.glow.destroy(); this.balls.splice(this.balls.indexOf(b), 1); }
  update(dt: number) {
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y), R = RAAKAR;
    this.near = dist < 45;
    if (!this.near) {
      this.clear(); this.fighting = false;
      if (this.here && this.dying < 0) { this.hp = Math.min(this.max, this.hp + (this.max * R.regen * dt) / 5); if (this.hp >= this.max) this.here = false; }
      return;
    }
    this.clock += dt; this.hurtT -= dt;
    if (!this.here) { this.fighting = false; if (this.sprites.length) this.clear(); return; }
    this.moveSand(dt, P); this.moveBalls(dt, P);
    this.t += dt;
    if (this.state === "wait") {
      if (this.t < R.wait) return;
      // the Thumper goes under with it
      this.host.smash(Math.floor(this.x), Math.floor(this.y));
      this.set("rise"); this.burstOut();
    }
    const M = this.mid;
    if (this.dying >= 0) {
      this.fighting = false; this.dying += dt;
      if (this.dying >= 2.55 && !this.boomed) { this.boomed = true; this.host.puff("BossExplosionBlue", M.x, M.y, 10, 1.4); this.host.sfx("bossDeathAnticipation", M.x, M.y); }
      if (this.dying >= 3.15) {
        this.host.shake(0.5, 3);
        for (const p of ["RaAkarDeathGreen", "RaAkarDeathOrange"]) this.host.puff(p, M.x, M.y, 15, 1.4);
        this.host.sfx("slimeBigSplat", M.x, M.y);
        this.dead = true; this.here = false; this.dying = -1; this.clear();
        this.host.died(this);
        return;
      }
      this.draw();
      return;
    }
    this.fighting = P.alive && dist < R.leave;
    this.quiet += dt;
    if (this.fighting) this.rest.busy(); else if (this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * R.regen);
    if (this.enraged && this.hp >= this.max * R.calm) this.enraged = false;
    // (its digging comes first: it only gets enraged once it is up again) [decompiled: StateRequestSystem's order]
    else if (!this.enraged && this.hp <= this.max * R.enrage && !["bury", "dig", "up"].includes(this.state)) {
      this.enraged = true;
      if (this.state === "scream") this.burstCd = rnd(R.burst.cd[0], R.burst.cd[1]) / 2; else if (this.state === "spit") this.ballCd = rnd(R.ball.cd[0], R.ball.cd[1]); // what it broke off counts as done
      this.plan = []; this.set("enrage"); this.host.sfx("raakarRage", M.x, M.y);
    }
    const D = R.dig, B = R.ball, k = this.enraged ? 1 : 0;
    if (this.state !== "scream") this.burstCd -= dt;
    if (this.state !== "spit") this.ballCd -= dt;
    this.digCd -= dt;
    switch (this.state) {
      case "rise": if (this.t >= R.rise) this.set("idle"); break;
      case "enrage": if (this.t >= RAGE) this.set("idle"); break; // [data: duration 2; its clip is a little longer]
      case "idle":
        // nobody left to fight and well again: it goes back down
        if (!this.fighting) { if (this.quiet > R.regenAfter && this.hp >= this.max) { this.set("leave"); this.burstOut(); } break; }
        if (this.digCd <= 0) { this.set("bury"); this.digT = 0; }
        else if (this.ballCd <= 0) { this.set("spit"); this.nextT = 0; this.host.sfx("raakarBuild", M.x, M.y); this.host.sfx("raakarScream", M.x, M.y); }
        else if (this.burstCd <= 0) {
          // [decompiled: every 5th time, every 3rd when enraged, bomb scarabs come out of the sand]
          this.count++;
          this.plan = raakarBursts(this.count % (this.enraged ? 3 : 5) === 0 ? 6 : Math.floor(Math.random() * 6), Math.random);
          this.set("scream"); this.lastAt = 0; this.host.sfx(this.enraged ? "raakarRage" : "raakarScream", M.x, M.y);
        }
        break;
      case "scream":
        while (this.plan.length && this.plan[0].at <= this.t) {
          const b = this.plan.shift()!, from = b.you ? P : M;
          this.sand.push({ id: ++this.ids, x: Math.floor(from.x + b.x) + 0.5, y: Math.floor(from.y + b.y) + 0.5, t: 0, hit: false, scarab: !!b.scarab });
        }
        // a second after the last one; half the wait when enraged [decompiled: ShootMortarProjectileStateSystem]
        if (this.plan.length) this.lastAt = this.t;
        else if (this.t >= this.lastAt + 1) { this.burstCd = rnd(R.burst.cd[0], R.burst.cd[1]) / (this.enraged ? 2 : 1); this.set("idle"); }
        break;
      case "spit":
        this.nextT -= dt;
        if (this.t >= B.antic && this.t < B.antic + B.time && this.nextT <= 0) {
          this.nextT = B.every;
          const spr = new Sprite(), glow = new Sprite();
          spr.anchor.set(0.533, 0.5); glow.anchor.set(0.533, 0.5); glow.blendMode = "add";
          this.host.layer.addChild(spr); this.host.glow.addChild(glow);
          this.balls.push({ x: this.x + 0.5, y: this.y + 2, t: 0, spr, glow });
        }
        if (this.t >= B.antic + B.time + (this.enraged ? 0 : B.end)) { this.ballCd = rnd(B.cd[0], B.cd[1]); this.set("idle"); }
        break;
      case "bury":
        this.digging(dt);
        if (this.t >= D.bury) { this.set("dig"); this.turns = D.turns[0] + Math.floor(Math.random() * (D.turns[1] - D.turns[0] + 1)); this.to = { x: this.x, y: this.y }; }
        break;
      case "dig": {
        this.digging(dt);
        const dx = this.to.x - this.x, dy = this.to.y - this.y, d = Math.hypot(dx, dy);
        if (d < 1) {
          if (this.turns-- < 0) { this.set("up"); this.burstOut(); break; }
          this.to = { x: this.home.x + rnd(-D.wander, D.wander), y: this.home.y + rnd(-D.wander, D.wander) };
          break;
        }
        const v = Math.min(d, D.speed[k] * dt);
        this.x += (dx / d) * v; this.y += (dy / d) * v;
        const cx = this.x + 0.5, cy = this.y - 1, tx = Math.floor(cx), ty = Math.floor(cy);
        for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if ((tx + i + 0.5 - cx) ** 2 + (ty + j + 0.5 - cy) ** 2 <= D.sand ** 2) this.host.sand(tx + i, ty + j);
        if (P.alive && Math.hypot(P.x - cx, P.y - cy) <= D.r + 0.3) this.host.hurt(D.damage * this.scale.damage, cx, cy, 2);
        break;
      }
      case "up": if (this.t >= D.up) { this.digCd = rnd(D.cd[0], D.cd[1]); this.set("idle"); } break;
      case "leave": if (this.t >= 0.667) { this.here = false; this.clear(); return; }
    }
    this.draw();
  }
  private burstOut() { this.host.puff("ScarabBoss/SandExplosion", this.mid.x, this.y, 0); this.host.sfx("raakarBurst", this.mid.x, this.y); this.host.shake(0.3, 1.5); }
  private digging(dt: number) {
    this.host.loop("raakarsand", "ScarabBoss/SandEffects", this.mid.x, this.y);
    if ((this.digT -= dt) <= 0) { this.digT = 0.0833; if (this.state === "bury") this.host.sfx("raakarStep", this.mid.x, this.y); }
  }
  private moveSand(dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = RAAKAR.burst;
    for (const s of [...this.sand]) {
      s.t += dt;
      if (s.t < S.down) { this.host.loop(`raakarwarn${s.id}`, "SandExplosionAnticipation/SandExplosionAnticipation", s.x, s.y); continue; }
      if (!s.hit) {
        s.hit = true;
        this.host.puff("SandExplosion/SandExplosionParticles", s.x, s.y, 0);
        this.host.sfx("raakarSand", s.x, s.y);
        if (P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= S.r + 0.2) this.host.hurt(S.damage * this.scale.damage, s.x, s.y, 0);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (this.host.wall(Math.floor(s.x) + i, Math.floor(s.y) + j)) this.host.smash(Math.floor(s.x) + i, Math.floor(s.y) + j);
        if (s.scarab && this.host.count("BombScarab", s.x, s.y, 10) < 10) this.host.spawn("BombScarab", s.x, s.y);
      }
      if (s.t > S.down + S.show) this.sand.splice(this.sand.indexOf(s), 1);
    }
  }
  private moveBalls(dt: number, P: { x: number; y: number; alive: boolean }) {
    const B = RAAKAR.ball, T = this.host.T;
    for (const b of [...this.balls]) {
      b.t += dt;
      // slow at first, faster all the way [data: speedCurve1 is a straight line over its 10 s]
      const dx = P.x - b.x, dy = P.y - b.y, d = Math.max(0.01, Math.hypot(dx, dy)), v = B.speed * (b.t / B.life);
      b.x += (dx / d) * v * dt; b.y += (dy / d) * v * dt;
      const hit = P.alive && d <= B.r + 0.3;
      if (hit) this.host.hurt(B.damage * this.scale.damage, b.x, b.y, 0);
      if (hit || b.t >= B.life || this.host.wall(Math.floor(b.x), Math.floor(b.y))) { this.host.puff("SmallEnergyExplosion", b.x, b.y, 10, 0.5); this.drop(b); continue; }
      for (const s of [b.spr, b.glow]) { s.texture = this.cell("triangleProjectile_idle.png", 15, 14, 6, Math.floor(b.t * 11) % 6); s.rotation = Math.atan2(dy, dx); s.position.set(Math.round(b.x * T), Math.round((b.y - 0.5) * T)); }
      b.spr.zIndex = b.y * T;
    }
  }
  private cell(file: string, w: number, h: number, row: number, i: number) {
    const k = `${file}#${i}`, was = this.frames.get(k), t = this.host.tex(file);
    if (was || !t || i < 0) return was ?? Texture.EMPTY;
    const f = new Texture({ source: t.source, frame: new Rectangle((i % row) * w, Math.floor(i / row) * h, w, h) });
    this.frames.set(k, f);
    return f;
  }
  // its body's picture, its tail's, and how high the tail is above its middle, in tiles [data: the clips]
  private look(): [number, number, number] {
    const t = this.t, at = (f: number[]) => f[Math.min(f.length - 1, Math.floor(t * 12))];
    if (this.dying >= 0) return [11, 1, 1.625];
    switch (this.state) {
      case "rise": return t < 0.417 ? [-1, 4, -2.75 + t * 6.6] : ([[21, 4, 0], [20, 3, 0.125], [19, 2, 0.69], [22, 0, 1.06], [23, 1, 1.75], [0, 0, 1.625]] as [number, number, number][])[Math.min(5, Math.floor((t - 0.417) * 12))];
      case "up": return ([[21, 4, 0], [20, 3, 0.125], [19, 2, 0.69], [22, 0, 1.06], [23, 1, 1.75], [0, 0, 1.625]] as [number, number, number][])[Math.min(5, Math.floor(t * 12))];
      case "bury": case "leave": return ([[14, 1, 1.69], [15, 0, 1.625], [16, 0, 1.625], [17, 0, 1.19], [18, 0, 1.06], [19, 2, 0.69], [20, 3, 0.126], [21, 4, 0.06]] as [number, number, number][])[Math.min(7, Math.floor(t * 12))];
      case "dig": return [21, 4, 0.06];
      case "scream": return [t < 1.5 && t > 0.33 && this.plan.length ? 11 + (Math.floor(t * 12) % 2) : at(SCREAM), t < 0.333 ? 0 : 1, 1.7];
      case "enrage": return [t < 0.083 ? 8 : t < 0.333 ? 9 : t < 0.417 ? 10 : t < 2 ? 11 + (Math.floor(t * 12) % 2) : 13, t < 0.333 ? 0 : 1, 1.7];
      case "spit": return [t < 0.083 ? 8 : t < 0.583 ? 9 : t < 0.667 ? 10 : t < 3.583 ? 11 + (Math.floor(t * 12) % 2) : t < 3.667 ? 24 : t < 3.75 ? 25 : 13, t < 0.583 ? 0 : 1, 1.7];
    }
    const c = this.clock % 0.667;
    return [Math.min(7, Math.floor(c * 12)), c < 0.333 ? 0 : 1, 1.625];
  }
  private draw() {
    const T = this.host.T;
    if (!this.host.tex("Scarab_boss.png")) return;
    if (!this.sprites.length) {
      this.sprites = Array.from({ length: 4 }, () => new Sprite());
      this.sprites.forEach((s, i) => { s.anchor.set(0.5); (i < 2 ? this.host.layer : this.host.glow).addChild(s); });
    }
    const [i, butt, high] = this.look(), [body, tail, eyes, ball] = this.sprites, X = Math.round((this.x + 0.5) * T), Y = Math.round((this.y - 0.375) * T);
    const d = this.dying, wob = this.state === "enrage" || (d >= 0 && d < 2.667) ? (Math.floor(this.t * 12) % 2 ? 0.95 : 1) : 1, sx = d > 2.667 ? 1.277 : wob, sy = d > 2.667 ? 0.817 : wob;
    body.texture = this.cell("Scarab_boss.png", 144, 128, 4, i); body.position.set(X, Y); body.zIndex = this.y * T;
    tail.texture = this.cell("Scarab_boss_butt.png", 90, 73, 5, butt); tail.position.set(X - 1, Math.round(Y - high * T * sy)); tail.zIndex = this.y * T - 0.5;
    for (const s of [body, tail]) { s.scale.set(sx, sy); s.tint = this.enraged ? 0xff7c7c : 0xffffff; showHit(s, this.hurtT); }
    // the energy it gathers before it spits
    const t = this.t, on = this.state === "spit" && d < 0 && t < 3.583, spin = Math.floor(t * 12);
    eyes.visible = on; ball.visible = on && t >= 0.583;
    if (on) { eyes.texture = this.cell("Scarab_boss_blue_eyes.png", 32, 34, 5, t < 0.083 ? 0 : t < 0.583 ? 1 : t < 0.667 ? 2 : 3 + (spin % 2)); eyes.position.set(X, Y + 30); }
    if (ball.visible) { ball.texture = this.cell("Scarab_boss_blue_ball.png", 32, 34, 7, t < 0.833 ? Math.floor((t - 0.583) * 12) : t > 3.417 ? 1 : 3 + (spin % 4)); ball.position.set(X, Y + 30); }
  }
  lights() {
    if (!this.near || !this.here || !this.sprites.length) return [];
    const l: { x: number; y: number; h: number; r: number; s: number; c: [number, number, number] }[] = [{ x: this.mid.x, y: this.y, h: 1, r: 10, s: 0.65, c: [255, 183, 129] }];
    for (const b of this.balls) l.push({ x: b.x, y: b.y, h: 0.5, r: 3, s: 0.7, c: [120, 200, 255] });
    return l;
  }
  private clear() {
    for (const s of this.sprites) s.destroy();
    for (const b of [...this.balls]) this.drop(b);
    this.sprites = []; this.sand = []; this.plan = [];
    if (this.here && this.dying < 0 && this.state !== "wait") this.set("idle");
  }
  hum(add: (sound: string, x: number, y: number) => void) { if (this.near && this.here && (this.state === "dig" || this.state === "bury")) add("raakarDig", this.mid.x, this.y); }
  save(): BossSave { return this.dead ? { dead: true } : { hp: this.hp, x: this.x, y: this.y, i: this.here ? 1 : 0 }; }
}

// ===== Ghorm the Devourer [data: BossLarvaEntity, BossLarva.prefab; decompiled: SnakeBossMovementSystem] =====
export const GHORM = {
  hp: 8061, regen: 0.02, // 2% every 5 s, in a fight too
  damage: 86, reach: 3, again: [1, 1.25], push: 2.5,
  speed: 60, damping: 10, turn: 3,
  enrage: 0.8, calm: 0.95, enragedMul: 1.5, tint: 0xcf6161,
  fightAt: 15, near: 45, loot: 22, chest: 172, lootAfter: 3.2,
  // the five pieces after the head
  body: ["medium", "big", "big", "medium", "tail"] as const,
};
// The ring it roams [data: roamDistance 200, roamDeviation 10]: points every 10 to 15 degrees up to 345,
// by turns nearer and farther than 200
export function ghormRing(rand: () => number, radius = 200, dev = 10): { x: number; y: number }[] {
  const from = rand() * Math.PI * 2, out: { x: number; y: number }[] = [];
  for (let a = 0, inner = false; a <= 345; a += 10 + rand() * 5, inner = !inner) {
    const r = out.length ? (inner ? radius - rand() * dev : radius + rand() * dev) : radius - dev + rand() * 2 * dev;
    const t = from + (a * Math.PI) / 180;
    out.push({ x: Math.cos(t) * r, y: Math.sin(t) * r });
  }
  return out;
}
// Which of the 12 pictures a heading shows: 0 down, 3 right, 6 up, 9 left. It only changes once the
// heading is within 14.5 degrees of another one's middle.
export function ghormLook(angle: number, now: number): number {
  const deg = ((angle * 180) / Math.PI + 720) % 360, k = Math.round(deg / 30) % 12;
  const off = Math.abs(((deg - k * 30 + 540) % 360) - 180);
  return off <= 14.5 ? k : now;
}
// frame and mirroring by look [data: BossLarva.prefab animation frames]: D DR DRR R URR UR U UL ULL L DLL DL
type Look = [number, 1 | -1];
const HEAD: (Look | null)[] = [[0, 1], [1, 1], [2, 1], [3, 1], [5, -1], [4, -1], null, [4, 1], [5, 1], [3, -1], [2, -1], [1, -1]];
const BODY: Look[] = [[0, 1], [1, 1], [2, 1], [3, 1], [2, -1], [1, -1], [0, 1], [1, 1], [2, 1], [3, -1], [2, -1], [1, -1]];
// (the tail seen from the front is a small body piece)
const TAIL: Look[] = [[0, 1], [1, 1], [4, 1], [3, -1], [2, -1], [1, -1], [0, 1], [1, 1], [2, 1], [3, 1], [4, -1], [1, -1]];
const TAIL_AS_BODY = new Set([0, 1, 11]);
const LEGS = ["D", "DR", "DRR", "R", "URR", "UR", "U", "UR", "URR", "R", "DRR", "DR"];
export const GHORM_FILES = [
  ...["bigBody", "mediumBody", "smallBody", "head", "head_crystal", "tail"].map((n) => `boss_larva_${n}.png`),
  ...["D", "DR", "DRR", "R", "URR", "UR", "U"].map((n) => `boss_larva_legs${n}.png`),
];

export class Ghorm implements Boss {
  id = "ghorm"; name = "Ghorm the Devourer";
  hp: number; max: number; damage: number;
  x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  sprites: Sprite[] = [];
  shadows: Boss["shadows"] = [];
  ring: { x: number; y: number }[];
  at = 0; // the ring point it heads for
  heading: number; // radians, 0 = down the screen, turning toward the right
  segs: { x: number; y: number; a: number; look: number; cd: number }[];
  private vx = 0; private vy = 0;
  private from: number; private turnT = 0;
  private goal: { x: number; y: number };
  private combat = false; private pivot = { x: 0, y: 0 }; private side = 1; private tracking = false;
  private trail: { x: number; y: number }[] = [];
  private t = 0; private lookT = 0; private shakeT = 0; private healT = 0; private rageT = 0; private rubble = 0; private rubbleT = 0;
  private lastTile = "";
  private host: BossHost;
  constructor(host: BossHost, ring: { x: number; y: number }[], start: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host;
    this.ring = ring;
    this.max = Math.round(GHORM.hp * scale.hp);
    this.damage = GHORM.damage * scale.damage;
    this.hp = saved?.hp ?? this.max;
    this.x = saved?.x ?? start.x; this.y = saved?.y ?? start.y;
    this.dead = !!saved?.dead;
    // it starts for the point after the nearest one
    if (saved?.i !== undefined) this.at = saved.i % ring.length;
    else {
      let best = Infinity;
      ring.forEach((p, i) => { const d = Math.hypot(p.x - this.x, p.y - this.y); if (d < best) { best = d; this.at = (i + 1) % ring.length; } });
    }
    this.goal = ring[this.at];
    this.heading = this.from = this.toward(this.goal);
    this.segs = Array.from({ length: 1 + GHORM.body.length }, () => ({ x: this.x, y: this.y, a: this.heading, look: ghormLook(this.heading, 0), cd: rnd(0, 1) }));
    this.lay();
  }
  // called back by its idol
  revive(at: { x: number; y: number }) {
    this.dead = this.enraged = this.combat = false; this.dying = -1; this.hp = this.max;
    this.x = at.x; this.y = at.y;
    let best = Infinity;
    this.ring.forEach((p, i) => { const d = Math.hypot(p.x - at.x, p.y - at.y); if (d < best) { best = d; this.at = (i + 1) % this.ring.length; } });
    this.aim(this.ring[this.at]);
    this.lay();
  }
  private toward(p: { x: number; y: number }) { return Math.atan2(p.x - this.x, p.y - this.y); }
  // the body laid out straight behind the head
  private lay() {
    this.trail = [];
    for (let d = 0; d <= 24; d += 0.5) this.trail.push({ x: this.x - Math.sin(this.heading) * d, y: this.y - Math.cos(this.heading) * d });
    this.follow();
  }
  // each piece sits on the head's path, 1 to 2.6 tiles behind the last, stretching and closing up in waves
  private follow() {
    const h = this.segs[0];
    h.x = this.x; h.y = this.y; h.a = this.heading;
    let want = 0;
    for (let i = 1; i < this.segs.length; i++) {
      const p = this.segs[i - 1], s = this.segs[i];
      want += 1 + 1.6 * Math.abs(Math.sin(p.a)) + 0.8 * Math.max(0, Math.sin(this.t * 10 - i * 2.5)) * 0.5;
      let left = want, px = this.x, py = this.y;
      for (const q of this.trail) {
        const d = Math.hypot(q.x - px, q.y - py);
        if (d >= left && d > 0) { s.x = lerp(px, q.x, left / d); s.y = lerp(py, q.y, left / d); break; }
        left -= d; px = q.x; py = q.y; s.x = px; s.y = py;
      }
      const dx = p.x - s.x, dy = p.y - s.y;
      if (Math.hypot(dx, dy) > 0.05) s.a = Math.atan2(dx, dy);
    }
  }
  parts() { return this.near && this.dying < 0 ? this.segs.map((s) => ({ x: s.x, y: s.y - 1, r: 1.6 })) : []; }
  hit(dmg: number) {
    this.hp = Math.max(0, this.hp - dmg);
    this.fighting = true;
    this.host.sfx(this.hp > 0 ? "bossLarvaTakeDamage" : "bossLarvaDeath", this.x, this.y);
    if (this.hp <= 0) {
      this.dying = 0;
      for (const s of this.segs) this.host.puff("BossExplosionRed", s.x, s.y, 10, 2);
      this.host.sfx("bossDeathAnticipation", this.x, this.y);
    }
    return true;
  }
  private aim(goal: { x: number; y: number }) { this.goal = goal; this.from = this.heading; this.turnT = 0; }
  private chooseAttack(p: { x: number; y: number }) {
    const d = Math.hypot(p.x - this.x, p.y - this.y);
    this.tracking = d > 12 && Math.hypot(p.x - this.pivot.x, p.y - this.pivot.y) < 30;
    if (this.tracking) this.aim(this.through(p));
    else {
      this.side = -this.side;
      this.aim({ x: this.pivot.x + this.side * rnd(15, 20), y: this.pivot.y + rnd(-10, 10) });
    }
  }
  // past you, at least 20 tiles ahead
  private through(p: { x: number; y: number }) {
    const d = Math.max(0.01, Math.hypot(p.x - this.x, p.y - this.y)), k = Math.max(20, d) / d;
    return { x: this.x + (p.x - this.x) * k, y: this.y + (p.y - this.y) * k };
  }
  update(dt: number) {
    if (this.dead) return;
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y);
    this.near = dist < GHORM.near;
    this.t += dt;
    if (this.dying >= 0) return this.die(dt);
    const mul = this.enraged ? GHORM.enragedMul : 1;
    if (!this.near && !this.enraged) {
      // out of sight it just goes round [ours: it leaves no tunnel where nobody is, so far-off parts of the
      // world needn't be made; the game digs all the way round]
      const g = this.ring[this.at], d = Math.hypot(g.x - this.x, g.y - this.y);
      if (d < 5) { this.at = (this.at + 1) % this.ring.length; this.aim(this.ring[this.at]); }
      const step = Math.min(d, (GHORM.speed / GHORM.damping) * dt);
      this.heading = this.toward(g);
      this.x += Math.sin(this.heading) * step; this.y += Math.cos(this.heading) * step;
      this.from = this.heading; this.goal = g; this.combat = false; this.fighting = false;
      this.heal(dt);
      this.lay();
      this.clear();
      return;
    }
    // ----- where to -----
    const fight = P.alive && (dist < GHORM.fightAt || this.enraged);
    if (fight !== this.combat) {
      this.combat = fight;
      if (fight) {
        // it fights around the nearest point of its way round
        const a = this.ring[(this.at + this.ring.length - 1) % this.ring.length], b = this.ring[this.at];
        const lx = b.x - a.x, ly = b.y - a.y, k = Math.max(0, Math.min(1, ((this.x - a.x) * lx + (this.y - a.y) * ly) / (lx * lx + ly * ly || 1)));
        this.pivot = { x: a.x + lx * k, y: a.y + ly * k };
        if (Math.hypot(this.pivot.x - this.x, this.pivot.y - this.y) > 30) this.pivot = { x: this.x, y: this.y };
        this.chooseAttack(P);
      } else this.aim(this.ring[this.at]);
    }
    const toGoal = Math.hypot(this.goal.x - this.x, this.goal.y - this.y);
    if (this.combat) {
      this.fighting = true;
      if (toGoal < 5 || this.turnT >= GHORM.turn) this.chooseAttack(P);
      else if (this.tracking && dist > 8 && Math.abs(wrap(this.toward(P) - this.heading)) < (70 * Math.PI) / 180 && Math.hypot(P.x - this.pivot.x, P.y - this.pivot.y) < 30)
        this.goal = this.through(P);
    } else if (toGoal < 5) { this.at = (this.at + 1) % this.ring.length; this.aim(this.ring[this.at]); }
    if (!this.combat && dist > 30) this.fighting = false;
    // ----- turning and moving -----
    // (while it gets enraged its head only slides on, digs nothing and hits nothing; the rest of it still does) [decompiled:
    // SnakeMovementStateSystem works in its own state only, and each segment has its own]
    const held = (this.rageT -= dt) > 0;
    if (!held) {
      this.turnT += dt * mul;
      this.heading = wrap(this.from + wrap(this.toward(this.goal) - this.from) * Math.min(1, this.turnT / GHORM.turn));
      this.vx += Math.sin(this.heading) * GHORM.speed * dt * mul; this.vy += Math.cos(this.heading) * GHORM.speed * dt * mul;
    }
    const slow = Math.max(0, 1 - GHORM.damping * dt);
    this.vx *= slow; this.vy *= slow;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (Math.hypot(this.x - this.trail[0].x, this.y - this.trail[0].y) >= 0.5) { this.trail.unshift({ x: this.x, y: this.y }); this.trail.length = Math.min(this.trail.length, 60); }
    this.follow();
    if (!held) this.dig();
    // ----- what it touches -----
    for (const s of this.segs) {
      s.cd -= dt;
      if (s.cd > 0 || (held && s === this.segs[0])) continue;
      s.cd = rnd(GHORM.again[0], GHORM.again[1]);
      if (P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= GHORM.reach) this.host.hurt(this.damage, s.x, s.y, GHORM.push);
      this.host.hurtEnemies(s.x, s.y, GHORM.reach, this.damage);
    }
    // ----- mood -----
    if (!this.enraged && this.hp <= this.max * GHORM.enrage) { this.enraged = true; this.rageT = RAGE; this.host.sfx("ghormEnrage", this.x, this.y); }
    else if (this.enraged && this.hp >= this.max * GHORM.calm) this.enraged = false;
    this.heal(dt);
    if ((this.shakeT -= dt) <= 0) { this.shakeT = 0.15; if (dist < 25) this.host.shake(0.2, 2.5 * (1 - dist / 25) * 0.5); }
    if ((this.rubbleT -= dt) <= 0) { this.rubbleT = 1.5; this.host.sfx(this.rubble++ % 2 ? "ghormRubble2" : "ghormRubble1", this.x, this.y); }
    this.draw(dt);
  }
  private heal(dt: number) {
    if ((this.healT += dt) < 5) return;
    this.healT = 0;
    if (this.hp < this.max) this.hp = Math.min(this.max, this.hp + this.max * GHORM.regen);
  }
  // It eats its way through: a line of tiles 3 ahead (3.33 to each side) and one 4 ahead (1.33 to each side)
  // turn to dug-up, slimy ground [data: chances 0.8 and 0.5]
  private dig() {
    const tile = `${Math.round(this.x * 2)},${Math.round(this.y * 2)}`;
    if (tile === this.lastTile) return;
    this.lastTile = tile;
    const sx = Math.sin(this.heading), sy = Math.cos(this.heading), seen = new Set<string>();
    for (const [ahead, half] of [[3, 3.33], [4, 1.33]])
      for (let s = -half; s <= half; s += 0.37) {
        const tx = Math.floor(this.x + sx * ahead + sy * s), ty = Math.floor(this.y + sy * ahead - sx * s), k = `${tx},${ty}`;
        if (seen.has(k)) continue;
        seen.add(k);
        this.host.smash(tx, ty);
        this.host.ground(tx, ty, 0.8, 0.5);
      }
  }
  private die(dt: number) {
    const before = this.dying;
    this.dying += dt;
    // [guess: the pieces burst just before the loot drops; the clip's event time wasn't read]
    if (before < GHORM.lootAfter - 0.2 && this.dying >= GHORM.lootAfter - 0.2) {
      this.host.shake(0.5, 3);
      for (const s of this.segs) { this.host.puff("GhormDeathCarapace", s.x, s.y, 10, 2); this.host.puff("GhormDeathFlesh", s.x, s.y, 10, 2); this.host.sfx("slimeBigSplat", s.x, s.y); }
    }
    if (this.dying >= GHORM.lootAfter) { this.dead = true; this.near = this.fighting = false; this.clear(); this.host.died(this); return; }
    this.draw(dt);
  }
  // (the game removes the shadows itself once they're no longer listed)
  private clear() {
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.shadows = []; this.art = null;
  }
  private frames = new Map<string, Texture>();
  private frame(file: string, i: number, w: number, h: number) {
    const k = `${file}#${i}`, hit = this.frames.get(k);
    if (hit) return hit;
    const t = this.host.tex(file);
    const f = t ? new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, h) }) : Texture.EMPTY;
    this.frames.set(k, f);
    return f;
  }
  private art: { legs: Sprite; head: Sprite; crystal: Sprite; body: Sprite[] } | null = null;
  private draw(dt: number) {
    const T = this.host.T;
    if (!this.art) {
      const make = (ax: number, ay: number) => { const s = new Sprite(); s.anchor.set(ax, ay); this.host.layer.addChild(s); this.sprites.push(s); return s; };
      this.art = { legs: make(0.5, 0.5), head: make(0.5, 1), crystal: make(0.5, 1), body: GHORM.body.map(() => make(0.5, 1)) };
      this.lookT = 0;
    }
    if ((this.lookT -= dt) <= 0) { this.lookT = 0.5; for (const s of this.segs) s.look = ghormLook(s.a, s.look); }
    const A = this.art, tint = this.enraged ? GHORM.tint : 0xffffff;
    const h = this.segs[0], up = h.look === 6, [hf, flip] = HEAD[h.look] ?? [0, 1];
    const px = (v: number) => Math.round(v * T);
    A.head.texture = up ? this.frame("boss_larva_smallBody.png", 0, 128, 128) : this.frame("boss_larva_head.png", hf, 128, 128);
    A.crystal.texture = this.frame("boss_larva_head_crystal.png", hf, 128, 128);
    A.crystal.visible = !up;
    A.legs.texture = this.frame(`boss_larva_legs${LEGS[h.look]}.png`, Math.floor(this.t * 12) % 4, 160, 160);
    A.legs.scale.x = h.look > 6 ? -1 : 1;
    A.head.scale.x = A.crystal.scale.x = up ? 1 : flip;
    A.head.position.set(px(h.x), px(h.y)); A.crystal.position.set(px(h.x), px(h.y));
    // [data: legsSR 4.3125 up and 1.5 toward the viewer]
    A.legs.position.set(px(h.x), px(h.y - 2.8125));
    A.head.zIndex = h.y * T; A.crystal.zIndex = h.y * T + 0.1; A.legs.zIndex = h.y * T - 0.1;
    A.body.forEach((b, i) => {
      const s = this.segs[i + 1], kind = GHORM.body[i], asBody = kind === "tail" && TAIL_AS_BODY.has(s.look);
      const [f, fl] = kind === "tail" ? TAIL[s.look] : BODY[s.look];
      b.texture = this.frame(`boss_larva_${kind === "tail" ? (asBody ? "smallBody" : "tail") : kind + "Body"}.png`, f, 128, 128);
      b.scale.x = fl;
      b.position.set(px(s.x), px(s.y - 0.0625));
      b.zIndex = s.y * T;
      b.tint = tint;
    });
    for (const s of [A.head, A.crystal, A.legs]) s.tint = tint;
    // the pieces' own pictures as shadows on the ground, 0.625 toward the viewer
    const all = [A.head, ...A.body];
    while (this.shadows.length < all.length) this.shadows.push({ sprite: new Sprite(), x: 0, y: 0 });
    all.forEach((b, i) => { const o = this.shadows[i], s = this.segs[i]; o.sprite.texture = b.texture; o.sprite.scale.x = b.scale.x; o.sprite.anchor.set(0.5, 1); o.x = px(s.x); o.y = px(s.y + 0.625); });
  }
  // the light in its horn [data: CrystalPointLight and its place in each look]
  light(): { x: number; y: number; h: number } | null {
    if (!this.near || this.dying >= 0 || !this.art) return null;
    const L = [[0, 2.5], [1.375, 2.5], [2.3125, 2.75], [2.625, 3.25], [2.875, 4], [2, 5], [0, 1.6875], [-2, 5], [-2.875, 4], [-2.625, 3.25], [-2.3125, 2.75], [-1.375, 2.5]][this.segs[0].look];
    return { x: this.x + L[0], y: this.y - (this.segs[0].look === 6 ? 4.725 : 0.6), h: L[1] };
  }
  hum(add: (sound: string, x: number, y: number) => void) {
    if (this.near && this.dying < 0) { add("ghormEarthquake", this.x, this.y); add("ghormGrowl", this.x, this.y); }
  }
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : { hp: this.hp, x: this.x, y: this.y, i: this.at }; }
}

// ===== The Hive Mother [data: LarvaHiveBossEntity, LarvaHiveBoss.prefab, LarvaHiveEggEntity] =====
export const HIVE = {
  hp: 24671, regen: 0.2, regenAfter: 8, // 20% every 5 s once left alone; 3 s to leave the fight, then 5 [data: healDelayAfterLeavingCombat]
  r: 2.4, enrage: 0.6, calm: 0.8, leave: 20, loot: 24, chest: 173, lootAfter: 4.16, wake: 1.2,
  // the acid it spits [data: ShootMortarProjectileState]
  shot: { damage: 120, windup: 0.4, attack: 0.2, cd: [4, 5], range: 15, up: 0.5, air: 0.2, down: 0.85, splash: 1, radius: 1 },
  eggs: { first: 3, cd: [10, 17] },
};
export const HIVE_FILES = ["boss_hiveMother_base.png", "boss_hiveMother_mouth.png", "boss_hiveMother_eyes.png", "boss_hiveMother_tentacles.png", "cocoon_hiveMother.png", "cocoon_hiveMother_Tentacles.png", "MortarWarning.png", "AcidProjectile.png"];
// the haunted one's look, cell for cell the same; the rest of it is as the plain one [data: LarvaHiveHalloweenBossEntity]
export const HAUNTED_FILES = HIVE_FILES.slice(0, 6).map((f) => f.replace(".png", "_halloween.png"));
// the acid it spits: it goes 5 to 20 tiles up in 0.33 s, then comes down over 0.83 s [data: LarvaHiveBossMortarProjectile
// GoUp / InAir / GoDown clips; AcidProjectile.png, 4 frames of 16 at 30 a second]
export const blobHeight = (t: number, up: number, air: number, down: number) =>
  t < up ? Math.min(20, 5 + (15 * t) / 0.33) : t < up + air ? 20 : Math.max(0, 20 * (1 - (t - up - air) / Math.min(0.83, down)));
// the eyes: place, and which pair of frames (open, shut)
const EYES = [[-1.0625, 0.625], [-0.0625, 0.1875], [-1.5625, 0.1875], [1.5, 0.875], [-0.8125, -0.0625], [0.875, 0.1875], [-1.0625, -0.5]];
const BLINKS = [1.1, 0.7, 1.3, 1.3, 0.5, 1.5, 0.9]; // when each shuts in the idle clip
// An egg [decompiled: LarvaHiveEggHatchStateSystem]: 0.3 s and 2 s for each of three stages, then it opens. It has no health until the Hive
// Mother makes it grow; struck down before it opens, it bursts and nothing comes out
export const EGG_STAGE = 2.3, EGG_HATCH = 0.5;
const EGG_HP = 1530;
export type Egg = { x: number; y: number; t: number; hatched: number; hp: number; tentacles?: Sprite; spr?: Sprite };
// what comes out: one kind in 3, and always one big larva [data]
export function eggBrood(rand: () => number): string[] {
  const k = Math.floor(rand() * 3);
  const many = k === 0 ? Array(6 + Math.floor(rand() * 2)).fill("larva") : k === 1 ? Array(2).fill("BigLarva") : Array(3).fill("AcidLarva");
  return [...many, "BigLarva"];
}

export class HiveMother implements Boss {
  id = "hive"; name = "The Hive Mother"; haunted = false;
  hp: number; max: number; damage: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  awake = -1; // seconds since it woke, or -1 while it sleeps
  eggs: Egg[];
  shots: { x: number; y: number; t: number; sx: number; sy: number; done: boolean; warn: Sprite; blob: Sprite }[] = [];
  sprites: Sprite[] = [];
  shadows: Boss["shadows"] = [];
  private shotCd = rnd(4, 5); private shotT = -1; private eggCd = HIVE.eggs.first; private quiet = 0; private rest = new Rest(HIVE.regenAfter); private rageT = 0; private hurtT = 0; private t = 0;
  private art: { tent: Sprite; base: Sprite; mouth: Sprite; eyes: Sprite[] } | null = null;
  private frames = new Map<string, Texture>();
  private host: BossHost;
  // [data: LarvaHiveEgg HealthBar: 4 - 2 up, once it is hurt]
  pieceBars() { return this.eggs.filter((e) => e.hp > 0 && e.hp < EGG_HP).map((e) => ({ x: e.x, y: e.y - 2, w: 40, k: e.hp / EGG_HP, name: ["Names/HiveEgg", "Hive Egg"] as [string, string] })); }
  constructor(host: BossHost, at: { x: number; y: number }, eggs: { x: number; y: number }[], scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host;
    this.x = at.x; this.y = at.y;
    this.max = Math.round(HIVE.hp * scale.hp); this.damage = HIVE.shot.damage * scale.damage;
    this.hp = saved?.hp ?? this.max;
    this.dead = !!saved?.dead;
    if (saved?.i) this.haunt(true);
    this.eggs = eggs.map((e) => ({ ...e, t: -1, hatched: -1, hp: 0 }));
  }
  haunt(on: boolean) { this.haunted = on; this.name = on ? "Haunted Hive Mother" : "The Hive Mother"; }
  revive(haunted = false) { this.haunt(haunted); this.dead = this.enraged = this.fighting = false; this.dying = -1; this.awake = -1; this.hp = this.max; this.shotT = -1; this.rageT = 0; this.eggCd = HIVE.eggs.first; }
  parts() { return this.near && this.dying < 0 ? [{ x: this.x, y: this.y - 0.8, r: HIVE.r }, ...this.eggs.filter((e) => e.t >= 0 && e.hp > 0).map((e) => ({ x: e.x, y: e.y, r: 0.8 }))] : []; } // [data: LarvaHiveEggEntity: radius 0.8]
  hit(dmg: number, x = this.x, y = this.y) {
    const egg = this.eggs.find((e) => e.t >= 0 && e.hp > 0 && Math.hypot(e.x - x, e.y - y) < 0.05);
    if (egg) {
      egg.hp = Math.max(0, egg.hp - dmg);
      if (egg.hp > 0) this.host.sfx("larvaHiveEggTakeDamage", egg.x, egg.y); else { this.host.sfx("larvaHiveEggDeath", egg.x, egg.y); this.burst(egg); }
      return true;
    }
    if (this.awake < 0) { this.awake = 0; this.host.sfx("hiveWake", this.x, this.y); }
    this.hp = Math.max(0, this.hp - dmg);
    this.quiet = 0; this.rest.busy(); this.hurtT = 0.15; this.fighting = true;
    this.host.sfx(this.hp > 0 ? "hiveHurt" : "hiveDeath", this.x, this.y);
    if (this.hp <= 0) {
      this.dying = 0;
      this.host.puff("BossExplosionRed", this.x, this.y, 10, 1);
      this.host.sfx("bossDeathAnticipation", this.x, this.y);
    }
    return true;
  }
  update(dt: number) {
    if (this.dead && !this.eggs.some((e) => e.spr)) { const P = this.host.player(); if (Math.hypot(P.x - this.x, P.y - this.y) > 40) return; }
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y);
    this.near = dist < 40;
    if (!this.near) { this.clear(); this.fighting = false; if (!this.dead && this.dying < 0) { this.awake = -1; this.hp = Math.min(this.max, this.hp + this.max * HIVE.regen * dt / 5); } return; }
    this.t += dt; this.hurtT -= dt;
    this.updateEggs(dt);
    this.updateShots(dt, P);
    if (this.dead) return;
    if (this.dying >= 0) {
      const before = this.dying;
      this.dying += dt;
      // [guess: as Ghorm's, just before the loot]
      if (before < HIVE.lootAfter - 0.2 && this.dying >= HIVE.lootAfter - 0.2) {
        this.host.shake(0.5, 3);
        this.host.puff("HiveMotherDeathCarapace", this.x, this.y, 10, 1); this.host.puff("HiveMotherDeathFlesh", this.x, this.y, 10, 1);
        this.host.sfx("slimeBigSplat", this.x, this.y);
      }
      if (this.dying >= HIVE.lootAfter) {
        this.dead = true; this.fighting = false; this.eraseBody(); this.host.died(this);
        return;
      }
      this.draw();
      return;
    }
    if (this.awake >= 0) {
      this.awake += dt; this.quiet += dt; // (its eggs wear its look only while it lives [decompiled: LarvaHiveEgg])
      const combat = P.alive && dist < HIVE.leave;
      // it only sleeps again once you're gone and it's whole
      if (!combat && this.hp >= this.max && this.quiet > 5) { this.awake = -1; this.fighting = false; this.eggCd = HIVE.eggs.first; }
      else if (this.rageT > 0) { this.rageT -= dt; this.eggCd -= dt; this.shotCd -= dt; } // (it does nothing, but its waits go on)
      else if (combat && this.awake > HIVE.wake) this.fight(dt, P, dist);
      if (combat) { this.quiet = 0; this.rest.busy(); }
      else {
        this.eggCd = HIVE.eggs.first; // [decompiled: LarvaHiveBossHatchEggStateSystem: its wait starts over outside a fight]
        if (this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * HIVE.regen);
      }
      if (!this.enraged && this.hp <= this.max * HIVE.enrage) {
        this.enraged = true; this.rageT = RAGE; this.host.sfx("hiveEnrage", this.x, this.y);
        if (this.shotT >= 0) { this.shotT = -1; this.shotCd = rnd(HIVE.shot.cd[0], HIVE.shot.cd[1]) / 2; } // a shot it broke off counts as done
      } else if (this.enraged && this.hp >= this.max * HIVE.calm) this.enraged = false;
    }
    this.draw();
  }
  private fight(dt: number, P: { x: number; y: number }, dist: number) {
    if ((this.eggCd -= dt) <= 0) {
      // [decompiled: LarvaHiveBossHatchEggStateSystem] one egg, two when enraged; an egg already growing ends it for 1 s
      let next = lerp(HIVE.eggs.cd[0], HIVE.eggs.cd[1], this.hp / this.max);
      for (let i = 0; i < (this.enraged ? 2 : 1) && this.eggs.length; i++) {
        const e = this.eggs[Math.floor(Math.random() * this.eggs.length)];
        if (e.t === 0) continue; // (the same one twice)
        if (e.t > 0) { next = 1; break; }
        e.t = 0; e.hatched = -1; e.hp = EGG_HP;
      }
      this.eggCd = next;
    }
    const S = HIVE.shot;
    if (this.shotT >= 0) {
      const before = this.shotT;
      this.shotT += dt;
      if (before < S.windup && this.shotT >= S.windup) {
        this.host.sfx("hiveShoot", this.x, this.y);
        const warn = new Sprite();
        warn.anchor.set(0.5);
        const blob = new Sprite();
        blob.anchor.set(0.5);
        this.host.layer.addChild(warn, blob);
        this.shots.push({ x: P.x, y: P.y, t: 0, sx: this.x, sy: this.y, done: false, warn, blob });
      }
      if (this.shotT >= S.windup + S.attack) { this.shotT = -1; this.shotCd = rnd(S.cd[0], S.cd[1]) / (this.enraged ? 2 : 1); } // [decompiled: SetCooldown]
    } else if ((this.shotCd -= dt) <= 0 && dist <= S.range) { this.shotT = 0; this.host.sfx("hiveAntic", this.x, this.y); }
  }
  private updateShots(dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = HIVE.shot, land = S.up + S.air + S.down;
    for (const s of [...this.shots]) {
      s.t += dt;
      if (!s.done && s.t >= land) {
        s.done = true;
        if (P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= S.radius + 0.2) this.host.hurt(this.damage, s.x, s.y, 0);
        this.host.puff("SmallPurplePuff", s.x, s.y, 10, 0.25); // [guess: its own splash is part of its animation]
        this.host.sfx("larvaHiveBossMortarProjectileImpact", s.x, s.y);
        // it leaves acid on the ground [data: tilesetToSpawn 6 within its radius]
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.hypot(i, j) <= S.radius) this.host.slime(Math.floor(s.x) + i, Math.floor(s.y) + j, 6);
      }
      if (s.t >= land + S.splash) { s.warn.destroy(); s.blob.destroy(); this.shots.splice(this.shots.indexOf(s), 1); continue; }
      // [data: MortarWarning.png, 8 frames of 32]
      s.warn.visible = !s.done;
      s.warn.texture = this.frame("MortarWarning.png", Math.min(7, Math.floor((s.t / land) * 8)), 0, 32, 32);
      s.warn.position.set(Math.round(s.x * this.host.T), Math.round(s.y * this.host.T));
      s.warn.zIndex = -1e6;
      // it goes up over the mother and comes down on the spot
      const T = this.host.T, up = s.t < S.up + S.air / 2, bx = up ? s.sx : s.x, by = up ? s.sy - 1 : s.y;
      s.blob.visible = !s.done;
      s.blob.texture = this.frame("AcidProjectile.png", Math.floor(s.t * 30) % 4, 0, 16, 16);
      s.blob.position.set(Math.round(bx * T), Math.round((by - blobHeight(s.t, S.up, S.air, S.down) * (up ? Math.min(1, s.t / 0.1) : 1)) * T));
      s.blob.zIndex = by * T + 1;
    }
  }
  // it opens, or is struck down [decompiled: LarvaHiveEgg.HandleAnimationTrigger]
  private burst(e: Egg) {
    e.t = -1; e.hatched = 0; e.hp = 0;
    this.host.sfx("hiveEggHatch", e.x, e.y);
    this.host.puff("BloodSpurt", e.x, e.y, 40);
  }
  private updateEggs(dt: number) {
    const T = this.host.T;
    for (const e of this.eggs) {
      if (e.t >= 0) {
        e.t += dt;
        if (e.t >= EGG_STAGE * 3 + EGG_HATCH) {
          this.burst(e);
          for (const k of eggBrood(Math.random)) this.host.spawn(k, e.x + rnd(-0.3, 0.3), e.y + rnd(-0.3, 0.3));
        }
      } else if (e.hatched >= 0) e.hatched += dt;
      if (!e.spr) {
        const make = () => { const s = new Sprite(); s.anchor.set(0.5, 1); this.host.layer.addChild(s); return s; };
        e.tentacles = make(); e.spr = make();
      }
      // [approximation: the three frames of the cocoon are its three stages]
      const stage = e.t < 0 ? 0 : Math.min(2, Math.floor(e.t / EGG_STAGE));
      e.spr.texture = this.frame("cocoon_hiveMother.png", stage, 0, 50, 50);
      e.tentacles!.texture = this.frame("cocoon_hiveMother_Tentacles.png", Math.floor(this.t * 6) % 4, 0, 50, 50);
      for (const s of [e.tentacles!, e.spr]) { s.position.set(Math.round(e.x * T), Math.round((e.y + 0.9) * T)); s.zIndex = e.y * T; }
      e.spr.scale.set(e.t >= EGG_STAGE * 3 ? 1.08 : 1, 1);
    }
  }
  private frame(file: string, c: number, r: number, w: number, h: number) {
    const odd = this.haunted && !this.dead ? file.replace(".png", "_halloween.png") : file;
    const k = `${odd}#${c},${r}`, hit = this.frames.get(k);
    if (hit) return hit;
    const t = this.host.tex(odd) ?? this.host.tex(file);
    const f = t ? new Texture({ source: t.source, frame: new Rectangle(c * w, r * h, w, h) }) : Texture.EMPTY;
    this.frames.set(k, f);
    return f;
  }
  private draw() {
    const T = this.host.T;
    if (!this.art) {
      const make = (ax: number, ay: number) => { const s = new Sprite(); s.anchor.set(ax, ay); this.host.layer.addChild(s); this.sprites.push(s); return s; };
      this.art = { tent: make(0.5, 0.5), base: make(0.519, 1 - 0.5593), mouth: make(0.52, 1 - 0.2192), eyes: EYES.map(() => make(0.5, 0.5)) };
      this.shadows = [{ sprite: new Sprite(), x: 0, y: 0 }];
    }
    const A = this.art, asleep = this.awake < 0 && this.dying < 0, waking = this.awake >= 0 && this.awake < HIVE.wake, shooting = this.shotT >= 0;
    // [data: HiveMotherSleep / WakeUp / IdleCombat / Attack clips, 10 frames a second]
    let base = 0, mouth = 0;
    if (asleep) { base = 7; mouth = 12; }
    else if (waking) { const k = this.awake; mouth = k < 0.5 ? Math.floor(k * 10) : k < 0.9 ? 4 : Math.min(7, 5 + Math.floor((k - 0.9) * 10)); base = k < 0.4 ? 0 : k < 0.7 ? 1 : Math.min(5, 2 + Math.floor((k - 0.7) * 10)); }
    else if (shooting) { const k = this.shotT; const i = k < 0.1 ? 0 : k < 0.4 ? 1 : k < 0.5 ? 2 : 3; base = i; mouth = 8 + i; }
    else { const i = Math.floor(this.t * 5) % 8; base = i % 7; mouth = i; }
    A.tent.texture = this.frame("boss_hiveMother_tentacles.png", 0, 0, 140, 140);
    A.base.texture = this.frame("boss_hiveMother_base.png", base, 0, 79, 59);
    A.mouth.texture = this.frame("boss_hiveMother_mouth.png", mouth % 8, Math.floor(mouth / 8), 75, 73);
    const X = Math.round(this.x * T), Y = Math.round((this.y - 0.5) * T), z = this.y * T;
    A.tent.position.set(X, Y); A.base.position.set(X, Y); A.mouth.position.set(X, Y);
    A.tent.zIndex = z - 3 * T; A.base.zIndex = z; A.mouth.zIndex = z + 0.1;
    const shake = this.dying >= 0 ? Math.round(Math.sin(this.dying * 60)) : 0;
    A.base.x += shake; A.mouth.x += shake;
    const tint = this.enraged ? 0xff9797 : 0xffffff, cyc = this.t % 1.6;
    A.eyes.forEach((e, i) => {
      const shut = asleep || (!shooting && cyc >= BLINKS[i] && cyc < BLINKS[i] + 0.1);
      const n = i * 2 + (shut ? 1 : 0); // eyes 0..13 run along rows of four
      e.texture = this.frame("boss_hiveMother_eyes.png", n % 4, Math.floor(n / 4), 8, 8);
      e.visible = !shooting;
      e.position.set(X + shake + Math.round(EYES[i][0] * T), Y - Math.round(EYES[i][1] * T));
      e.zIndex = z + 0.2;
    });
    for (const s of this.sprites) s.tint = tint;
    for (const s of [A.tent, A.base, A.mouth]) showHit(s, this.hurtT);
    if (this.hurtT > 0) for (const e of A.eyes) e.tint = 0xff9090; // (fourteen flashes of their own would cost more than they show)
    const o = this.shadows[0];
    o.sprite.texture = A.base.texture; o.sprite.anchor.copyFrom(A.base.anchor); o.x = X; o.y = Math.round((this.y - 0.06) * T);
  }
  private eraseBody() {
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.shadows = []; this.art = null;
  }
  private clear() {
    if (!this.art && !this.eggs.some((e) => e.spr) && !this.shots.length) return;
    this.eraseBody();
    for (const e of this.eggs) { e.spr?.destroy(); e.tentacles?.destroy(); e.spr = e.tentacles = undefined; e.t = -1; }
    for (const s of this.shots) { s.warn.destroy(); s.blob.destroy(); }
    this.shots = [];
  }
  hum() { /* it has no running sound */ }
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : this.haunted ? { hp: this.hp, i: 1 } : { hp: this.hp }; }
}

// ===== Malugaz the Corrupted [data: ShamanBossEntity; decompiled: ShamanBossSystem, ShamanBoss] =====
// It isn't there until it's called: its idol on the altar of its throne room. In its first half it stands off, throws
// fireballs and rains fire; at half health it changes, can't be hurt for 3.5 s, and comes at you with its staff.
// It blinks next to you all along, never more than 8 tiles from the altar.
export const MALUGAZ = {
  regenAfter: 1.1, // [data: 1 s to leave the fight, then healDelayAfterLeavingCombat 0.1]
  hp: 14513, regen: 0.2, loot: 65, chest: 207, lootAfter: 4.5,
  half: 0.5, change: 4, safe: 3.5,
  leave: 10, goneAt: 30, goneAfter: 5,
  blink: { cd: [4, 6], out: 0.583, back: 0.583, near: [1, 2], leash: 8 },
  rain: { damage: 60, n: 12, every: 0.1, end: 1, cd: 8, spread: [1, 6], air: 2, down: 0.85, radius: 1, below: 0.99, range: 15, antic: 0.1 },
  fire: { damage: 36, life: 30, r: 0.49, cd: 0.5 }, // [data: FireTrapEntity]
  staff: { damage: 92 },
};
export const MALUGAZ_FILES = ["fireTrap_idle.png", "fireTrap_spawn.png", "fireAnticipation.png"];
export type Fire = { x: number; y: number; t: number; cd: number; spr: Sprite; glow: Sprite };
export class Malugaz implements Boss {
  id = "malugaz"; name = "Malugaz the Corrupted";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead: boolean; enraged = false;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  phase = 0; mob: Mob | null = null; fires: Fire[] = [];
  drops: { x: number; y: number; t: number; spr: Sprite }[] = [];
  private changeT = -1; private blinkCd = 5; private blinkT = -1; private rainCd = MALUGAZ.rain.cd; private rainN = 0; private rainT = 0; private rest = new Rest(MALUGAZ.regenAfter); private farT = 0;
  private frames = new Map<string, Texture>();
  private host: BossHost; private scale: { hp: number; damage: number }; private altar: { x: number; y: number };
  constructor(host: BossHost, altar: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.altar = altar;
    this.x = altar.x; this.y = altar.y;
    this.max = this.hp = Math.round(MALUGAZ.hp * scale.hp);
    this.dead = !!saved?.dead;
  }
  call() {
    if (this.mob) return false;
    this.mob = this.host.creature("ShamanBoss", this.altar.x, this.altar.y);
    if (!this.mob) return false;
    this.hp = this.max; this.phase = 0; this.dying = -1; this.dead = false; this.changeT = -1; this.blinkT = -1; this.blinkCd = rnd(4, 6); this.rainCd = MALUGAZ.rain.cd; this.rainN = 0; this.farT = 0; this.enraged = false; this.rest.busy();
    this.host.sfx("malugazChant", this.altar.x, this.altar.y);
    this.host.puff("FireFloaters", this.altar.x, this.altar.y, 20, 0.5);
    return true;
  }
  // (weapons find it as a creature, so it has no parts of its own)
  parts() { return []; }
  hit(dmg: number) {
    if (!this.mob || this.dying >= 0 || (this.changeT >= 0 && this.changeT < MALUGAZ.safe)) return false;
    this.hp = Math.max(0, this.hp - dmg);
    this.rest.busy();
    this.host.sfx(this.hp > 0 ? "malugazHurt" : "malugazDeath", this.x, this.y);
    if (this.hp <= 0) {
      this.dying = 0;
      this.mob.still = true;
      this.play("death", 99);
      this.host.sfx("shamanBossDeathFireWhoosh", this.x, this.y);
      this.host.puff("FireFloaters", this.x, this.y, 20, 0.5);
    }
    return true;
  }
  private play(act: string, t: number) { const m = this.mob!; m.act = act; m.actT = t; m.playReset = true; }
  update(dt: number) {
    this.updateFires(dt);
    const P = this.host.player(), M = MALUGAZ, m = this.mob;
    this.near = Math.hypot(P.x - this.x, P.y - this.y) < 40;
    this.fighting = !!m && this.dying < 0 && this.changeT < 0;
    if (!m) return;
    if (this.host.gone(m)) { this.mob = null; return; }
    const T = this.host.T;
    m.hp = 1e9; // its health is kept here
    m.aggro = true;
    this.x = m.x / T; this.y = m.y / T;
    if (this.dying >= 0) {
      const before = this.dying;
      this.dying += dt;
      if (before < 3 && this.dying >= 3) { this.host.puff("BossExplosionRed", this.x, this.y, 10, 0.5); this.host.sfx("bossDeathAnticipation", this.x, this.y); }
      if (before < M.lootAfter - 0.2 && this.dying >= M.lootAfter - 0.2) { this.host.shake(0.5, 3); this.host.puff("Explosion_Medium", this.x, this.y, 1, 0.5); this.host.sfx("bombDeath", this.x, this.y); }
      if (this.dying >= M.lootAfter) {
        // [data: DestroyNearbyOnDeath radius 15: its fires go with it]
        this.clearFires();
        this.host.remove(m); this.mob = null; this.dead = true; this.dying = -1;
        this.host.died(this);
      }
      return;
    }
    const d = Math.hypot(P.x - this.x, P.y - this.y), home = Math.hypot(P.x - this.altar.x, P.y - this.altar.y);
    // it goes away 5 s after nobody is within 30 tiles, and heals fast once you're 10 from the altar
    if (home > M.goneAt || !P.alive) { if ((this.farT += dt) >= M.goneAfter) { this.host.remove(m); this.mob = null; this.clearFires(); return; } } else this.farT = 0;
    if (home <= M.leave && P.alive) this.rest.busy(); else if (this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * M.regen);
    // ----- the change at half health -----
    if (this.phase === 0 && this.changeT < 0 && this.hp <= this.max * M.half) {
      this.changeT = 0; this.blinkT = -1; this.rainN = 0; m.spr.visible = true;
      m.still = true;
      this.play("phaseTransition1", M.change);
      this.host.sfx("malugazRage", this.x, this.y);
      this.host.puff("FireFloaters", this.x, this.y, 20, 0.5);
    }
    if (this.changeT >= 0) {
      if ((this.changeT += dt) < M.change) return;
      this.changeT = -1; this.phase = 1; this.enraged = true;
    }
    m.melee = this.phase === 1;
    m.still = this.phase === 0;
    if (!P.alive) return;
    // ----- blinking to you -----
    if (this.blinkT >= 0) {
      const before = this.blinkT;
      this.blinkT += dt;
      m.still = true;
      if (before < M.blink.out && this.blinkT >= M.blink.out) {
        const at = this.landing(P);
        if (at) { m.x = at.x * T; m.y = at.y * T; this.x = at.x; this.y = at.y; }
        this.host.sfx("malugazBlink", this.x, this.y);
        this.host.puff("FireFloaters", this.x, this.y, 10, 0.5);
        this.play("endTeleport", M.blink.back);
      }
      if (this.blinkT >= M.blink.out + M.blink.back) { this.blinkT = -1; this.blinkCd = rnd(M.blink.cd[0], M.blink.cd[1]); }
      return;
    }
    this.blinkCd -= dt;
    if (this.blinkCd <= 0 && !m.act && !this.rainN && d < 15) {
      this.blinkT = 0;
      this.play("startTeleport", M.blink.out);
      this.host.sfx("malugazBlink", this.x, this.y);
      this.host.puff("FireFloaters", this.x, this.y, 10, 0.5);
      return;
    }
    // ----- the rain of fire: 12, a tenth of a second apart, 1 to 6 tiles around you -----
    if (this.rainN > 0) {
      if ((this.rainT -= dt) <= 0) {
        this.rainT = M.rain.every; this.rainN--;
        this.drop(P);
        if (!this.rainN) this.rainCd = M.rain.end + M.rain.cd; // the wait starts when it is done, a second after the last one
      }
    } else if (this.phase === 0 && (this.rainCd -= dt) <= 0 && this.hp < this.max * M.rain.below && d < M.rain.range && !m.act) {
      this.rainN = M.rain.n; this.rainT = M.rain.antic;
      this.play("rangedAttack", 1); m.still = true;
      this.host.sfx("malugazChant", this.x, this.y); this.host.sfx("malugazCast", this.x, this.y);
    }
  }
  private landing(P: { x: number; y: number }) {
    const B = MALUGAZ.blink;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(B.near[0], B.near[1]), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
      if (Math.hypot(x - this.altar.x, y - this.altar.y) <= B.leash && this.host.free(Math.floor(x), Math.floor(y))) return { x, y };
    }
    return null;
  }
  private drop(P: { x: number; y: number }) {
    // [data: dontAllowOverlappingShots 1]
    const S = MALUGAZ.rain.spread, at = scatter(P.x, P.y, S[0], S[1], (tx, ty) => this.host.free(tx, ty) && !this.drops.some((o) => o.x === tx + 0.5 && o.y === ty + 0.5));
    if (!at) return;
    const spr = new Sprite();
    spr.anchor.set(0.5);
    spr.blendMode = "add";
    this.host.layer.addChild(spr);
    this.drops.push({ ...at, t: 0, spr });
  }
  // fire on the ground, at most one on a tile
  light(x: number, y: number) {
    const tx = Math.floor(x) + 0.5, ty = Math.floor(y) + 0.5;
    if (!this.host.free(Math.floor(x), Math.floor(y))) return;
    const old = this.fires.find((f) => f.x === tx && f.y === ty);
    if (old) { old.t = Math.min(old.t, 0.5); return; }
    const spr = new Sprite();
    spr.anchor.set(0.47, 0.79);
    this.host.layer.addChild(spr);
    // it burns bright by itself: the same picture again over the dark
    const glow = this.host.glow.addChild(new Sprite(Texture.EMPTY));
    glow.blendMode = "add";
    this.fires.push({ x: tx, y: ty, t: 0, cd: 0, spr, glow });
  }
  // the staff's slam: fire on the tiles it hits [data: objectToSpawnOnHitTiles 6602 FireTrap]
  slam(x: number, y: number) { this.light(x, y); }
  private updateFires(dt: number) {
    const T = this.host.T, R = MALUGAZ.rain, F = MALUGAZ.fire, P = this.host.player();
    for (const o of [...this.drops]) {
      o.t += dt;
      const land = R.air + R.down;
      if (o.t >= land) {
        if (P.alive && Math.hypot(P.x - o.x, P.y - o.y) <= R.radius) this.host.hurt(R.damage * this.scale.damage, o.x, o.y, 0, 9); // [data: ShamanBossEntity ApplyBurning 9]
        this.light(o.x, o.y);
        o.spr.destroy();
        this.drops.splice(this.drops.indexOf(o), 1);
        continue;
      }
      // [data: fireAnticipation.png, 13 frames of 32; approximation: played over the whole fall]
      o.spr.texture = this.frame("fireAnticipation.png", Math.floor(o.t * 10) % 13, 32, 32);
      o.spr.position.set(Math.round(o.x * T), Math.round(o.y * T));
      o.spr.zIndex = -1e6;
      o.spr.tint = 0x957233;
    }
    for (const f of [...this.fires]) {
      f.t += dt; f.cd -= dt;
      if (f.t >= F.life) { f.spr.destroy(); f.glow.destroy(); this.fires.splice(this.fires.indexOf(f), 1); continue; }
      if (f.cd <= 0 && P.alive && Math.hypot(P.x - f.x, P.y - f.y) <= F.r + 0.2) { f.cd = F.cd; this.host.hurt(F.damage * this.scale.damage, f.x, f.y, 0, 6); } // [data: FireTrapEntity ApplyBurning 6]
      f.spr.texture = f.t < 0.5 ? this.frame("fireTrap_spawn.png", Math.min(4, Math.floor(f.t * 10)), 15, 21) : this.frame("fireTrap_idle.png", Math.floor(f.t * 10) % 5, 17, 24);
      f.spr.position.set(Math.round(f.x * T), Math.round((f.y + 0.06) * T));
      f.spr.zIndex = f.y * T;
      f.glow.texture = f.spr.texture; f.glow.anchor.copyFrom(f.spr.anchor); f.glow.position.copyFrom(f.spr.position); f.glow.alpha = 0.85;
    }
  }
  private clearFires() {
    for (const f of this.fires) f.glow.destroy();
    for (const o of [...this.fires, ...this.drops]) o.spr.destroy();
    this.fires = []; this.drops = [];
  }
  private frame(file: string, i: number, w: number, h: number) {
    const k = `${file}#${i}`, hit = this.frames.get(k);
    if (hit) return hit;
    const t = this.host.tex(file);
    const f = t ? new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, Math.min(h, t.height)) }) : Texture.EMPTY;
    this.frames.set(k, f);
    return f;
  }
  hum() { /* it has no running sound */ }
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : {}; }
}

// ===== Azeos the Sky Titan [data: BirdBossEntity, BirdBossBeamEntity, BirdBossStoneEntity, azeos / azeos_wing sprite assets;
// decompiled: BirdBossStateSystem and its beam, stone and teleport states, BirdBoss] =====
// Its shadow passes over its nest while someone stands there, every 20 to 40 s, with a screech and a shaking ground, until a
// Large Shiny Glimmering Object lies there; then it lands and fights. Beaten, another comes within 10 s [decompiled:
// BossSpawnSystem makes one whenever there is none], so it flies over again; a new one keeps away for its first two minutes.
export const AZEOS = {
  hp: 31813, r: 1.5, loot: 70, chest: 285, lootAfter: 3.2, regen: 0.2, leave: 20, enrage: 0.4, calm: 0.6, lure: 10,
  fly: { every: [20, 40], quiet: 120, time: 2.5, from: -20.88, to: 24.4 },
  windup: 0.92, after: 0.92,
  beam: { first: 2, every: 3, start: 1, show: 0.5, hurtAt: 0.7, loop: 4, end: 0.5, damage: 200, r: 0.5, cd: 0.7, range: 30, enraged: 1.4 },
  land: 2,
  stone: { every: 15, wait: 3, rest: 6, n: 3, max: 12, near: 15, from: 3, to: 9, hp: 3, grow: 0.25, heal: 300, reach: 9 },
  hop: { cd: 6, first: 4, out: 0.583, back: 0.583, near: [6, 9], within: 16, leash: 12 },
};
// a sheet: frames, frames a second, extra ticks each frame holds, pivot from the bottom left
type Sheet = [n: number, fps: number, hold: number[], px: number, py: number];
const AZ_BODY: Record<string, Sheet> = {
  idle: [8, 10, [], 0.512, 0.393], screech: [4, 20, [], 0.512, 0.416], screechEnd: [1, 10, [], 0.515, 0.416], toWingsFolded: [2, 20, [1], 0.508, 0.434],
  toScreech: [2, 30, [1], 0.512, 0.427], wingsUnfold: [2, 15, [1], 0.512, 0.4], land: [5, 20, [0, 15, 1, 1, 1], 0.512, 0.427], rise: [4, 20, [1, 3, 0, 10], 0.512, 0.295], appear: [1, 20, [], 0.515, 0.535],
};
const AZ_WING: Record<string, Sheet> = {
  idle: [8, 10, [], 0.929, 0.422], screech: [4, 20, [], 0.933, 0.21], screechEnd: [1, 10, [], 0.933, 0.22], toWingsFolded: [2, 20, [1, 1], 0.917, 0.873],
  toScreech: [2, 30, [1, 1], 0.945, 0.478], wingsUnfold: [2, 15, [1, 1], 0.926, 0.443], land: [5, 20, [0, 15, 1, 1, 1], 0.949, 0.621], rise: [4, 20, [1, 3, 0, 10], 0.912, 0.449], appear: [1, 20, [], 0.975, 0.277],
};
const AZ_GLOW = ["azeos_idle", "azeos_screech", "azeos_screechEnd", "azeos_toWingsFolded", "azeos_toScreech", "azeos_wingsUnfold", "azeos_land", "azeos_rise", "azeos_appear", "azeos_wing_screech", "azeos_wing_screechEnd", "azeos_wing_toScreech"].map((f) => `${f}_emissive.png`);
const AZ_STONE = ["grow", "idle", "active"].flatMap((k) => [`azeosCrystal_${k}.png`, `azeosCrystal_ground_${k}.png`]);
export const AZEOS_FILES = [...Object.keys(AZ_BODY).map((k) => `azeos_${k}.png`), ...Object.keys(AZ_WING).map((k) => `azeos_wing_${k}.png`), ...AZ_GLOW, ...AZ_STONE, "bird_shadow.png", "shadows.png"];
// the grey sheets and the game's colour table for each [data: gm_azeos, gm_azeos_wing]
export const BOSS_GM: Record<string, string> = Object.fromEntries([...Object.keys(AZ_BODY).map((k) => [`azeos_${k}.png`, "gm_azeos.asset"]), ...Object.keys(AZ_WING).map((k) => [`azeos_wing_${k}.png`, "gm_azeos_wing.asset"])]);
// which frame of a sheet shows after t seconds
export function sheetFrame([n, fps, hold]: Sheet, t: number, loop: boolean): number {
  const ticks: number[] = [];
  for (let i = 0; i < n; i++) for (let k = 0; k <= (hold[i] ?? 0); k++) ticks.push(i);
  const i = Math.floor(t * fps);
  return ticks[loop ? i % ticks.length : Math.min(ticks.length - 1, i)];
}
export type Beam = { x: number; y: number; vx: number; vy: number; ring: boolean; t: number; cd: number; id: number };
// The four ways it sends its beams; each beam's place and speed in tiles [decompiled: BirdBossSystem, the spawn beams job]: a
// scatter around you, crossing every which way, or a ring around itself (never around you), or a row on both its sides or above
// and below it (each beam picks its side by itself), that close in and go on through. No two start on the same or neighbouring tiles
export function azeosBeams(kind: number, you: { x: number; y: number }, it: { x: number; y: number }, rand: () => number): Pick<Beam, "x" | "y" | "vx" | "vy" | "ring">[] {
  const out: Pick<Beam, "x" | "y" | "vx" | "vy" | "ring">[] = [], side = () => (rand() > 0.5 ? -1 : 1), taken = new Set<string>();
  const add = (x: number, y: number, vx: number, vy: number, ring = false) => {
    const tx = Math.round(x), ty = Math.round(y);
    if (taken.has(`${tx},${ty}`) || Math.hypot(x - it.x, y - it.y) >= AZEOS.beam.range) return;
    for (const dx of [-1, 0]) for (const dy of [0, 1]) taken.add(`${tx + dx},${ty + dy}`);
    out.push({ x, y, vx, vy, ring });
  };
  if (kind === 0) for (let i = 0; i < 20; i++) {
    const r = rand() * 15, d = Math.floor(rand() * 4);
    add(you.x + (rand() * 2 - 1) * r, you.y + (rand() * 2 - 1) * r, [4, -4, 0, 0][d], [0, 0, 4, -4][d]);
  } else if (kind === 1) for (let i = 0; i < 30; i++) {
    const a = Math.atan2(rand() * 2 - 1, rand() * 2 - 1);
    add(it.x + Math.cos(a) * 12, it.y + Math.sin(a) * 12, -Math.cos(a) * 5, -Math.sin(a) * 5, true);
  } else if (kind === 2) for (let i = 0; i < 30; i++) { const s = side(); add(it.x - 15 + i, it.y + s * 8, 0, -s * 5); }
  else for (let i = 0; i < 30; i++) { const s = side(); add(it.x + s * (8 + Math.floor(rand() * 5)), it.y - 15 + i, -s * 5, 0); }
  return out;
}
type Stone = { x: number; y: number; t: number; hp: number; on: boolean; spr: Sprite; foot: Sprite; ray: Sprite };
export class Azeos implements Boss {
  id = "azeos"; name = "Azeos the Sky Titan";
  hp: number; max: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  here = false; // it has landed
  state: "land" | "idle" | "screech" | "out" | "back" | "enrage" = "idle";
  t = 0; beams: Beam[] = []; stones: Stone[] = [];
  private cast: "beams" | "stones" = "beams"; private clock = 0; private hurtT = 0; private flyT = -1; private flyCd = AZEOS.fly.quiet; private flySpr: Sprite | null = null;
  private beamCd = AZEOS.beam.first; private stoneCd = AZEOS.stone.every; private hopCd = AZEOS.hop.first; private quiet = 0; private rest = new Rest(8); /* 3 + 5 */ private next = 1;
private stoneT = -1; // how long it has been about its crystals: 3 s of waiting, the screech, 6 s more, and no beams all the while
  private art: { body: Sprite; wings: Sprite[]; glow: Sprite[] } | null = null;
  private frames = new Map<string, Texture>();
  private host: BossHost; private scale: { hp: number; damage: number }; private home: { x: number; y: number };
  constructor(host: BossHost, home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale;
    this.home = { x: home.x + 0.5, y: home.y }; // [data: its middle is half a tile to the right]
    this.x = this.home.x; this.y = this.home.y;
    this.max = Math.round(AZEOS.hp * scale.hp);
    this.hp = saved?.hp ?? this.max;
    this.here = !!saved?.i;
    this.dead = !!saved?.dead;
  }
  // the shiny thing brought it down
  come() {
    if (this.here) return false;
    this.here = true; this.dead = false; this.dying = -1; this.enraged = false; this.hp = this.max;
    this.x = this.home.x; this.y = this.home.y;
    this.beamCd = AZEOS.beam.first; this.stoneCd = AZEOS.stone.every; this.hopCd = AZEOS.hop.first; this.quiet = 0; this.stoneT = -1;
    this.flyT = -1; this.flySpr?.destroy(); this.flySpr = null;
    this.set("land");
    this.host.sfx("azeosScreech", this.x, this.y);
    return true;
  }
  private set(s: Azeos["state"]) { this.state = s; this.t = 0; }
  private get gone() { return (this.state === "out" && this.t >= 0.25) || (this.state === "land" && this.t < 0.02); }
  parts() {
    if (!this.near || !this.here || this.dying >= 0) return [];
    const p = this.stones.map((s) => ({ x: s.x, y: s.y - 0.4, r: 0.6 }));
    if (!this.gone) p.push({ x: this.x, y: this.y - 0.8, r: AZEOS.r });
    return p;
  }
  hit(dmg: number, x: number, y: number) {
    const s = this.stones.find((q) => q.x === x && q.y - 0.4 === y);
    if (s) {
      // [data: a crystal has 3 health and loses 1 a hit]
      if (--s.hp <= 0) this.breakStone(s);
      else this.host.sfx("oreHit", s.x, s.y);
      return true;
    }
    if (!this.here || this.dying >= 0 || this.gone) return false;
    this.hp = Math.max(0, this.hp - dmg);
    this.quiet = 0; this.rest.busy(); this.hurtT = 0.15;
    if (this.hp <= 0) {
      this.dying = 0; this.set("idle");
      this.beams = [];
      for (const q of [...this.stones]) this.breakStone(q);
      this.host.sfx("azeosDeath", this.x, this.y);
    }
    return true;
  }
  private breakStone(s: Stone) {
    this.host.puff("CrystalDebris", s.x, s.y, 10, 0.4);
    this.host.sfx("birdBossStoneDeath", s.x, s.y);
    s.spr.destroy(); s.foot.destroy(); s.ray.destroy();
    this.stones.splice(this.stones.indexOf(s), 1);
  }
  update(dt: number) {
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y), A = AZEOS;
    this.near = dist < 45;
    if (!this.near) {
      this.clear(); this.fighting = false; this.flyCd -= dt;
      if (this.here && this.hp < this.max) this.hp = Math.min(this.max, this.hp + (this.max * A.regen * dt) / 5);
      return;
    }
    this.clock += dt; this.hurtT -= dt;
    if (!this.here) { this.flyOver(dt, P); return; }
    this.updateBeams(dt, P);
    this.updateStones(dt);
    const before = this.t;
    this.t += dt;
    const past = (at: number) => before < at && this.t >= at;
    if (this.dying >= 0) {
      const was = this.dying;
      this.dying += dt;
      const at = (k: number) => was < k && this.dying >= k;
      // [data: the Death clip: the explosion begins at 2.55 s and bursts at 3.15 s]
      if (at(2.55)) this.host.puff("BossExplosionBlue", this.x, this.y, 10, 2);
      if (at(3.15)) {
        for (const n of ["AzeosDeathBlue", "BigBlueFur", "AzeosDeathYellow", "BigYellowFur"]) this.host.puff(n, this.x, this.y, 30, 2);
        this.host.sfx("slimeBigSplat", this.x, this.y);
        this.host.shake(0.5, 3);
      }
      if (this.dying >= A.lootAfter) { this.dead = true; this.here = false; this.dying = -1; this.fighting = false; this.clear(); this.flyCd = A.fly.quiet; this.host.died(this); return; } // (another takes its place, and keeps out of sight for two minutes) [decompiled: BossSpawnSystem, BirdBossFlyingAboveState]
      this.draw();
      return;
    }
    const combat = P.alive && dist < A.leave;
    this.fighting = combat || (this.fighting && this.quiet < 5);
    this.quiet = combat ? 0 : this.quiet + dt;
    if (combat) this.rest.busy(); else if (this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * A.regen);
    // [decompiled: each one's request: they all run down while it fights, and start again when it stops]
    if (!combat) { this.beamCd = A.beam.first; this.stoneCd = A.stone.every; this.stoneT = -1; }
    else if (this.state !== "land") {
      this.beamCd -= dt; this.hopCd -= dt;
      if (this.stoneT < 0) this.stoneCd -= dt;
      else if ((this.stoneT += dt) >= A.stone.wait + A.windup + A.after + A.stone.rest) { this.stoneT = -1; this.stoneCd = A.stone.every; }
    }
    const part = this.hp / this.max;
    if (!this.enraged && part <= A.enrage) {
      // it stops what it is about for 2 s; a screech or crystals it broke off count as done
      this.enraged = true;
      if (this.stoneT >= 0) { this.stoneT = -1; this.stoneCd = A.stone.every; } else if (this.state === "screech") this.beamCd = A.beam.every;
      this.set("enrage");
    } else if (this.enraged && part >= A.calm) this.enraged = false;
    // ----- what it is doing -----
    if (this.state === "land") {
      if (past(0.167)) { this.host.shake(0.5, 3); this.host.puff("AzeosAfterImageLanding", this.x, this.y, 10); this.host.puff("DustGeyser", this.x, this.y, 10); this.host.sfx("bombDeath", this.x, this.y); }
      if (this.t >= A.land) this.set("idle");
    } else if (this.state === "screech") {
      if (past(0.833)) this.host.shake(0.5, 1.5);
      for (const k of [0.917, 1.083, 1.25]) if (past(k)) this.host.puff("ElectricSpark", this.x, this.y, 10, 3);
      if (past(A.windup)) { if (this.cast === "beams") this.sendBeams(P); else this.growStones(P); }
      if (this.t >= A.windup + A.after) this.set("idle");
    } else if (this.state === "out") {
      if (past(0.25)) { this.host.puff("BeamProjectileEnd", this.x, this.y, 10, 2); this.host.sfx("azeosTeleport", this.x, this.y); }
      if (this.t >= A.hop.out) { const to = this.landing(P, dist); this.x = to.x; this.y = to.y; this.set("back"); this.host.puff("BeamProjectileStart", this.x, this.y, 10, 2); }
    } else if (this.state === "back") { if (this.t >= A.hop.back) this.set("idle"); }
    else if (this.state === "enrage") { if (this.t >= RAGE) this.set("idle"); }
    else if (combat) {
      if (this.stoneT < 0 && this.stoneCd <= 0 && dist < 20) { this.stoneT = 0; this.cast = "beams"; }
      if (this.stoneT >= A.stone.wait && this.cast !== "stones") { this.cast = "stones"; this.screech(); }
      else if (this.beamCd <= 0 && this.stoneT < 0) { this.cast = "beams"; this.beamCd = A.beam.every + A.windup + A.after; this.screech(); }
      else if (this.hopCd <= 0) { this.hopCd = A.hop.cd; this.set("out"); }
    }
    this.draw();
  }
  private screech() { this.set("screech"); this.host.sfx("azeosScreech", this.x, this.y); }
  // it passes over its nest, only a shadow [data: the FlyOver clip]
  private flyOver(dt: number, P: { x: number; y: number }) {
    const F = AZEOS.fly, T = this.host.T;
    if (this.flyT < 0) {
      if ((this.flyCd -= dt) > 0 || Math.hypot(P.x - this.home.x, P.y - this.home.y) > 10) return;
      this.flyT = 0; this.flyCd = rnd(F.every[0], F.every[1]);
      this.host.sfx("azeosScreech", this.home.x, this.home.y);
      this.host.shake(0.3, 1);
    }
    const before = this.flyT;
    this.flyT += dt;
    for (const k of [0.6, 1.2]) if (before < k && this.flyT >= k) this.host.shake(0.3, 1);
    if (this.flyT >= F.time) { this.flyT = -1; this.flySpr?.destroy(); this.flySpr = null; return; }
    if (!this.flySpr) {
      const s = (this.flySpr = new Sprite(this.host.tex("bird_shadow.png") ?? Texture.EMPTY));
      s.anchor.set(0.5); s.tint = 0; s.zIndex = 1e7;
      this.host.layer.addChild(s);
    }
    this.flySpr.alpha = this.flyT < 1.2 ? 0.75 * (this.flyT / 1.2) : 0.75 * (1 - (this.flyT - 1.2) / (F.time - 1.2));
    this.flySpr.position.set(Math.round(this.home.x * T), Math.round((this.home.y - lerp(F.from, F.to, this.flyT / F.time)) * T));
  }
  // ----- beams -----
  private sendBeams(P: { x: number; y: number; alive: boolean }) {
    const at: Beam[] = azeosBeams(Math.floor(Math.random() * 4), P.alive ? P : this, this, Math.random).map((b) => ({ ...b, t: 0, cd: 0, id: this.next++ }));
    for (const b of at) this.host.puff("BeamProjectileStart", b.x, b.y, 1);
    this.beams.push(...at);
  }
  private updateBeams(dt: number, P: { x: number; y: number; alive: boolean }) {
    const B = AZEOS.beam, life = B.start + B.loop;
    // each beam makes this sound; one stands for all that start together
    if (this.beams.some((b) => b.t < B.show && b.t + dt >= B.show)) this.host.sfx("electricProjectileSpawnSfx", P.x, P.y);
    for (const b of [...this.beams]) {
      b.t += dt; b.cd -= dt;
      if (b.t >= life) { this.host.puff("BeamProjectileEnd", b.x, b.y, 1); this.beams.splice(this.beams.indexOf(b), 1); continue; }
      if (b.t < B.start) { this.host.loop(`azeosbeam${b.id}w`, "BirdBossBeam/BeamProjectileAnticipation", b.x, b.y + 0.5); } // (+ 0.5: a loop starts half a tile up, these lie on the ground)
      else {
        const k = this.enraged ? B.enraged : 1, v = Math.hypot(b.vx, b.vy), side = b.ring ? Math.max(0, 1 - (b.t - B.start) / B.loop) / v : 0; // the ring turns as it closes, a tile a second at first and less and less
        b.x += (b.vx * k + b.vy * side) * dt; b.y += (b.vy * k - b.vx * side) * dt;
      }
      // the bolt is there before it moves [decompiled: BirdBossBeam.LoopFX_Coroutine; data: loopFXStartDelay 0.5]
      if (b.t >= B.show) this.host.loop(`azeosbeam${b.id}`, "BeamProjectileLoop/BeamProjectileLoop", b.x, b.y + 0.5);
      if (b.t < B.hurtAt) continue;
      const tx = Math.floor(b.x), ty = Math.floor(b.y);
      if (!this.host.free(tx, ty)) this.host.smash(tx, ty);
      this.host.openRoof(tx, ty);
      if (b.cd <= 0 && P.alive && Math.hypot(P.x - b.x, P.y - b.y) <= B.r + 0.3) { b.cd = B.cd; this.host.hurt(B.damage * this.scale.damage, b.x, b.y, 0); }
      for (const s of this.stones) if (!s.on && s.t >= AZEOS.stone.grow && Math.hypot(s.x - b.x, s.y - b.y) <= B.r + 0.4) {
        s.on = true;
        this.host.puff("EnergyExplosion", s.x, s.y, 10, 0.5);
        this.host.sfx("azeosShock", s.x, s.y);
      }
    }
  }
  // ----- the crystals: asleep until a beam touches them, then they heal it -----
  private growStones(P: { x: number; y: number }) {
    const S = AZEOS.stone;
    let n = Math.min(S.n, S.max - this.stones.filter((s) => Math.hypot(s.x - this.x, s.y - this.y) < S.near).length);
    for (let i = 0; i < 9 && n > 0; i++) {
      const r = rnd(S.from, S.to), x = Math.floor(this.x + rnd(-1, 1) * r) + 0.5, y = Math.floor(this.y + rnd(-1, 1) * r) + 0.5; // [decompiled: a random corner of a square, not a circle]
      if (!this.host.free(Math.floor(x), Math.floor(y)) || Math.hypot(P.x - x, P.y - y) < 1 || this.stones.some((s) => Math.hypot(s.x - x, s.y - y) < 1.5)) continue;
      const make = (ax: number, ay: number) => { const s = new Sprite(); s.anchor.set(ax, ay); this.host.layer.addChild(s); return s; };
      const ray = this.host.glow.addChild(new Sprite(Texture.WHITE));
      ray.anchor.set(0, 0.5); ray.tint = 0x59c8ff; ray.blendMode = "add"; ray.visible = false;
      this.stones.push({ x, y, t: 0, hp: S.hp, on: false, spr: make(0.518, 0.79), foot: make(0.5, 0.5), ray });
      this.host.sfx("birdBossStoneSpawn", x, y);
      n--;
    }
  }
  private updateStones(dt: number) {
    const T = this.host.T, S = AZEOS.stone;
    for (const s of this.stones) {
      s.t += dt;
      const [k, n, w, gw] = s.t < S.grow ? ["grow", 3, 27, 27] as const : s.on ? ["active", 6, 29, 31] as const : ["idle", 1, 29, 31] as const;
      const i = k === "grow" ? Math.min(2, Math.floor((s.t / S.grow) * 3)) : k === "active" ? Math.floor(s.t * 10) % n : 0;
      s.spr.texture = this.frame(`azeosCrystal_${k}.png`, i, w);
      s.foot.texture = this.frame(`azeosCrystal_ground_${k}.png`, i, gw);
      s.spr.position.set(Math.round(s.x * T), Math.round((s.y + 0.1) * T)); s.spr.zIndex = s.y * T;
      s.foot.position.set(Math.round(s.x * T), Math.round((s.y + 0.1) * T)); s.foot.zIndex = -1e6;
      const dx = this.x - s.x, dy = this.y - 1.5 - (s.y - 0.6), d = Math.hypot(dx, dy);
      const heals = s.on && this.dying < 0 && !this.gone && Math.hypot(this.x - s.x, this.y - s.y) <= S.reach;
      s.ray.visible = heals;
      if (!heals) continue;
      this.hp = Math.min(this.max, this.hp + S.heal * this.scale.hp * dt);
      s.ray.position.set(s.x * T, (s.y - 0.6) * T);
      s.ray.rotation = Math.atan2(dy, dx);
      s.ray.width = d * T; s.ray.height = 2 + Math.sin(this.clock * 30) * 0.7;
      s.ray.alpha = 0.7;
    }
  }
  // 6 to 9 tiles from you, or back home when it has gone too far
  private landing(P: { x: number; y: number }, dist: number) {
    const H = AZEOS.hop;
    if (Math.hypot(this.x - this.home.x, this.y - this.home.y) > H.leash || dist > H.within) return this.home;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(H.near[0], H.near[1]), x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
      if ([-1, 0, 1].every((k) => !this.host.wall(Math.floor(x) + k, Math.floor(y)))) return { x, y };
    }
    return this.home;
  }
  // ----- its picture -----
  private frame(file: string, i: number, w: number) {
    const k = `${file}#${i}`, hit = this.frames.get(k);
    if (hit) return hit;
    const t = this.host.tex(file);
    if (!t) return Texture.EMPTY;
    const f = new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, t.height) });
    this.frames.set(k, f);
    return f;
  }
  // which sheet shows now, and since when
  private sheet(): [string, number, boolean] {
    const t = this.t;
    if (this.dying >= 0) return ["screech", this.dying, true];
    switch (this.state) {
      case "land": return t < 0.417 ? ["land", t, false] : ["rise", t - 0.417, false];
      case "screech": return t < 0.667 ? ["toWingsFolded", t, false] : t < 0.8 ? ["toScreech", t - 0.667, false] : t < 1.6 ? ["screech", t - 0.8, true] : ["screechEnd", 0, false];
      case "out": return ["toWingsFolded", t, false];
      case "back": return t < 0.25 ? ["appear", 0, false] : ["wingsUnfold", t - 0.25, false];
      default: return ["idle", this.clock, true];
    }
  }
  private draw() {
    const T = this.host.T;
    if (!this.art) {
      const make = (parent: Container) => { const s = new Sprite(); parent.addChild(s); this.sprites.push(s); return s; };
      const wings = [make(this.host.layer), make(this.host.layer)], body = make(this.host.layer);
      const glow = [0, 1, 2].map(() => { const s = make(this.host.glow); s.blendMode = "add"; return s; });
      this.art = { body, wings, glow };
      this.shadows = [{ sprite: new Sprite(), x: 0, y: 0 }];
    }
    const { body, wings, glow } = this.art, [name, t, loop] = this.sheet(), B = AZ_BODY[name], W = AZ_WING[name], S = this.t;
    const show = !this.gone;
    for (const s of this.sprites) s.visible = show;
    // [data: Land drops it from 20 up in 0.167 s; Screech dips it 0.38 at 0.75 s and lifts it 0.109 at 1 s]
    const up = this.state === "land" ? 20 * Math.max(0, 1 - S / 0.167) : this.state === "screech" ? (S < 0.75 ? -0.38 * (S / 0.75) : S < 1 ? lerp(-0.38, 0.109, (S - 0.75) / 0.25) : 0.109 * Math.max(0, 1 - (S - 1) / 0.8)) : 0;
    const X = this.x * T, Y = (this.y - 2.375 - up) * T, z = this.y * T, pulse = this.dying >= 0 ? 1 - 0.05 * Math.abs(Math.sin(this.dying * 12)) : 1;
    const put = (s: Sprite, file: string, sh: Sheet, x: number, y: number, flip: number) => {
      const tex = this.host.tex(file);
      s.texture = tex ? this.frame(file, sheetFrame(sh, t, loop), Math.floor(tex.width / sh[0])) : Texture.EMPTY;
      s.anchor.set(sh[3], 1 - sh[4]);
      s.scale.set(flip * pulse, pulse);
      s.position.set(Math.round(x), Math.round(y));
    };
    put(body, `azeos_${name}.png`, B, X, Y, 1);
    put(glow[0], `azeos_${name}_emissive.png`, B, X, Y, 1);
    [[-0.75, 1], [0.6875, -1]].forEach(([dx, flip], i) => {
      put(wings[i], `azeos_wing_${name}.png`, W, X + dx * T, Y - T, flip);
      put(glow[1 + i], `azeos_wing_${name}_emissive.png`, W, X + dx * T, Y - T, flip);
      wings[i].zIndex = z - 0.1;
    });
    body.zIndex = z;
    const tint = this.enraged ? 0xff7c7c : 0xffffff; // [data: (1, 0.486, 0.486)]
    for (const s of [body, wings[0], wings[1]]) { s.tint = tint; showHit(s, this.hurtT); }
    for (const s of glow) s.alpha = this.dying >= 0 ? Math.max(0, 1 - this.dying / 1.683) : 1;
    // [data: shadows_22, 14x12, 2.45 x 1.33 once it has landed]
    const o = this.shadows[0], sheet = this.host.tex("shadows.png");
    if (sheet && o.sprite.texture === Texture.EMPTY) o.sprite.texture = new Texture({ source: sheet.source, frame: new Rectangle(180, sheet.height - 31, 14, 12) });
    o.sprite.anchor.set(0.5); o.sprite.scale.set(2.45, 1.33); o.sprite.visible = show;
    o.x = Math.round(X); o.y = Math.round(this.y * T);
  }
  lights() {
    const l = this.beams.map((b) => ({ x: b.x, y: b.y, h: 0.6, r: 3, s: 0.9 * Math.min(1, b.t), c: [90, 200, 255] as [number, number, number] })); // [approximation: its effect glows, the light is ours]
    for (const s of this.stones) l.push({ x: s.x, y: s.y, h: 0.6, r: 2.5, s: s.on ? 0.9 : 0.4, c: [90, 200, 255] });
    return l;
  }
  private clear() {
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.shadows = []; this.art = null;
    this.beams = [];
    for (const s of this.stones) { s.spr.destroy(); s.foot.destroy(); s.ray.destroy(); }
    this.stones = [];
    this.flySpr?.destroy(); this.flySpr = null; this.flyT = -1;
  }
  hum(add: (sound: string, x: number, y: number) => void) { for (const b of this.beams) if (b.t >= AZEOS.beam.show) add("azeosBeamLoop", b.x, b.y); }
  save(): BossSave { return this.dying >= 0 || (this.dead && !this.here) ? { dead: true } : this.here ? { hp: this.hp, i: 1 } : {}; }
}
