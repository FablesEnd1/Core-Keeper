// ---------- Bosses built from 3D meshes ----------
// The game draws them small, pixel by pixel, like everything else, so they are drawn here the same way: each triangle goes
// onto a picture of 16 pixels a tile with a depth for every pixel. The meshes and colour ramps come from your own export.
// Screen: right is x, up is y + z, and nearer means higher or further down the screen, as the game's camera sees it.
import { Texture } from "pixi.js";
import { type Rig, type RigClip } from "./rigData";

// row: which row of the colour ramps each corner takes (0-1 from the top), for the meshes that have several colours in one sheet
// skin: how much each of up to 4 joints moves a corner (which joint, how much)
type Mesh = { skin?: Float32Array; n: number; pos: Float32Array; nor: Float32Array; ao: Float32Array; row: Float32Array | null; idx: Uint16Array; subs: [number, number][] };
const half = (h: number) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 2 ** -24 : e === 31 ? 0 : s * (1 + f / 1024) * 2 ** (e - 15); };
const bytes = (hex: string) => { const out = new Uint8Array(hex.length >> 1); for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16); return out; };
// a Unity mesh asset: halves for places and normals, bytes for the shade painted on each corner
export function parseMesh(text: string): Mesh | null {
  const data = /_typelessdata: (\w+)/.exec(text)?.[1], ib = /m_IndexBuffer: (\w+)/.exec(text)?.[1], n = +(/m_VertexCount: (\d+)/.exec(text)?.[1] ?? 0);
  if (!data || !ib || !n) return null;
  const v = new DataView(bytes(data).buffer), idx = new Uint16Array(bytes(ib).buffer);
  const ch = [...text.matchAll(/- stream: (\d+)\s+offset: (\d+)\s+format: (\d+)\s+dimension: (\d+)/g)].slice(0, 14).map((m) => ({ at: +m[1], off: +m[2], fmt: +m[3], dim: +m[4] & 15 }));
  // what bends is kept in several streams, one after the other, each starting at a multiple of 16
  if (ch.some((c) => c.dim && c.at)) {
    const wide = [0, 0, 0, 0]; for (const c of ch) if (c.dim) wide[c.at] = Math.max(wide[c.at], (c.off + c.dim * ([4, 2, 1, 1][c.fmt] ?? 4) + 3) & ~3);
    const from = [0]; for (let s = 1; s < 4; s++) from.push((from[s - 1] + wide[s - 1] * n + 15) & ~15);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Float32Array(n).fill(1), skin = new Float32Array(n * 8);
    const f = (c: number, i: number, k: number) => v.getFloat32(from[ch[c].at] + i * wide[ch[c].at] + ch[c].off + k * 4, true);
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 3; c++) { pos[i * 3 + c] = f(0, i, c); nor[i * 3 + c] = f(1, i, c); }
      if (ch[3].dim) ao[i] = ch[3].fmt === 2 ? v.getUint8(from[ch[3].at] + i * wide[ch[3].at] + ch[3].off) / 255 : Math.min(1, 0.45 + 0.7 * f(3, i, 0));
      if (ch[12]?.dim && ch[13]?.dim) for (let k = 0; k < Math.min(ch[12].dim, ch[13].dim); k++) { skin[i * 8 + k * 2] = v.getUint32(from[ch[13].at] + i * wide[ch[13].at] + ch[13].off + k * 4, true); skin[i * 8 + k * 2 + 1] = f(12, i, k); }
    }
    return { n, pos, nor, ao, row: null, idx, skin, subs: [...text.matchAll(/firstByte: (\d+)\s+indexCount: (\d+)/g)].map((m) => [+m[1] / 2, +m[2]] as [number, number]) };
  }
  const st = v.byteLength / n;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Float32Array(n).fill(1), baked = ch[3]?.dim && ch[3].fmt === 0, row = baked && ch[4]?.dim ? new Float32Array(n) : null;
  const read = (o: number, fmt: number) => (fmt === 0 ? v.getFloat32(o, true) : half(v.getUint16(o, true))), size = (fmt: number) => (fmt === 0 ? 4 : 2);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) { pos[i * 3 + c] = read(i * st + ch[0].off + c * size(ch[0].fmt), ch[0].fmt); nor[i * 3 + c] = read(i * st + ch[1].off + c * size(ch[1].fmt), ch[1].fmt); }
    if (baked) ao[i] = Math.min(1, 0.45 + 0.7 * v.getFloat32(i * st + ch[3].off, true)); // [approximation: what the baked shade does in the shader isn't known]
    else if (ch[3]?.dim) ao[i] = v.getUint8(i * st + ch[3].off) / 255;
    if (row) { const y = read(i * st + ch[4].off + size(ch[4].fmt), ch[4].fmt); row[i] = 1 - (y - Math.floor(y)); }
  }
  const subs = [...text.matchAll(/firstByte: (\d+)\s+indexCount: (\d+)/g)].map((m) => [+m[1] / 2, +m[2]] as [number, number]);
  return { n, pos, nor, ao, row, idx, subs };
}

