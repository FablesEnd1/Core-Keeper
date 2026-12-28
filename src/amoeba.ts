// The Colossal Amoeba: a head, a body and a tail of see-through slime, three 3D shapes that pulse as it swims along.
// [data: AmoebaGiantSegmentEntity, AmoebaGiantSegment.prefab, AmoebaGiant.mat; decompiled: AmoebaGiantSegment, WormSegment]
import { Sprite, type Texture } from "pixi.js";
import { type BossHost } from "./bosses";
import { euler, type Pose, type Q, RigPainter } from "./rig";
import { RIGS } from "./rigData";
import { type Pt, wormFacing } from "./worm";

// [data: initialLength 3, spread 1.6, turnDuration 3, playerTargetCooldown 1 to 4, attackRadius 2, tooCloseDistanceForAttack 3, pushbackForce 2]
export const AMOEBA = {
  n: 3, gap: 1.6, side: 0, turn: 3, wave: 0, waveT: 1, rest: [1, 4], past: [6, 9], leash: 40, r: 2, close: 3, push: 200,
  hit: [2.4, 2.2, 1.7], // how big each piece is to a weapon
  size: 1.5303, // the whole of it is drawn this much bigger, the distance between its pieces too
  fps: 16, speed: 0.6, late: [-0.2, -0.3, -0.4], weight: { front: 0.3, head: 0.6, body: 0.8, tail: 0.8 }, boneAt: 0.1, swellAt: 0.05,
};
const A = AMOEBA, W = 304, H = 288, OX = 152, OY = 164;
// [data: _TranslucencyColor, _InnerSpriteColor x its alpha x _InnerSpriteBrightness, AmoebaGiantEye.mat _EmissiveColor by its brightest]
const GEL: [number, number, number] = [0.258, 0.341, 0.377], BRAIN: [number, number, number] = [0.497, 1.214, 1.256], EYE: [number, number, number] = [0.782, 0.061, 1];
const GLINT = { c: [84, 150, 96] as [number, number, number], size: 0.02, up: 20 }; // [approximation: as Urschleim's, the same material]

// One beat: from low to high and back, level at each end; wa and wb say how long it stays by the ends of the way back
// [data: animPos, animBonePos, animBoneScale: three keys each, all but flat]
const beat = (t: number, low: number, high: number, top: number, wa = 1 / 3, wb = 1 / 3) => {
  const u = t - Math.floor(t);
  if (u < top) { const k = u / top; return low + (high - low) * k * k * (3 - 2 * k); }
  const x = (u - top) / (1 - top); let a = 0, b = 1;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2, n = 1 - m; if (3 * n * n * m * wa + 3 * n * m * m * (1 - wb) + m * m * m < x) a = m; else b = m; }
  const k = (a + b) / 2; return high + (low - high) * k * k * (3 - 2 * k);
};
export const pushAt = (t: number) => beat(t, -0.8, 1.0009, 0.3);
export const boneAt = (t: number) => beat(t, -0.5, 1.3, 0.3144, 0.1729, 0.3555);
export const swellAt = (t: number) => beat(t, 1.2681, 1, 0.3146);
// How far each piece's bone slides back and how much it swells, at a moment
export function pulse(time: number, late: number, weight: number) {
  const t = time * A.speed + late;
  return { slide: boneAt(t + A.boneAt) * weight, swell: 1 + (swellAt(t + A.swellAt) - 1) * weight, push: pushAt(t) * weight };
}

// The spots a weapon can strike: its three round pieces, filled with points
export function amoebaBody(at: Pt[]): Pt[] {
  const out: Pt[] = [];
  at.forEach((p, i) => {
    const r = A.hit[i] ?? A.hit[2]; out.push({ ...p });
    for (const [k, n] of [[0.45, 6], [0.92, 12]]) for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2; out.push({ x: p.x + Math.cos(a) * r * k, y: p.y + Math.sin(a) * r * k }); }
  });
  return out;
}
// Where its pieces are seen: further apart than they are
export const amoebaSeen = (at: Pt[]): Pt[] => at.map((p) => ({ x: at[0].x + (p.x - at[0].x) * A.size, y: at[0].y + (p.y - at[0].y) * A.size }));

