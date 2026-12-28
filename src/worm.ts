// The Atlantean Worm of the Sunken Sea, and the nilipedes Druidra calls: creatures made of pieces that follow the head's path, each
// drawn with a picture for every 18 degrees it can face.
// [data: SnakeBossSegmentEntity, SnakeBossSegment.prefab, NatureWormSegmentEntity, ElectricProjectileEntity;
//  decompiled: SnakeBossSystem, SnakeMovementStateSystem, SnakePostPositionUpdateSystem, SnakeBossSegment, SnakeBossSegmentSpriteController]
import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import { type Boss, type BossHost, type BossSave } from "./bosses";
import { NILIPEDE, WORM, WORM_PICS, type Piece } from "./wormData";

export const SNAKE = {
  hp: 9641, n: 30, damage: 352, r: 1.7, down: 1.1, push: 1.5, cd: [1, 1.25], // hp: of every piece
  gap: 0.8, side: 0.2, turn: 2, wave: 0.6, waveT: 2, // turn: seconds to come round to a new heading
  slow: 4, fast: 6, lure: [6, 15], // tiles a second [data: speed 40 / 60 / 60 to 150, damping 10]
  bait: 300, leash: 100, notice: 80, rage: 6, shot: [6, 10], first: 8, shots: 20, ball: { speed: 7, r: 0.4, life: 8 }, // [guess: life]
  ring: 900, deviation: 100, step: 30, least: 3, soft: 0.15, under: -2.8, over: -0.5, dying: 2.07, chest: 189, loot: 635,
  level: -0.2, sink: 0.14, // level: the water's surface [decompiled: GetSphereWaterIntersection]; sink: how much shows through it [approximation]
  swim: [0.35, 1.5, 0.15, 1], // the wriggle at the surface: per piece, half turns a second, how fast it grows, tiles
};
export const NILI = { hp: 4005, n: 10, damage: 324, r: 0.6, push: 1, cd: [1, 1.25], gap: 0.75, side: 0.025, turn: 1, wave: 0.55, waveT: 1.5, speed: 6, rest: [1.5, 6], past: [6, 9], leash: 30, life: 40 };
export const WORM_FILES = [...WORM_PICS.filter((f) => !/^(nilipede|starGrub|serpent)/.test(f)), "electricProjectile_idle.png"];
const BAIT = 152;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export type Pt = { x: number; y: number };

// Which picture a direction shows (degrees: 0 toward you, 90 right, 180 away), and whether it is mirrored. A piece that looks the
// same from both ends has 6 pictures, one that doesn't has 11
export function wormLook(deg: number, n: number): [number, boolean] {
  const a = ((deg % 360) + 360) % 360, i = Math.floor(a / 18) % 20;
  if (n > 6) return [i <= 10 ? i : 20 - i, a > 180];
  const m = i % 10; return [m <= 5 ? m : 10 - m, (a > 90 && a < 180) || a > 270];
}
// The way each piece faces: from the one behind it to the one before it; the lowest of a bend lies flat
export function wormFacing(at: Pt[], i: number): number {
  const p = at[Math.max(0, i - 1)], q = at[Math.min(at.length - 1, i + 1)]; let dx = p.x - q.x, dy = p.y - q.y;
  if (i > 0 && i < at.length - 1 && at[i].y > p.y && at[i].y > q.y && Math.abs(dx) > 1e-3) dy = 0;
  if (Math.hypot(dx, dy) < 1e-5) { dx = 0; dy = 1; }
  return (Math.atan2(-dy, dx) * 180) / Math.PI + 90;
}
// The pieces laid on the path the head left (newest first), a little further apart where it runs sideways
export function wormFollow(path: Pt[], n: number, gap: number, side: number): Pt[] {
  const out: Pt[] = [{ ...path[0] }]; let k = 1, at = { ...path[0] }, left = 0;
  while (out.length < n && k < path.length) {
    const q = path[k], dx = q.x - at.x, dy = q.y - at.y, d = Math.hypot(dx, dy);
    if (d < 1e-6) { k++; continue; }
    const need = (gap + side * Math.abs(dx / d)) * (1 - left);
    if (d >= need) { at = { x: at.x + (dx / d) * need, y: at.y + (dy / d) * need }; left = 0; out.push({ ...at }); } else { left += d / (gap + side * Math.abs(dx / d)); at = { ...q }; k++; }
  }
  while (out.length < n) { const a = out[out.length - 1], b = out[out.length - 2] ?? { x: a.x, y: a.y - 1 }, d = Math.hypot(a.x - b.x, a.y - b.y) || 1; out.push({ x: a.x + ((a.x - b.x) / d) * gap, y: a.y + ((a.y - b.y) / d) * gap }); }
  return out;
}
// How much of a snake is left once pieces have died: runs shorter than 3 die with them [decompiled: KillOffSmallSegmentsJob]
export function wormRuns(alive: boolean[], least = SNAKE.least): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0, s = -1; i <= alive.length; i++) if (alive[i]) { if (s < 0) s = i; } else if (s >= 0) { if (i - s >= least) out.push([s, i]); s = -1; }
  return out;
}
export const record = (path: Pt[], p: Pt, most: number) => { const q = path[1]; if (!q || Math.hypot(q.x - p.x, q.y - p.y) >= 0.2) path.unshift({ x: p.x, y: p.y }); else path[0] = { x: p.x, y: p.y }; if (path.length > most) path.length = most; };