export type Q = [number, number, number, number];
// from one turn to another, on past it too
export const slerpish = (a: Q, b: Q, k: number): Q => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = b.map((v, i) => a[i] * s + (v - a[i] * s) * k) as Q, l = Math.hypot(...q) || 1; return q.map((v) => v / l) as Q; };
export const qmul = (a: Q, b: Q): Q => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const axis = (i: number, deg: number): Q => { const h = (deg * Math.PI) / 360, q: Q = [0, 0, 0, Math.cos(h)]; q[i] = Math.sin(h); return q; };
export const euler = (x: number, y: number, z: number) => qmul(qmul(axis(1, y), axis(0, x)), axis(2, z)); // [Unity: about z, then x, then y]
// a curve's value between two keys, with the slopes they have [Unity: Hermite]
function sample(keys: number[][], w: number, t: number): number[] {
  const last = keys[keys.length - 1];
  if (keys.length === 1 || t <= keys[0][0]) return keys[0].slice(1, 1 + w);
  if (t >= last[0]) return last.slice(1, 1 + w);
  let i = 1; while (keys[i][0] < t) i++;
  const a = keys[i - 1], b = keys[i], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
  return Array.from({ length: w }, (_, c) => (2 * u3 - 3 * u2 + 1) * a[1 + c] + (u3 - 2 * u2 + u) * d * (a[1 + w * 2 + c] ?? 0) + (3 * u2 - 2 * u3) * b[1 + c] + (u3 - u2) * d * (b[1 + w + c] ?? 0));
}
export type Pose = { pos: number[]; rot: Q; sc: number[]; on: boolean; self: boolean }[];

