// Urschleim: a wall of slime fifty tiles long that rolls round the world for ever, far out. It can't be hurt until its three bulbs
// are burst; then it stops, its head comes out for a while, and it rolls on.
// [data: WallBossEntity, WallBossBulbEntity, WallBossHeadEntity, WallBoss.prefab, WallBossBulb.prefab, WallBossHead.prefab and its clips;
//  decompiled: WallBossSystem, WallBoss, WallBossBulb, WallBossHead, WallBossPupilController, PugScanServerSystem.SummonEntityJob]
import { Graphics, Sprite } from "pixi.js";
import { type Boss, type BossHost, type BossPart, type BossSave } from "./bosses";
import { facing } from "./hydra";
import { euler, type Pose, type Q, qmul, RigPainter } from "./rig";
import { RIGS, type Rig } from "./rigData";

export const URSCHLEIM = {
  hp: 249826, bulb: 17880, ring: 1265, side: 5, gap: 50 / 11, r: 4.5, bulbs: [-2, 0, 2], bulbAt: 4, headAt: 3, // side: pieces each way from the middle
  slither: 0.8, body: 3, // body: the round shape weapons strike
  damage: 20000, every: 0.25, half: 1, first: 3,
  speed: 3.5, rush: 4, lonely: 5, accel: 1, brake: [1.5, 1.5, 1.5, 0], brakeFor: [5, 0.5, 0.5, 1], // by how many bulbs are left
  before: 2, after: 2, open: 20, openHurt: 10, part: 0.25, regen: 0.1, regenEvery: 5,
  behind: 2, near: 45, alone: 60, // behind: degrees behind you, where the cell calls it; alone: [guess: how far off the game puts it to sleep]
  roll: 10, radius: 6, chest: 194, loot: 705,
  neck: { n: 5, gap: 0.75, out: 1, exp: 2, speed: -2, freq: 0.15, amp: 0.5, speedY: 0.9, freqY: 0.1, ampY: 0.75, offY: 0.5 },
  die: { scream: 0, thud: 2.617, melt: 3, burst: 4.5, each: 0.12, meltFor: 5, fade: 1 },
};
const GEL: [number, number, number] = [0.258, 0.341, 0.377]; // light shows through its edges [data: WallBoss.mat _TranslucencyColor]
// bright spots where the light catches it [data: _HighlightColor, _HighlightSize, _HighlightY; how strong: by eye, from the wiki's pictures]
const GLINT = { c: [84, 150, 96] as [number, number, number], size: 0.02, up: 20 }, SHEEN = { c: [40, 86, 80] as [number, number, number], size: 0.05, up: 30 };
const U = URSCHLEIM, N = U.neck, TAU = Math.PI * 2, PINK: [number, number, number] = [255, 84, 180];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const steep = (v: number, e: number) => Math.sign(v) * (1 - Math.exp(-Math.abs(v) * e));
type V3 = [number, number, number]; type Pt = { x: number; y: number };
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const turned = (q: Q, v: V3): V3 => { const [x, y, z, w] = q, t = cross([x, y, z], v).map((n) => n * 2) as V3; return add(add(v, t, w), cross([x, y, z], t)); };
const snap = (v: number) => Math.round(v * 16) / 16;