// ---------- One piece's pictures ----------
const cut = new Map<string, Texture>();
class Look {
  private s = new Map<string, Sprite>();
  // under: how much of the picture's foot is below the surface; deep: whether you can see it down there
  paint(host: BossHost, slot: string, set: Piece[], deg: number, x: number, y: number, h: number, z: number, o: { clip?: boolean; lift?: number; deep?: boolean; tint?: number; glow?: number; glowTint?: number } = {}) {
    const [k, flip] = wormLook(deg, set.length), [file, W, H, px, py, em] = set[k], T = host.T;
    const line = o.clip ? Math.round(clamp(H * (1 - py) + (h + (o.lift ?? 0) - SNAKE.level) * 16, 0, H)) : H;
    const put = (id: string, f: string, y0: number, y1: number, into: Container) => {
      const key = slot + id; let s = this.s.get(key); const base = f && y1 > y0 ? host.tex(f) : undefined;
      if (!base) { if (s) s.visible = false; return null; }
      if (!s) { s = new Sprite(); this.s.set(key, s); into.addChild(s); }
      const ck = `${f}:${y0}:${y1}`; let t = cut.get(ck); if (!t) { t = y0 === 0 && y1 === H ? base : new Texture({ source: base.source, frame: new Rectangle(0, y0, W, y1 - y0) }); cut.set(ck, t); }
      s.texture = t; s.visible = true; s.anchor.set(px, 0); s.scale.set(flip ? -1 : 1, 1); s.position.set(Math.round(x * T), Math.round((y - h) * T - H * (1 - py)) + y0); s.zIndex = z; return s;
    };
    const top = put("a", file, 0, line, host.layer); if (top) top.tint = o.tint ?? 0xffffff;
    const low = put("b", o.deep ? file : "", line, H, host.layer); if (low) { low.alpha = SNAKE.sink; low.tint = 0x5a9fb8; }
    const g = put("g", o.glow ? em : "", 0, line, host.glow); if (g) { g.alpha = o.glow!; g.tint = o.glowTint ?? 0xffffff; g.blendMode = "add"; }
  }
  off(slot: string) { for (const [k, s] of this.s) if (k.startsWith(slot)) s.visible = false; }
  clear() { for (const s of this.s.values()) s.destroy(); this.s.clear(); }
}