export class RigPainter {
  readonly w: number; readonly h: number; readonly ox: number; readonly oy: number; // the picture, and where its place in the world is on it
  tex: Texture | null = null; glow: Texture | null = null;
  ready = false;
  readonly rig: Rig; private caps = new Map<string, Uint8ClampedArray>(); private turned: Float32Array[] = []; private meshes = new Map<string, Mesh>(); private ramps = new Map<string, Uint8ClampedArray>(); private sheets = new Map<string, { w: number; h: number; d: Uint8ClampedArray }>();
  private img!: ImageData; private emis!: ImageData; private c1!: HTMLCanvasElement; private c2!: HTMLCanvasElement;
  private depth: Float32Array; private box = [0, 0, 0, 0];
  private steps = new Map<string, Uint8Array>(); private spots: Float32Array[] = []; private rims: Float32Array[] = [];
  private last: Pose | null = null; private from: Pose | null = null; private clip = ""; private blend = 0;
  constructor(rig: Rig, w: number, h: number, ox: number, oy: number) { this.rig = rig; this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.depth = new Float32Array(w * h); }
  // file: a file of the export; ramp: a picture of it
  load(file: (f: string) => ArrayBuffer | undefined, ramp: (f: string) => Texture | undefined) {
    if (this.ready) return true;
    for (const n of this.rig.nodes) if (n.mesh && !this.meshes.has(n.mesh)) {
      const b = file(n.mesh), m = b && parseMesh(new TextDecoder().decode(b));
      if (!m) return false;
      this.meshes.set(n.mesh, m);
    }
    for (const m of Object.values(this.rig.mats)) for (const f of [m.ramp, m.glow, m.inner]) if (f && !this.ramps.has(f)) {
      const t = ramp(f); if (!t) return false;
      const c = document.createElement("canvas"); c.width = 128; c.height = 1;
      const g = c.getContext("2d")!; g.drawImage(t.source.resource as CanvasImageSource, 0, 0);
      this.ramps.set(f, g.getImageData(0, 0, 128, 1).data);
      const w = t.source.pixelWidth, h = t.source.pixelHeight; c.width = w; c.height = h; g.drawImage(t.source.resource as CanvasImageSource, 0, 0);
      this.sheets.set(f, { w, h, d: g.getImageData(0, 0, w, h).data });
    }
    // a picture of a lit ball: the metal takes the colour of the ball where it faces the same way
    for (const m of Object.values(this.rig.mats)) if (m.cap && !this.caps.has(m.cap)) {
      const t = ramp(m.cap); if (!t) return false;
      const c = document.createElement("canvas"); c.width = c.height = 128;
      const g = c.getContext("2d")!; g.imageSmoothingEnabled = false; g.drawImage(t.source.resource as CanvasImageSource, 0, 0, 128, 128);
      this.caps.set(m.cap, g.getImageData(0, 0, 128, 128).data);
    }
    const make = () => { const c = document.createElement("canvas"); c.width = this.w; c.height = this.h; c.getContext("2d", { willReadFrequently: true }); return c; }; // (kept off the graphics card, or each new picture stalls it)
    this.c1 = make(); this.c2 = make();
    this.img = this.c1.getContext("2d")!.createImageData(this.w, this.h); this.emis = this.c2.getContext("2d")!.createImageData(this.w, this.h);
    this.tex = Texture.from(this.c1); this.glow = Texture.from(this.c2);
    this.tex.source.scaleMode = this.glow.source.scaleMode = "nearest";
    return (this.ready = true);
  }
  private pose(c: RigClip, t: number): Pose {
    const out: Pose = this.rig.nodes.map((n) => ({ pos: n.pos, rot: n.rot as Q, sc: n.sc, on: true, self: true }));
    for (const v of c.curves) {
      const p = out[v.node], s = sample(v.keys, v.kind === "q" ? 4 : 3, t);
      if (v.kind === "q") p.rot = s as Q; else if (v.kind === "e") p.rot = euler(s[0], s[1], s[2]); else if (v.kind === "p") p.pos = s; else p.sc = s;
    }
    for (const o of c.on ?? []) { let k = o.keys[0]; for (const q of o.keys) if (q[0] <= t) k = q; if (o.self) out[o.node].self = !!k[1]; else out[o.node].on = !!k[1]; }
    return out;
  }
  // where a joint is, and how it is turned, with all above it
  place(p: Pose, i: number): [number, number, number] {
    let v = [0, 0, 0];
    for (; i >= 0; i = this.rig.nodes[i].up) { const n = p[i], [x, y, z, w] = n.rot, a = v[0] * n.sc[0], b = v[1] * n.sc[1], c = v[2] * n.sc[2], tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); v = [a + w * tx + y * tz - z * ty + n.pos[0], b + w * ty + z * tx - x * tz + n.pos[1], c + w * tz + x * ty - y * tx + n.pos[2]]; }
    return v as [number, number, number];
  }
  turnOf(p: Pose, i: number): Q { let q: Q = [0, 0, 0, 1]; for (; i >= 0; i = this.rig.nodes[i].up) q = qmul(p[i].rot, q); return q; }
  // draws a moment of a clip. turn: joints turned further, by name (degrees); flash: how white each joint's mesh is
  draw(name: string, t: number, dt: number, opt: { turn?: Record<string, [number, number, number]>; flash?: (joint: string, left: boolean) => number; tint?: [number, number, number]; pulse?: number; deep?: number; shine?: (i: number) => [number, number, number]; tone?: (i: number) => [number, number, number]; swell?: number[]; skirt?: [number, number]; curve?: Record<string, number>; rim?: [number, number, number]; glint?: { c: [number, number, number]; size: number; up: number }; bend?: Record<number, { s: number[]; d: number[][] }>; inner?: { x: number; y: number; c: [number, number, number] } } = {}) {
    if (!this.rig.clips[name] || !this.ready) return;
    this.raster(this.poseOf(name, t, dt), opt);
  }
  // a moment of a clip, going over from the one before
  poseOf(name: string, t: number, dt: number): Pose {
    const c = this.rig.clips[name];
    const p = this.pose(c, c.loop && c.len ? t % c.len : Math.min(t, c.len));
    // from one clip into the next over a tenth of a second [guess: the animator's transitions weren't read]
    if (name !== this.clip) { this.from = this.last; this.clip = name; this.blend = 0; }
    this.blend = Math.min(1, this.blend + dt / 0.1);
    const f = this.from, k = this.blend;
    if (f && k < 1) p.forEach((q, i) => {
      const a = f[i], s = a.rot[0] * q.rot[0] + a.rot[1] * q.rot[1] + a.rot[2] * q.rot[2] + a.rot[3] * q.rot[3] < 0 ? -1 : 1;
      q.pos = q.pos.map((v, j) => a.pos[j] + (v - a.pos[j]) * k); q.rot = q.rot.map((v, j) => a.rot[j] * s + (v - a.rot[j] * s) * k) as Q;
    });
    this.last = p;
    return [...p];
  }
  // draws a pose worked out elsewhere
  paint(p: Pose, opt: Parameters<RigPainter["draw"]>[3] = {}) { if (this.ready) this.raster(p, opt); }
  private raster(p: Pose, opt: Parameters<RigPainter["draw"]>[3] = {}) {
    const { w, h, ox, oy, depth, rig } = this, out = this.img.data, em = this.emis.data, [bx0, by0, bx1, by1] = this.box;
    for (let y = by0; y < by1; y++) { const a = y * w + bx0, b = y * w + bx1; depth.fill(-1e9, a, b); out.fill(0, a * 4, b * 4); em.fill(0, a * 4, b * 4); }
    if (!bx1) depth.fill(-1e9);
    let X0 = w, Y0 = h, X1 = 0, Y1 = 0;
    // curve: how light a spot is goes by a power of how lit it is, from the material's offset up (or the power given here)
    // [data: _ShadingOffset, _ShadingExponent; approximation: the shader itself isn't in the export]; rim: added where it curves away
    const shade = (mat: { offset: number; exp: number }, lit: number, pow: number) => (opt.curve ? mat.offset + (1 - mat.offset) * Math.pow(lit > 0 ? lit : 0, pow) + (lit < 0 ? lit * mat.offset : 0) : mat.offset * 0.25 + lit * 0.75);
    const step = (mat: { offset: number; exp: number }, pow: number) => { // the same worked out beforehand, for lit from -1 to 1
      const k = `${mat.offset},${pow.toFixed(2)}`; let q = this.steps.get(k);
      if (!q) { if (this.steps.size > 60) this.steps.clear(); q = new Uint8Array(1025); for (let i = 0; i <= 1024; i++) q[i] = Math.max(0, Math.min(127, Math.floor(shade(mat, i / 512 - 1, pow) * 128))); this.steps.set(k, q); }
      return q;
    };
    const M: Float64Array[] = [], shown: boolean[] = [], tint = opt.tint ?? [1, 1, 1], pulse = opt.pulse ?? 1;
    rig.nodes.forEach((n, i) => {
      // its place: turned, stretched and moved, then as its parent is
      const q0 = p[i], add = opt.turn?.[n.n], q = add ? qmul(q0.rot, euler(...add)) : q0.rot, L = Math.hypot(...q) || 1, [x, y, z, s] = q.map((v) => v / L), [a, b, c] = q0.sc;
      const l = [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y - z * s) * b, 2 * (x * z + y * s) * c, q0.pos[0], 2 * (x * y + z * s) * a, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z - x * s) * c, q0.pos[1], 2 * (x * z - y * s) * a, 2 * (y * z + x * s) * b, (1 - 2 * (x * x + y * y)) * c, q0.pos[2]];
      const u = M[n.up], m = new Float64Array(12);
      if (!u) m.set(l); else for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) m[r * 4 + k] = u[r * 4] * l[k] + u[r * 4 + 1] * l[4 + k] + u[r * 4 + 2] * l[8 + k] + (k === 3 ? u[r * 4 + 3] : 0);
      M[i] = m; shown[i] = q0.on && (shown[n.up] ?? true);
      const me = n.mesh && this.meshes.get(n.mesh);
      if (!me || !shown[i] || !q0.self) return;
      // normals go by the inverse, turned over
      const N = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]];
      const flip = m[0] * N[0] + m[1] * N[1] + m[2] * N[2] < 0 ? -1 : 1;
      const S = (this.spots[i] ??= new Float32Array(me.n * 5)); // on the picture: x, y, how near, how high, how lit
      const skin = opt.swell && me.skin, skirt = opt.skirt, R = opt.rim || opt.glint ? (this.rims[i] ??= new Float32Array(me.n * 2)) : null, rim = opt.rim ?? [0, 0, 0], gl0 = opt.glint;
      const ga = ((45 + (gl0?.up ?? 0)) * Math.PI) / 180, gy = Math.sin(ga), gz = -Math.cos(ga); // glint: a bright spot where it faces this much above the camera
      const bend = me.skin ? opt.bend?.[i] : undefined, sk = me.skin!; // bend: how much each of the mesh's own joints grows, and where it slides to
      for (let v = 0, o = 0; v < me.n; v++, o += 5) {
        let a = me.pos[v * 3], b = me.pos[v * 3 + 1], c = me.pos[v * 3 + 2];
        if (skin) { let k = 0; for (let j = v * 8; j < v * 8 + 8; j += 2) k += (opt.swell![skin[j]] ?? 1) * skin[j + 1]; a *= k; b *= k; c *= k; } // swell: how big each joint is
        if (bend) { let k = 0, x = 0, y = 0; for (let j = v * 8; j < v * 8 + 8; j += 2) { const w = sk[j + 1], q = sk[j]; if (w) { k += bend.s[q] * w; x += bend.d[q][0] * w; y += bend.d[q][1] * w; } } a = a * k + x; b = b * k + y; c *= k; }
        let wx = m[0] * a + m[1] * b + m[2] * c + m[3], wy = m[4] * a + m[5] * b + m[6] * c + m[7]; let wz = m[8] * a + m[9] * b + m[10] * c + m[11];
        const na = me.nor[v * 3], nb = me.nor[v * 3 + 1], nc = me.nor[v * 3 + 2], nx = N[0] * na + N[1] * nb + N[2] * nc, ny = N[3] * na + N[4] * nb + N[5] * nc, nz = N[6] * na + N[7] * nb + N[8] * nc, nl = flip / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), lit = (nx * -0.25 + ny * 0.82 + nz * -0.51) * nl;
        // skirt: slime spreads out where it meets the ground: from this high, this far
        if (skirt && wy < skirt[0]) { const k = (1 - Math.max(0, wy) / skirt[0]) ** 2 * skirt[1] * nl; wx += nx * k; wz += nz * k; }
        S[o] = ox + wx * 16; S[o + 1] = oy - (wy + wz) * 16; S[o + 2] = wy - wz; S[o + 3] = wy;
        // [approximation: the shader isn't in the export; lit from above and a little from the front, darker where the mesh is painted dark]
        S[o + 4] = (lit > 0 ? lit : 0) + me.ao[v] - 1;
        if (R) { const f = (ny - nz) * nl * Math.SQRT1_2, e = 1 - (f > 0 ? f : 0); R[v * 2] = e * e * e; R[v * 2 + 1] = (ny * gy + nz * gz) * nl; }
      }
      let N2: Float32Array | null = null; const tone = opt.tone?.(i) ?? tint, shine = opt.shine?.(i) ?? [1, 1, 1];
      if (n.mats!.some((q) => rig.mats[q]?.cap)) {
        N2 = this.turned[i] ??= new Float32Array(me.n * 2);
        for (let v = 0; v < me.n; v++) { const a = me.nor[v * 3], b = me.nor[v * 3 + 1], c = me.nor[v * 3 + 2], nx = N[0] * a + N[1] * b + N[2] * c, ny = N[3] * a + N[4] * b + N[5] * c, nz = N[6] * a + N[7] * b + N[8] * c, l = flip / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); N2[v * 2] = nx * l; N2[v * 2 + 1] = (ny + nz) * l * Math.SQRT1_2; }
      }
      const fl = opt.flash?.(n.n, this.leftOf(i)) ?? 0;
      n.mats!.forEach((mn, si) => {
        const sub = me.subs[si], mat = rig.mats[mn], ramp = mat?.ramp && this.ramps.get(mat.ramp), gl = mat?.glow && this.ramps.get(mat.glow);
        if (!sub || !mat) return;
        const cap = mat.cap && N2 ? this.caps.get(mat.cap) : null;
        const pow = opt.curve?.[mn] ?? mat.exp, steps = opt.curve && mat ? step(mat, pow) : null;
        const inn = opt.inner && mat.inner ? this.sheets.get(mat.inner) : undefined, inX = inn ? Math.round(opt.inner!.x - inn.w / 2) : 0, inY = inn ? Math.round(opt.inner!.y - inn.h / 2) : 0; // inner: the middle of what floats inside, and its colour
        const rs = me.row && mat.ramp ? this.sheets.get(mat.ramp) : null, gs = me.row && mat.glow ? this.sheets.get(mat.glow) : null;
        for (let t = sub[0], end = sub[0] + sub[1]; t < end; t += 3) {
          const A = me.idx[t] * 5, B = me.idx[t + 1] * 5, C = me.idx[t + 2] * 5;
          const ax = S[A], ay = S[A + 1], bx = S[B], by = S[B + 1], cx = S[C], cy = S[C + 1], area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
          if (area * flip <= 0) continue; // faces away
          let lo = ax < bx ? ax : bx, hi = ax > bx ? ax : bx;
          if (cx < lo) lo = cx; if (cx > hi) hi = cx;
          let x0 = Math.ceil(lo - 0.5), x1 = Math.floor(hi - 0.5);
          if (x0 > x1) continue;
          lo = ay < by ? ay : by; hi = ay > by ? ay : by;
          if (cy < lo) lo = cy; if (cy > hi) hi = cy;
          let y0 = Math.ceil(lo - 0.5), y1 = Math.floor(hi - 0.5);
          if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= w) x1 = w - 1; if (y1 >= h) y1 = h - 1;
          const line = rs ? Math.min(rs.h - 1, Math.floor(me.row![me.idx[t]] * rs.h)) * rs.w : 0;
          const du = (by - cy) / area, dv = (cy - ay) / area;
          for (let y = y0; y <= y1; y++) for (let x = x0, py = y + 0.5, u0 = (bx * (cy - py) - cx * (by - py)) / area, v0 = (cx * (ay - py) - ax * (cy - py)) / area; x <= x1; x++) {
            const u = u0 + (x + 0.5) * du, v = v0 + (x + 0.5) * dv, s = 1 - u - v;
            if (u < 0 || v < 0 || s < 0) continue;
            const at = y * w + x, d = u * S[A + 2] + v * S[B + 2] + s * S[C + 2];
            if (d <= depth[at] || u * S[A + 3] + v * S[B + 3] + s * S[C + 3] < 0) continue; // (under the ground)
            depth[at] = d;
            if (x < X0) X0 = x; if (x >= X1) X1 = x + 1; if (y < Y0) Y0 = y; if (y >= Y1) Y1 = y + 1;
            if (cap) {
              const a = me.idx[t] * 2, b = me.idx[t + 1] * 2, c = me.idx[t + 2] * 2, q = at * 4, cu = u * N2![a] + v * N2![b] + s * N2![c], cv = u * N2![a + 1] + v * N2![b + 1] + s * N2![c + 1];
              const key = (Math.max(0, Math.min(127, Math.floor(64 - cv * 63))) * 128 + Math.max(0, Math.min(127, Math.floor(64 + cu * 63)))) * 4;
              for (let k = 0; k < 3; k++) out[q + k] = cap[key + k] * tone[k]; out[q + 3] = 255; em[q + 3] = 0;
              continue;
            }
            if (mat.shine) { const q = at * 4; for (let k = 0; k < 3; k++) { out[q + k] = shine[k] * 200; em[q + k] = shine[k] * 255; } out[q + 3] = em[q + 3] = 255; continue; }
            if (rs) {
              const lit = u * S[A + 4] + v * S[B + 4] + s * S[C + 4], kx = Math.max(0, Math.min(rs.w - 1, Math.floor(shade(mat, lit, pow) * rs.w))), key = (line + kx) * 4, q = at * 4;
              for (let c = 0; c < 3; c++) out[q + c] = rs.d[key + c] * tint[c] + (255 - rs.d[key + c]) * fl;
              out[q + 3] = 255;
              // deep: that many of the top rows glow in their shaded gaps, not where they are lit
              const dark = 1 - kx / rs.w, gk = opt.deep && line < opt.deep * rs.w ? (line + Math.floor(dark * dark * (rs.w - 1))) * 4 : key;
              if (gs && gs.d[gk] + gs.d[gk + 1] + gs.d[gk + 2] > 60) { for (let c = 0; c < 3; c++) em[q + c] = gs.d[gk + c] * 1.2 * pulse; em[q + 3] = 255; } else em[q + 3] = 0;
              continue;
            }
            const lit = u * S[A + 4] + v * S[B + 4] + s * S[C + 4], key = (steps ? steps[Math.max(0, Math.min(1024, (lit * 512 + 512) | 0))] : Math.max(0, Math.min(127, Math.floor(shade(mat, lit, pow) * 128)))) * 4, q = at * 4;
            const e = R ? Math.floor((u * R[me.idx[t] * 2] + v * R[me.idx[t + 1] * 2] + s * R[me.idx[t + 2] * 2]) * 4 + 0.35) * 64 : 0; // (in steps, as all else is)
            const h = gl0 && R && u * R[me.idx[t] * 2 + 1] + v * R[me.idx[t + 1] * 2 + 1] + s * R[me.idx[t + 2] * 2 + 1] > 1 - gl0.size ? 1 : 0, G = gl0?.c ?? rim;
            let r = (ramp ? ramp[key] : 8) + e * rim[0] + h * G[0], g = (ramp ? ramp[key + 1] : 4) + e * rim[1] + h * G[1], b = (ramp ? ramp[key + 2] : 16) + e * rim[2] + h * G[2];
            if (inn && x >= inX && y >= inY && x < inX + inn.w && y < inY + inn.h) { const k = ((y - inY) * inn.w + x - inX) * 4, C = opt.inner!.c, l = inn.d[k + 3] / 255; r += inn.d[k] * C[0] * l; g += inn.d[k + 1] * C[1] * l; b += inn.d[k + 2] * C[2] * l; }
            out[q] = r * tint[0] + (255 - r) * fl; out[q + 1] = g * tint[1] + (255 - g) * fl; out[q + 2] = b * tint[2] + (255 - b) * fl; out[q + 3] = 255;
            // only the bright end of the ramp glows
            if (gl && gl[key + 2] > 60) { em[q] = gl[key] * 1.4 * pulse; em[q + 1] = gl[key + 1] * 1.4 * pulse; em[q + 2] = gl[key + 2] * 1.4 * pulse; em[q + 3] = 255; } else em[q + 3] = 0;
          }
        }
      });
    });
    const grown = [Math.min(X0, bx0), Math.min(Y0, by0), Math.max(X1, bx1), Math.max(Y1, by1)];
    this.box = X1 > X0 ? [X0, Y0, X1, Y1] : [0, 0, 0, 0];
    if (grown[2] <= grown[0]) return;
    for (const [c, i, t] of [[this.c1, this.img, this.tex], [this.c2, this.emis, this.glow]] as const) { c.getContext("2d")!.putImageData(i, 0, 0, grown[0], grown[1], grown[2] - grown[0], grown[3] - grown[1]); t!.source.update(); }
  }
  private leftOf(i: number) { for (let k = i; k >= 0; k = this.rig.nodes[k].up) { if (this.rig.nodes[k].n === "LeftArm") return true; if (this.rig.nodes[k].n === "RightArm") return false; } return false; }
}
