// ===== The hydras: Druidra, Crydra, Pyrdra and Oblidra [data: HydraBossNature/Sea/Desert/VoidEntity, HydraBoss.prefab, HydraBoss_*.anim;
// decompiled: HydraBossSystem, HydraBoss, HydraBossBodyController, HydraBossHeadController] =====
// Each swims under the ground of its own biome, far out. A Wind Organ put down there draws it up. Its shield has to be broken before
// it can be hurt: then it falls over for a while. The later two bring ghosts of the ones before them.
import { Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import { type Boss, type BossHost, type BossSave, Rest } from "./bosses";
import { NECK_CLIPS } from "./hydraClips";
import { RigPainter, euler, qmul, slerpish, type Pose, type Q } from "./rig";
import { RIGS, type Rig } from "./rigData";
import { Nilipede } from "./worm";

export type HydraKind = "nature" | "sea" | "desert" | "void";
export const HYDRA = {
  hp: 136992, shield: 0.3, regen: 0.2, regenAfter: 8, /* 3 s to leave the fight, then 5 */ ring: 800, deviation: 100, step: 30, turn: 50,
  bait: 300, slow: 5, fast: 20, fightSpeed: 7, leash: 100, hurtNear: 80,
  weak: { antic: 1.3, time: 8, part: 0.25, end: 3, push: 4 },
  bite: { damage: 293, reach: 5, antic: 1, time: 2, cd: [1, 3], at: 3, r: 2, push: 2 },
  dig: { damage: 88, r: 2, cd: [8, 14], within: 30, bury: 1, rise: 1 },
  beam: { damage: 381, antic: 3, every: 0.2, r: 1.5, speed: 2, grow: 1.1 },
  rock: { damage: 234, n: 5, spread: 7, fall: 3, r: 0.45, hp: 150 },
  wave: { damage: 615, build: 5, r: 20, pull: -3 },
  shard: { antic: 2, fly: 1.5, spread: 5, hp: 5, wait: 1, every: 0.15, damage: 162, range: 40, turn: 5, speed: 10 }, // wait: [data: HydraBossIceShardEntity anticipationDuration], speed: [data: IceShardProjectileEntity; it flies for 10 s or into a wall; ours: not past 40 tiles]
  lava: { damage: 410, n: 9, from: 2, step: 1.5, side: 2, end: 4, antic: 1, every: 0.2, air: 1.55, r: 1 },
  nili: { fall: 2, time: 4, r: 2, damage: 293, most: 10, within: 20 }, // [data: HydraBossSpawnNilipedeMortarProjectileEntity, spawnMortarDamage; decompiled: HydraBossSystem 2101]
  // Oblidra's: a rift opens where you stand and pools of void crawl after you for a while [data: MovingVoidTrapMortarProjectileEntity,
  // MovingVoidTrapEntity (speed 18, damping 10); decompiled: HydraBossSystem 2134-2167, SnakeWormMovementJob]
  trap: { n: [2, 3], fall: 2, time: 4, r: 2, damage: 338, most: 4, within: 20, life: 10, hit: 189, cd: [1, 1.25], speed: 1.8, turn: 2.5, wave: 0.35, waveT: 2, rest: [4, 7], leash: 15, grow: 1 },
  first: { shot: 6, bite: 6, dig: 4 }, ghost: { shot: 8, bite: 6, dig: 4 },
  die: { burst: 5, every: 0.12, from: 5, segs: 20 },
};
export const HYDRAS: Record<HydraKind, { id: string; name: string; biome: number; bait: number; helpers: HydraKind[]; death: string; chest: number; loot: number; always: [string, number][]; light: [number, number, number];
  hp?: number; ring?: number; deviation?: number; turn?: number; arc?: number; bite?: number; dig?: number; beam?: number }> = {
  nature: { id: "druidra", name: "Druidra the Wild Titan", biome: 5, bait: 153, helpers: [], death: "HydraDeathNature", chest: 190, loot: 643, always: [["HydraBossNatureCraftingItem", 3], ["NatureGemstone", 2], ["EchoMapAlienTerminal1", 1]], light: [160, 255, 150] },
  sea: { id: "crydra", name: "Crydra the Ice Titan", biome: 7, bait: 154, helpers: ["nature"], death: "HydraDeathIce", chest: 191, loot: 644, always: [["HydraBossSeaCraftingItem", 3], ["SeaGemstone", 2], ["EchoMapAlienTerminal2", 1]], light: [130, 200, 255] },
  desert: { id: "pyrdra", name: "Pyrdra the Fire Titan", biome: 8, bait: 155, helpers: ["nature", "sea"], death: "HydraDeathLava", chest: 192, loot: 645, always: [["DesertGemstone", 2], ["EchoMapAlienTerminal3", 1]], light: [255, 150, 80] },
  // far north in the Excavation [data: HydraBossVoidEntity: value 11, distanceDeviation 18, angleDeviation 73, level 17's health and damage]
  void: { id: "oblidra", name: "Oblidra the Void Lord", biome: 11, bait: 156, helpers: ["nature", "desert", "sea"], death: "HydraDeathVoid", chest: 6876, loot: 735, always: [["DesertGemstone", 2], ["SeaGemstone", 2], ["NatureGemstone", 2], ["VoidHydraHeart", 1]], light: [130, 90, 255],
    hp: 160092, ring: 1450, deviation: 18, turn: 73, arc: 0.35, bite: 338, dig: 101, beam: 575 },
};
export const HYDRA_FILES = ["falling_stalactite.png", "falling_stalactite_landed.png", "hydraGroundCrack.png", "hydraIceShard_spawn.png", "hydraIceShard_idle.png", "iceShardProjectile_idle.png"];
// where it can come up again, round the middle of the fight (y down the screen)
const HOLES = [[0, -8], [7, -5], [5, 4], [-5, 4], [-7, -5]];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// which attack comes next: everything else is the beam. n: how many hydras there are, main: the one with the health bar's kind of turn
// [decompiled: HydraBossSystem 1929-2237, by patternCounter]
// where the lava comes down: a line from 2 tiles in front of it, one every 1.5 tiles however far off you are, straying more and more to
// either side [decompiled: ShootMortarProjectileStateSystem, lineFromShooterToTarget]
export function lavaLine(dx: number, dy: number, rand: () => number) {
  const L = HYDRA.lava, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  return Array.from({ length: L.n }, (_, i) => { const f = L.from + L.step * i, s = (rand() > 0.5 ? 1 : -1) * L.side * (i / L.n); return { x: ux * f - uy * s, y: uy * f + ux * s }; });
}
export type Shot = "beam" | "rocks" | "wave" | "shard" | "lava" | "nili" | "traps";
// The shockwave always follows the rocks that shelter you from it, and doesn't count as a turn
export function nextShot(kind: HydraKind, c: number, n: number, last?: Shot): Shot {
  if (kind === "void" && (c + 1) % 2 === 0) return "traps";
  if (kind === "desert" && (c + 1) % 3 === 0) return "lava";
  if (kind === "sea" && (c + 2) % 4 === 0) return "shard";
  if (kind === "nature" && (c + 2) % 3 === 0) return "rocks";
  if (kind === "nature" && last === "rocks") return "wave";
  if (kind === "nature" && n === 1 && (c + 1) % 3 === 0) return "nili";
  return "beam";
}
// anything in the way of the shockwave between it and you
export function sheltered(fx: number, fy: number, tx: number, ty: number, wall: (x: number, y: number) => boolean, rocks: { x: number; y: number }[]) {
  const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy) || 1;
  for (let k = 1; k < d - 0.4; k += 0.25) if (wall(Math.floor(fx + (dx / d) * k), Math.floor(fy + (dy / d) * k))) return true;
  return rocks.some((r) => { const k = ((r.x - fx) * dx + (r.y - fy) * dy) / d; return k > 0.5 && k < d - 0.2 && Math.abs((r.x - fx) * dy - (r.y - fy) * dx) / d < 0.6; });
}