// ===== The Atlantean Worm =====
type Seg = { x: number; y: number; hp: number; soft: boolean; cd: number; rise: number; land: number; flash: number; up: boolean; look: Look; die: number; deg: number; i: number };
type Part = { segs: Seg[]; x: number; y: number; a: number; from: number; k: number; t: number; to: Pt; path: Pt[]; mid: Pt; shotCd: number; pause: number; hum: boolean };
type Ball = { x: number; y: number; vx: number; vy: number; t: number; spr: Sprite };
export class Worm implements Boss {
  id = "worm"; name = "Atlantean Worm"; hp: number; max: number; x = 1e6; y = 1e6; tags: { x: number; y: number }[] = [];
  near = false; fighting = false; dying = -1; dead = false; sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  mode: "roam" | "lured" | "fight" = "roam"; parts2: Part[] = []; balls: Ball[] = []; bait: Pt | null = null;
  placed = false;
  private falling: Seg[] = []; private host: BossHost; private scale: { hp: number; damage: number }; private full: number;
  private clock = 0; private a0 = Math.random() * 6.283; private tries = 0; private tryIn = 0; private see = 0; private wait = 0; private away = 1e6; private appear = 0;
  private visit = rnd(900, 3600); private visits = 0; private gfx: Graphics | null = null; private back = false; private ball: Texture[] = [];
  constructor(host: BossHost, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.scale = scale; this.full = Math.round(SNAKE.hp * scale.hp); this.hp = this.max = this.full * SNAKE.n;
    if (saved?.x !== undefined && saved.y !== undefined) { this.x = saved.x; this.y = saved.y; this.placed = true; this.whole(); }
  }
  private mine(x: number, y: number) { return this.host.biome(Math.floor(x), Math.floor(y)) === 7; }
  settle() { this.placed = false; this.a0 = Math.random() * 6.283; this.tries = 0; this.x = this.y = 1e6; for (const p of this.parts2) for (const s of p.segs) s.look.clear(); this.parts2 = []; }
  // somewhere in the Sea, as far out as it lives: one place a second (see Hydra), or all at once for a scanner
  place(all = true) {
    while (!this.placed) {
      const i = this.tries++, a = this.a0 + i * 2.39996, r = SNAKE.ring + (i > 90 ? rnd(-1, 1) * SNAKE.deviation : 0), x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i > 180 || this.mine(x, y)) { this.x = x; this.y = y; this.placed = true; this.whole(); }
      if (!all) return;
    }
  }
  // thirty pieces, all well
  private whole() {
    for (const p of this.parts2) for (const s of p.segs) s.look.clear();
    const a = Math.random() * 6.283, segs = Array.from({ length: SNAKE.n }, (_, i): Seg => ({ x: this.x, y: this.y, hp: this.full, soft: false, cd: rnd(1, 2), rise: 0, land: 0, flash: 0, up: false, look: new Look(), die: -1, deg: 0, i }));
    const p: Part = { segs, x: this.x, y: this.y, a, from: a, k: 1, t: 0, to: { x: this.x + Math.cos(a) * 20, y: this.y + Math.sin(a) * 20 }, path: [], mid: { x: this.x, y: this.y }, shotCd: SNAKE.first, pause: 0, hum: false };
    for (let i = 0; i <= SNAKE.n * 5; i++) p.path.push({ x: this.x - Math.cos(a) * i * 0.2, y: this.y - Math.sin(a) * i * 0.2 });
    this.parts2 = [p]; this.hp = this.max; this.lay(p);
  }
  private lay(p: Part) { const at = wormFollow(p.path, p.segs.length, SNAKE.gap, SNAKE.side); p.segs.forEach((s, i) => { s.x = at[i].x; s.y = at[i].y; s.deg = wormFacing(at, i); }); }
  // [decompiled: SetSegmentsInvulnerableJob] once none is left to hurt, 15% of the pieces between head and tail open up
  private soften(p: Part) {
    const n = p.segs.length; p.segs[0].soft = p.segs[n - 1].soft = false;
    if (n < 3 || p.segs.some((s) => s.soft)) return;
    const free = Array.from({ length: n - 2 }, (_, i) => i + 1);
    for (let k = Math.max(1, Math.floor((n - 2) * SNAKE.soft)); k > 0; k--) p.segs[free.splice(Math.floor(Math.random() * free.length), 1)[0]].soft = true;
  }
  // The ones you can hurt come first. The ends and the neighbours of an open piece let everything through [decompiled: DisableCollidersNearVulnerableJob]
  parts() {
    if (this.dying >= 0 || this.mode === "roam") return [];
    const soft: { x: number; y: number; r: number }[] = [], hard: typeof soft = [];
    for (const p of this.parts2) p.segs.forEach((s, i) => {
      if (!s.up || s.rise < 0.4 || i === 0 || i === p.segs.length - 1) return;
      const q = { x: s.x, y: s.y - 0.2, r: 0.9 }; if (s.soft) soft.push(q); else if (!p.segs[i - 1].soft && !p.segs[i + 1].soft) hard.push(q);
    });
    return [...soft, ...hard];
  }
  hit(dmg: number, x: number, y: number) {
    if (this.dying >= 0) return false;
    let best: Seg | null = null, bd = 0.1;
    for (const p of this.parts2) for (const s of p.segs) { const d = Math.hypot(s.x - x, s.y - 0.2 - y); if (d < bd) { bd = d; best = s; } }
    if (!best?.soft) return false;
    best.hp -= dmg; best.flash = 0.5; this.host.sfx("snakeBossHurt", best.x, best.y);
    this.hp = Math.max(1, this.parts2.reduce((n, p) => n + p.segs.reduce((m, s) => m + Math.max(0, s.hp), 0), 0));
    if (best.hp <= 0) this.split();
    return true;
  }
  // The dead pieces fall out, and each run that is left goes on as a snake of its own
  private split() {
    const next: Part[] = [];
    for (const p of this.parts2) {
      if (p.segs.every((s) => s.hp > 0)) { next.push(p); continue; }
      const runs = wormRuns(p.segs.map((s) => s.hp > 0)), keep = new Set(runs.flatMap(([a, b]) => p.segs.slice(a, b)));
      for (const s of p.segs) if (!keep.has(s)) { s.hp = 0; s.die = 0; this.falling.push(s); this.host.sfx("snakeBossDeath", s.x, s.y); }
      for (const [a, b] of runs) {
        const segs = p.segs.slice(a, b), q0 = segs[0], q1 = segs[1], h = a === 0 ? p.a : Math.atan2(q0.y - q1.y, q0.x - q1.x);
        next.push({ ...p, segs, x: q0.x, y: q0.y, a: h, from: h, k: 1, t: 0, to: a === 0 ? p.to : { x: q0.x + Math.cos(h) * 20, y: q0.y + Math.sin(h) * 20 }, path: a === 0 ? p.path : segs.map((s) => ({ x: s.x, y: s.y })), mid: { ...p.mid }, shotCd: SNAKE.first, pause: 2 });
      }
    }
    this.parts2 = next; for (const p of next) this.soften(p);
    if (!next.length) { this.dying = 0; this.host.sfx("bossDeathAnticipation", this.x, this.y); }
  }
  // called up by its bait: it comes from wherever it is, and bursts out by it
  engage(at: Pt) { this.placed = true; if (!this.parts2.length) { this.x = at.x + 40; this.y = at.y; this.whole(); } this.bait = { ...at }; this.mode = "lured"; this.host.sfx("snakeBossGrowl", at.x, at.y); }
  update(dt: number) {
    const P = this.host.player(), S = SNAKE; this.clock += dt;
    this.shotsMove(dt, P);
    if (!this.placed) { if ((this.tryIn -= dt) <= 0) { this.tryIn = 1; this.place(false); } return; }
    const h = this.parts2[0]; if (h && this.dying < 0) { this.x = h.x; this.y = h.y; }
    let d = 1e6; for (const p of this.parts2) for (const s of [p.segs[0], p.segs[p.segs.length >> 1], p.segs[p.segs.length - 1]]) d = Math.min(d, Math.hypot(P.x - s.x, P.y - s.y));
    if (this.dying >= 0) d = Math.hypot(P.x - this.x, P.y - this.y);
    this.away = d; this.near = d < 45; this.fighting = this.mode !== "roam" && this.dying < 0 && P.alive && d < 40; this.wait -= dt;
    if (this.mode === "roam" && (this.see -= dt) <= 0) {
      this.see = 1; const b = this.host.bait(BAIT, this.x, this.y, S.bait); if (b && this.mine(b.x, b.y)) this.engage(b);
    }
    if (this.mode === "lured") {
      const b = this.bait!, left = Math.hypot(b.x - this.x, b.y - this.y);
      if (left < 2) { this.host.smash(Math.floor(b.x), Math.floor(b.y)); this.fight(); } else if (Math.floor(this.clock) !== Math.floor(this.clock - dt) && !this.host.bait(BAIT, b.x, b.y, 1.5) && !this.called) this.calm();
    } else if (this.mode === "fight" && this.dying < 0 && (d > S.leash || !P.alive)) this.calm();
    if (this.mode !== "roam" || this.away < 150) for (const p of this.parts2) this.move(p, dt, P);
    if (this.dying >= 0) this.dying += dt;
    for (const s of [...this.falling]) if ((s.die += dt) >= S.dying) { this.falling.splice(this.falling.indexOf(s), 1); s.look.clear(); this.host.puff("SnakeDeathCarapace", s.x, s.y, 8, 1); this.host.puff("SnakeDeathFlesh", s.x, s.y, 8, 1); this.host.sfx("slimeBigSplat", s.x, s.y); }
    this.draw(dt);
    if (this.dying > S.dying + 0.6 && !this.falling.length) {
      this.dying = -1; this.mode = "roam"; this.gfx?.clear(); this.dead = true; this.host.died(this); this.dead = false; // (another is out there before long: one is always kept in the world)
      this.settle();
    }
  }
  called = false; // drawn up without a bait standing there (tests)
  private fight() { this.mode = "fight"; this.bait = null; this.called = false; this.appear = 0; for (const p of this.parts2) { p.mid = { x: p.x, y: p.y }; p.t = 0; this.soften(p); } this.host.shake(0.4, 2); }
  // out of reach: down it goes, whole again
  private calm() { this.mode = "roam"; this.bait = null; this.called = false; for (const b of this.balls) b.spr.destroy(); this.balls = []; if (this.parts2.length !== 1 || this.parts2[0].segs.length < SNAKE.n) this.whole(); else for (const s of this.parts2[0].segs) { s.hp = this.full; s.soft = false; } this.hp = this.max; }
  private aim(p: Part, to: Pt) { p.to = to; p.from = p.a; p.k = 0; p.t = SNAKE.turn; }
  private move(p: Part, dt: number, P: { x: number; y: number; alive: boolean }) {
    const S = SNAKE, rage = this.mode !== "roam" && p.segs.length <= S.rage;
    if (p.pause > 0) { p.pause -= dt; p.segs.forEach((s, i) => { s.up ||= this.mode === "fight" && i <= this.appear * 5; }); return; }
    const reached = Math.hypot(p.to.x - p.x, p.to.y - p.y) < 2, turn = (p.t -= dt) <= 0; let speed: number;
    if (this.mode === "lured") { const b = this.bait!, d = Math.hypot(b.x - p.x, b.y - p.y); speed = S.lure[0] + (S.lure[1] - S.lure[0]) * clamp(d / 60); if (turn || Math.hypot(p.to.x - b.x, p.to.y - b.y) > 0.3) this.aim(p, { ...b }); if (d < 12) { p.a = Math.atan2(b.y - p.y, b.x - p.x); p.k = 1; p.from = p.a; } } // [ours: straight at it when close, so it never circles it]
    else if (this.mode === "roam") {
      speed = this.visits > 0 ? S.fast : S.slow;
      // now and then it comes by to see you, under the water [decompiled: goingToPlayerCooldownTimer 15 to 60 minutes]
      if (this.visits > 0) { if (!this.mine(P.x, P.y)) this.visits = 0; else if (reached || Math.hypot(p.to.x - P.x, p.to.y - P.y) > 20) { if (reached) this.visits--; this.aim(p, { x: P.x + rnd(-15, 15), y: P.y + rnd(-15, 15) }); if (!this.visits) this.visit = rnd(2700, 3600); } }
      else { if ((this.visit -= dt) <= 0) { this.visit = rnd(900, 3600); if (this.mine(P.x, P.y)) this.visits = 6; } if (reached || !this.mine(p.to.x, p.to.y)) this.aim(p, this.wander(p)); }
    } else {
      speed = rage ? S.slow : S.fast;
      const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) || 1, off = Math.hypot(P.x - p.mid.x, P.y - p.mid.y), far = { x: p.x + (dx / d) * Math.max(d, 20), y: p.y + (dy / d) * Math.max(d, 20) };
      if (reached || turn) { if (d > 12 && off < 80) this.aim(p, far); else if (reached) this.aim(p, { x: p.mid.x + (p.mid.x < p.to.x ? -1 : 1) * rnd(15, 20), y: p.mid.y + rnd(-10, 10) }); else p.t = S.turn; }
      if (d > 8 && off < 30 && Math.abs(wrap(Math.atan2(dy, dx) - p.a)) < 1.22) p.to = far;
    }
    p.k = Math.min(1, p.k + dt / S.turn);
    const want = Math.atan2(p.to.y - p.y, p.to.x - p.x); p.a = p.from + wrap(want - p.from) * p.k;
    const w = Math.sin((this.clock * Math.PI) / S.waveT) * S.wave, fx = Math.cos(p.a) - Math.sin(p.a) * w, fy = Math.sin(p.a) + Math.cos(p.a) * w, l = Math.hypot(fx, fy);
    p.x += (fx / l) * speed * dt; p.y += (fy / l) * speed * dt;
    record(p.path, p, S.n * 6); this.lay(p);
    const near = this.mode === "lured" && Math.hypot(this.bait!.x - p.x, this.bait!.y - p.y) < 8, above = this.mode === "fight" || near;
    this.appear += dt;
    // it comes up piece by piece, 5 a second [decompiled: appearTimer], and what it swims through turns to water
    p.segs.forEach((s, i) => { if (!above || i <= this.appear * (this.mode === "roam" ? 15 : 5)) s.up = above; });
    if (above) {
      const c = Math.cos(p.a), n = Math.sin(p.a), m = 0.6;
      for (const [ahead, wide] of [[3 * m, 3.33 * m], [4 * m, 1.33 * m]]) for (let k = -wide; k <= wide + 0.01; k += 0.5) this.host.sea(Math.floor(p.x + c * ahead - n * k), Math.floor(p.y + n * ahead + c * k));
    }
    for (const s of p.segs) if (s.up && s.rise > 0.3) {
      s.cd -= dt;
      const d = Math.hypot(P.x - s.x, P.y - (s.y + S.down * 0.5));
      if (s.cd <= 0) { s.cd = rnd(S.cd[0], S.cd[1]); if (P.alive && this.wait <= 0 && d < S.r) { this.wait = 0.4; this.host.hurt(S.damage * this.scale.damage, s.x, s.y, S.push); } } // [ours: no two pieces within 0.4 s]
    }
    // down to its last six pieces, a snake throws lightning all round
    if (!rage || this.mode !== "fight") { p.shotCd = S.first; p.hum = false; return; }
    const was = p.shotCd; p.shotCd -= dt;
    if (was > 3 && p.shotCd <= 3) this.host.sfx("snakeBossElectricChargeUp", p.x, p.y);
    if (p.shotCd > 0) return;
    p.shotCd = rnd(S.shot[0], S.shot[1]); this.host.sfx("electricProjectileSpawnSfx", p.x, p.y);
    for (let i = 0; i < S.shots; i++) { const a = p.a + (i * 18 * Math.PI) / 180, spr = new Sprite(); spr.anchor.set(0.5); this.host.glow.addChild(spr); this.balls.push({ x: p.x + c4(p.a) * 4, y: p.y + s4(p.a) * 4, vx: Math.cos(a) * S.ball.speed, vy: Math.sin(a) * S.ball.speed, t: 0, spr }); }
  }
  private wander(p: Part): Pt {
    const r = Math.atan2(p.y, p.x);
    for (let i = 0; i < 24; i++) { const a = r + ((this.back ? -1 : 1) * Math.PI) / 2 + (i < 12 ? rnd(-0.87, 0.87) : rnd(-Math.PI, Math.PI)), x = p.x + Math.cos(a) * SNAKE.step, y = p.y + Math.sin(a) * SNAKE.step; if (Math.abs(Math.hypot(x, y) - SNAKE.ring) <= SNAKE.deviation * 1.5 && this.mine(x, y)) return { x, y }; }
    this.back = !this.back; return { x: p.x + rnd(-20, 20), y: p.y + rnd(-20, 20) };
  }
  private shotsMove(dt: number, P: { x: number; y: number; alive: boolean }) {
    const B = SNAKE.ball, T = this.host.T;
    if (!this.ball.length) { const t = this.host.tex("electricProjectile_idle.png"); if (t) for (let i = 0; i < 12; i++) this.ball.push(new Texture({ source: t.source, frame: new Rectangle((i * t.width) / 12, 0, t.width / 12, t.height) })); }
    for (const b of [...this.balls]) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const hit = P.alive && Math.hypot(P.x - b.x, P.y - b.y) < B.r + 0.2;
      if (hit) this.host.hurt(SNAKE.damage * this.scale.damage, b.x - b.vx, b.y - b.vy, 0);
      if (hit || b.t > B.life || this.host.wall(Math.floor(b.x), Math.floor(b.y))) { this.host.puff("ImpactElectricProjectileYellow", b.x, b.y, 0, 0.5); b.spr.destroy(); this.balls.splice(this.balls.indexOf(b), 1); continue; }
      b.spr.texture = this.ball[Math.floor(b.t * 20) % 12] ?? Texture.EMPTY; b.spr.position.set(Math.round(b.x * T), Math.round((b.y - 0.5) * T));
    }
  }
  private zap(g: Graphics, a: Pt, b: Pt, color: number, w: number) {
    const T = this.host.T, n = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 3));
    for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? 3 : 0, x = Math.round((a.x + (b.x - a.x) * k) * T + rnd(-j, j)), y = Math.round((a.y + (b.y - a.y) * k) * T + rnd(-j, j)); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke({ width: w, color, alpha: 0.9 });
  }
  private draw(dt: number) {
    const S = SNAKE, H = this.host, T = H.T;
    if (!this.near) { for (const p of this.parts2) for (const s of p.segs) s.look.off(""); this.gfx?.clear(); return; }
    const g = (this.gfx ??= (() => { const q = new Graphics(); H.glow.addChild(q); return q; })()); g.clear(); this.tags = [];
    const pulse = 0.5 + 0.5 * Math.sin(this.clock * Math.PI * 2 * (3 / 2)); // [data: vulnerableSegmentPulseFrequency 3; guess: how it is counted]
    const one = (s: Seg, i: number, n: number, rage: boolean, charge: number) => {
      const wet = H.water(Math.floor(s.x), Math.floor(s.y));
      s.rise = clamp(s.rise + (s.up ? 0.5 : -1) * dt); s.land = clamp(s.land + (!s.up && !wet ? 1 : -0.35) * dt * 2); s.flash = Math.max(0, s.flash - dt);
      const h = S.under + (S.over - S.under) * s.rise - s.land * 2 - i * 0.05, a = (s.deg * Math.PI) / 180, W = S.swim;
      const j = Math.sin(i * W[0] - this.clock * Math.PI * W[1]) * (1 - Math.exp(-i * W[2])) * W[3] * s.rise, x = s.x - Math.cos(a) * j, y = s.y + Math.sin(a) * j;
      const set = i === 0 ? WORM.head : i === n - 1 ? WORM.tail : WORM.body, hot = s.flash > 0 || s.die >= 0;
      const o = { clip: true, deep: wet, tint: rage ? 0xffc0b3 : 0xffffff, glow: hot ? 1 : rage ? 0.8 : 0, glowTint: 0xffc060 }, z = (y + 0.5) * T;
      s.look.paint(H, "p", set, s.deg, x, y + 1, h, z, o);
      if (i === 0) s.look.paint(H, "j", WORM.jaws, s.deg, x, y + 1, h, z + 1, { ...o, lift: 0.75, glow: charge }); else s.look.off("j");
      if (s.soft && i && i < n - 1) s.look.paint(H, "s", WORM.soft, s.deg, x, y + 1, h, z + 1, { ...o, glow: hot ? 1 : 0.25 + 0.6 * pulse, glowTint: 0xffcc4c }); else s.look.off("s");
      if (s.up && wet && s.rise > 0.2 && Math.random() < dt * 2) { const q = Math.random() < 0.5 ? -2.3 : 2.3; H.ripple(x + Math.cos(a) * q, y - Math.sin(a) * q); } // the wash along its two sides
      if (s.up && s.rise > 0 && s.rise < 0.1 && Math.random() < dt * 8) H.puff("WaterImpact", x, y, 4);
      // how much life an open piece has left
      if (s.soft && s.rise > 0.5 && s.die < 0) { this.tags.push({ x, y: y - 1.6 }); const bx = Math.round(x * T) - 12, by = Math.round((y - 1.6) * T); g.rect(bx - 1, by - 1, 26, 4).fill(0x1a0f0a).rect(bx, by, Math.round(24 * clamp(s.hp / this.full)), 2).fill(0xd84040); }
      return { x, y: y + 1 - h - 1.4 };
    };
    for (const p of this.parts2) {
      const n = p.segs.length, rage = this.mode === "fight" && n <= S.rage, charge = rage ? 1 - Math.min(p.shotCd, 3) / 3 : 0, at = p.segs.map((s, i) => one(s, i, n, rage, charge));
      if (charge > 0) { const c = at[0], a = p.a, side = { x: -Math.sin(a) * 1.8, y: Math.cos(a) * 1.8 }, q = { x: c.x + Math.cos(a) * 0.6, y: c.y + 1 + Math.sin(a) * 0.6 }; this.zap(g, { x: q.x - side.x, y: q.y - side.y }, { x: q.x + side.x, y: q.y + side.y }, 0xffe070, 2); g.circle(Math.round(q.x * T), Math.round(q.y * T), (0.1 + charge * 0.6) * T).fill({ color: 0xffd860, alpha: 0.8 }); }
      // sparks run from thorn to thorn along it [approximation: which thorns]
      if (rage) { const k = (((Math.floor(-this.clock * 10) % 10) + 10) % 10); if (k < n - 1) this.zap(g, at[k], at[k + 1], 0xffd040, 1); }
    }
    for (const s of this.falling) one(s, s.i || 1, SNAKE.n + 1, false, 0);
  }
  lights() { const out = this.balls.map((b) => ({ x: b.x, y: b.y, h: 0.5, r: 3, s: 0.5, c: [255, 220, 110] as [number, number, number] })); if (this.near) for (const p of this.parts2) { if (this.mode === "fight" && p.segs.length <= SNAKE.rage) out.push({ x: p.x, y: p.y, h: 1, r: 5, s: 0.7, c: [255, 200, 80] }); for (const s of p.segs) if (s.soft && s.rise > 0.5) out.push({ x: s.x, y: s.y, h: 1, r: 2.5, s: 0.35, c: [255, 204, 76] }); } return out; }
  hum(add: (sound: string, x: number, y: number) => void) { if (!this.near) return; for (const p of this.parts2) { add(p.segs[0].rise > 0.4 ? "snakeBossGrowlLoop" : "snakeBossGrowlUnderwaterLoop", p.x, p.y); const m = p.segs[p.segs.length >> 1]; if (m.rise > 0.4) add("waterLoop", m.x, m.y); } }
  save(): BossSave { return this.placed ? { x: Math.round(this.x), y: Math.round(this.y) } : {}; }
}
const c4 = Math.cos, s4 = Math.sin;

