// A small player for the game's Unity particle systems ("puffs"), read by tools/extract-particles.cjs
// into particlesData.json (loaded on first use). It follows Unity's ParticleSystem modules: main
// (lifetime, speed, size, rotation, colour, gravity), emission (rate, bursts), shape, velocity / force /
// limit velocity over lifetime, colour / size / rotation over lifetime, texture sheet animation and
// world collision. The game plays a puff with EffectsManager.PlayPuff [decompiled]: Emit(count) on the
// puff's system at the position, or Play() for puffs with child systems.
//
// Space: Unity units (1 = 1 tile), x east, y up, z north, relative to the emitter's ground point.
// Drawn as screen x = x, screen y = -(y + z), like the rest of cavekit.
import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";

type Curve = number | [number, number, number, number[]?, number[]?];
type GradKeys = { c: number[]; a: number[]; fixed: number };
type Grad = { m: number; a?: number[]; b?: number[]; ga?: GradKeys; gb?: GradKeys };
type SpriteRef = [string, number, number, number, number, number, number, number] | null;
export type Sys = {
  name: string; parent: number; dur: number; loop: number; delay: Curve; sim: number;
  main: { life: Curve; speed: Curve; size: Curve; sizeY?: Curve; rot: Curve; color: Grad; grav: Curve; max: number; flipRot: number };
  shape?: { type: number; angle: number; len: number; radius: number; thick: number; arc: number; box: number[]; pos: number[]; rot: number[]; scale: number[]; randDir: number; sphDir: number; randPos: number; align?: number; spread?: number; at?: number[]; face?: number };
  local?: number; // its particles go along with their source
  emit?: { rate: Curve; dist?: Curve; bursts: [number, Curve, number, number, number][] };
  vel?: { x: Curve; y: Curve; z: Curve; radial: Curve; speedMul: Curve; orbX?: Curve; orbY?: Curve; orbZ?: Curve };
  limit?: { sep: number; mag: Curve; x: Curve; y: Curve; z: Curve; dampen: number; drag: Curve; dragSize: number; dragVel: number };
  force?: { x: Curve; y: Curve; z: Curve };
  colorLife?: Grad; sizeLife?: { x: Curve; y?: Curve }; rotLife?: Curve;
  noise?: { strength: Curve; freq: number; scroll: Curve; damp?: number };
  // what its particles set off: [which system of the effect, 0 born / 1 hits something / 2 dies, what is handed on (1 colour, 2 size, 4 turn), how likely]
  subs?: [number, number, number, number][];
  subSys?: Sys[]; // the same, found
  isSub?: boolean; // only plays when set off
  uv?: { mode: number; tx: number; ty: number; anim: number; row: number; randRow: number; frame: Curve; start: Curve; cycles: number; timeMode: number; fps: number; sprites: SpriteRef[] };
  collide?: { type: number; dampen: Curve; bounce: Curve; loss: Curve; minKill: number; maxKill: number };
  // a line behind each particle, for this share of its life: its width against the particle's size, its colours along
  // itself and over the particle's life
  // (ribbon: one line through all of them instead, such as a lightning bolt; bright: not dimmed by the dark)
  trail?: { life: Curve; width: Curve; over: Grad; fade: Grad; own?: number; ribbon?: number; bright?: number };
  sc?: number[]; // the whole effect stretched (its root's scale): places and speeds
  tf?: { pos: number[]; rot: number[]; scale: number[] };
  render?: { mode: number; off?: number; stretch?: number[]; maxSize: number; mesh?: number[]; mat: { name?: string; tex: string | null; shader: string; blend: string; tint: number[] | null } | null };
};
type Data = { puffIds: string[]; puffs: Record<string, Sys[]>; tilePuffs: Record<string, number[][]>; objPuffs: Record<string, number[][]>; tempSprites: Record<string, TempClip>; textures: string[] }
// a SpriteTempEffect animation clip: sprite keys, colour channel keys (t, v, ...), renderer m_Enabled keys
type TempClip = { len: number; sprites: [number, SpriteRef][]; color: Partial<Record<"r" | "g" | "b" | "a", number[]>>; enabled: number[] };
type Temp = { clip: TempClip; t: number; spr: Sprite; life: number; scale: number };;

type P = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; size: number; sizeY: number; rot: number; spin: number; col: number[]; r: number; frame0: number; flat?: number; spr: Sprite; tail?: number[] };
type Inst = { sys: Sys; base?: Sys; h: number; t: number; acc: number; bursts: number[]; play: boolean; ps: P[]; px: number; py: number; stopped?: boolean; under?: boolean; mul?: number;
  // set off by a particle: from which (it follows one that is alive), once only (no steady stream), and what it was handed
  sub?: boolean; from?: { inst: Inst; p: P }; once?: boolean; col?: number[]; size?: number; rot?: number };

const ONE = [1, 1, 1];
const GRAVITY = 9.81; // [data: DynamicsManager.asset m_Gravity]
const DAMPEN_FPS = 30; // limit-velocity dampen is per frame at this rate [guess]

// ---------- curves and gradients ----------
function evalKeys(k: number[] | undefined, t: number): number {
  if (!k || !k.length) return 1;
  const n = k.length / 4;
  if (t <= k[0]) return k[1];
  if (t >= k[(n - 1) * 4]) return k[(n - 1) * 4 + 1];
  for (let i = 0; i < n - 1; i++) {
    const t0 = k[i * 4], t1 = k[i * 4 + 4];
    if (t > t1) continue;
    const v0 = k[i * 4 + 1], v1 = k[i * 4 + 5], o0 = k[i * 4 + 3], i1 = k[i * 4 + 6];
    if (o0 === null || i1 === null || !isFinite(o0) || !isFinite(i1)) return v0; // stepped (saved as null)
    const d = t1 - t0, s = (t - t0) / d, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * v0 + (s3 - 2 * s2 + s) * d * o0 + (-2 * s3 + 3 * s2) * v1 + (s3 - s2) * d * i1;
  }
  return k[(n - 1) * 4 + 1];
}
export function curveAt(c: Curve | undefined, t: number, r: number): number {
  if (c === undefined) return 0;
  if (typeof c === "number") return c;
  const [m, s, ms, a, b] = c;
  if (m === 3) return ms + (s - ms) * r;
  if (m === 1) return s * evalKeys(a, t);
  return s * (evalKeys(b, t) + (evalKeys(a, t) - evalKeys(b, t)) * r);
}
function gradAt(g: GradKeys, t: number): number[] {
  const out = [1, 1, 1, 1];
  const c = g.c, a = g.a;
  const lerpKeys = (arr: number[], stride: number, ch: number) => {
    const n = arr.length / stride;
    if (!n) return 1;
    if (t <= arr[0] || n === 1) return arr[1 + ch];
    for (let i = 0; i < n - 1; i++) {
      const t0 = arr[i * stride], t1 = arr[(i + 1) * stride];
      if (t > t1) continue;
      if (g.fixed) return arr[(i + 1) * stride + 1 + ch];
      const s = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      return arr[i * stride + 1 + ch] + (arr[(i + 1) * stride + 1 + ch] - arr[i * stride + 1 + ch]) * s;
    }
    return arr[(n - 1) * stride + 1 + ch];
  };
  for (let ch = 0; ch < 3; ch++) out[ch] = lerpKeys(c, 4, ch);
  out[3] = lerpKeys(a, 2, 0);
  return out;
}
export function colorAt(g: Grad | undefined, t: number, r: number): number[] {
  if (!g) return [1, 1, 1, 1];
  switch (g.m) {
    case 0: return g.a!;
    case 1: return gradAt(g.ga!, t);
    case 2: return g.a!.map((v, i) => g.b![i] + (v - g.b![i]) * r);
    case 3: { const A = gradAt(g.ga!, t), B = gradAt(g.gb!, t); return A.map((v, i) => B[i] + (v - B[i]) * r); }
    default: return gradAt(g.ga!, r); // random colour: a random point of the gradient
  }
}

