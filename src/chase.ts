// How a creature moves while it chases [decompiled: ChaseStateSystem 575-660]: towards the point it wants to keep from you
// (centre to centre), sideways around you when close, and away from walls, blended by weight. The weights are divided by
// their sum, so it goes at full speed whichever of them count.
import { halfNoise } from "./wallShape";

export type ChaseInfo = { keep: [number, number]; side?: number; avoid?: number };

/** The direction to move in (length 0 to 1). (dx, dy) is the way to the target in tiles, seed is any number of the creature's
 * own, flip turns the side it circles to, blocked tells whether the point (ox, oy) tiles away from it is in a wall. */
export function chaseMove(dx: number, dy: number, time: number, seed: number, info: ChaseInfo, flip = false, blocked?: (ox: number, oy: number) => boolean): [number, number] {
  const d = Math.hypot(dx, dy) || 1e-6, ux = dx / d, uy = dy / d;
  // both drift on noise [approximation: simplex for the game's Perlin noise]
  const wave = (rate: number, k: number) => halfNoise(time * rate, seed * 100 + k);
  const keep = info.keep[0] + (info.keep[1] - info.keep[0]) * Math.max(0, Math.min(1, wave(0.5, 0.34) + 0.5));
  const px = dx - ux * keep, py = dy - uy * keep, pd = Math.hypot(px, py), toPoint = pd < 0.1 ? 0 : Math.min(1, pd / 2);
  let sum = toPoint, x = pd ? (px / pd) * toPoint : 0, y = pd ? (py / pd) * toPoint : 0;
  if (info.side) {
    // full within this distance, none from 1.41 times it on [guess: squared, as the distance beside it is; a shaman that keeps
    // 4-6 tiles away and side-steps from 6 would never do it otherwise]
    const s2 = info.side * info.side, w = 1 - Math.max(0, Math.min(1, (d * d - s2) / s2)), sign = (wave(0.1, 0.23) < 0 ? -1 : 1) * (flip ? -1 : 1);
    sum += w; x += -uy * sign * w; y += ux * sign * w;
  }
  if (info.avoid && blocked) {
    let ax = 0, ay = 0, w = 0;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let m = 1; m < info.avoid * 2; m++) if (blocked(ox * 0.5 * m, oy * 0.5 * m)) { ax -= ox; ay -= oy; w += info.avoid / (1 + 0.5 * m); break; }
    const al = Math.hypot(ax, ay) || 1;
    sum += w; x += (ax / al) * w; y += (ay / al) * w;
  }
  return sum > 0 ? [x / sum, y / sum] : [0, 0];
}