// ===== The worms in the wild: the Nilipede and the Clay Burrower =====
// [data: WormSegmentEntity / ClayWormSegmentEntity: initialLength 12, spread 0.55, additionalHorizontalSpread 0.025, turnDuration 1,
// wavinessTurnTime 1.5, wavinessAmplitude 0.35, attackRadius 0.6, playerTargetCooldown 1.5-6, tooCloseAvoidanceStrength 9 and 6,
// distanceAllowedToMoveAwayFromCombatStartPosition 30, slowDownForWalls]
export const BURROW = { n: 12, gap: 0.55, side: 0.025, turn: 1, wave: 0.35, waveT: 1.5, rest: [1.5, 6], past: [6, 9], leash: 30, r: 0.6 };
// the Searpent: only in the water, and peaceful until you hit it; 1.45 times as fast then [data: SerpentWormSegmentEntity]
// the Sulfur Worm: short and quick, and it leaves acid blobs behind that burst after 2.5 s [data: AmoebaWormSegmentEntity, AmoebaBombEntity
// explodeDuration 2.5, damage 590, WormSmallSulfurExplosionEntity radius 2]
export const ACID_WORM = { ...BURROW, n: 5, gap: 0.4, side: 0.1, turn: 0.5, wave: 0.7, waveT: 1, rest: [0.2, 0.7], leash: 40, r: 0.5 };
export const ACID_BLOB = { every: [0.6, 3.2], life: 2.5, damage: 590, r: 2 };
export const SEA_WORM = { ...BURROW, n: 18, gap: 0.5, side: 0, wave: 0.8, waveT: 0.9, rest: [1, 1], angry: 1.45, damage: 205 };
// the way nearest to where it wants to go that keeps to the water, as an angle; null: none
export const stayWet = (a: number, wet: (a: number) => boolean): number | null => { for (let i = 0; i <= 10; i++) for (const s of i ? [1, -1] : [1]) if (wet(a + s * i * 0.314)) return a + s * i * 0.314; return null; };
export type Snake = { a: number; t: number; rest: number; to: Pt; home: Pt; path: Pt[] };
export const newSnake = (x: number, y: number, a = Math.random() * 6.283): Snake => ({ a, t: 0, rest: 0, to: { x, y }, home: { x, y }, path: Array.from({ length: 60 }, (_, i) => ({ x: x - Math.cos(a) * i * 0.02, y: y - Math.sin(a) * i * 0.02 })) });
// [decompiled: SnakeWormMovementJob] straight for you, turning at most 180 degrees in `turn` seconds, past you, and round again after
// a while. Gives the way it goes this moment, length 1
export function snakeStep(s: Snake, at: Pt, you: Pt | null, N: { turn: number; wave: number; waveT: number; rest: number[]; past: number[]; leash: number; close?: number }, dt: number): [number, number] {
  s.t += dt; s.rest -= dt;
  const there = Math.hypot(s.to.x - at.x, s.to.y - at.y) < 0.5;
  if (s.rest > 0) { if (there) s.to = { x: s.home.x + rnd(-15, 15), y: s.home.y + rnd(-10, 10) }; }
  else if (you && Math.hypot(you.x - s.home.x, you.y - s.home.y) < N.leash) {
    s.to = { ...you };
    const d = Math.hypot(you.x - at.x, you.y - at.y);
    if (d < (N.close ?? 1)) { const k = rnd(N.past[0], N.past[1]); s.rest = rnd(N.rest[0], N.rest[1]); s.to = { x: you.x + ((you.x - at.x) / (d || 1)) * k, y: you.y + ((you.y - at.y) / (d || 1)) * k }; }
  } else if (there) s.to = { x: s.home.x + (s.home.x < s.to.x ? -1 : 1) * rnd(15, 20), y: s.home.y + rnd(-10, 10) };
  const most = (Math.PI / N.turn) * dt;
  s.a += clamp(wrap(Math.atan2(s.to.y - at.y, s.to.x - at.x) - s.a), -most, most);
  const w = Math.sin((s.t * Math.PI) / N.waveT) * N.wave, x = Math.cos(s.a) - Math.sin(s.a) * w, y = Math.sin(s.a) + Math.cos(s.a) * w, l = Math.hypot(x, y);
  return [x / l, y / l];
}