// a smooth random field, -1 to 1 [approximation: the engine's own noise can't be read; same frequency and strength]
const lattice = (x: number, y: number, z: number, c: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(c, 2147483629)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; };
export function noiseAt(x: number, y: number, z: number, c: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), s = (v: number) => v * v * (3 - 2 * v), u = s(x - ix), v = s(y - iy), w = s(z - iz);
  let sum = 0;
  for (let k = 0; k < 8; k++) sum += lattice(ix + (k & 1), iy + ((k >> 1) & 1), iz + (k >> 2), c) * (k & 1 ? u : 1 - u) * (k & 2 ? v : 1 - v) * (k & 4 ? w : 1 - w);
  return sum;
}

// ---------- shapes ----------
const D2R = Math.PI / 180;
// rotate by Unity euler angles (degrees), applied Z, then X, then Y
function rotate(v: number[], e: number[]): number[] {
  let [x, y, z] = v;
  if (e[2]) { const c = Math.cos(e[2] * D2R), s = Math.sin(e[2] * D2R); [x, y] = [x * c - y * s, x * s + y * c]; }
  if (e[0]) { const c = Math.cos(e[0] * D2R), s = Math.sin(e[0] * D2R); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (e[1]) { const c = Math.cos(e[1] * D2R), s = Math.sin(e[1] * D2R); [x, z] = [x * c + z * s, -x * s + z * c]; }
  return [x, y, z];
}
const norm = (v: number[]) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
function randSphere(): number[] {
  const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
  return [s * Math.cos(a), s * Math.sin(a), u];
}
// a start position and direction in the shape's own space
function shapeSample(sh: NonNullable<Sys["shape"]>): [number[], number[]] {
  const r = sh.radius;
  const rr = () => r * (1 - sh.thick * Math.random()) ** 1; // radius thickness: 1 = whole volume, 0 = surface
  switch (sh.type) {
    case 0: case 1: case 2: case 3: { // sphere / shell / hemisphere / shell
      const d = randSphere();
      if (sh.type >= 2) d[2] = Math.abs(d[2]);
      const k = sh.type === 1 || sh.type === 3 ? r : r * Math.cbrt(1 - sh.thick * Math.random());
      return [d.map((v) => v * k), d];
    }
    case 4: case 7: case 8: case 9: { // cone: from a base circle, inside the angle around +z
      const a = Math.random() * sh.arc * D2R, k = Math.sqrt(1 - sh.thick * Math.random());
      const bx = Math.cos(a) * k, by = Math.sin(a) * k;
      const tan = Math.tan(sh.angle * D2R);
      const d = norm([bx * tan, by * tan, 1]);
      const p = [bx * r, by * r, 0];
      if (sh.type >= 8) { const l = Math.random() * sh.len; p[0] += d[0] * l; p[1] += d[1] * l; p[2] += d[2] * l; }
      return [p, d];
    }
    case 5: case 15: case 16: { // box / box shell / box edge: emits along +z
      const p = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
      if (sh.type === 15) { const ax = (Math.random() * 3) | 0; p[ax] = Math.random() < 0.5 ? -0.5 : 0.5; }
      if (sh.type === 16) { const a1 = (Math.random() * 3) | 0, a2 = (a1 + 1 + ((Math.random() * 2) | 0)) % 3; p[a1] = Math.random() < 0.5 ? -0.5 : 0.5; p[a2] = Math.random() < 0.5 ? -0.5 : 0.5; }
      return [p, [0, 0, 1]];
    }
    case 10: case 11: { // circle / circle edge, in the xy plane, outwards
      const a = Math.random() * sh.arc * D2R, k = sh.type === 11 ? r : r * Math.sqrt(1 - sh.thick * Math.random());
      const d = [Math.cos(a), Math.sin(a), 0];
      return [d.map((v) => v * k), d];
    }
    case 12: { // single-sided edge along x, emits along +y
      return [[(Math.random() * 2 - 1) * r, 0, 0], [0, 1, 0]];
    }
    case 13: { // a mesh of tiles: anywhere on one of them, on its top a tile up, or on its south side
      if (sh.at?.length) {
        const i = Math.floor((Math.random() * sh.at.length) / 2) * 2, u = Math.random() - 0.5, v = Math.random() - 0.5;
        return [sh.face ? [sh.at[i] + u, v + 0.5, sh.at[i + 1] - 0.5] : [sh.at[i] + u, 1, sh.at[i + 1] + v], sh.face ? [0, 0, -1] : [0, 1, 0]];
      }
      const d = randSphere(); return [d.map((v) => v * rr()), d];
    }
    case 17: { // donut: a circle of tubes [approximation: the tube radius isn't read]
      const a = Math.random() * sh.arc * D2R, d = [Math.cos(a), Math.sin(a), 0];
      return [d.map((v) => v * r), d];
    }
    case 18: { // rectangle in the xy plane, emits along +z
      return [[Math.random() - 0.5, Math.random() - 0.5, 0], [0, 0, 1]];
    }
    default: { const d = randSphere(); return [d.map((v) => v * rr()), d]; }
  }
}

// ---------- the player ----------
export class Particles {
  data: Data | null = null;
  private loading: Promise<void> | null = null;
  private insts: Inst[] = [];
  private pool: Sprite[] = [];
  private frames = new Map<string, Texture>();
  private count = new Map<Sys, number>();
  private layer: Container;
  private tex: (file: string) => Texture | undefined;
  private T: number;
  private solidAt: (px: number, py: number) => boolean;
  private unlitLayer: Container;
  // unlitLayer: drawn after the light map, for emissive / additive / unlit shaders (sparks, flashes, fire)
  constructor(layer: Container, tex: (file: string) => Texture | undefined, T: number, solidAt: (px: number, py: number) => boolean = () => false, unlitLayer?: Container) {
    this.layer = layer; this.tex = tex; this.T = T; this.solidAt = solidAt; this.unlitLayer = unlitLayer ?? layer;
  }
  private static unlit(sys: Sys) { const m = sys.render?.mat; return !!m && (m.blend === "add" || /emissive|additive|unlit|glow/i.test(m.shader) || /^ParticleEmissive/.test(m.name ?? "")); } // [data: those materials' _EmissiveStrength is 1 or 2; the plain lit ones have none]

  load(): Promise<void> {
    return (this.loading ??= import("./particlesData.json").then((m) => {
      const d = (m.default ?? m) as unknown as Data;
      // what is set off starts where the particle is, turned as the system itself is [Unity: sub-emitters]
      for (const list of Object.values(d.puffs)) for (const s of list) if (s.subs) s.subSys = s.subs.map(([i]) => { const o = list[i]; o.isSub = true; return o; });
      this.data = d;
    }));
  }
  get textures(): string[] { return this.data?.textures ?? []; }
  // told about every puff played, by name and place (px)
  onPuff: ((name: string, px: number, py: number) => void) | null = null;

  // EffectsManager.PlayPuff(puff, position, particleCount): (px, py) is the ground point in pixels
  puff(puff: string | number, px: number, py: number, count = 10, rel?: number[]) {
    const d = this.data;
    if (!d) { void this.load(); return; }
    const name = typeof puff === "number" ? d.puffIds[puff] : puff;
    const systems = d.puffs[name];
    if (!systems?.length) return;
    // the emitter's height above the ground point (rel y) stays a height, so the ground stays at y = 0
    const h = rel ? rel[1] : 0;
    if (rel) { px += rel[0] * this.T; py -= rel[2] * this.T; }
    this.onPuff?.(name, px, py);
    if (systems.length > 1) { this.play(systems, px, py, h); return; } // puffHasChildren: played whole
    const inst = this.inst(systems[0], px, py, false, h);
    this.emit(inst, count);
  }
  private breaks = 0; private brokeAt = -1e9;
  // the puffs a broken tile plays (TileEffectAuthoring.destroyPuffs), or dirt's when it has none
  tileBreak(entity: string, px: number, py: number, lowQuality = false) {
    // on Low only every third break shows, or one after a pause [decompiled: EffectsManager.PlayDestroyEffect; guess: its pause is 0.1 s]
    if (lowQuality) { const now = performance.now(), third = ++this.breaks % 3 === 0; if (now - this.brokeAt < 100 && !third) return; this.brokeAt = now; }
    const list = this.data?.tilePuffs[entity] ?? [[17, 4, 0, 0, 0], [20, 75, 0, 0, 0]];
    for (const [id, n, ...rel] of list) this.puff(id, px, py, lowQuality ? Math.min(10, n) : n, rel);
  }
  // effects that go on until stopped, such as a furnace's smoke; what is already in the air fades out by itself
  private loops = new Map<string, Inst[]>();
  // turn a going effect about the upright axis (a sprinkler), in degrees
  turnLoop(key: string, deg: number) { for (const i of this.loops.get(key) ?? []) { const tf = i.sys.tf ?? { pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] }; i.sys = { ...i.sys, tf: { ...tf, rot: [tf.rot[0], tf.rot[1] + deg, tf.rot[2]] } }; } }
  // under: it goes on below the ground's level, in water (a shoal's fish)
  // edit: changes each part of the effect, or leaves it out (null)
  loop(key: string, name: string, px: number, py: number, rel: number[], under = false, edit?: (s: Sys) => Sys | null) {
    if (this.loops.has(key) || !this.data) { if (!this.data) void this.load(); return; }
    this.loops.set(key, (this.data.puffs[name] ?? []).filter((s) => !s.render?.off && !s.isSub).map((s) => (edit ? edit(s) : s)).filter((s): s is Sys => !!s).map((s) => { const i = this.inst(s, px + rel[0] * this.T, py - rel[2] * this.T, true, rel[1]); i.under = under; return i; }));
  }
  // how high above the ground a going effect now starts its particles
  // moves a loop's source; what it already let go stays where it is
  moveLoop(key: string, px: number, py: number) {
    for (const i of this.loops.get(key) ?? []) {
      const dx = (px - i.px) / this.T, dy = (py - i.py) / this.T;
      if (!i.sys.local) for (const p of i.ps) { p.x -= dx; p.z += dy; }
      i.px = px; i.py = py;
      if (i.sys.emit?.dist) i.acc += curveAt(i.sys.emit.dist, 0, Math.random()) * Math.min(3, Math.hypot(dx, dy)); // so many for each tile it goes
    }
  }
  // change a going effect from what it was at first, such as which way a beam points; what is in the air goes on
  retune(key: string, edit: (s: Sys) => Sys) { for (const i of this.loops.get(key) ?? []) i.sys = edit((i.base ??= i.sys)); }
  // how much of its usual number a going effect lets out
  rate(key: string, mul: number) { for (const i of this.loops.get(key) ?? []) i.mul = mul; }
  lift(key: string, h: number) { for (const i of this.loops.get(key) ?? []) i.h = h; }
  // play an effect once, each part changed by edit or left out (null)
  burst(name: string, px: number, py: number, h: number, edit: (s: Sys) => Sys | null) {
    if (!this.data) { void this.load(); return; }
    this.play((this.data.puffs[name] ?? []).filter((s) => !s.render?.off && !s.isSub).map(edit).filter((s): s is Sys => !!s), px, py, h);
  }
  stopLoops(keep: (key: string) => boolean) {
    for (const [k, list] of this.loops) if (!keep(k)) { for (const i of list) i.stopped = true; this.loops.delete(k); }
  }
  play(systems: Sys[], px: number, py: number, h = 0) {
    for (const s of systems) if (!s.isSub) this.inst(s, px, py, true, h);
  }
  // a particle was born (0), hit something (1) or died (2): start what that sets off, where it is
  private setOff(inst: Inst, p: P, when: number) {
    inst.sys.subs?.forEach(([, type, give, chance], i) => {
      if (type !== when || Math.random() > chance) return;
      const o = this.inst(inst.sys.subSys![i], inst.px + p.x * this.T, inst.py - p.z * this.T, true, p.y), nt = Math.min(1, p.age / p.life);
      o.sub = true; o.under = inst.under;
      if (when === 0) o.from = { inst, p }; else o.once = true;
      if (give & 1) { const c = colorAt(inst.sys.colorLife, nt, p.r); o.col = p.col.map((v, k) => v * c[k]); }
      if (give & 2) o.size = p.size * (inst.sys.sizeLife ? curveAt(inst.sys.sizeLife.x, nt, p.r) : 1);
      if (give & 4) o.rot = p.rot;
    });
  }
  // an object's EntityMonoBehaviour particles for an occasion (0 death, 1 spawn, 2 damage);
  // (px, py) is the object's root: its anchor tile's centre
  objectPuffs(objectID: number, occasion: number, px: number, py: number) {
    for (const [occ, id, n, x, y, z] of this.data?.objPuffs?.[objectID] ?? []) if (occ === occasion) this.puff(id, px, py, n, [x, y, z]);
  }

  private inst(sys: Sys, px: number, py: number, play: boolean, h = 0): Inst {
    // an Emit() puff reuses one running instance per system, like the game's single pooled system
    if (!play) { const ex = this.insts.find((i) => i.sys === sys && !i.play && i.px === px && i.py === py && i.h === h); if (ex) return ex; }
    const i: Inst = { sys, h, t: 0, acc: 0, bursts: (sys.emit?.bursts ?? []).map(() => 0), play, ps: [], px, py };
    if (play) i.t = -curveAt(sys.delay, 0, Math.random());
    this.insts.push(i);
    return i;
  }

  // mesh particles (the explosion's flash sphere) are drawn as a disc [approximation: no 3D mesh]
  private disc: Texture | null = null;
  private discTex(): Texture {
    if (!this.disc) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const g = c.getContext("2d")!;
      g.fillStyle = "#fff"; g.beginPath(); g.arc(32, 32, 31, 0, Math.PI * 2); g.fill();
      this.disc = Texture.from(c);
    }
    return this.disc;
  }
  // flying pieces of a boss made of meshes: in the middle colour of their material's ramp, whatever the particles' own colour
  // [data: GiantCicada_*_ShadingProfile; approximation: a lump with a lit and a dark side instead of the mesh]
  private lumps: Texture[] = [];
  private lumpTex(i: number): Texture {
    if (!this.lumps.length) for (let v = 0; v < 4; v++) {
      const c = document.createElement("canvas"), N = 32, sides = 7; c.width = c.height = N;
      const g = c.getContext("2d")!, img = g.createImageData(N, N), r = (k: number) => { const s = Math.sin(v * 91.7 + k * 37.3) * 43758.5; return s - Math.floor(s); };
      const at = Array.from({ length: sides }, (_, k) => { const a = ((k + 0.5 * r(k)) / sides) * Math.PI * 2, d = N * (0.34 + 0.15 * r(k + 20)); return [N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d]; });
      const mx = N * (0.42 + 0.1 * r(40)), my = N * (0.38 + 0.1 * r(41));
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < sides; k++) {
        // one flat face between two corners and the lump's top; brighter the more it faces up and left
        const [ax, ay] = at[k], [bx, by] = at[(k + 1) % sides], px = x + 0.5, py = y + 0.5;
        const s = (x1: number, y1: number, x2: number, y2: number) => (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1);
        if (s(ax, ay, bx, by) < 0 || s(bx, by, mx, my) < 0 || s(mx, my, ax, ay) < 0) continue;
        const fx = (ax + bx) / 2 - mx, fy = (ay + by) / 2 - my, l = 168 + Math.round((-(fx * 0.5 + fy * 0.85) / Math.hypot(fx, fy)) * 2) * 42, o = (y * N + x) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = Math.max(70, Math.min(255, l)); img.data[o + 3] = 255;
        break;
      }
      g.putImageData(img, 0, 0);
      const x = Texture.from(c); x.source.scaleMode = "nearest"; this.lumps.push(x);
    }
    return this.lumps[i % this.lumps.length];
  }
  private shell(sys: Sys): number { return sys.render?.mode === 4 ? ({ GiantCicada_Gold: 0xff9a18, GiantCicada_Grey: 0x6e6880, GiantCicada_Red: 0xdc3211 } as Record<string, number>)[sys.render.mat?.name ?? ""] ?? 0 : 0; }
  private texFor(sys: Sys, p: P, nt: number): Texture {
    const uv = sys.uv, file = sys.render?.mat?.tex ?? null;
    if (this.shell(sys)) return this.lumpTex(Math.floor(p.r * 4));
    // a flat mesh is a picture lying on the ground (a water ring); a round one a disc
    if (sys.render?.mode === 4 && !(file && sys.render.mesh?.[1] === 0 && this.tex(file))) return this.discTex();
    if (uv && uv.mode === 1 && uv.sprites.length) {
      const n = uv.sprites.length;
      const f = (Math.floor((curveAt(uv.frame, nt, p.r) * uv.cycles + p.frame0) * n) % n + n) % n;
      return this.spriteTex(uv.sprites[f]) ?? Texture.WHITE;
    }
    // (one pixel of the screen: the overlay picture it names is far too faint to be all there is [approximation: the shader isn't readable])
    const base = file && !(/PixelPerfect/.test(sys.render?.mat?.shader ?? "") && /^TransparentOverlay/.test(file)) ? this.tex(file) : undefined;
    if (!base) return Texture.WHITE;
    if (!uv || (uv.tx <= 1 && uv.ty <= 1)) return base;
    const total = uv.anim === 1 ? uv.tx : uv.tx * uv.ty;
    let f = Math.floor((curveAt(uv.frame, nt, p.r) * uv.cycles + p.frame0) * total);
    f = ((f % total) + total) % total;
    if (uv.anim === 1) f += (uv.randRow ? Math.floor(p.r * uv.ty) : uv.row) * uv.tx;
    const key = `${file}#${uv.tx}x${uv.ty}#${f}`;
    let t = this.frames.get(key);
    if (!t) {
      const w = base.width / uv.tx, h = base.height / uv.ty;
      t = new Texture({ source: base.source, frame: new Rectangle(base.frame.x + (f % uv.tx) * w, base.frame.y + Math.floor(f / uv.tx) * h, w, h) });
      this.frames.set(key, t);
    }
    return t;
  }
  private temps: Temp[] = [];
  /**
   * SpriteTempEffectManager.PlayTempSprite [decompiled: SpriteTempEffect.Play]: a sprite animation at a point,
   * scaled (negative mirrors it), gone after its clip (or defaultLifespan 0.35 s, whichever is longer).
   * at = Unity offset (x, y up, z) from the ground point; colour keys are blended linearly.
   */
  tempSprite(id: string, px: number, py: number, scale = 1, at: number[] = [0, 0, 0], lifetime?: number) {
    const clip = this.data?.tempSprites[id];
    if (!clip) { if (!this.data) void this.load(); return; }
    const spr = this.pool.pop() ?? new Sprite();
    spr.anchor.set(0.5); spr.blendMode = "normal"; spr.visible = false; spr.rotation = 0;
    const T = this.T;
    spr.position.set(px + at[0] * T, py - (at[1] + at[2]) * T);
    // lying on the ground (footprints, splats) under everything standing, like the horizontal particles
    spr.zIndex = at[1] < 0.05 ? -1e9 + py : py - at[2] * T + 12;
    this.layer.addChild(spr);
    this.temps.push({ clip, t: 0, spr, life: lifetime ?? Math.max(clip.len, 0.35), scale });
  }
  private static keyAt(keys: number[] | undefined, t: number, def: number): number {
    if (!keys || !keys.length) return def;
    // linear between keys [guess: the clips' tangents aren't read]
    if (t <= keys[0]) return keys[1];
    for (let i = 2; i < keys.length; i += 2) if (t < keys[i]) { const f = (t - keys[i - 2]) / Math.max(1e-6, keys[i] - keys[i - 2]); return keys[i - 1] + (keys[i + 1] - keys[i - 1]) * f; }
    return keys[keys.length - 1];
  }
  private updateTemps(dt: number) {
    for (let i = this.temps.length - 1; i >= 0; i--) {
      const e = this.temps[i];
      e.t += dt;
      const c = e.clip;
      if (e.t >= e.life || Particles.keyAt(c.enabled, e.t, 1) < 0.5) {
        e.spr.removeFromParent(); e.spr.scale.set(1); this.pool.push(e.spr); this.temps.splice(i, 1); continue;
      }
      let s = c.sprites[0][1];
      for (const [kt, ks] of c.sprites) if (kt <= e.t + 1e-6) s = ks;
      const tex = this.spriteTex(s);
      if (!tex) { e.spr.visible = false; continue; }
      e.spr.texture = tex;
      // the sprite's pivot: SpriteRef [file, x, yTop, w, h, pivotX, pivotY, ppu], drawn at 16 px a unit
      e.spr.anchor.set(s![5], 1 - s![6]);
      const k = this.T / s![7];
      e.spr.scale.set(e.scale * k, Math.abs(e.scale) * k);
      const r = Particles.keyAt(c.color.r, e.t, 1), g = Particles.keyAt(c.color.g, e.t, 1), b = Particles.keyAt(c.color.b, e.t, 1);
      e.spr.tint = (Math.round(Math.min(1, r) * 255) << 16) | (Math.round(Math.min(1, g) * 255) << 8) | Math.round(Math.min(1, b) * 255);
      e.spr.alpha = Particles.keyAt(c.color.a, e.t, 1);
      e.spr.visible = true;
    }
  }
  private spriteTex(s: SpriteRef): Texture | undefined {
    if (!s) return undefined;
    const key = s.slice(0, 5).join(",");
    let t = this.frames.get(key);
    if (!t) {
      const base = this.tex(s[0]);
      if (!base) return undefined;
      t = new Texture({ source: base.source, frame: new Rectangle(s[1], s[2], s[3], s[4]) });
      this.frames.set(key, t);
    }
    return t;
  }

  private emit(inst: Inst, n: number) {
    const sys = inst.sys, m = sys.main;
    // the most at once: for each effect played whole, and together for the Emit() puffs, which share one system
    const alone = inst.play && !inst.sub, cnt = alone ? inst.ps.length : this.count.get(sys) ?? 0;
    n = Math.min(n, m.max - cnt);
    if (n <= 0) return;
    if (!alone) this.count.set(sys, cnt + n);
    const nt = sys.dur > 0 ? Math.max(0, inst.t) / sys.dur : 0;
    const tf = sys.tf;
    for (let k = 0; k < n; k++) {
      let pos = [0, 0, 0], dir = [0, 0, 1];
      const sh = sys.shape;
      if (sh) {
        [pos, dir] = shapeSample(sh);
        if (sh.type === 12) {
          if (sh.spread) pos[0] = (n > 1 ? (2 * k) / (n - 1) - 1 : 0) * sh.radius;
        }
        pos = [pos[0] * sh.scale[0], pos[1] * sh.scale[1], pos[2] * sh.scale[2]];
        if (sh.sphDir) { const out = norm(pos); dir = norm(dir.map((v, i) => v + (out[i] - v) * sh.sphDir)); }
        if (sh.randDir) { const rd = randSphere(); dir = norm(dir.map((v, i) => v + (rd[i] - v) * sh.randDir)); }
        pos = rotate(pos, sh.rot); dir = rotate(dir, sh.rot);
        pos = [pos[0] + sh.pos[0], pos[1] + sh.pos[1], pos[2] + sh.pos[2]];
      }
      if (tf) {
        pos = rotate([pos[0] * tf.scale[0], pos[1] * tf.scale[1], pos[2] * tf.scale[2]], tf.rot);
        dir = rotate(dir, tf.rot);
        if (!inst.sub) pos = [pos[0] + tf.pos[0], pos[1] + tf.pos[1], pos[2] + tf.pos[2]];
      }
      if (sys.sc) pos = pos.map((v, i) => v * sys.sc![i]);
      const speed = curveAt(m.speed, nt, Math.random());
      const size = curveAt(m.size, nt, Math.random());
      const rot = curveAt(m.rot, nt, Math.random()) * (m.flipRot && Math.random() < m.flipRot ? -1 : 1);
      const spr = this.pool.pop() ?? new Sprite();
      spr.anchor.set(0.5);
      // glowing smoke piles up many puffs deep: the game adds them as light and tones the sum down, so it nears white slowly
    // [data: ParticleAdd, Unity's Particles/Additive; approximation: "screen" follows that curve, "add" is pure white after 4 puffs]
    spr.blendMode = sys.render?.mat?.blend !== "add" ? "normal" : /smoke/i.test(sys.name ?? "") && /^ParticleAdd/.test(sys.render.mat.name ?? "") ? "screen" : "add";
      spr.visible = false;
      (Particles.unlit(sys) ? this.unlitLayer : this.layer).addChild(spr);
      const p: P = {
        x: pos[0], y: Math.max(sys.collide ? 0 : -1e9, pos[1] + inst.h), z: pos[2], vx: dir[0] * speed, vy: dir[1] * speed, vz: dir[2] * speed,
        age: 0, life: Math.max(0.001, curveAt(m.life, nt, Math.random())), size, sizeY: m.sizeY !== undefined ? curveAt(m.sizeY, nt, Math.random()) : size,
        rot, spin: 0, col: colorAt(m.color, nt, Math.random()), r: Math.random(), frame0: sys.uv ? curveAt(sys.uv.start, nt, Math.random()) : 0, spr,
      };
      // a picture held by its end points away from the middle, flat on the ground [data: alignToDirection, a pivot at the end; wiki: the spikes around a thunder beam's foot]
      const held = sh?.align && sys.uv?.mode === 1 ? sys.uv.sprites[0] : null;
      if (held && held[5] === 0) { p.flat = Math.hypot(dir[0], dir[2]); p.rot = Math.atan2(pos[2], pos[0]); spr.anchor.set(0, 1 - held[6]); }
      if (inst.col) p.col = p.col.map((v, i) => v * inst.col![i]);
      if (inst.size !== undefined) { p.size *= inst.size; p.sizeY *= inst.size; }
      if (inst.rot) p.rot += inst.rot;
      inst.ps.push(p);
      if (sys.subs) this.setOff(inst, p, 0);
    }
  }

  update(dt: number) {
    this.updateTemps(dt);
    this.tails?.clear(); this.litTails?.clear();
    for (let ii = this.insts.length - 1; ii >= 0; ii--) {
      const inst = this.insts[ii], sys = inst.sys;
      const sdt = dt * (sys.sim || 1);
      // set off by a particle that is still there: it goes along, and what it let go stays
      if (inst.from) {
        const { inst: by, p: q } = inst.from, x = by.px + q.x * this.T, y = by.py - q.z * this.T, dx = (x - inst.px) / this.T, dz = (inst.py - y) / this.T, dy = q.y - inst.h;
        if (q.age >= q.life) { inst.stopped = true; inst.from = undefined; } else {
          for (const p of inst.ps) { p.x -= dx; p.z -= dz; }
          inst.px = x; inst.py = y; inst.h += dy;
        }
      }
      if (inst.play) {
        const t0 = inst.t;
        inst.t += sdt;
        if (!inst.stopped && inst.t >= 0 && (sys.loop || t0 < sys.dur)) {
          const nt = Math.min(1, Math.max(0, inst.t) / sys.dur);
          const em = sys.emit;
          if (em) {
            if (!inst.once) inst.acc += curveAt(em.rate, nt, Math.random()) * (inst.mul ?? 1) * Math.min(sdt, Math.max(0, inst.t));
            const n = Math.floor(inst.acc);
            if (n > 0) { inst.acc -= n; this.emit(inst, n); }
            em.bursts.forEach((b, bi) => {
              const [bt, cnt, cycles, interval, prob] = b;
              const fire = bt + inst.bursts[bi] * interval;
              if ((cycles === 0 || inst.bursts[bi] < cycles) && inst.t >= fire && Math.max(0, t0) <= fire + 1e-6) {
                inst.bursts[bi]++;
                if (Math.random() <= prob) this.emit(inst, Math.round(curveAt(cnt, nt, Math.random())));
              }
            });
          }
          if (inst.once && inst.t >= sys.dur) inst.stopped = true;
          else if (sys.loop && inst.t >= sys.dur) { inst.t -= sys.dur; inst.bursts.fill(0); }
        }
      }
      this.step(inst, sdt);
      if (sys.trail?.ribbon) this.drawRibbon(inst);
      if (!inst.ps.length && (!inst.play || inst.stopped || (!sys.loop && inst.t >= sys.dur))) this.insts.splice(ii, 1);
    }
  }

  // the line behind a particle: points kept every 0.05 s, drawn in a few pieces that thin out toward its end
  private tails: Graphics | null = null; private litTails: Graphics | null = null;
  private drawTail(inst: Inst, p: P, nt: number) {
    const tr = inst.sys.trail!, T = this.T, keep = curveAt(tr.life, nt, p.r) * p.life;
    const x = inst.px + p.x * T, y = inst.py - (p.y + p.z) * T, tail = (p.tail ??= []);
    if (!tail.length || p.age - tail[tail.length - 1] >= 0.05) tail.push(x, y, p.age);
    while (tail.length && p.age - tail[2] > keep) tail.splice(0, 3);
    const n = tail.length / 3;
    if (!n || keep <= 0) return;
    const g = Particles.unlit(inst.sys) ? (this.tails ??= this.unlitLayer.addChild(new Graphics())) : (this.litTails ??= this.layer.addChild(new Graphics())), fade = colorAt(tr.fade, nt, p.r).slice(), step = Math.max(1, Math.ceil(n / 4));
    // [data: inheritParticleColor]
    if (tr.own) { const life = colorAt(inst.sys.colorLife, nt, p.r); for (let i = 0; i < 4; i++) fade[i] *= p.col[i] * life[i]; }
    let px = x, py = y;
    for (let i = n - 1; i >= 0; i -= step) {
      const u = Math.min(1, (p.age - tail[i * 3 + 2]) / keep), c = colorAt(tr.over, u, p.r), a = c[3] * fade[3];
      const w = curveAt(tr.width, u, p.r) * p.size * T;
      if (a > 0.01) g.moveTo(px, py).lineTo(tail[i * 3], tail[i * 3 + 1]).stroke({ width: Math.max(0.5, w), alpha: a,
        color: (Math.round(Math.min(1, c[0] * fade[0]) * 255) << 16) | (Math.round(Math.min(1, c[1] * fade[1]) * 255) << 8) | Math.round(Math.min(1, c[2] * fade[2]) * 255) });
      px = tail[i * 3]; py = tail[i * 3 + 1];
    }
  }

  // One line through all the particles. It starts at the last one: a bolt is widest and brightest near its top and thins
  // out to the ground, with a few gentle bends [wiki: the animation of a thunder beam, version of 2026; how far it bends is measured from it, and so is
  // its thickness, 4 to 5 px at 18 px a tile, more than its numbers say, and that it stays solid twice as far down]
  private drawRibbon(inst: Inst) {
    const tr = inst.sys.trail!, ps = inst.ps, T = this.T, n = ps.length;
    if (n < 2) return;
    const g = tr.bright ? (this.tails ??= this.unlitLayer.addChild(new Graphics())) : (this.litTails ??= this.layer.addChild(new Graphics()));
    const r = ps[0].r, bend = (i: number) => (0.1 * Math.sin(r * 40 + i * 0.7) + 0.05 * Math.sin(r * 90 + i * 1.6)) * T;
    // in small steps along it, so neither its width nor its colour jumps
    const at = (v: number) => {
      const i = Math.min(n - 2, Math.floor(v)), f = v - i, a = ps[i], b = ps[i + 1], u = 1 - v / (n - 1), x = a.x + (b.x - a.x) * f, h = a.y + a.z + (b.y + b.z - a.y - a.z) * f;
      return { x: inst.px + x * T + bend(v), y: inst.py - h * T, w: v >= n - 1 ? 0.5 : 0.75 + curveAt(tr.width, u, r) * (a.size + (b.size - a.size) * f) * T * 0.6 };
    };
    const p = ps[0], nt = Math.min(1, p.age / p.life), fade = colorAt(tr.fade, nt, r).slice(), life = colorAt(inst.sys.colorLife, nt, p.r).slice(), S = 3;
    for (let k = 0; k < (n - 1) * S; k++) {
      const a = at(k / S), b = at((k + 1) / S), c = colorAt(tr.over, 1 - (k + 0.5) / S / (n - 1), r).slice();
      for (let q = 0; q < 4; q++) c[q] = Math.max(0, Math.min(1, c[q] * fade[q] * (tr.own ? p.col[q] * life[q] : 1)));
      if (c[3] <= 0.01) continue;
      // each piece is as wide at its ends as its neighbours are there, so they join up
      const up = Math.abs(b.y - a.y) >= Math.abs(b.x - a.x) ? 1 : 0, sd = 1 - up;
      g.poly([a.x - up * a.w, a.y - sd * a.w, b.x - up * b.w, b.y - sd * b.w, b.x + up * b.w, b.y + sd * b.w, a.x + up * a.w, a.y + sd * a.w])
        .fill({ alpha: Math.min(1, c[3] * 2), color: (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255) });
    }
  }
  private step(inst: Inst, dt: number) {
    const sys = inst.sys, m = sys.main, T = this.T, ps = inst.ps;
    for (let k = ps.length - 1; k >= 0; k--) {
      const p = ps[k];
      p.age += dt;
      const nt = p.age / p.life;
      if (nt >= 1) { this.kill(inst, k); continue; }
      p.vy -= GRAVITY * curveAt(m.grav, nt, p.r) * dt;
      if (sys.force) { p.vx += curveAt(sys.force.x, nt, p.r) * dt; p.vy += curveAt(sys.force.y, nt, p.r) * dt; p.vz += curveAt(sys.force.z, nt, p.r) * dt; }
      let ex = 0, ey = 0, ez = 0; // velocity over lifetime adds to the motion without changing the velocity
      if (sys.vel) { ex = curveAt(sys.vel.x, nt, p.r); ey = curveAt(sys.vel.y, nt, p.r); ez = curveAt(sys.vel.z, nt, p.r); }
      // circling the system's own place, in radians a second about each axis [Unity: orbital velocity]
      const V = sys.vel;
      if (V && (V.orbX || V.orbY || V.orbZ) && dt > 0) {
        const c = [sys.tf?.pos[0] ?? 0, (sys.tf?.pos[1] ?? 0) + inst.h, sys.tf?.pos[2] ?? 0], k = (dt * 180) / Math.PI;
        const q = rotate([p.x - c[0], p.y - c[1], p.z - c[2]], [curveAt(V.orbX, nt, p.r) * k, curveAt(V.orbY, nt, p.r) * k, curveAt(V.orbZ, nt, p.r) * k]);
        ex += (q[0] + c[0] - p.x) / dt; ey += (q[1] + c[1] - p.y) / dt; ez += (q[2] + c[2] - p.z) / dt;
      }
      // drifting about in a random field [data: NoiseModule; Unity: with damping its strength goes with its frequency]
      const N = sys.noise;
      if (N) {
        const f = N.freq, a = curveAt(N.strength, nt, p.r) * (N.damp ? f : 1), o = curveAt(N.scroll, nt, p.r) * inst.t, wx = (inst.px / T + p.x) * f, wy = p.y * f + o, wz = (p.z - inst.py / T) * f;
        ex += noiseAt(wx, wy, wz, 1) * a; ey += noiseAt(wx, wy, wz, 2) * a; ez += noiseAt(wx, wy, wz, 3) * a;
      }
      const L = sys.limit;
      if (L) {
        const damp = 1 - Math.pow(1 - L.dampen, dt * DAMPEN_FPS);
        if (L.sep) {
          const lim = [curveAt(L.x, nt, p.r), curveAt(L.y, nt, p.r), curveAt(L.z, nt, p.r)];
          const v = [p.vx, p.vy, p.vz].map((c, i) => (Math.abs(c) > lim[i] ? c - (c - Math.sign(c) * lim[i]) * damp : c));
          [p.vx, p.vy, p.vz] = v;
        } else {
          const lim = curveAt(L.mag, nt, p.r), sp = Math.hypot(p.vx, p.vy, p.vz);
          if (sp > lim) { const f = (sp - (sp - lim) * damp) / sp; p.vx *= f; p.vy *= f; p.vz *= f; }
        }
        let drag = curveAt(L.drag, nt, p.r);
        if (L.dragSize) drag *= p.size * p.size;
        if (L.dragVel) drag *= Math.hypot(p.vx, p.vy, p.vz) ** 2;
        if (drag) { const f = Math.max(0, 1 - drag * dt); p.vx *= f; p.vy *= f; p.vz *= f; }
      }
      const S = sys.sc ?? ONE;
      const nx = p.x + (p.vx + ex) * dt * S[0], ny = p.y + (p.vy + ey) * dt * S[1], nz = p.z + (p.vz + ez) * dt * S[2];
      const C = sys.collide;
      if (C && C.type === 1) {
        // the world: the ground (y = 0) and the walls around (blocks one unit tall)
        let hit = false;
        if (ny < 0 && p.vy < 0) { p.vy = -p.vy * curveAt(C.bounce, nt, p.r); p.y = 0; hit = true; } else p.y = ny;
        const gx = inst.px + nx * T, gy = inst.py - nz * T;
        if (p.y < 1 && this.solidAt(gx, gy)) {
          const sx = this.solidAt(gx, inst.py - p.z * T), sz = this.solidAt(inst.px + p.x * T, gy);
          const b = curveAt(C.bounce, nt, p.r);
          if (sx || !sz) p.vx = -p.vx * b;
          if (sz || !sx) p.vz = -p.vz * b;
          hit = true;
        } else { p.x = nx; p.z = nz; }
        if (hit) {
          if (sys.subs) this.setOff(inst, p, 1);
          const d = 1 - curveAt(C.dampen, nt, p.r);
          p.vx *= d; p.vz *= d; if (p.y === 0) p.vy *= d;
          p.life -= p.life * curveAt(C.loss, nt, p.r);
          if (Math.hypot(p.vx, p.vy, p.vz) < C.minKill) { this.kill(inst, k); continue; }
        }
      } else { p.x = nx; p.y = ny; p.z = nz; }
      if (sys.rotLife) p.rot += curveAt(sys.rotLife, nt, p.r) * dt;
      if (sys.trail && !sys.trail.ribbon) this.drawTail(inst, p, nt);
      // draw
      const s = p.spr, tex = this.texFor(sys, p, nt);
      s.texture = tex;
      const col = colorAt(sys.colorLife, nt, p.r), tint = sys.render?.mat?.tint;
      // particle shaders take the material tint doubled (0.5 grey = no change) [guess]
      const tm = tint ? [tint[0] * 2, tint[1] * 2, tint[2] * 2, tint[3] * 2] : [1, 1, 1, 1];
      const c = [0, 1, 2, 3].map((i) => Math.max(0, p.col[i] * col[i] * tm[i]));
      // light that is added: brighter than full keeps its hue, and goes into how strongly it is added [wiki: the deep blue behind a thunder beam]
      const over = Math.max(c[0], c[1], c[2]);
      if (sys.render?.mat?.blend === "add" && over > 1) { c[0] /= over; c[1] /= over; c[2] /= over; c[3] *= over; }
      for (let i = 0; i < 4; i++) c[i] = Math.min(1, c[i]);
      s.tint = ((c[0] * 255) << 16) | ((c[1] * 255) << 8) | (c[2] * 255);
      s.alpha = c[3];
      let sx = p.size, sy = p.sizeY;
      if (sys.sizeLife) { sx *= curveAt(sys.sizeLife.x, nt, p.r); sy *= curveAt(sys.sizeLife.y ?? sys.sizeLife.x, nt, p.r); }
      // a white square is size x size units. So is a sprite, whatever its picture's own size: its longer side is that long
      // [data: over 380 effects the size goes up with the picture's, and a 512 px flash has size 7; wiki: a thunder beam's 64 px
      // burn mark of size 1.5 is 1.5 tiles wide. approximation: the longer side; a later frame keeps the first one's scale]
      const sp = sys.uv?.mode === 1 && sys.render?.mode !== 4 ? sys.uv.sprites[0] : null, shell = this.shell(sys);
      if (shell) s.tint = shell;
      // a mesh is its own size times the particle size (Unity's sphere is 1 across) [approximation: drawn as a disc]
      const mesh = sys.render?.mode === 4 ? sys.render.mesh : undefined;
      const ms = mesh ? 2 * Math.max(mesh[0], mesh[1]) : 1;
      const long = sp ? Math.max(sp[3], sp[4]) : 1;
      let w = sp ? (tex.width / long) * sx : shell ? sx * 2 * mesh![0] : sx * ms, h = sp ? (tex.height / long) * sy : sy * ms;
      // this material draws bits of screen pixels: size 1 is one pixel, whatever the picture [data: VoidBits.mat, _PixelSize 1]
      if (/PixelPerfect/.test(sys.render?.mat?.shader ?? "")) { w = sx / 16; h = sy / 16; }
      // a billboard never grows past a part of the screen, which is 30 tiles wide in the game [data: maxParticleSize; Unity: a fraction of the viewport]
      const big = sys.render && sys.render.mode < 2 ? (sys.render.maxSize * 30) / Math.max(w, h, 1e-6) : 1;
      if (big < 1) { w *= big; h *= big; }
      s.width = w * T; s.height = h * T;
      if (p.flat) s.width *= p.flat; // it stands at a slant, so from above it looks shorter
      s.rotation = -p.rot;
      // a stretched billboard is drawn out along the way it goes [Unity: length = size * length scale + speed * speed scale]
      // (only the plain ones; which way a picture on one turns wasn't checked)
      if (sys.render?.mode === 1 && sys.render.stretch && !sys.render.mat?.tex && !sp) {
        const mx = p.vx + ex, my = -(p.vy + ey + p.vz + ez), v = Math.hypot(mx, my);
        s.width = (w * Math.abs(sys.render.stretch[0]) + v * Math.abs(sys.render.stretch[1])) * T;
        if (v > 1e-4) s.rotation = Math.atan2(my, mx);
      }
      s.position.set(inst.px + p.x * T, inst.py - (p.y + p.z) * T);
      // a horizontal billboard lies on the ground, under everything standing [approximation]
      s.zIndex = p.flat ? -1e9 + inst.py - 1 : sys.render?.mode === 2 ? -1e9 + inst.py : inst.py - p.z * T + 9;
      // no renderer, a mesh we don't know, or under the floor (the ground hides it in the game) [approximation]
      // (mode 5 draws nothing of its own, only its line)
      s.visible = !!sys.render && sys.render.off !== 1 && sys.render.mode !== 5 && (sys.render.mode !== 4 || !!mesh) && (inst.under || p.y > -0.05);
    }
  }
  private kill(inst: Inst, k: number) {
    const p = inst.ps[k];
    if (inst.sys.subs) this.setOff(inst, p, 2);
    p.age = Math.max(p.age, p.life); // (what follows it sees that it is gone)
    inst.ps[k] = inst.ps[inst.ps.length - 1];
    inst.ps.pop();
    if (!inst.play || inst.sub) this.count.set(inst.sys, Math.max(0, (this.count.get(inst.sys) ?? 1) - 1));
    p.spr.removeFromParent();
    this.pool.push(p.spr);
  }
  // the glowing particles that show now, and where each stands (world pixels, south is more; far less for what lies on the ground)
  eachGlow(f: (spr: Sprite, z: number) => void) {
    for (const i of this.insts) if (Particles.unlit(i.sys)) for (const p of i.ps) if (p.spr.visible) f(p.spr, p.flat || (i.sys.render?.mode === 2 && p.y < 0.1) ? -1e9 : i.py - p.z * this.T);
  }
  get alive(): number { return this.insts.reduce((n, i) => n + i.ps.length, 0); }
}