// ---------- The neck ----------
type V3 = [number, number, number];
const add = (a: number[], b: number[], k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = (a: number[]) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: number[]): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const turnBy = (q: Q, v: number[]): V3 => { const c = cross(q, v), c2 = cross(q, c); return [v[0] + 2 * (q[3] * c[0] + c2[0]), v[1] + 2 * (q[3] * c[1] + c2[1]), v[2] + 2 * (q[3] * c[2] + c2[2])]; };
// facing along f with u up, in steps of 5 degrees [Unity: Quaternion.LookRotation; data: degreeSnaps]
export function facing(f: number[], u: number[], snap = 5): Q {
  const z = unit(f); let x = cross(u, z); if (len(x) < 1e-4) x = cross([0, 0, -1], z); x = unit(x);
  const y = cross(z, x), R = 180 / Math.PI, r = (a: number) => (snap ? Math.round((a * R) / snap) * snap : a * R);
  return euler(r(Math.asin(clamp(-z[1], -1, 1))), r(Math.atan2(z[0], z[2])), r(Math.atan2(x[1], y[1])));
}
const catmull = (a: number[], b: number[], c: number[], d: number[], t: number): V3 => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)) as V3;
const keyAt = (k: number[][], t: number) => { if (k.length === 1 || t <= k[0][0]) return k[0].slice(1); const z = k[k.length - 1]; if (t >= z[0]) return z.slice(1); let i = 1; while (k[i][0] < t) i++; const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); };
const SEGS = 19, GAP = 0.6;
const size = (t: number) => { const u2 = t * t, u3 = u2 * t; return (2 * u3 - 3 * u2 + 1) * 1.403 + (u3 - 2 * u2 + t) * -0.697 + (3 * u2 - 2 * u3); };
export type NeckPose = { pos: number[][]; rot: Q[] };
export function neckPose(clip: string, t: number): NeckPose {
  const c = NECK_CLIPS[clip], idle = NECK_CLIPS.Idle;
  return { pos: idle.pos.map((k, i) => keyAt(c.pos[i] ?? k, t)), rot: Array.from({ length: 6 }, (_, i) => { const k = c.rot[i] ?? idle.rot[i]; return (k ? keyAt(k, t) : [0, 0, 0, 1]) as Q; }) };
}
// every segment's place, from the head down: where, which way, how big; null under the ground's end of the curve
export function neckChain(p: NeckPose, yaw: number, shown: number, clock: number, bob: number, shake: number) {
  const Y = euler(0, yaw, 0), P = p.pos.map((v) => turnBy(Y, [v[0] * 1.5, v[1], v[2]])), up = p.rot.map((q) => turnBy(Y, turnBy(q, [0, 1, 0]))), n = P.length;
  const A = add(add(P[0], P[0]), P[1], -1), Z = add(add(P[n - 1], P[n - 1]), P[n - 2], -1);
  const on = (i: number, t: number) => catmull(P[i - 1] ?? A, P[i], P[i + 1], P[i + 2] ?? Z, t);
  const D = P.slice(1).map((q, i) => len(add(q, P[i], -1))), total = D.reduce((a, b) => a + b, 0), s = shown * shown * shown * (shown * (6 * shown - 15) + 10);
  const out: ({ at: V3; rot: Q; k: number } | null)[] = [];
  for (let g = 0; g <= SEGS; g++) {
    const t = 1 - (g * GAP) / total;
    if (t <= 0) { out.push(null); continue; }
    let d = clamp(t - (1 - s)) * total, i = 0; while (i < D.length - 1 && d > D[i]) d -= D[i++];
    const u = d / (D[i] || 1), at = on(i, u), f = u < 0.5 ? add(on(i, u + 0.01), at, -1) : add(at, on(i, u - 0.01), -1), b = unit(add([up[i][0] * (1 - u), up[i][1] * (1 - u), up[i][2] * (1 - u)], up[i + 1], u)), side = unit(cross(b, f));
    const wave = (sp: number, amp: number) => { const w = clock * sp + t * total; return add([side[0] * Math.cos(w) * amp * t, side[1] * Math.cos(w) * amp * t, side[2] * Math.cos(w) * amp * t], b, Math.sin(w) * amp * t); };
    const q = add(add(at, wave(8, bob)), wave(30, shake * 0.2));
    out.push({ at: q.map((v) => Math.round(v * 16) / 16) as V3, rot: facing(f, b), k: size(t) });
  }
  return { chain: out, head: P[n - 1] as V3, headRot: qmul(Y, p.rot[n - 1]), s };
}
const RIGMADE = new Map<HydraKind, { rig: Rig; paint: RigPainter; head: number }>();
function rigOf(kind: HydraKind) {
  let r = RIGMADE.get(kind); if (r) return r;
  const seg = RIGS[kind + "Seg"], head = RIGS[kind + "Head"], nodes: Rig["nodes"] = [];
  for (let g = 1; g <= SEGS; g++) { const b = nodes.length; seg.nodes.forEach((n, i) => nodes.push({ ...n, up: n.up < 0 ? -1 : n.up + b, sc: i === 1 && (SEGS - g) % 2 ? [-n.sc[0], n.sc[1], n.sc[2]] : n.sc })); }
  const at = nodes.length; head.nodes.forEach((n) => nodes.push({ ...n, up: n.up < 0 ? -1 : n.up + at }));
  const rig: Rig = { nodes, mats: { ...seg.mats, ...head.mats }, clips: {}, lids: head.lids?.map((l) => ({ ...l, node: l.node + at })) };
  r = { rig, paint: new RigPainter(rig, 320, 368, 160, 224), head: at }; RIGMADE.set(kind, r); return r;
}
// what the animator does on each trigger: clip, how long (0: until told otherwise), how fast
const PLAYS: Record<string, [string, number, number?][]> = {
  idle: [["Idle", 0]], appear: [["Idle", 1], ["Scream1", 3.5], ["Idle", 0]], bite: [["Bite", 1.967], ["Idle", 0]],
  beam: [["LaserAnticipation", 0.8], ["LaserAnticipationLoop", 1.3], ["LaserAttackStart", 0.5], ["LaserAttackLoop", 0]], beamEnd: [["LaserAttackEnd", 1.667], ["Idle", 0]],
  lava: [["LavaMortar", 2.167], ["Idle", 0]], shard: [["IceBeam", 3], ["Idle", 0]], wave: [["NukeAnticipation", 1], ["NukeAnticipationLoop", 3.6, 2], ["Scream1", 3.5], ["Idle", 0]], rocks: [["Scream1", 3.5], ["Idle", 0]],
  weak: [["VulnerableStart", 1.933], ["VulnerableLoop", 0]], weakEnd: [["VulnerableEnd", 3], ["Idle", 0]], death: [["Death", 4.25], ["DeathLoop", 0, 0.5]],
};