const rig = { ...RIGS.amoeba, mats: { ...RIGS.amoeba.mats, AmoebaGiantEye: { ...RIGS.amoeba.mats.AmoebaGiantEye, shine: 1 } } };
const nodeOf = (n: string, mesh = false) => rig.nodes.findIndex((q) => q.n === n && !!q.mesh === mesh);
const PIECES = ["HeadSegment", "AmoebaGiantSegmentBody", "AmoebaGiantSegmentTail"].map((n) => nodeOf(n)), MESH = ["AmoebaGiantHead2", "AmoebaGiantBody", "AmoebaGiantTail"].map((n) => nodeOf(n, true));

export class AmoebaLook {
  private paint = new RigPainter(rig, W, H, OX, OY); private pose: Pose = rig.nodes.map((n) => ({ pos: [...n.pos], rot: [...n.rot] as Q, sc: [...n.sc], on: true, self: true }));
  private last = -1; private shine: Sprite | null = null; private host: BossHost;
  id?: number; readonly under = [{}, {}]; // its body's and its tail's shadows are kept by these
  constructor(host: BossHost) { this.host = host; this.pose[0].pos = [0, 0, 0]; }
  get tex(): Texture | null { return this.paint.tex; }
  // draws it where its pieces are; false while its shapes aren't there (an older pick of the game's files lacks them)
  // [approximation: the pieces take their places 16 times a second too, not only their beat]
  step(time: number, at: Pt[]): boolean {
    if (!this.paint.ready && !this.paint.load(this.host.file, this.host.tex)) return false;
    const f = Math.floor(time * A.fps);
    if (f === this.last) return true;
    this.last = f;
    const w = A.weight, t = f / A.fps, front = pulse(t, 0, w.front), head = pulse(t, A.late[0], w.head), body = pulse(t, A.late[1], w.body), tail = pulse(t, A.late[2], w.tail);
    PIECES.forEach((n, i) => {
      const deg = 180 - wormFacing(at, i), a = (deg * Math.PI) / 180, k = i ? 0 : head.push / A.size; // (0: away from you, as the shapes are made)
      this.pose[n].pos = [at[i].x - at[0].x + Math.sin(a) * k, 0, at[0].y - at[i].y + Math.cos(a) * k];
      this.pose[n].rot = euler(0, deg, 0);
    });
    const [x, y, z] = this.paint.place(this.pose, MESH[0]);
    // the bones slide back along the piece: y of the head's and body's shapes, x of the tail's, which is made 0.3057 as long
    this.paint.paint(this.pose, {
      bend: { [MESH[0]]: { s: [head.swell, front.swell, 1], d: [[0, head.slide], [0, front.slide], [0, 0]] }, [MESH[1]]: { s: [1, body.swell], d: [[0, 0], [0, body.slide]] }, [MESH[2]]: { s: [1, tail.swell], d: [[0, 0], [tail.slide / rig.nodes[MESH[2]].sc[0], 0]] } },
      inner: { x: OX + x * 16, y: OY - (y + z) * 16, c: BRAIN }, shine: () => EYE, skirt: [1, 0.15], curve: {}, rim: GEL, glint: GLINT,
    });
    return true;
  }
  // puts its picture (the creature's own sprite) and its shining eyes in place
  put(spr: Sprite, at: Pt[]) {
    const T = this.host.T;
    if (!this.shine) { this.shine = new Sprite(this.paint.glow!); this.host.glow.addChild(this.shine); }
    spr.texture = this.paint.tex!; spr.anchor.set(0); spr.scale.x = 1;
    spr.position.set(Math.round(at[0].x * T) - OX, Math.round(at[0].y * T) - OY);
    spr.zIndex = Math.max(...amoebaSeen(at).map((p) => p.y)) * T;
    this.shine.position.copyFrom(spr.position); this.shine.zIndex = spr.zIndex; this.shine.alpha = spr.alpha; this.shine.visible = spr.visible;
  }
  destroy() { this.shine?.destroy(); this.paint.tex?.destroy(true); this.paint.glow?.destroy(true); }
}
