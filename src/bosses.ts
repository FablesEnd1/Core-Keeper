// ---------- The bosses of the rooms before the wall: Ghorm and the Hive Mother ----------
// (Glurch is in game.ts.) Positions here are in tiles, y down, like the rest of the edition; the game
// talks to the world through BossHost, so the movement can be tested on its own.
import { Container, Rectangle, Sprite, Texture } from "pixi.js";

export type BossHost = {
  T: number; // pixels in a tile
  layer: Container;
  tex: (file: string) => Texture | undefined;
  player: () => { x: number; y: number; alive: boolean }; // tiles
  hurt: (dmg: number, fromX: number, fromY: number, push: number, burn?: number) => void; // burn: sets you on fire, this much each time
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
  flood: (x: number, y: number) => void; // a slime boss's landing leaves slime
  shove: (x: number, y: number) => void; // pushes you away from a spot
  count: (kind: string, x: number, y: number, r: number) => number; // creatures of a kind near a spot
};
// a creature under a boss's control (positions in pixels, as creatures have them)
export type Mob = { x: number; y: number; hp: number; act?: string; actT?: number; spr: Sprite; still?: boolean; melee?: boolean; playReset?: boolean; aggro: boolean };
export type BossSave = { dead?: boolean; hp?: number; x?: number; y?: number; i?: number };
export type BossPart = { x: number; y: number; r: number };
export interface Boss {
  id: string; name: string; hp: number; max: number; x: number; y: number;
  near: boolean; // close enough to be simulated and drawn
  fighting: boolean; // its health bar shows
  dying: number; // seconds since it died, or -1
  dead: boolean;
  sprites: Sprite[];
  shadows: { sprite: Sprite; x: number; y: number }[];
  parts(): BossPart[]; // what weapons hit
  hit(dmg: number, x: number, y: number): boolean; // false when the hit does nothing
  update(dt: number): void;
  hum(add: (sound: string, x: number, y: number) => void): void;
  save(): BossSave;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

// ===== King Slime [data: KingSlimeBossEntity, KingSlime.prefab; decompiled: SlimeBossSystem, KingSlime] =====
// Only there once called with its crown idol at Glurch's place. It fights the way Glurch does (see the numbers in config.ts), and
// loses a royal slime with every 2.898% of its health
export const KING = {
  hp: 24188, regen: 0.15, damage: 158, enrage: 0.3, calm: 0.5, tint: 0xff7c7c,
  windup: [0.65, 0.43], air: [0.4, 0.2], speed: [15, 22.5], after: [0.5, 0.2], land: 0.35, crush: 3.5, // [calm, enraged]
  box: [2.5, 1.5], reach: 0.3, push: 2, body: 1.6,
  notice: 6, noticeHurt: 20, leash: 25, rest: 10, near: 45,
  blobAt: 0.02898, blobs: 12, blobsIn: 15, // [guess: how far off a blob still counts]
  chest: 178, dyingFor: 2, // [guess: the death clip's events weren't read]
};
export const KING_FILES = ["king_slime.png"];
// when each of the idle clip's 8 pictures starts; the clip is 1.5 s long
const KING_IDLE = [0, 0.375, 0.5, 0.625, 0.75, 1.125, 1.25, 1.375];
// how many blobs a hit shakes loose
export const kingBlobs = (before: number, after: number, max: number) => Math.floor((max - after) / (max * KING.blobAt) + 1e-6) - Math.floor((max - before) / (max * KING.blobAt) + 1e-6);

export class KingSlime implements Boss {
  id = "king"; name = "King Slime";
  hp: number; max: number; damage: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead: boolean; enraged = false;
  sprites: Sprite[] = [];
  shadows: Boss["shadows"] = [];
  state: "idle" | "windup" | "air" | "land" | "after" = "idle";
  private home: { x: number; y: number };
  private t = 0; private idleT = 0; private restT = 0; private quiet = 0; private hurtT = 0;
  private from = { x: 0, y: 0 }; private to = { x: 0, y: 0 }; private airT = 0.4; private owed = 0;
  private frames: Texture[] = [];
  private host: BossHost;
  constructor(host: BossHost, home: { x: number; y: number }, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.home = home;
    this.max = Math.round(KING.hp * scale.hp); this.damage = KING.damage * scale.damage;
    this.hp = saved?.hp ?? this.max;
    this.x = saved?.x ?? home.x; this.y = saved?.y ?? home.y;
    this.dead = saved ? !!saved.dead : true;
  }
  call() {
    this.dead = this.enraged = this.fighting = false; this.dying = -1; this.hp = this.max;
    this.x = this.home.x; this.y = this.home.y; this.state = "idle"; this.t = this.restT = this.owed = this.quiet = 0;
  }
  parts() { return !this.dead && this.near && this.dying < 0 && this.state !== "air" ? [{ x: this.x, y: this.y - 1, r: KING.body }] : []; }
  hit(dmg: number) {
    const before = this.hp;
    this.hp = Math.max(0, this.hp - dmg);
    this.owed += kingBlobs(before, this.hp, this.max);
    this.quiet = 0; this.hurtT = 0.15; this.fighting = true;
    this.host.sfx(this.hp > 0 ? "slimeHurt" : "bossDeathAnticipation", this.x, this.y);
    if (this.hp <= 0) { this.dying = 0; this.host.puff("BossExplosionRed", this.x, this.y, 10, 0.75); }
    return true;
  }
  update(dt: number) {
    if (this.dead) return;
    const P = this.host.player(), dist = Math.hypot(P.x - this.x, P.y - this.y);
    this.near = dist < KING.near;
    if ((this.quiet += dt) >= 5) { this.quiet = 0; if (this.dying < 0) this.hp = Math.min(this.max, this.hp + this.max * KING.regen); }
    if (!this.near) { this.fighting = false; this.clear(); return; }
    this.t += dt; this.idleT += dt; this.hurtT -= dt;
    if (this.dying >= 0) {
      this.dying += dt;
      if (this.dying < KING.dyingFor) { this.draw(0); return; }
      for (const p of ["BlueSlime", "BlueSlimeSmall"]) this.host.puff(p, this.x, this.y, 10, 0.75);
      this.host.sfx("slimeBigSplat", this.x, this.y);
      this.host.shake(0.5, 3);
      this.dead = true; this.near = this.fighting = false;
      this.clear();
      this.host.died(this);
      return;
    }
    for (; this.owed > 0; this.owed--) {
      if (this.host.count("RoyalSlimeBlob", this.x, this.y, KING.blobsIn) >= KING.blobs) continue;
      const a = Math.random() * Math.PI * 2, bx = this.x + Math.cos(a) * 2, by = this.y + Math.sin(a) * 2;
      const open = this.host.free(Math.floor(bx), Math.floor(by));
      this.host.spawn("RoyalSlimeBlob", open ? bx : this.x, open ? by : this.y);
    }
    if (this.hp < this.max * KING.enrage) this.enraged = true;
    else if (this.hp > this.max * KING.calm) this.enraged = false;
    const e = this.enraged ? 1 : 0;
    const after = P.alive && dist < (this.hp < this.max ? KING.noticeHurt : KING.notice) && Math.hypot(P.x - this.home.x, P.y - this.home.y) <= KING.leash;
    this.fighting = after || (this.fighting && dist < 25);
    let lift = 0;
    if (this.state === "idle") {
      this.restT = Math.max(0, this.restT - dt);
      const atHome = Math.hypot(this.x - this.home.x, this.y - this.home.y) < 2;
      if (after || (!atHome && this.restT <= 0)) { this.state = "windup"; this.t = 0; this.host.sfx("slimeAnticipation", this.x, this.y); }
      else if (atHome && this.restT <= 0) this.restT = KING.rest;
    } else if (this.state === "windup") {
      if (this.t >= KING.windup[e]) {
        const g = after ? P : this.home, dx = g.x - this.x, dy = g.y - this.y, d = Math.hypot(dx, dy), go = Math.min(d, KING.speed[e] * KING.air[e]);
        this.from = { x: this.x, y: this.y };
        this.to = d > 0 ? { x: this.x + (dx / d) * go, y: this.y + (dy / d) * go } : { ...this.from };
        this.airT = Math.max(0.12, go / KING.speed[e]);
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
      if (this.t >= KING.land) {
        // everything in a 5 x 3 box half a tile south of it is hit
        const [hw, hh] = KING.box, cy = this.y + 0.5;
        const nx = Math.max(this.x - hw, Math.min(P.x, this.x + hw)), ny = Math.max(cy - hh, Math.min(P.y, cy + hh));
        if (P.alive && Math.hypot(P.x - nx, P.y - ny) <= KING.reach) this.host.hurt(this.damage, this.x, this.y, KING.push);
        this.host.flood(this.x, this.y);
        this.state = "after"; this.t = 0;
      }
    } else if (this.t >= KING.after[e]) { this.state = "idle"; this.t = 0; }
    if (this.state === "air" || this.state === "land") this.host.crush(this.x, this.y, KING.crush);
    if (this.state !== "air" && P.alive && Math.hypot(P.x - this.x, P.y - this.y + 0.6) < KING.body) this.host.shove(this.x, this.y);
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
  private draw(lift: number) {
    const base = this.host.tex(KING_FILES[0]), T = this.host.T;
    if (!base) return;
    if (!this.frames.length) this.frames = Array.from({ length: 19 }, (_, i) => new Texture({ source: base.source, frame: new Rectangle((i % 4) * 93, Math.floor(i / 4) * 100, 93, 100) }));
    if (!this.sprites.length) {
      const s = new Sprite();
      s.anchor.set(0.516129, 1 - 0.35 + 8 / 100); // [data: pivot; its SRPivot lifts it half a tile]
      this.host.layer.addChild(s);
      this.sprites = [s];
      this.shadows = [{ sprite: new Sprite(), x: 0, y: 0 }];
    }
    const s = this.sprites[0], X = Math.round(this.x * T), Y = Math.round(this.y * T);
    s.texture = this.frames[this.look()];
    s.position.set(X + (this.dying >= 0 ? Math.round(Math.sin(this.dying * 60)) : 0), Y - Math.round(lift * T));
    s.zIndex = this.y * T;
    s.tint = this.hurtT > 0 ? 0xff9090 : this.enraged ? KING.tint : 0xffffff;
    const o = this.shadows[0];
    o.sprite.texture = s.texture; o.sprite.anchor.copyFrom(s.anchor); o.x = X; o.y = Y;
  }
  private clear() {
    for (const s of this.sprites) s.destroy();
    this.sprites = []; this.shadows = [];
  }
  hum() { /* it makes no sound of its own */ }
  save(): BossSave { return this.dead ? { dead: true } : { hp: this.hp, x: this.x, y: this.y }; }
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
  private t = 0; private lookT = 0; private shakeT = 0; private healT = 0; private rubble = 0; private rubbleT = 0;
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
    this.turnT += dt * mul;
    this.heading = wrap(this.from + wrap(this.toward(this.goal) - this.from) * Math.min(1, this.turnT / GHORM.turn));
    this.vx += Math.sin(this.heading) * GHORM.speed * dt * mul; this.vy += Math.cos(this.heading) * GHORM.speed * dt * mul;
    const slow = Math.max(0, 1 - GHORM.damping * dt);
    this.vx *= slow; this.vy *= slow;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (Math.hypot(this.x - this.trail[0].x, this.y - this.trail[0].y) >= 0.5) { this.trail.unshift({ x: this.x, y: this.y }); this.trail.length = Math.min(this.trail.length, 60); }
    this.follow();
    this.dig();
    // ----- what it touches -----
    for (const s of this.segs) {
      s.cd -= dt;
      if (s.cd > 0) continue;
      s.cd = rnd(GHORM.again[0], GHORM.again[1]);
      if (P.alive && Math.hypot(P.x - s.x, P.y - s.y) <= GHORM.reach) this.host.hurt(this.damage, s.x, s.y, GHORM.push);
      this.host.hurtEnemies(s.x, s.y, GHORM.reach, this.damage);
    }
    // ----- mood -----
    if (!this.enraged && this.hp < this.max * GHORM.enrage) { this.enraged = true; this.host.sfx("ghormEnrage", this.x, this.y); }
    else if (this.enraged && this.hp > this.max * GHORM.calm) this.enraged = false;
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
  hp: 24671, regen: 0.2, regenAfter: 5, // 20% every 5 s once left alone
  r: 2.4, enrage: 0.6, calm: 0.8, leave: 20, loot: 24, chest: 173, lootAfter: 4.16, wake: 1.2,
  // the acid it spits [data: ShootMortarProjectileState]
  shot: { damage: 120, windup: 0.4, attack: 0.2, cd: [4, 5], range: 15, up: 0.5, air: 0.2, down: 0.85, splash: 1, radius: 1 },
  eggs: { first: 3, cd: [10, 17] },
};
export const HIVE_FILES = ["boss_hiveMother_base.png", "boss_hiveMother_mouth.png", "boss_hiveMother_eyes.png", "boss_hiveMother_tentacles.png", "cocoon_hiveMother.png", "cocoon_hiveMother_Tentacles.png", "MortarWarning.png", "AcidProjectile.png"];
// the acid it spits: it goes 5 to 20 tiles up in 0.33 s, then comes down over 0.83 s [data: LarvaHiveBossMortarProjectile
// GoUp / InAir / GoDown clips; AcidProjectile.png, 4 frames of 16 at 30 a second]
export const blobHeight = (t: number, up: number, air: number, down: number) =>
  t < up ? Math.min(20, 5 + (15 * t) / 0.33) : t < up + air ? 20 : Math.max(0, 20 * (1 - (t - up - air) / Math.min(0.83, down)));
// the eyes: place, and which pair of frames (open, shut)
const EYES = [[-1.0625, 0.625], [-0.0625, 0.1875], [-1.5625, 0.1875], [1.5, 0.875], [-0.8125, -0.0625], [0.875, 0.1875], [-1.0625, -0.5]];
const BLINKS = [1.1, 0.7, 1.3, 1.3, 0.5, 1.5, 0.9]; // when each shuts in the idle clip
// An egg [decompiled: LarvaHiveEggHatchStateSystem]: 0.3 s and 2 s for each of three stages, then it opens
export const EGG_STAGE = 2.3, EGG_HATCH = 0.5;
export type Egg = { x: number; y: number; t: number; hatched: number; hp: number; tentacles?: Sprite; spr?: Sprite };
// what comes out: one kind in 3, and always one big larva [data]
export function eggBrood(rand: () => number): string[] {
  const k = Math.floor(rand() * 3);
  const many = k === 0 ? Array(6 + Math.floor(rand() * 2)).fill("larva") : k === 1 ? Array(2).fill("BigLarva") : Array(3).fill("AcidLarva");
  return [...many, "BigLarva"];
}

export class HiveMother implements Boss {
  id = "hive"; name = "The Hive Mother";
  hp: number; max: number; damage: number; x: number; y: number;
  near = false; fighting = false; dying = -1; dead = false; enraged = false;
  awake = -1; // seconds since it woke, or -1 while it sleeps
  eggs: Egg[];
  shots: { x: number; y: number; t: number; sx: number; sy: number; done: boolean; warn: Sprite; blob: Sprite }[] = [];
  sprites: Sprite[] = [];
  shadows: Boss["shadows"] = [];
  private shotCd = rnd(4, 5); private shotT = -1; private eggCd = HIVE.eggs.first; private quiet = 0; private healT = 0; private hurtT = 0; private t = 0;
  private art: { tent: Sprite; base: Sprite; mouth: Sprite; eyes: Sprite[] } | null = null;
  private frames = new Map<string, Texture>();
  private host: BossHost;
  constructor(host: BossHost, at: { x: number; y: number }, eggs: { x: number; y: number }[], scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host;
    this.x = at.x; this.y = at.y;
    this.max = Math.round(HIVE.hp * scale.hp); this.damage = HIVE.shot.damage * scale.damage;
    this.hp = saved?.hp ?? this.max;
    this.dead = !!saved?.dead;
    this.eggs = eggs.map((e) => ({ ...e, t: -1, hatched: -1, hp: 1530 }));
  }
  revive() { this.dead = this.enraged = this.fighting = false; this.dying = -1; this.awake = -1; this.hp = this.max; this.shotT = -1; this.eggCd = HIVE.eggs.first; }
  parts() { return this.near && this.dying < 0 ? [{ x: this.x, y: this.y - 0.8, r: HIVE.r }] : []; }
  hit(dmg: number) {
    if (this.awake < 0) { this.awake = 0; this.host.sfx("hiveWake", this.x, this.y); }
    this.hp = Math.max(0, this.hp - dmg);
    this.quiet = 0; this.hurtT = 0.15; this.fighting = true;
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
      this.awake += dt; this.quiet += dt;
      const combat = P.alive && dist < HIVE.leave;
      // it only sleeps again once you're gone and it's whole
      if (!combat && this.hp >= this.max && this.quiet > 5) { this.awake = -1; this.fighting = false; this.eggCd = HIVE.eggs.first; }
      else if (combat && this.awake > HIVE.wake) this.fight(dt, P, dist);
      if (this.quiet > HIVE.regenAfter && this.hp < this.max) { if ((this.healT += dt) >= 5) { this.healT = 0; this.hp = Math.min(this.max, this.hp + this.max * HIVE.regen); } }
      else this.healT = 0;
      if (combat) this.quiet = Math.min(this.quiet, HIVE.regenAfter);
      if (!this.enraged && this.hp < this.max * HIVE.enrage) { this.enraged = true; this.host.sfx("hiveEnrage", this.x, this.y); }
      else if (this.enraged && this.hp > this.max * HIVE.calm) this.enraged = false;
    }
    this.draw();
  }
  private fight(dt: number, P: { x: number; y: number }, dist: number) {
    if ((this.eggCd -= dt) <= 0) {
      // [decompiled: LarvaHiveBossHatchEggStateSystem] one egg, two when enraged; an egg already growing ends it for 1 s
      let next = lerp(HIVE.eggs.cd[0], HIVE.eggs.cd[1], this.hp / this.max);
      for (let i = 0; i < (this.enraged ? 2 : 1) && this.eggs.length; i++) {
        const e = this.eggs[Math.floor(Math.random() * this.eggs.length)];
        if (e.t >= 0) { next = 1; break; }
        e.t = 0; e.hatched = -1; e.hp = 1530;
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
      if (this.shotT >= S.windup + S.attack) { this.shotT = -1; this.shotCd = rnd(S.cd[0], S.cd[1]); }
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
  private updateEggs(dt: number) {
    const T = this.host.T;
    for (const e of this.eggs) {
      if (e.t >= 0) {
        e.t += dt;
        if (e.t >= EGG_STAGE * 3 + EGG_HATCH) {
          e.t = -1; e.hatched = 0;
          this.host.sfx("hiveEggHatch", e.x, e.y);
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
    const k = `${file}#${c},${r}`, hit = this.frames.get(k);
    if (hit) return hit;
    const t = this.host.tex(file);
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
    const tint = this.hurtT > 0 ? 0xff9090 : this.enraged ? 0xff9797 : 0xffffff, cyc = this.t % 1.6;
    A.eyes.forEach((e, i) => {
      const shut = asleep || (!shooting && cyc >= BLINKS[i] && cyc < BLINKS[i] + 0.1);
      const n = i * 2 + (shut ? 1 : 0); // eyes 0..13 run along rows of four
      e.texture = this.frame("boss_hiveMother_eyes.png", n % 4, Math.floor(n / 4), 8, 8);
      e.visible = !shooting;
      e.position.set(X + shake + Math.round(EYES[i][0] * T), Y - Math.round(EYES[i][1] * T));
      e.zIndex = z + 0.2;
    });
    for (const s of this.sprites) s.tint = tint;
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
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : { hp: this.hp }; }
}

// ===== Malugaz the Corrupted [data: ShamanBossEntity; decompiled: ShamanBossSystem, ShamanBoss] =====
// It isn't there until it's called: its idol on the altar of its throne room. In its first half it stands off, throws
// fireballs and rains fire; at half health it changes, can't be hurt for 3.5 s, and comes at you with its staff.
// It blinks next to you all along, never more than 8 tiles from the altar.
export const MALUGAZ = {
  hp: 14513, regen: 0.2, loot: 65, chest: 207, lootAfter: 4.5,
  half: 0.5, change: 4, safe: 3.5,
  leave: 10, goneAt: 30, goneAfter: 5,
  blink: { cd: [4, 6], out: 0.583, back: 0.583, near: [1, 2], leash: 8 },
  rain: { damage: 60, n: 12, every: 0.1, cd: 8, spread: [1, 6], air: 2, down: 0.85, radius: 1, below: 0.99, range: 15, antic: 0.1 },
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
  private changeT = -1; private blinkCd = 5; private blinkT = -1; private rainCd = 3; private rainN = 0; private rainT = 0; private healT = 0; private farT = 0;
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
    this.hp = this.max; this.phase = 0; this.dying = -1; this.dead = false; this.changeT = -1; this.blinkT = -1; this.blinkCd = rnd(4, 6); this.rainCd = 3; this.rainN = 0; this.farT = 0;
    this.host.sfx("malugazChant", this.altar.x, this.altar.y);
    this.host.puff("FireFloaters", this.altar.x, this.altar.y, 20, 0.5);
    return true;
  }
  // (weapons find it as a creature, so it has no parts of its own)
  parts() { return []; }
  hit(dmg: number) {
    if (!this.mob || this.dying >= 0 || (this.changeT >= 0 && this.changeT < MALUGAZ.safe)) return false;
    this.hp = Math.max(0, this.hp - dmg);
    this.healT = 0;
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
    if ((home > M.leave || !P.alive) && this.hp < this.max) { if ((this.healT += dt) >= 5) { this.healT = 0; this.hp = Math.min(this.max, this.hp + this.max * M.regen); } }
    // ----- the change at half health -----
    if (this.phase === 0 && this.changeT < 0 && this.hp <= this.max * M.half) {
      this.changeT = 0; this.blinkT = -1; m.spr.visible = true;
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
        const a = Math.random() * Math.PI * 2, r = rnd(M.rain.spread[0], M.rain.spread[1]);
        this.drop(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r);
      }
    } else if (this.phase === 0 && (this.rainCd -= dt) <= 0 && this.hp < this.max * M.rain.below && d < M.rain.range && !m.act) {
      this.rainN = M.rain.n; this.rainT = M.rain.antic; this.rainCd = M.rain.cd;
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
  private drop(x: number, y: number) {
    // [data: dontAllowOverlappingShots 1]
    if (!this.host.free(Math.floor(x), Math.floor(y)) || this.drops.some((o) => Math.hypot(o.x - x, o.y - y) < 1)) return;
    const spr = new Sprite();
    spr.anchor.set(0.5);
    spr.blendMode = "add";
    this.host.layer.addChild(spr);
    this.drops.push({ x, y, t: 0, spr });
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