class Neck {
  st: "under" | "rise" | "idle" | "bite" | "bury" | "shot" | "weak" | "weakEnd" | "dead" = "under";
  t = 0; did = 0; shown = 0; shield: number; lost = 0; shots = 0; shot: Shot = "beam";
  biteCd = 0; digCd = 0; shotCd = 0; tx = 0; ty = 0; lookX = 0; lookY = 1; gone = 0; wet = false;
  beam: { x: number; y: number; t: number; n: number; on: boolean; off: number } | null = null; line: { x: number; y: number }[] = [];
  play: [string, number, number?][] = PLAYS.idle; step = 0; ct = 0; mouth = 0.5; shut = false; blink = 9; nextBlink = 3; hurtT = 9; flash = 0;
  private from: NeckPose | null = null; private last: NeckPose | null = null; private blend = 1; private jaw = 0.5;
  dark = false; // Oblidra and the ghosts it brings: void beams and voices
  sprites: Sprite[] = []; private wait = Math.random() * 0.03; head: V3 = [0, 5, 0];
  readonly kind: HydraKind; readonly ghost: boolean; x: number; y: number; readonly full: number;
  constructor(kind: HydraKind, ghost: boolean, x: number, y: number, full: number) { this.kind = kind; this.ghost = ghost; this.x = x; this.y = y; this.full = this.shield = full; }
  set(s: Neck["st"]) { this.st = s; this.t = 0; this.did = 0; }
  do(name: string) { this.play = PLAYS[name]; this.step = 0; this.ct = 0; this.from = this.last; this.blend = 0; }
  get weak() { return this.shield <= 0; }
  get up() { return this.st !== "under" && this.st !== "bury"; }
  // moves its pictures on; ev: what happens at a moment of a clip
  animate(dt: number, ev: (what: string) => void) {
    const [clip, dur, sp = 1] = this.play[this.step], c = NECK_CLIPS[clip], was = this.ct, loops = !dur || dur > c.len;
    this.ct += dt * sp; this.blend = Math.min(1, this.blend + dt / 0.1); this.blink += dt; this.hurtT += dt; this.flash = Math.max(0, this.flash - dt * 6);
    if (was === 0) for (const e of c.ev) if (e[0] === 0) ev(e[1]);
    for (const [at, what] of c.ev) if (at > 0 && was < at && this.ct >= at) ev(what);
    if (dur && this.ct / sp >= dur && this.step < this.play.length - 1) { this.step++; this.ct = 0; this.from = this.last; this.blend = 0; }
    const p = neckPose(clip, loops ? this.ct % c.len : Math.min(this.ct, c.len)), f = this.from, k = this.blend;
    if (f && k < 1) { p.pos = p.pos.map((v, i) => v.map((x, j) => f.pos[i][j] + (x - f.pos[i][j]) * k)); p.rot = p.rot.map((q, i) => slerpish(f.rot[i], q, k)); }
    this.last = p;
    this.shown = clamp(this.shown + (this.up ? dt : -dt));
    if (this.blink > this.nextBlink) { this.blink = 0; this.nextBlink = rnd(3, 5); }
    this.jaw += (this.mouth - this.jaw) * Math.min(1, dt * 14);
    this.wait -= dt;
  }
  draw(host: BossHost, clock: number, tint: [number, number, number]) {
    const { paint, rig, head } = rigOf(this.kind), T = host.T;
    if (!paint.load((f) => host.file(f), (f) => host.tex(f))) return;
    if (!this.sprites.length) { const a = new Sprite(paint.tex!), b = new Sprite(paint.glow!); host.layer.addChild(a); host.glow.addChild(b); this.sprites = [a, b]; this.wait = 0; }
    const [body] = this.sprites, on = this.shown > 0 && !!this.last;
    for (const s of this.sprites) { s.visible = on; s.position.set(Math.round(this.x * T) - paint.ox, Math.round(this.y * T) - paint.oy); s.alpha = clamp(this.shown * 3) * (this.ghost ? 0.55 : 1); }
    body.zIndex = this.y * T;
    if (!on || this.wait > 0) return;
    this.wait = 1 / 30;
    const yaw = (Math.atan2(this.lookX, -this.lookY) * 180) / Math.PI, r = neckChain(this.last!, yaw, this.shown, clock, this.weak || this.st === "dead" ? 0 : 0.1, 1 - clamp(this.hurtT * 2));
    this.line = r.chain.map((c) => (c ? { x: this.x + c.at[0], y: this.y - c.at[1] - c.at[2] } : { x: this.x, y: this.y })).reverse(); // [0] is the bottom
    this.head = r.head;
    const pose: Pose = rig.nodes.map((n) => ({ pos: n.pos, rot: n.rot as Q, sc: n.sc, on: true, self: true }));
    const place = (i: number, c: (typeof r.chain)[number], rot?: Q) => { const p = pose[i]; if (!c) { p.on = false; return; } p.pos = c.at; p.rot = rot ?? c.rot; p.sc = [c.k, c.k, c.k]; };
    // the bursts go from the sixth segment up to the head
    const per = head / SEGS, left = (i: number) => this.gone > 0 && i < 5 + this.gone;
    for (let g = 1; g <= SEGS; g++) { const i = (g - 1) * per; place(i, r.chain[g]); if (left(SEGS - g)) pose[i].on = false; }
    let want = r.headRot; const b = this.beam;
    if (b?.on) { const d: V3 = [b.x - this.x - r.head[0], -r.head[1], -(b.y - this.y) - r.head[2]]; want = slerpish(want, qmul(facing(d, [0, 1, 0], 0), euler(-20, 0, 0)), clamp(b.t)); }
    place(head, r.chain[0], slerpish(r.chain[0]?.rot ?? want, want, r.s ** 4)); if (left(SEGS)) pose[head].on = false;
    const sm = (a: number, z: number, v: number) => { const u = clamp((v - a) / (z - a)); return u * u * (3 - 2 * u); }, closed = this.shut ? 1 : sm(0, 0.125, this.blink) * sm(0.25, 0.125, this.blink);
    rig.lids?.forEach((l, i, all) => { pose[l.node].rot = slerpish(l.shut as Q, l.open as Q, i === all.length - 1 ? this.jaw : 1 - closed); });
    // [approximation: Pyrdra's rock glows in its gaps; how the shader picks them isn't in the export]
    paint.paint(pose, { tint, deep: this.kind === "desert" ? 16 : 0, flash: () => this.flash * 0.25 });
  }
  clear() { for (const s of this.sprites) s.destroy(); this.sprites = []; }
}

type Rock = { x: number; y: number; t: number; hp: number; spr: Sprite; crack: Sprite; down: boolean };
type Shard = { x: number; y: number; t: number; hp: number; spr: Sprite; n: number; next: number };
type Ice = { x: number; y: number; vx: number; vy: number; d: number; t: number; spr: Sprite };
type Trap = { x: number; y: number; x0: number; y0: number; a: number; a0: number; t: number; tx: number; ty: number; rest: number };
type Lob = { x: number; y: number; x0: number; y0: number; t: number };