// Where it is, by how far round it has gone (clockwise from the top), and which way it goes there
export const ringAt = (a: number) => ({ x: Math.sin(a) * U.ring, y: -Math.cos(a) * U.ring, out: { x: Math.sin(a), y: -Math.cos(a) }, go: { x: Math.cos(a), y: Math.sin(a) } });
export const pieceAt = (a: number, i: number, wave: number): Pt => {
  const c = ringAt(a), s = Math.sin(wave + (i * Math.PI) / 2);
  return { x: c.x + c.out.x * U.gap * i + c.go.x * s, y: c.y + c.out.y * U.gap * i + c.go.y * s };
};
// How strong the ground shakes, by how far off its middle is (0 to 60 tiles) [data: shakeIntensityCurve]
export const quake = (d: number) => {
  const k = clamp(d / 60), [a, b] = k < 0.6351974 ? [[0, 0.0029907, 0.1353718], [0.6351974, 0.9707638, -0.7320116]] : [[0.6351974, 0.9707638, -0.7320116], [1, 0.2, 0.0519029]];
  const w = b[0] - a[0], u = (k - a[0]) / w, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * w * a[2] + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * w * b[2];
};
// Which piece the head comes out of: the one nearest you, or the next one in [decompiled: headSegmentNumberPosition]
export const headFrom = (at: Pt[], you: Pt) => { let best = 0, bd = Infinity; at.forEach((p, k) => { const d = Math.hypot(p.x - you.x, p.y - you.y); if (d < bd) { bd = d; best = k - U.side; } }); return best - Math.sign(best); };

// ---------- The neck: four points from the tip back to the body, pieces strung along the curve between them ----------
const catmull = (a: V3, b: V3, c: V3, d: V3, t: number) => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)) as V3;
export function neckAt(P: V3[], shown: number, bob: number, weight: number, rattle: number) {
  const n = P.length, A = add(add(P[0], P[0]), P[1], -1), Z = add(add(P[n - 1], P[n - 1]), P[n - 2], -1); // [approximation: how its two ends go on]
  const D = P.slice(1).map((q, i) => Math.hypot(...add(q, P[i], -1))), total = D.reduce((a, b) => a + b, 0);
  const on = (t: number): V3 => { const want = total * t; let from = 0; for (let i = 0; i < n - 1; i++) { if (from + D[i] > want) return catmull(P[i - 1] ?? A, P[i], P[i + 1], P[i + 2] ?? Z, (want - from) / D[i]); from += D[i]; } return P[n - 1]; };
  const sway = (side: V3, t: number, speed: number, amp: number) => side.map((v) => v * Math.cos((bob * speed + t * total * N.freq) * TAU) * amp) as V3;
  const frame = (t: number) => {
    const u = t - 0.001; let a = on(t), b = on(u); const s0 = unit(cross([0, 1, 0], unit(add(a, b, -1))));
    const up = (q: V3, k: number): V3 => { const w = weight * (1 - k), m = add(q, sway(s0, k, N.speed, N.amp * w)); m[1] += (Math.sin((bob * N.speedY + k * total * N.freqY + N.offY) * TAU) * 0.5 + 0.5) * N.ampY * w; return m; };
    a = up(a, t); b = up(b, u);
    const back = unit(add(a, b, -1)), side = unit(cross([0, 1, 0], back)); let at = a;
    if (rattle > 1e-6) at = add(at, sway(side, t, 10, rattle * 0.35));
    return { at: at.map(snap) as V3, back, up: cross(back, side) };
  };
  const t0 = (1 - shown) ** N.exp, pieces: (V3 | null)[] = [];
  for (let i = 1; i < N.n; i++) { const t = t0 + (i * N.gap) / total; pieces.push(t > 1 ? null : frame(t).at); }
  return { head: frame(Math.min(t0, 0.9999)), pieces, hidden: t0 > 0.9999 };
}

