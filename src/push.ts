// Knockback and what E reaches, as the game works them out.

// Knockback [decompiled: Pushback ReceivedPushbackCD, PushbackSystem]: a push of 1 moves its target one tile in 0.1 s, fast at first
// (the distance goes with the square root of the time). A push during a push starts over with what was left of the old one added,
// never longer than the longer of the two. kbx, kby hold the push, 100 a tile. [approximation: the little slide after the 0.1 s,
// while the physics damping stops it, is left out]
export const PUSH_TIME = 0.1;
export type Pushed = { kbx: number; kby: number; kbT?: number; kbX?: number; kbY?: number };
const done = (t: number) => Math.sqrt(Math.min(1, t / PUSH_TIME));
const fresh = (o: Pushed) => o.kbx !== o.kbX || o.kby !== o.kbY; // set since the last step: it starts now

export const addPush = (o: Pushed, x: number, y: number) => {
  if (!x && !y) return;
  const left = fresh(o) ? 1 : 1 - done(o.kbT ?? 0), ox = o.kbx * left, oy = o.kby * left, sx = ox + x, sy = oy + y, s = Math.hypot(sx, sy);
  const len = Math.max(Math.hypot(x, y), Math.hypot(ox, oy));
  o.kbx = s ? (sx / s) * len : 0; o.kby = s ? (sy / s) * len : 0;
  o.kbX = undefined;
};
// how far it goes in the next dt seconds, in tiles
export const pushStep = (o: Pushed, dt: number): [number, number] => {
  if (!o.kbx && !o.kby) return [0, 0];
  if (fresh(o)) { o.kbT = 0; o.kbX = o.kbx; o.kbY = o.kby; }
  const t0 = o.kbT ?? 0, t1 = t0 + dt, f = (done(t1) - done(t0)) / 100, out: [number, number] = [o.kbx * f, o.kby * f];
  o.kbT = t1;
  if (t1 >= PUSH_TIME) { o.kbx = o.kby = 0; o.kbX = o.kbY = undefined; }
  return out;
};

// What E picks [decompiled: Interaction UpdateSelectedInteractableSystem]: things nearer than their own radius that you aim at (within
// 70 degrees), or, for some, that are very near whichever way you aim; of those the one with the highest weight, aim counting
// 0.7 and nearness 0.3. dx, dy: from you to it, in tiles; aim: where you aim, any length; free: the part of the radius
// where aim doesn't matter. -1: out of reach
export const useWeight = (dx: number, dy: number, [ax, ay]: [number, number], radius: number, free = 0) => {
  const d = Math.hypot(dx, dy), a = Math.hypot(ax, ay);
  if (d >= radius) return -1;
  const cos = d && a ? (dx * ax + dy * ay) / (d * a) : 0;
  if (!(d < radius * free) && !(cos > 0.342)) return -1;
  const deg = d && a ? (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI : 0;
  return Math.max(0, (90 - deg) / 90) * 0.7 + Math.max(0, (5 - d) / 5) * 0.3;
};