export class Hydra implements Boss {
  id: string; name: string; hp: number; max: number; x = 0; y = 0;
  near = false; fighting = false; dying = -1; dead = false; sprites: Sprite[] = []; shadows: Boss["shadows"] = [];
  mode: "roam" | "fight" = "roam"; lure: { x: number; y: number } | null = null;
  necks: Neck[] = []; rocks: Rock[] = []; shards: Shard[] = []; ice: Ice[] = []; lobs: Lob[] = [];
  mid = { x: 0, y: 0 }; wave: { neck: Neck; t: number } | null = null;
  private to: { x: number; y: number } | null = null; private clock = 0; private look = 0; private rest = new Rest(HYDRA.regenAfter); private bring: { kind: HydraKind; t: number }[] = [];
  private gfx: Graphics | null = null; private cells = new Map<string, Texture>(); private hurtWait = 0; private burst = 0; private ring = 9; private dirt = 0; private hurtAtStart = false; private moved = 0;
  readonly kind: HydraKind; private host: BossHost; private scale: { hp: number; damage: number };
  constructor(host: BossHost, kind: HydraKind, scale: { hp: number; damage: number }, saved?: BossSave) {
    this.host = host; this.kind = kind; this.scale = scale;
    const H = HYDRAS[kind]; this.id = H.id; this.name = H.name;
    this.max = Math.round(HYDRA.hp * scale.hp); this.hp = saved?.hp ?? this.max; this.hurtAtStart = this.hp < this.max;
    if (H.hp) this.max = Math.round(H.hp * scale.hp), this.hp = saved?.hp ?? this.max, this.hurtAtStart = this.hp < this.max;
    if (saved?.x !== undefined && saved.y !== undefined) { this.x = saved.x; this.y = saved.y; this.placed = Math.abs(saved.x) < 1e5; } else this.settle();
  }
  get shield() { return this.main ? clamp(this.main.shield / this.main.full) : 1; }
  get main() { return this.necks[0] as Neck | undefined; }
  private mine(x: number, y: number) { return this.host.biome(Math.floor(x), Math.floor(y)) === HYDRAS[this.kind].biome; }
  // a random place in its biome, as far from the Core as it lives. Looking that far off makes the world there, which takes a moment, so
  // it tries one place a second [ours], or all at once when a scanner wants to know
  private get ringAway() { return HYDRAS[this.kind].ring ?? HYDRA.ring; }
  private get strays() { return HYDRAS[this.kind].deviation ?? HYDRA.deviation; }
  placed = false; private a0 = Math.random() * 6.283; private tries = 0; private tryIn = 0;
  settle() { this.placed = false; this.a0 = Math.random() * 6.283; this.tries = 0; this.x = this.y = 1e6; }
  place(all = true) {
    while (!this.placed) {
      // (the Excavation lies to the north)
      const i = this.tries++, arc = HYDRAS[this.kind].arc, a = arc ? -Math.PI / 2 + rnd(-arc, arc) : this.a0 + i * 2.39996, r = this.ringAway + (i > 90 ? rnd(-1, 1) * this.strays : 0), x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i > 180 || this.mine(x, y)) { this.x = x; this.y = y; this.placed = true; this.to = null; }
      if (!all) return;
    }
  }
  private roam(dt: number) {
    const H = HYDRA;
    if (!this.placed) { if ((this.tryIn -= dt) <= 0) { this.tryIn = 1; this.place(false); } return; }
    if ((this.look -= dt) <= 0) { this.look = 1; const b = this.host.bait(HYDRAS[this.kind].bait, this.x, this.y, H.bait), was = this.lure; this.lure = b && this.mine(b.x, b.y) ? b : null; if (this.lure && !was) this.host.sfx("hydraBossActivateGrowl", this.x, this.y); }
    let speed = H.slow, at = this.lure;
    if (at) { const d = Math.hypot(at.x - this.x, at.y - this.y); speed = H.slow + (H.fast - H.slow) * clamp(d / 60); if (d < 1) { this.host.smash(Math.floor(at.x), Math.floor(at.y)); this.engage(at); return; } }
    else {
      if (this.away > 150) return; // nobody can tell whether it moves out there [ours: spares the world being made round it]
      if (!this.to || Math.hypot(this.to.x - this.x, this.to.y - this.y) < 1) {
        const old = this.to, r = Math.atan2(this.y, this.x), way = Math.random() < 0.5 && !old ? -1 : 1; this.to = null;
        for (let i = 0; i < 24 && !this.to; i++) {
          // on round the ring, up to 50 degrees off; after a while of finding nothing, any way
          const turn = HYDRAS[this.kind].turn ?? H.turn, a = r + (this.back ? -1 : way) * (Math.PI / 2) + (i < 12 ? rnd(-turn, turn) * (Math.PI / 180) : rnd(-Math.PI, Math.PI)), x = this.x + Math.cos(a) * H.step, y = this.y + Math.sin(a) * H.step;
          if (Math.abs(Math.hypot(x, y) - this.ringAway) <= this.strays && this.mine(x, y)) this.to = { x, y };
        }
        if (!this.to) { this.back = !this.back; this.to = { x: this.x, y: this.y + 0.5 }; if (!this.mine(this.x, this.y)) this.settle(); }
      }
      at = this.to;
    }
    const d = Math.hypot(at.x - this.x, at.y - this.y) || 1, k = Math.min(d, speed * dt);
    this.x += ((at.x - this.x) / d) * k; this.y += ((at.y - this.y) / d) * k;
    if (this.near) this.dig(this.x, this.y, k, "roam");
  }
  private back = false; private away = 0;
  // earth or water thrown up where it moves below
  private dig(x: number, y: number, moved: number, key: string) {
    const wet = this.host.water(Math.floor(x), Math.floor(y));
    this.host.loop("hydradig" + key + (wet ? "w" : ""), wet ? "HydraBoss/BurrowWater" : "HydraBoss/BurrowDirt", x, y);
    if (this.kind === "void" && (key === "roam" || key === "0")) this.host.loop("hydravoid" + key, "HydraBoss/BurrowVoid", x, y);
    if ((this.dirt += moved) > 1.5) { this.dirt = 0; this.host.puff(wet ? "WaterImpact" : "DirtImpact", x, y, 3); }
  }
  engage(at: { x: number; y: number }) {
    this.mode = "fight"; this.mid = { ...at }; this.x = at.x; this.y = at.y; this.rest.busy(); this.lure = null;
    const n = new Neck(this.kind, false, at.x, at.y, this.max * HYDRA.shield); n.dark = this.kind === "void"; this.necks = [n]; this.start(n);
    this.bring = HYDRAS[this.kind].helpers.map((kind, i) => ({ kind, t: 1 + i }));
  }
  private start(n: Neck) {
    const f = n.ghost ? HYDRA.ghost : HYDRA.first; n.biteCd = f.bite; n.digCd = f.dig; n.shotCd = f.shot;
    n.set("rise"); n.do("appear"); this.come(n); this.host.crush(n.x, n.y, 3);
  }
  // it breaks out of the ground
  private come(n: Neck) {
    n.wet = this.host.water(Math.floor(n.x), Math.floor(n.y));
    this.host.puff(n.ghost ? "HydraBoss/BurrowGhostExplosion" : n.wet ? "HydraBoss/BurrowWaterExplosion" : "HydraBoss/BurrowDirtExplosion", n.x, n.y, 0);
    this.host.sfx(n.ghost ? "hydraBossEmergeGhost" : n.dark ? "voidHydraEmergeSfx" : n.wet ? "hydraBossEmergeFromWater" : "hydraBossEmergeFromGround", n.x, n.y); this.host.shake(0.4, 2);
    if (n.wet) this.host.ripple(n.x, n.y);
  }
  // [data: HydraBossIceShard HealthBar: 7 - 4.5 up, always shown]
  pieceBars() { return this.shards.filter((s) => s.t > 0.4 && s.hp > 0).map((s) => ({ x: s.x, y: s.y - 2.5, w: 30, k: s.hp / HYDRA.shard.hp })); }
  parts() {
    if (this.mode !== "fight" || this.dying >= 0) return [];
    const out = this.shards.filter((s) => s.t > 0.4).map((s) => ({ x: s.x, y: s.y - 0.4, r: 0.7 })).concat(this.rocks.filter((r) => r.down).map((r) => ({ x: r.x, y: r.y - 0.3, r: 0.5 })));
    for (const q of this.nilis) for (const p of q.at) out.push({ x: p.x, y: p.y - 0.1, r: 0.5 });
    for (const n of this.necks) if (n.up && n.shown > 0.5) { out.push({ x: n.x, y: n.y - 0.4, r: 1 }); if (n.weak) out.push({ x: n.x + n.lookX * 2, y: n.y + n.lookY * 2 - 0.3, r: 1.2 }); }
    return out;
  }
  hit(dmg: number, x: number, y: number) {
    if (this.mode !== "fight" || this.dying >= 0) return false;
    const s = this.shards.find((q) => Math.hypot(q.x - x, q.y - 0.4 - y) < 0.05); if (s) { s.hp--; this.host.sfx("hydraBossIceShardTakeDamage", x, y); return true; }
    const l = this.nilis.find((q) => q.at.some((p) => Math.hypot(p.x - x, p.y - 0.1 - y) < 0.05)); if (l) { l.hit(dmg); return true; }
    const r = this.rocks.find((q) => q.down && Math.hypot(q.x - x, q.y - 0.3 - y) < 0.05); if (r) { r.hp -= dmg; return true; }
    const n = this.necks.reduce<Neck | null>((b, q) => (q.up && (!b || Math.hypot(q.x - x, q.y - y) < Math.hypot(b.x - x, b.y - y)) ? q : b), null);
    if (!n) return false;
    n.flash = 1;
    if (n.shield > 0) { if ((n.shield -= dmg) <= 0) { n.shield = 0; this.fall(n); } return true; } // (what is left of the hit is lost)
    n.hurtT = 0; n.lost += dmg; this.host.sfx(n.dark && !n.ghost ? "voidHydraTakeDamageSfx" : "hydraBossTakeDamage", n.x, n.y);
    if (n.ghost) return true; // [approximation: ghosts fall over but have no life of their own here]
    this.hp = Math.max(0, this.hp - dmg);
    if (this.hp <= 0) this.end();
    return true;
  }
  private fall(n: Neck) {
    n.lost = 0; this.stop(n); n.set("weak"); n.do("weak");
  }
  // whatever it was doing stops
  private stop(n: Neck) { if (n.beam) { n.beam.on = false; n.beam.off = 0; } if (this.wave?.neck === n) this.wave = null; }
  private end() {
    this.dying = 0; this.burst = 0; this.wave = null; this.bring = [];
    for (const n of this.necks) { this.stop(n); n.set("dead"); n.do("death"); }
    this.sweep(); this.host.sfx(this.kind === "void" ? "voidHydraDeathSfx" : "hydraBossDeath", this.x, this.y);
  }
  private sweep() {
    for (const r of this.rocks) { this.host.puff("DirtImpact", r.x, r.y, 4); r.spr.destroy(); r.crack.destroy(); }
    for (const s of [...this.shards, ...this.ice]) s.spr.destroy();
    for (const q of this.nilis) q.gone();
    this.nilis = []; this.egg = null; this.traps = []; this.pool?.clear();
    this.rocks = []; this.shards = []; this.ice = []; this.lobs = []; this.host.block([]);
  }
  private leave() { this.mode = "roam"; this.rest.busy(); this.sweep(); for (const n of this.necks) n.clear(); this.necks = []; this.wave = null; this.bring = []; this.to = null; this.look = 3; this.gfx?.clear(); }
  update(dt: number) {
    const P = this.host.player(), d = Math.hypot(P.x - this.x, P.y - this.y), H = HYDRA;
    this.clock += dt; this.away = d; this.near = d < (this.mode === "fight" ? H.leash : 45); this.fighting = this.mode === "fight" && this.dying < 0 && P.alive;
    if (this.mode === "roam") {
      if (this.hurtAtStart) { this.hurtAtStart = false; if (d < H.hurtNear) { this.engage({ x: this.x, y: this.y }); return; } }
      if (this.hp < this.max && this.rest.due(dt)) this.hp = Math.min(this.max, this.hp + this.max * H.regen);
      this.roam(dt); return;
    }
    if (this.dying >= 0) this.die(dt);
    else {
      if (!P.alive || d > H.leash) { for (const n of this.necks) if (n.up) { this.stop(n); n.set("bury"); } if ((this.moved += dt) > 1.2) { this.moved = 0; this.leave(); return; } } else {
        this.moved = 0;
        for (const b of [...this.bring]) if ((b.t -= dt) <= 0) { this.bring.splice(this.bring.indexOf(b), 1); const n = new Neck(b.kind, true, this.x + (this.necks.length % 2 ? -3 : 3), this.y - 3 * Math.floor(this.necks.length / 2), this.max * H.shield); n.dark = this.kind === "void"; this.necks.push(n); this.start(n); }
        for (const n of this.necks) this.think(n, dt, P);
      }
      const m = this.main!; this.x = m.x; this.y = m.y;
    }
    if (this.mode !== "fight") return;
    this.hurtWait -= dt;
    this.shotsMove(dt, P);
    for (const n of this.necks) n.animate(dt, (w) => this.event(n, w));
    this.draw();
  }
  private event(n: Neck, w: string) {
    const s = (a: string, dark?: string) => this.host.sfx(n.dark && dark ? `voidHydra${dark}Sfx` : a, n.x, n.y);
    switch (w) {
      case "ResetMouth": n.mouth = 0.5; break; case "OpenMouth": n.mouth = 2; break;
      case "OpenEyes": n.shut = false; break; case "CloseEyes": n.shut = true; break; case "Blink": n.blink = 0; break;
      case "BiteAnticipation": s("hydraBossBiteAnticipation", "BiteAnticipation"); break; case "Bite": n.mouth = 0; s("hydraBossBiteAttack", "BiteAttack"); break;
      case "ScreamSound": s("hydraBossScream", "Scream"); break; case "Scream": this.host.shake(0.3, 2.5); this.ring = 0; this.ringAt = { x: n.x, y: n.y - 4 }; break;
      case "LaserBeamAnticipation": s("hydraBossLaserBeamAnticipation", "LaserBeamAnticipation"); break;
      case "ShootIceProjectile": s("hydraBossIceShardShoot"); break; case "ShootLavaProjectile": s("hydraBossLavaShoot"); break;
      case "EnterVulnerableState": s("hydraBossVulnerableEnterState", "EnterVulnerableState"); break; case "ExitVulnerableState": s("hydraBossVulnerableExitState", "ExitVulnerableState"); break;
      case "Vulnerable": this.host.shake(0.3, 2); if (n.wet) this.host.ripple(n.x + n.lookX * 2, n.y + n.lookY * 2); break;
      case "ImpactGround": s(n.wet ? "hydraBossImpactWater" : "hydraBossImpactGround"); break;
    }
  }
  private ringAt = { x: 0, y: 0 };
  private hurt(dmg: number, x: number, y: number, push: number) { this.host.hurt(dmg * this.scale.damage, x, y, push); }
  private power(n: Neck, what: "bite" | "dig" | "beam") { return HYDRAS[n.kind][what] ?? HYDRA[what].damage; }
  private think(n: Neck, dt: number, P: { x: number; y: number }) {
    const H = HYDRA, dx = P.x - n.x, dy = P.y - n.y, d = Math.hypot(dx, dy) || 1, count = this.necks.length;
    n.t += dt; n.biteCd -= dt; n.digCd -= dt; n.shotCd -= dt;
    if (n.st !== "weak" && n.st !== "weakEnd" && !(n.st === "bite" && n.t > H.bite.antic * 0.8)) {
      const f = n.beam?.on ? { x: n.beam.x - n.x, y: n.beam.y - n.y } : { x: dx, y: dy }, l = Math.hypot(f.x, f.y) || 1, k = Math.min(1, dt * 6);
      n.lookX += (f.x / l - n.lookX) * k; n.lookY += (f.y / l - n.lookY) * k; const m = Math.hypot(n.lookX, n.lookY) || 1; n.lookX /= m; n.lookY /= m;
    }
    switch (n.st) {
      case "rise": if (n.t >= (n.play === PLAYS.appear ? 4.5 : H.dig.rise)) n.set("idle"); break;
      case "idle":
        if (n.shotCd <= 0 && this.shoot(n, count)) break;
        if (n.biteCd <= 0 && d <= H.bite.reach) { n.set("bite"); n.do("bite"); break; }
        if (n.digCd <= 0 && d <= H.dig.within) this.bury(n);
        break;
      case "bite":
        if (!n.did && n.t >= H.bite.antic) { n.did = 1; const x = n.x + n.lookX * H.bite.at, y = n.y + n.lookY * H.bite.at; this.host.crush(x, y, H.bite.r); if (Math.hypot(P.x - x, P.y - y) <= H.bite.r + 0.3) this.hurt(this.power(n, "bite"), n.x, n.y, H.bite.push); }
        if (n.t >= H.bite.time) { n.set("idle"); n.biteCd = rnd(...(H.bite.cd as [number, number])); }
        break;
      case "bury": if (n.t >= H.dig.bury) n.set("under"); break;
      case "under": {
        const ex = n.tx - n.x, ey = n.ty - n.y, e = Math.hypot(ex, ey), k = Math.min(e, H.fightSpeed * dt);
        if (e > 0.05) { n.x += (ex / e) * k; n.y += (ey / e) * k; this.dig(n.x, n.y, k, String(this.necks.indexOf(n))); if (e > 3.5) this.host.crush(n.x, n.y, 2); break; }
        n.set("rise"); n.do("idle"); this.come(n); this.host.crush(n.x, n.y, 3);
        if (Math.hypot(P.x - n.x, P.y - n.y) <= H.dig.r + 0.3) this.hurt(this.power(n, "dig"), n.x, n.y, 2);
        n.digCd = rnd(...(H.dig.cd as [number, number])); break;
      }
      case "shot": this.shooting(n, dt, P, count); break;
      case "weak":
        if (!n.did && n.t >= H.weak.antic) { n.did = 1; this.host.crush(n.x, n.y, 4); if (d <= H.weak.push) this.host.shove(n.x, n.y); }
        if (n.t >= H.weak.antic + H.weak.time || n.lost >= this.max * H.weak.part) { n.set("weakEnd"); n.do("weakEnd"); n.shield = n.full; }
        break;
      case "weakEnd": if (n.t >= H.weak.end) n.set("idle");
    }
  }
  private bury(n: Neck) {
    const free = HOLES.map(([x, y]) => ({ x: this.mid.x + x, y: this.mid.y + y })).filter((h) => !this.necks.some((q) => Math.hypot((q.st === "under" || q.st === "bury" ? q.tx : q.x) - h.x, (q.st === "under" || q.st === "bury" ? q.ty : q.y) - h.y) < 2));
    const to = free[Math.floor(Math.random() * free.length)] ?? this.mid; n.tx = to.x; n.ty = to.y;
    n.wet = this.host.water(Math.floor(n.x), Math.floor(n.y)); n.set("bury");
    this.host.sfx(n.wet ? "hydraBossSubmergeIntoWater" : "hydraBossSubmergeIntoGround", n.x, n.y); this.host.puff(n.wet ? "HydraBoss/BurrowWaterExplosion" : "HydraBoss/BurrowDirtExplosion", n.x, n.y, 0);
  }
  private shoot(n: Neck, count: number) {
    let s = nextShot(n.kind, n.shots, count, n.shot);
    if (s === "shard" && this.shards.length) { n.shots++; s = nextShot(n.kind, n.shots, count, n.shot); } // one crystal at a time: that turn is passed over
    // only one of them does something special at a time
    if (s !== "beam" && this.necks.some((q) => q !== n && q.st === "shot" && q.shot !== "beam")) return false;
    if (s !== "wave") n.shots++;
    n.shot = s; n.set("shot"); n.do(s === "nili" || s === "traps" ? "rocks" : s);
    return true;
  }
  private shooting(n: Neck, dt: number, P: { x: number; y: number; alive?: boolean }, count: number) {
    const H = HYDRA, done = () => { this.stop(n); n.set("idle"); n.shotCd = n.shot === "rocks" ? 1 : rnd(1 + count * 3, 1 + count * 4); /* the shockwave comes a second after the rocks */ }, dx = P.x - n.x, dy = P.y - n.y, d = Math.hypot(dx, dy) || 1;
    if (n.shot === "beam") {
      const B = H.beam;
      if (n.did === 2) { if (n.t >= B.antic + (35 - 5 * count) * B.every + 2) done(); return; }
      if (!n.did) { n.did = 1; n.beam = { x: n.x + (dx / d) * 2, y: n.y + (dy / d) * 2, t: 0, n: 0, on: true, off: 0 }; }
      const b = n.beam!, ticks = 35 - 5 * count; b.t = n.t;
      if (n.t < B.antic) return;
      const bx = P.x - b.x, by = P.y - b.y, bd = Math.hypot(bx, by), k = Math.min(bd, B.speed * B.grow ** b.n * dt); if (bd > 0.01) { b.x += (bx / bd) * k; b.y += (by / bd) * k; }
      if (n.t >= B.antic + b.n * B.every) { b.n++; this.host.crush(b.x, b.y, 1); if (Math.hypot(P.x - b.x, P.y - b.y) <= B.r) this.hurt(this.power(n, "beam"), b.x, b.y, 0); }
      if (b.n >= ticks) { n.did = 2; n.do("beamEnd"); this.stop(n); }
    } else if (n.shot === "rocks") {
      if (!n.did) {
        n.did = 1;
        for (let i = 0; i < H.rock.n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * H.rock.spread, x = Math.floor(P.x + Math.cos(a) * r) + 0.5, y = Math.floor(P.y + Math.sin(a) * r) + 0.5; if (!this.rocks.some((q) => q.x === x && q.y === y)) this.rocks.push({ x, y, t: 0, hp: H.rock.hp, down: false, spr: this.pic("falling_stalactite.png"), crack: this.pic("hydraGroundCrack.png") }); }
      }
      if (n.t >= 4) done();
    } else if (n.shot === "wave") {
      if (!n.did) { n.did = 1; this.wave = { neck: n, t: 0 }; }
      if (n.t >= H.wave.build + 2) done();
    } else if (n.shot === "traps") {
      // [approximation: all of them come down on one spot, so they hurt once]
      if (!n.did) { n.did = 1; this.egg = { x: P.x, y: P.y, t: 0, traps: H.trap.n[0] + Math.floor(Math.random() * (H.trap.n[1] - H.trap.n[0] + 1)) }; }
      if (n.t >= H.trap.time) done();
    } else if (n.shot === "nili") {
      // a shadow under your feet, and a nilipede bursts out there
      if (!n.did) { n.did = 1; this.egg = { x: P.x, y: P.y, t: 0 }; }
      if (n.t >= H.nili.time) done();
    } else if (n.shot === "shard") {
      if (!n.did && n.t >= H.shard.antic) { n.did = 1; if (!this.shards.length) { const a = Math.random() * 6.283, r = Math.random() * H.shard.spread; this.shards.push({ x: this.mid.x + Math.cos(a) * r, y: this.mid.y + Math.sin(a) * r, t: -H.shard.fly, hp: H.shard.hp, n: 0, next: 0, spr: this.pic("hydraIceShard_spawn.png", 28, 31, 0) }); } }
      if (n.t >= 4) done();
    } else {
      const L = H.lava;
      if (!n.did && n.t >= L.antic) { n.did = 1; lavaLine(dx, dy, Math.random).forEach((q, i) => this.lobs.push({ x0: n.x + n.lookX * 2, y0: n.y + n.lookY * 2 - 4, x: n.x + q.x, y: n.y + q.y, t: -L.every * i })); }
      if (n.t >= L.end) done();
    }
  }
  // what is in the air or stands about
  nilis: Nilipede[] = []; egg: { x: number; y: number; t: number; traps?: number } | null = null;
  traps: Trap[] = []; private trapHurt = 0; private pool: Graphics | null = null;
  // [decompiled: SnakeWormMovementJob] each crawls for you, past you when it has you, and round again
  private trapsMove(dt: number, P: { x: number; y: number; alive: boolean }) {
    const H = HYDRA.trap; this.trapHurt -= dt;
    for (const q of this.traps) {
      q.t += dt; q.rest -= dt;
      const d = Math.hypot(P.x - q.x, P.y - q.y);
      if (q.rest <= 0 && P.alive && Math.hypot(P.x - q.x0, P.y - q.y0) < H.leash) { q.tx = P.x; q.ty = P.y; if (d < 0.5) { const a = Math.random() * 6.283, k = rnd(6, 9); q.rest = rnd(H.rest[0], H.rest[1]); q.tx = P.x + Math.cos(a) * k; q.ty = P.y + Math.sin(a) * k; } }
      else if (Math.hypot(q.tx - q.x, q.ty - q.y) < 0.5) { q.tx = q.x0 + rnd(-8, 8); q.ty = q.y0 + rnd(-8, 8); }
      const off = Math.atan2(Math.sin(Math.atan2(q.ty - q.y, q.tx - q.x) - q.a), Math.cos(Math.atan2(q.ty - q.y, q.tx - q.x) - q.a)), most = (Math.PI / H.turn) * dt; q.a += clamp(off, -most, most);
      const w = q.a + Math.sin((q.t * Math.PI) / H.waveT + q.a0) * H.wave; q.x += Math.cos(w) * H.speed * dt; q.y += Math.sin(w) * H.speed * dt;
      if (this.trapHurt <= 0 && P.alive && q.t > H.grow * 0.6 && Math.hypot(P.x - q.x, P.y - q.y) < H.r) { this.trapHurt = rnd(H.cd[0], H.cd[1]); this.hurt(H.hit, q.x, q.y, 0); }
    }
    this.traps = this.traps.filter((q) => q.t < H.life);
  }
  // a pool of black with a violet rim, its edge boiling [data: VoidEffect 3.36 x 1.04, growing 1.51 times in a second; approximation: its shader isn't in the export]
  private drawTraps() {
    if (!this.pool) { if (!this.traps.length) return; this.pool = new Graphics(); this.pool.zIndex = -9e5; this.host.layer.addChild(this.pool); }
    const g = this.pool, T = this.host.T, H = HYDRA.trap; g.clear();
    for (const q of this.traps) {
      const k = clamp(q.t / H.grow) * clamp((H.life - q.t) / 0.4); if (k <= 0) continue;
      for (const [grow, color, alpha] of [[1.12, 0x3a1a8c, 0.55], [1, 0x7a48ff, 0.9], [0.9, 0x0a0414, 1]] as const) {
        const pts: number[] = [];
        for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283, b = 1 + 0.07 * Math.sin(a * 5 + q.t * 4 + q.a0) + 0.05 * Math.sin(a * 3 - q.t * 6); pts.push(Math.round((q.x + Math.cos(a) * 2.5 * k * grow * b) * T), Math.round((q.y + Math.sin(a) * 1.6 * k * grow * b) * T)); }
        g.poly(pts).fill({ color, alpha });
      }
    }
  }
  private shotsMove(dt: number, P: { x: number; y: number; alive: boolean }) {
    const H = HYDRA, T = this.host.T; let blocks = false;
    const e = this.egg;
    this.trapsMove(dt, P);
    if (e?.traps && (e.t += dt) >= H.trap.fall) {
      this.egg = null; this.host.puff("DirtImpact", e.x, e.y, 10); this.host.shake(0.2, 1.2); this.host.sfx("hydraBossEmergeFromGround", e.x, e.y); this.host.sfx("voidRift2Sfx", e.x, e.y);
      if (P.alive && Math.hypot(P.x - e.x, P.y - e.y) <= H.trap.r) this.hurt(H.trap.damage, e.x, e.y, 1);
      for (let i = 0; i < e.traps && this.traps.filter((q) => Math.hypot(q.x - e.x, q.y - e.y) < H.trap.within).length < H.trap.most; i++) { const a = Math.random() * 6.283; this.traps.push({ x: e.x, y: e.y, x0: e.x, y0: e.y, a, a0: a, t: 0, tx: e.x + Math.cos(a) * 4, ty: e.y + Math.sin(a) * 4, rest: i }); }
    } else if (e && !e.traps && (e.t += dt) >= H.nili.fall) {
      this.egg = null; this.host.puff("DirtImpact", e.x, e.y, 10); this.host.shake(0.2, 1.2); this.host.sfx("hydraBossEmergeFromGround", e.x, e.y);
      if (P.alive && Math.hypot(P.x - e.x, P.y - e.y) <= H.nili.r + 0.2) this.hurt(H.nili.damage, e.x, e.y, 1);
      if (this.nilis.filter((q) => Math.hypot(q.x - e.x, q.y - e.y) < H.nili.within).length < H.nili.most) this.nilis.push(new Nilipede(this.host, e.x, e.y, this.scale));
    }
    for (const q of this.nilis) q.update(dt);
    this.nilis = this.nilis.filter((q) => !q.dead);
    for (const r of [...this.rocks]) {
      r.t += dt;
      const k = clamp(r.t / H.rock.fall), high = r.down ? 0 : (1 - k * k) * 12; r.crack.visible = !r.down; r.crack.alpha = k; r.crack.position.set(Math.round(r.x * T), Math.round(r.y * T)); r.crack.zIndex = -1e6;
      r.spr.position.set(Math.round(r.x * T), Math.round((r.y - high + 0.4) * T)); r.spr.zIndex = r.y * T;
      if (!r.down && k >= 1) {
        r.down = true; blocks = true; r.spr.texture = this.cell("falling_stalactite_landed.png"); this.host.puff("DirtImpact", r.x, r.y, 6); this.host.puff("HydraBossStalactiteMortarProjectile/Debris", r.x, r.y, 0); this.host.shake(0.15, 1); this.host.sfx("stoneDestroy", r.x, r.y);
        if (P.alive && Math.hypot(P.x - r.x, P.y - r.y) <= H.rock.r + 0.3) this.hurt(H.rock.damage, r.x, r.y, 1);
      }
      if (r.hp <= 0) { blocks = true; this.host.puff("DirtImpact", r.x, r.y, 6); r.spr.destroy(); r.crack.destroy(); this.rocks.splice(this.rocks.indexOf(r), 1); }
    }
    if (blocks) this.host.block(this.rocks.filter((r) => r.down).map((r) => [r.x - 0.4, r.y - 0.4, r.x + 0.4, r.y + 0.4]));
    for (const s of [...this.shards]) {
      const was = s.t; s.t += dt;
      const air = s.t < 0 ? Math.sin((-s.t / H.shard.fly) * Math.PI) * 5 : 0; s.spr.position.set(Math.round(s.x * T), Math.round((s.y - air + 0.4) * T)); s.spr.zIndex = s.y * T; s.spr.visible = s.t > -H.shard.fly * 0.6;
      s.spr.texture = s.t < 0.4 ? this.cell("hydraIceShard_spawn.png", 28, 31, Math.floor(clamp(s.t / 0.4, 0, 0.99) * 4)) : this.cell("hydraIceShard_idle.png", 30, 34, Math.floor(s.t * 10) % 6);
      if (was < 0 && s.t >= 0) { this.host.sfx("hydraBossIceShardImpact", s.x, s.y); this.host.shake(0.2, 1); }
      if (s.t > H.shard.wait && (s.next -= dt) <= 0) {
        s.next = H.shard.every; const a = (s.n++ * H.shard.turn * Math.PI) / 180;
        if (Math.hypot(P.x - s.x, P.y - s.y) < H.shard.range) this.ice.push({ x: s.x, y: s.y - 0.3, vx: Math.cos(a) * H.shard.speed, vy: Math.sin(a) * H.shard.speed, d: 0, t: 0, spr: this.pic("iceShardProjectile_idle.png", 12, 11, 0) });
      }
      if (s.hp <= 0) { this.host.sfx("hydraBossIceShardDeath", s.x, s.y); this.host.puff("HydraDeathIce", s.x, s.y, 8); s.spr.destroy(); this.shards.splice(this.shards.indexOf(s), 1); }
    }
    for (const i of [...this.ice]) {
      i.x += i.vx * dt; i.y += i.vy * dt; i.d += H.shard.speed * dt; i.t += dt;
      const hit = P.alive && Math.hypot(P.x - i.x, P.y - i.y) < 0.55;
      if (hit) this.hurt(H.shard.damage, i.x - i.vx, i.y - i.vy, 1);
      if (hit || i.d > H.shard.range || this.host.wall(Math.floor(i.x), Math.floor(i.y))) { i.spr.destroy(); this.ice.splice(this.ice.indexOf(i), 1); continue; }
      i.spr.texture = this.cell("iceShardProjectile_idle.png", 12, 11, Math.floor(i.t * 12) % 8); i.spr.anchor.set(0.5); i.spr.position.set(Math.round(i.x * T), Math.round(i.y * T)); i.spr.zIndex = (i.y + 0.5) * T;
    }
    for (const l of [...this.lobs]) if ((l.t += dt) >= H.lava.air) {
      this.lobs.splice(this.lobs.indexOf(l), 1); this.host.puff("LavaMortarImpact", l.x, l.y, 1); this.host.sfx("hydraBossLavaShotImpact", l.x, l.y); this.host.shake(0.15, 1.2);
      this.host.slime(Math.floor(l.x), Math.floor(l.y), 3);
      if (P.alive && Math.hypot(P.x - l.x, P.y - l.y) <= H.lava.r + 0.3) this.hurt(H.lava.damage, l.x, l.y, 1);
    }
    const w = this.wave;
    if (w) {
      const was = w.t; w.t += dt;
      if (Math.floor(was / 0.2) !== Math.floor(w.t / 0.2) && w.t < H.wave.build) this.host.sfx("hydraBossShockwaveAnticipation", w.neck.x, w.neck.y);
      if (was < H.wave.build && w.t >= H.wave.build) {
        this.host.sfx("hydraBossShockwaveDamage", w.neck.x, w.neck.y); this.host.shake(0.8, 4);
        if (P.alive && Math.hypot(P.x - w.neck.x, P.y - w.neck.y) <= H.wave.r && !sheltered(w.neck.x, w.neck.y, P.x, P.y, (x, y) => this.host.wall(x, y), this.rocks.filter((r) => r.down))) this.hurt(H.wave.damage, w.neck.x, w.neck.y, H.wave.pull);
      }
      if (w.t >= H.wave.build + 1) { this.wave = null; for (const r of this.rocks) if (r.down) r.hp = 0; }
    }
    this.ring += dt;
    for (const n of this.necks) if (n.beam && !n.beam.on && (n.beam.off += dt) > 0.4) n.beam = null;
  }
  private die(dt: number) {
    const D = HYDRA.die, m = this.main!; this.dying += dt;
    const n = Math.floor((this.dying - D.burst) / D.every) + 1, most = D.segs - D.from;
    while (this.burst < Math.min(n, most)) {
      this.burst++;
      for (const q of this.necks) { q.gone = this.burst; const at = q.line[D.from + this.burst - 1] ?? { x: q.x, y: q.y }; this.host.puff(HYDRAS[q.kind].death, at.x, at.y, 6); this.host.puff("BossExplosionMini", at.x, at.y, 1); this.host.sfx("slimeBigSplat", at.x, at.y); }
      this.host.shake(0.3, 2);
    }
    if (this.dying < D.burst + most * D.every + 0.4) return;
    const x = m.x, y = m.y; this.leave(); this.dying = -1; this.x = x; this.y = y;
    // another comes to live out there before long [decompiled: one of each is kept in the world]
    this.hp = this.max; this.dead = true; this.host.died(this); this.dead = false; this.settle();
  }
  // ---------- pictures ----------
  private cell(f: string, w = 0, h = 0, i = 0) {
    const k = f + i, was = this.cells.get(k), t = this.host.tex(f); if (was || !t) return was ?? Texture.EMPTY;
    const c = w ? new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, h) }) : t; this.cells.set(k, c); return c;
  }
  private pic(f: string, w = 0, h = 0, i = 0) { const s = new Sprite(this.cell(f, w, h, i)); s.anchor.set(0.5, f === "hydraGroundCrack.png" ? 0.5 : 1); this.host.layer.addChild(s); s.visible = false; queueMicrotask(() => { if (!s.destroyed) s.visible = true; }); return s; }
  private draw() {
    for (const n of this.necks) { const red = n.hurtT < 0.15 ? 0.55 : 1; n.draw(this.host, this.clock, n.ghost && n.dark ? [0.7, 0.6 * red, red] : [1, red, red]); if (n.up && n.shown > 0.3 && !n.wet && n.gone === 0) this.host.loop("hydrabase" + this.necks.indexOf(n), n.ghost ? "HydraBoss/BaseGhostParticles" : "HydraBoss/BaseDirtParticles", n.x, n.y); }
    const T = this.host.T, g = (this.gfx ??= (() => { const q = new Graphics(); q.blendMode = "add"; this.host.glow.addChild(q); return q; })()), t = this.clock;
    g.clear(); this.drawTraps();
    // the beam: a wavering line from its mouth, thin while it charges [data: EnergyBeamFX colour, radius 0.5, wobble 0.1 at 8; approximation: the shader isn't in the export]
    for (const n of this.necks) {
      const b = n.beam; if (!b || b.t < 0.5) continue;
      const hot = b.t >= 2.1 && b.on, w = (hot ? 0.5 : 0.075) * (b.on ? 1 : 1 - b.off / 0.4), e: V3 = [b.x - n.x, 0, -(b.y - n.y)], o = add(n.head, unit(add(e, n.head, -1))), x0 = (n.x + o[0]) * T, y0 = (n.y - o[1] - o[2]) * T, x1 = b.x * T, y1 = b.y * T, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      for (const [k, c, a] of n.dark ? [[1.6, 0x2008ff, 0.35], [1.1, 0x4a20ff, 0.85], [0.5, 0xe0b0ff, 1]] as const : [[1.5, 0xff2a00, 0.3], [1, 0xff5a10, 0.8], [0.45, 0xffe0a0, 1]] as const) {
        const N = Math.max(4, Math.round(L / 6));
        for (let i = 0; i <= N; i++) { const u = i / N, q = Math.sin(u * L * 0.05 * 2 - t * 24) * (hot ? 0.1 : 0.75 * u * (1 - u)) * T * 0.8, x = Math.round(x0 + (x1 - x0) * u + nx * q), y = Math.round(y0 + (y1 - y0) * u + ny * q); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke({ width: Math.max(1, w * 2 * T * k * (0.9 + 0.1 * Math.sin(t * 40))), color: c, alpha: a, cap: "round" });
      }
      if (hot) { g.circle(x1, y1, T * (0.7 + 0.15 * Math.sin(t * 30))).fill({ color: n.dark ? 0x5a30ff : 0xff7a20, alpha: 0.7 }); this.host.loop("hydrabeam" + this.necks.indexOf(n), "HydraBoss/BurrowDirt", b.x, b.y); }
    }
    for (const l of this.lobs) {
      const k = clamp(l.t / HYDRA.lava.air); if (l.t < 0) continue;
      g.circle(l.x * T, l.y * T, HYDRA.lava.r * T * k).stroke({ width: 1, color: 0xff7a20, alpha: 0.8 });
      const x = (l.x0 + (l.x - l.x0) * k) * T, y = (l.y0 + (l.y - l.y0) * k - Math.sin(k * Math.PI) * 4) * T;
      g.circle(Math.round(x), Math.round(y), 5).fill({ color: 0xff5a10, alpha: 1 }).circle(Math.round(x), Math.round(y), 3).fill({ color: 0xffd060, alpha: 1 });
    }
    if (this.egg) { const e = this.egg, k = clamp(e.t / HYDRA.nili.fall); g.circle(e.x * T, e.y * T, HYDRA.nili.r * T * k).stroke({ width: 1, color: e.traps ? 0x9c70ff : 0x9cff70, alpha: 0.8 }).fill({ color: e.traps ? 0x3a2080 : 0x3a8020, alpha: 0.25 * k }); }
    const w = this.wave;
    if (w) {
      const B = HYDRA.wave.build, x = w.neck.x * T, y = w.neck.y * T;
      if (w.t < B) { const k = w.t / B, r = w.t > B - 0.5 ? clamp((B - 0.2 - w.t) / 0.3) * 6 : 6; if (r > 0) g.circle(x, y, r * T * (0.96 + 0.04 * Math.sin(t * 20))).stroke({ width: 2, color: 0x9cff70, alpha: 0.3 + 0.6 * k }).fill({ color: 0x3a8020, alpha: 0.12 + 0.2 * k }); g.circle(x, y, HYDRA.wave.r * T).stroke({ width: 2, color: 0x9cff70, alpha: 0.25 + 0.4 * k }); }
      else { const k = w.t - B; g.circle(x, y, HYDRA.wave.r * T * Math.min(1, k * 1.6)).stroke({ width: T * 1.2 * (1 - k), color: 0xc8ffa0, alpha: 1 - k }); }
    }
    if (this.ring < 1) g.circle(this.ringAt.x * T, this.ringAt.y * T, this.ring * 9 * T).stroke({ width: 3, color: 0xffffff, alpha: 0.35 * (1 - this.ring) });
  }
  lights() {
    if (this.mode !== "fight") return [];
    const out = this.necks.filter((n) => n.shown > 0.3 && !n.gone).map((n) => ({ x: n.x, y: n.y, h: 3, r: 7, s: 0.55, c: HYDRAS[n.kind].light }));
    for (const n of this.necks) if (n.beam?.on && n.beam.t > 2.1) out.push({ x: n.beam.x, y: n.beam.y, h: 1, r: 6, s: 1, c: n.dark ? [110, 80, 255] : [255, 140, 60] });
    for (const s of this.shards) if (s.t > 0) out.push({ x: s.x, y: s.y, h: 1, r: 4, s: 0.6, c: [130, 200, 255] });
    return out;
  }
  hum(add: (sound: string, x: number, y: number) => void) {
    if (this.mode === "roam") { if (this.near) add(this.host.water(Math.floor(this.x), Math.floor(this.y)) ? "hydraBossMovingBeneathWaterLoop" : "hydraBossMovingBeneathGroundLoop", this.x, this.y); if (this.near && this.kind === "void") add("voidHydraMovingBeneathGroundLoopSfx", this.x, this.y); return; }
    for (const n of this.necks) { if (n.st === "under") add(n.wet ? "hydraBossMovingBeneathWaterLoop" : "hydraBossMovingBeneathGroundLoop", n.x, n.y); if (n.beam?.on && n.beam.t > 2.1) add(n.dark ? "voidHydraLaserBeamAttackSfx" : "hydraBossLaserBeamAttack", n.x, n.y); }
  }
  save(): BossSave { return { hp: this.dying >= 0 ? this.max : Math.round(this.hp), ...(this.placed ? { x: Math.round(this.x), y: Math.round(this.y) } : {}) }; }
}