// ---------- Its parts as things to paint ----------
const one: Q = [0, 0, 0, 1];
const lump = (between: boolean): Rig => {
  const src = RIGS.wallBody.nodes, seg = src.find((n) => n.n === "Segment")!, m = src.find((n) => n.n === (between ? "SupportSegment" : "WallBossBody2"))!, squash = src.find((n) => n.n === "3DScaler")!;
  return { nodes: [{ ...squash, up: -1 }, { ...seg, up: 0, pos: between ? [0, 1.5 / squash.sc[1], 0] : seg.pos }, { ...m, up: 1, pos: [0, 0, 0] }], mats: RIGS.wallBody.mats, clips: {} };
};
const neckRig = (): Rig => {
  const nodes: Rig["nodes"] = [{ n: "root", up: -1, pos: [0, 0, 0], rot: one, sc: [1, 0.7, 1] }];
  const put = (src: Rig) => { const b = nodes.length; src.nodes.forEach((n) => nodes.push({ ...n, up: n.up < 0 ? 0 : n.up + b, pos: n.up < 0 ? [0, 0, 0] : n.pos })); };
  for (let i = 1; i < N.n; i++) put(RIGS.wallNeck); put(RIGS.wallHead);
  return { nodes, mats: { ...RIGS.wallNeck.mats, ...RIGS.wallHead.mats }, clips: {} };
};
const rest = (rig: Rig): Pose => rig.nodes.map((n) => ({ pos: [...n.pos], rot: [...n.rot] as Q, sc: [...n.sc], on: true, self: true }));
class Look { // one thing's picture, and its shine
  readonly paint: RigPainter; pose: Pose; body: Sprite | null = null; shine: Sprite | null = null; due = 0;
  constructor(rig: Rig, w: number, h: number, ox: number, oy: number) { this.paint = new RigPainter(rig, w, h, ox, oy); this.pose = rest(rig); this.due = Math.random() / U.roll; }
  ready(host: BossHost, glows: boolean) {
    if (!this.paint.ready && !this.paint.load(host.file, host.tex)) return false;
    if (!this.body) { this.body = new Sprite(this.paint.tex!); host.layer.addChild(this.body); if (glows) { this.shine = new Sprite(this.paint.glow!); host.glow.addChild(this.shine); } }
    return true;
  }
  put(host: BossHost, x: number, y: number, z: number, alpha = 1) { for (const s of [this.body, this.shine]) if (s) { s.visible = alpha > 0; s.alpha = alpha; s.position.set(Math.round(x * host.T) - this.paint.ox, Math.round(y * host.T) - this.paint.oy); s.zIndex = z * host.T; } }
  hide() { for (const s of [this.body, this.shine]) if (s) s.visible = false; }
}
type Piece = { x: number; y: number; rot: Q; rest: Q; t: [number, number]; look: Look | null; mid: Look | null };
type Bulb = { i: number; hp: number; hurt: number; grown: number; look: Look | null };