// ===== A nilipede =====
export class Nilipede {
  x: number; y: number; hp: number; a = Math.random() * 6.283; t = 0; dead = false; at: Pt[];
  private to: Pt; private home: Pt; private rest = 0; private cd = 1; private path: Pt[] = []; private looks: Look[] = []; private flash = 0; private host: BossHost; private scale: { hp: number; damage: number };
  constructor(host: BossHost, x: number, y: number, scale: { hp: number; damage: number }) {
    this.host = host; this.scale = scale; this.x = x; this.y = y; this.home = { x, y }; this.to = { x, y }; this.hp = NILI.hp * scale.hp;
    for (let i = 0; i < 60; i++) this.path.push({ x: x - Math.cos(this.a) * i * 0.02, y: y - Math.sin(this.a) * i * 0.02 });
    this.at = wormFollow(this.path, NILI.n, 0.1, 0); this.looks = this.at.map(() => new Look());
  }
  hit(dmg: number) { this.hp -= dmg; this.flash = 0.15; this.host.sfx("larvaTakeDamage", this.x, this.y); if (this.hp <= 0 && !this.dead) { this.gone(); for (const p of this.at) this.host.puff("SnakeDeathFlesh", p.x, p.y, 2); this.host.sfx("slimeBigSplat", this.x, this.y); } }
  gone() { this.dead = true; for (const l of this.looks) l.clear(); }
  // [decompiled: SnakeWormMovementJob] straight for you at 180 degrees a second, past you, and round again after a while
  update(dt: number) {
    if (this.dead) return;
    const N = NILI, P = this.host.player(); this.t += dt; this.rest -= dt; this.cd -= dt; this.flash -= dt;
    if (this.rest <= 0) {
      if (P.alive && Math.hypot(P.x - this.home.x, P.y - this.home.y) < N.leash) {
        this.to = { x: P.x, y: P.y }; const d = Math.hypot(P.x - this.x, P.y - this.y);
        if (d < 1) { const k = rnd(N.past[0], N.past[1]); this.rest = rnd(N.rest[0], N.rest[1]); this.to = { x: P.x + ((P.x - this.x) / (d || 1)) * k, y: P.y + ((P.y - this.y) / (d || 1)) * k }; }
      } else if (Math.hypot(this.to.x - this.x, this.to.y - this.y) < 0.5) this.to = { x: this.home.x + (this.home.x < this.to.x ? -1 : 1) * rnd(15, 20), y: this.home.y + rnd(-10, 10) };
    } else if (Math.hypot(this.to.x - this.x, this.to.y - this.y) < 0.5) this.to = { x: this.home.x + rnd(-15, 15), y: this.home.y + rnd(-10, 10) };
    const off = wrap(Math.atan2(this.to.y - this.y, this.to.x - this.x) - this.a), most = (Math.PI / N.turn) * dt; this.a += clamp(off, -most, most);
    const w = Math.sin((this.t * Math.PI) / N.waveT) * N.wave, fx = Math.cos(this.a) - Math.sin(this.a) * w, fy = Math.sin(this.a) + Math.cos(this.a) * w, l = Math.hypot(fx, fy), sp = this.host.wall(Math.floor(this.x), Math.floor(this.y)) ? 0.5 : 1;
    this.x += (fx / l) * N.speed * sp * dt; this.y += (fy / l) * N.speed * sp * dt;
    record(this.path, this, 60); this.at = wormFollow(this.path, N.n, N.gap * clamp(this.t * 2, 0.2, 1), N.side);
    if (this.cd <= 0 && P.alive && this.at.some((p) => Math.hypot(P.x - p.x, P.y - p.y) < N.r + 0.3)) { this.cd = rnd(N.cd[0], N.cd[1]); this.host.hurt(N.damage * this.scale.damage, this.x, this.y, N.push, undefined, "poison" /* [data: NatureWormSegmentEntity ChanceToApplyPoisoned 490] */); }
    const T = this.host.T;
    this.at.forEach((p, i) => { const set = i === 0 ? NILIPEDE.natureWormHead : i === this.at.length - 1 ? NILIPEDE.natureWormTail : NILIPEDE.natureWormBody, wet = this.host.water(Math.floor(p.x), Math.floor(p.y)); this.looks[i].paint(this.host, "p", set, wormFacing(this.at, i), p.x, p.y + 0.31, wet ? -0.3 : 0, (p.y + 0.3) * T, { clip: wet, tint: this.flash > 0 ? 0xff9090 : 0xffffff, glow: 0.8 }); });
  }
}