export class Urschleim implements Boss {
  id = "urschleim"; name = "Urschleim"; tags: { x: number; y: number }[] = []; hp: number; max: number; x = 0; y = 0;
  near = false; fighting = false; dying = -1; dead = false; sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  a = 0; speed = 0; state: "roam" | "before" | "open" | "after" = "roam"; bulbs: Bulb[]; pieces: Piece[]; headI = 0; shown = 0; out = false;
  private host: BossHost; private wave = 0; private clock = 0; private timer = 0; private brake = 1; private brakes = 0; private left = 3; private started = 0; private wasHp = 0;
  private hitT = U.first; private healT = 0; private shakeT = 0; private bob = 0; private hurtT = -9; private pupilT = -1; private gaveUp = false; private gone = 0; private away = 1e6;
  private neck: Look | null = null; private path: RigPainter; private bars: Graphics | null = null; private rolls: Q[];
  private bulbHp: number;
  constructor(host: BossHost, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.max = Math.round(U.hp * scale.hp); this.bulbHp = Math.round(U.bulb * scale.hp); this.hp = saved?.hp ?? this.max; this.dead = !!saved?.dead;
    if (saved?.x !== undefined && saved.y !== undefined) this.a = Math.atan2(saved.x, -saved.y);
    const spin = (): Q => euler(Math.random() * 360, Math.random() * 360, Math.random() * 360);
    this.pieces = Array.from({ length: U.side * 2 + 1 }, () => ({ x: 0, y: 0, rot: spin(), rest: spin(), t: [Math.random(), Math.random()], look: null, mid: null }));
    this.bulbs = U.bulbs.map((i) => ({ i, hp: this.bulbHp, hurt: -9, grown: 9, look: null }));
    this.path = new RigPainter(RIGS.wallPath, 1, 1, 0, 0); this.rolls = Array.from({ length: N.n - 1 }, () => euler(0, 0, Math.random() * 360));
    this.lay();
  }
  // Called back by a Primeval Slime Cell: it comes from a little behind you, whole again
  call(you: Pt) {
    this.a = Math.atan2(you.x, -you.y) - (U.behind * Math.PI) / 180; this.dead = false; this.dying = -1; this.gaveUp = false; this.gone = 0; this.hp = this.max; this.speed = 0; this.state = "roam"; this.out = false; this.shown = 0; this.left = 3; this.brakes = 1; this.hitT = U.first;
    for (const b of this.bulbs) { b.hp = this.bulbHp; b.grown = 9; }
    this.lay();
  }
  private lay() { const c = ringAt(this.a); this.x = c.x; this.y = c.y; this.pieces.forEach((p, k) => Object.assign(p, pieceAt(this.a, k - U.side, this.wave))); }
  private ahead(i: number, d: number): Pt { const p = this.pieces[i + U.side], g = ringAt(this.a).go; return { x: p.x + g.x * d, y: p.y + g.y * d }; }
  bulbAt(b: Bulb) { return this.ahead(b.i, U.bulbAt); }
  headAt() { return this.ahead(this.headI, U.headAt); }
  private list(): (BossPart & { bulb?: Bulb; head?: boolean })[] {
    if (this.dying >= 0 || this.dead) return [];
    const out: (BossPart & { bulb?: Bulb; head?: boolean })[] = [];
    if (this.out) for (const d of [4.2, 2.4, 0.6]) out.push({ ...this.ahead(this.headI, U.headAt + d), r: 1.4, head: true });
    for (const b of this.bulbs) if (b.hp > 0) out.push({ ...this.bulbAt(b), r: 1.3, bulb: b });
    for (const p of this.pieces) out.push({ x: p.x, y: p.y, r: U.body });
    return out;
  }
  parts() { return this.near ? this.list() : []; }
  hit(dmg: number, x: number, y: number) {
    let best: ReturnType<Urschleim["list"]>[number] | null = null, bd = 0.1;
    for (const q of this.list()) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } }
    const at = best && { x: best.x, y: best.y };
    if (best?.bulb) {
      const b = best.bulb; b.hp -= dmg; b.hurt = this.clock; this.host.sfx("wallBossBulbTakeDamage", at!.x, at!.y); this.host.puff("WallBossHit", at!.x, at!.y, 8, 1);
      if (b.hp <= 0) { b.hp = 0; this.host.slew(); this.host.sfx("wallBossBulbSplatter", at!.x, at!.y); this.host.puff("WallBossBulb/Bulp Erupt Particles", at!.x, at!.y, 0); }
      return true;
    }
    if (!best?.head) return false;
    this.hp = Math.max(0, this.hp - dmg); this.hurtT = this.clock; this.host.sfx("wallBossHeadTakeDamage", at!.x, at!.y); this.host.puff("WallBossHit", at!.x, at!.y, 8, 1);
    if (this.hp <= 0) { this.dying = 0; this.host.sfx("wallBossDeathScream", this.x, this.y); }
    return true;
  }
  update(dt: number) {
    if (this.dead) return;
    const P = this.host.player(), c = ringAt(this.a), off = clamp((P.x - this.x) * c.out.x + (P.y - this.y) * c.out.y, -25, 25);
    this.clock += dt; this.away = Math.hypot(P.x - this.x - c.out.x * off, P.y - this.y - c.out.y * off); this.near = this.away < U.near;
    this.fighting = this.near && P.alive && this.dying < 0;
    if (this.dying >= 0) this.die(dt); else { this.think(P, dt); this.move(dt); }
    this.shown = clamp(this.shown + (dt * (this.out || this.dying >= 0 ? 1 : -1)) / N.out); this.bob += dt * (this.out || this.dying >= 0 ? 1 : -1);
    if (this.near && this.dying < 0) this.touch(P, dt);
    if (this.dying < 0 && this.away < 60 && (this.shakeT -= dt) <= 0) { this.shakeT = 0.15; const k = quake(Math.hypot(P.x - this.x, P.y - this.y)) * 1.5 * clamp(this.speed / 3); if (k > 0.1) this.host.shake(0.2, k); }
    if (this.dead) this.clear(); else this.draw(dt);
  }
  private think(P: Pt, dt: number) {
    const left = this.bulbs.filter((b) => b.hp > 0).length;
    if (this.timer > 0) this.timer -= dt;
    if (this.state === "roam" && !left) { this.state = "before"; this.timer = U.before; }
    else if (this.state === "before" && this.timer <= 0) {
      this.headI = headFrom(this.pieces, P); this.state = "open"; this.timer = U.open; this.started = this.hp / this.max; this.out = true;
      const h = this.headAt(); // the tiles around it break as it comes
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) this.host.smash(Math.floor(h.x) + i, Math.floor(h.y) + j);
      this.host.sfx("wallBossHeadEmerge", h.x, h.y); this.host.puff("WallBossHead/Emerge Particles", h.x, h.y, 0);
    } else if (this.state === "open") {
      if (this.timer > U.openHurt && this.hp < this.wasHp) this.timer = U.openHurt;
      if (this.timer <= 0 || this.hp / this.max < this.started - U.part) { this.state = "after"; this.timer = U.after; this.out = false; const h = this.headAt(); this.host.puff("WallBossHead/Retract Particles", h.x, h.y, 0); }
    } else if (this.state === "after" && this.timer <= 0) {
      this.state = "roam";
      for (const b of this.bulbs) { b.hp = this.bulbHp; b.grown = 0; const q = this.bulbAt(b); this.host.puff("WallBossBulb/Renew Particles", q.x, q.y, 0, 1); }
    }
    this.wasHp = this.hp;
    const now = this.bulbs.filter((b) => b.hp > 0).length;
    if (now !== this.left) { this.left = now; this.brake = U.brake[now]; this.brakes = U.brakeFor[now]; }
    if (this.brakes > 0) { this.brakes -= dt; this.speed -= this.speed * Math.min(1, this.brake * dt); return; }
    const lone = this.away > U.alone, top = now ? U.speed : 0, want = top + (lone ? U.lonely : 0) + U.rush * (1 - this.hp / this.max);
    if (now) this.speed += (want - this.speed) * Math.min(1, U.accel * dt);
    if (lone && this.hp < this.max) { if ((this.healT += dt) >= U.regenEvery) { this.healT = 0; this.hp = Math.min(this.max, this.hp + Math.floor(this.max * U.regen)); } } else this.healT = 0;
  }
  private move(dt: number) {
    this.a += (this.speed * dt) / U.ring; if (this.a > Math.PI) this.a -= TAU;
    this.wave += dt * U.slither * (this.speed / U.speed);
    const was = this.pieces.map((p) => ({ x: p.x, y: p.y })); this.lay();
    // each lump rolls the way it goes, twice as fast as it would by its size [decompiled: WallBoss.UpdateRotations]
    if (this.near) this.pieces.forEach((p, k) => { const m = 720 / (TAU * U.radius), vx = p.x - was[k].x, vz = -(p.y - was[k].y), q = qmul(euler(vz * m, 0, -vx * m), p.rot), l = Math.hypot(...q) || 1; p.rot = q.map((v) => v / l) as Q; });
  }
  // It isn't solid; whatever its middle rolls over dies [data: its shape has no collision; decompiled: attack box 4.5 by 1, 20000 damage]
  private touch(P: { x: number; y: number; alive: boolean }, dt: number) {
    const c = ringAt(this.a);
    if ((this.hitT -= dt) > 0) return;
    this.hitT = U.every;
    const Q2 = P;
    if (Q2.alive && this.pieces.some((p) => Math.abs((Q2.x - p.x) * c.out.x + (Q2.y - p.y) * c.out.y) < U.r + 0.2 && Math.abs((Q2.x - p.x) * c.go.x + (Q2.y - p.y) * c.go.y) < U.half + 0.2)) this.host.hurt(U.damage, this.x, this.y, 0);
    for (const p of this.pieces) this.host.hurtEnemies(p.x, p.y, U.gap / 2, U.damage);
  }
  private die(dt: number) {
    const D = U.die, was = this.dying, at = (t: number) => was < t && this.dying >= t; this.dying += dt;
    const h = this.headAt();
    if (at(D.thud)) { const tip = this.ahead(this.headI, U.headAt + 3.85); this.host.sfx("wallBossDeathThud", h.x, h.y); this.host.puff("WallBossHead/DeadThumpParticles", tip.x, tip.y, 0); this.host.shake(0.3, 0.3); }
    // the neck bursts piece by piece from the body out, the head last
    for (; this.gone <= N.n && this.dying >= D.burst + this.gone * D.each; this.gone++) {
      const last = this.gone === N.n, q = this.ahead(this.headI, U.headAt + 3.85 * (this.gone / N.n));
      this.host.shake(0.3, 1); this.host.puff(last ? "WallBossHeadDeath" : "WallBossHeadSegmentDeath", q.x, q.y, 0, 0.7); this.host.puff("BossExplosionMiniHorizontal", q.x, q.y, 0, 0.7); this.host.sfx("slimeBigSplat", q.x, q.y);
    }
    if (this.gone > N.n && !this.gaveUp) { this.gaveUp = true; const x = this.x, y = this.y; this.x = h.x; this.y = h.y; this.host.died(this); this.x = x; this.y = y; } // [data: chestSpawnPositionOverride: at the head; guess: when]
    if (this.dying > D.melt + D.meltFor + D.fade) { this.dead = true; this.dying = -1; }
  }
  private clear() { for (const p of this.pieces) { p.look?.hide(); p.mid?.hide(); } for (const b of this.bulbs) b.look?.hide(); this.neck?.hide(); this.bars?.clear(); }
  private draw(dt: number) {
    if (!this.near) { this.clear(); return; }
    const H = this.host, P = H.player(), T = this.clock, D = U.die, go = ringAt(this.a).go, yaw = euler(0, (Math.atan2(go.x, -go.y) * 180) / Math.PI, 0);
    const melt = this.dying < 0 ? 0 : smooth((this.dying - D.melt) / D.meltFor), alpha = this.dying < 0 ? 1 : 1 - smooth((this.dying - D.melt - D.meltFor) / D.fade), red = clamp(1 - (T - this.hurtT) * 2);
    const seen = (q: Pt) => Math.abs(q.x - P.x) < 26 && Math.abs(q.y - P.y) < 18;
    const rage = clamp(Math.floor(((this.speed - U.speed) / U.rush) * 4) / 3); // [guess: its base and top speed]
    const jobs: [number, () => void][] = [];
    this.pieces.forEach((p, k) => {
      const next = this.pieces[k + 1];
      if (seen(p)) {
        const l = (p.look ??= new Look(lump(false), 160, 176, 80, 112));
        if (l.ready(H, false)) {
          if ((l.due -= dt) <= 0) {
            jobs.push([l.due, () => { l.due = 1 / U.roll; l.pose[1].rot = p.rot; l.pose[0].pos = [0, -4 * melt, 0];
            const s = p.t.map((o, i) => 1 + Math.cos((T * 0.25 * 1.2 ** i + o) * TAU) * 0.2);
            l.paint.paint(l.pose, { swell: [1, s[0], s[1]], skirt: [2, 0.7 * (1 - melt)], curve: {}, rim: GEL, glint: GLINT, tint: [1, 1 - red * 0.6, 1 - red * 0.6] }); }]);
          }
          l.put(H, p.x, p.y, p.y + 0.5, alpha);
        }
        if (this.dying < 0) { if (this.speed > 0.5) H.loop(`wall${k}`, "WallBoss/Slime Balls (Attached)", p.x, p.y); if (k % 2) H.loop(`wallsmoke${k}`, "WallBoss/Smoke", p.x, p.y); if (rage > 0.3) H.loop(`wallrage${k}`, "WallBoss/Rage Particles", p.x, p.y); }
        else if (this.dying > D.melt && this.dying < D.melt + D.meltFor) H.loop(`walldie${k}`, "WallBoss/WallBossDyingSlime", p.x, p.y);
      } else p.look?.hide();
      if (!next) return;
      const m = { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2 };
      if (!seen(m)) { p.mid?.hide(); return; }
      const l = (p.mid ??= new Look(lump(true), 160, 176, 80, 112));
      if (!l.ready(H, false)) return;
      if ((l.due -= dt) <= 0) jobs.push([l.due, () => { l.due = 1 / U.roll; l.pose[1].rot = p.rot; l.pose[2].rot = p.rest; l.pose[0].pos = [0, -4 * melt, 0]; l.paint.paint(l.pose, { skirt: [2, 0.7 * (1 - melt)], curve: {}, rim: GEL, glint: GLINT, tint: [1, 1 - red * 0.6, 1 - red * 0.6] }); }]);
      l.put(H, m.x, m.y, m.y + 0.45, alpha);
    });
    jobs.sort((a, b) => a[0] - b[0]); for (const [, f] of jobs.slice(0, 3)) f(); // (a few a frame, those that waited longest first)
    const g = (this.bars ??= (() => { const q = new Graphics(); H.glow.addChild(q); return q; })()); g.clear(); this.tags = [];
    const bar = (x: number, y: number, w: number, k: number) => { const bx = Math.round(x * H.T - w / 2), by = Math.round(y * H.T); g.rect(bx - 1, by - 1, w + 2, 4).fill(0x1a0f0a).rect(bx, by, Math.round(w * clamp(k)), 2).fill(0xd84040); };
    for (const b of this.bulbs) {
      const q = this.bulbAt(b); b.grown += dt;
      if (!seen(q)) { b.look?.hide(); continue; }
      const l = (b.look ??= new Look(RIGS.wallBulb, 112, 112, 56, 72));
      if (!l.ready(H, true)) continue;
      if ((l.due -= dt) <= 0) {
        l.due = Math.max(0, l.due + 1 / 12); const w = T * 10 * TAU, amp = 0.3 * Math.exp(-(T - b.hurt) * 4), k = 1 - Math.exp(-b.grown * 5), f = clamp(1 - (T - b.hurt) * 2);
        l.pose[0].rot = yaw; l.pose[0].pos = [0, -4 * melt, 0]; l.pose[2].on = b.hp > 0; l.pose[2].sc = [k, k, k]; l.pose[2].pos = [0, 1, 2].map((i) => snap(Math.cos(w + i * 1.885) * amp));
        l.paint.paint(l.pose, { curve: { WallBossEye: 3.5 + Math.cos(T * Math.PI) * 1.5 }, tint: [1, 1 - f * 0.7, 1 - f * 0.7] });
      }
      l.put(H, q.x, q.y, q.y + (go.y < -0.3 ? -0.2 : 0.6), alpha);
      if (b.hp > 0 && this.dying < 0) bar(q.x, q.y - 3, 30, b.hp / this.bulbHp);
    }
    this.drawHead(dt, yaw, alpha, bar);
  }
  private drawHead(dt: number, yaw: Q, alpha: number, bar: (x: number, y: number, w: number, k: number) => void) {
    const H = this.host, T = this.clock, dead = this.dying >= 0, D = U.die;
    if ((this.shown <= 0 && !dead) || this.gone > N.n) { this.neck?.hide(); return; }
    const l = (this.neck ??= new Look(neckRig(), 256, 272, 128, 160));
    if (!l.ready(H, true)) return;
    const p = this.path.poseOf(dead ? (this.dying < 3 ? "Die" : "Dead") : "Idle", dead ? this.dying : 0, dt);
    const pts = [4, 3, 2, 1].map((i) => turned(yaw, this.path.place(p, i) as V3)), rattle = Math.max(clamp(1 - (T - this.hurtT) * 2), dead ? clamp(1 - this.dying / 3) * 0.5 : 0);
    const k = neckAt(pts, this.shown, this.bob, dead ? Math.exp(-this.dying * 2) : 1, rattle), base = this.headAt(), red = clamp(1 - (T - this.hurtT) * 2);
    // its pupil flicks from side to side, and looks straight ahead while it goes in or dies
    if (!this.out || dead) { if (this.pupilT < 0) this.pupilT = T; } else this.pupilT = -1;
    const yawOf = (t: number) => steep(Math.cos(t * 4), 10) * 30, calm = this.pupilT < 0 ? 1 : Math.exp(-(T - this.pupilT) * 4), look = yawOf(T) * calm, smear = (Math.abs(yawOf(T) - yawOf(T - 0.05)) / 0.05) * calm;
    k.pieces.forEach((q, i) => { const n = 1 + i * 2, o = l.pose[n]; o.on = !!q && !(dead && this.gone > N.n - 2 - i); if (q) { o.pos = [q[0], q[1] / 0.7, q[2]]; o.rot = yaw; l.pose[n + 1].rot = this.rolls[i]; } });
    const n = 1 + (N.n - 1) * 2, o = l.pose[n]; o.on = !k.hidden; o.pos = [k.head.at[0], k.head.at[1] / 0.7, k.head.at[2]]; o.rot = facing(k.head.back.map((v) => -v), k.head.up, 0);
    l.pose[n + 3].rot = euler(0, 0, look); l.pose[n + 3].sc = [1 + smear * 0.0015, 1, 1];
    l.paint.paint(l.pose, { curve: {}, glint: SHEEN, tint: [1, 1 - red * 0.7, 1 - red * 0.7] });
    l.put(H, base.x, base.y, base.y + (yaw && ringAt(this.a).go.y < -0.3 ? -0.1 : 1), alpha);
    if (this.out && !dead) { H.loop("wallneck", "WallBossHead/Emerged Particles", base.x, base.y); const at = { x: base.x + k.head.at[0], y: base.y - k.head.at[2] - k.head.at[1] - 2.2 }; bar(at.x, at.y, 60, this.hp / this.max); this.tags = [at]; }
    if (dead && this.dying > D.burst) return;
  }
  lights() {
    if (!this.near || this.dead) return [];
    const out: { x: number; y: number; h: number; r: number; s: number; c: [number, number, number] }[] = [];
    for (const b of this.bulbs) if (b.hp > 0) out.push({ ...this.bulbAt(b), h: 1, r: 5, s: 1, c: PINK });
    if (this.shown > 0.3 && this.gone <= N.n) out.push({ ...this.ahead(this.headI, U.headAt + 4), h: 1.5, r: 5, s: 0.7, c: PINK });
    return out;
  }
  hum(add2: (sound: string, x: number, y: number) => void) { if (this.dead || this.dying >= 0 || this.away > 60 || this.speed < 0.5) return; const P = this.host.player(); let b = this.pieces[0]; for (const p of this.pieces) if (Math.hypot(p.x - P.x, p.y - P.y) < Math.hypot(b.x - P.x, b.y - P.y)) b = p; add2("wallBossEarthquakeLoop", b.x, b.y); }
  save(): BossSave { return this.dead || this.dying >= 0 ? { dead: true } : { x: Math.round(this.x), y: Math.round(this.y), hp: this.hp }; }
}
