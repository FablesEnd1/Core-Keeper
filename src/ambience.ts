// The background you hear, by the ground round you: every tile within 10 of you adds to its own sound, the nearer the more
// [decompiled: AmbientSoundsHandler.ComputeFromNearbyTilesJob; data: ambienceData.ts]
import { GEN_AMBIENCE } from "./ambienceData";
export const AMBIENCE_FILES = GEN_AMBIENCE.map((a) => a.file);
export const AMBIENCE_NEAR = 10; // tiles
const PER_TILE = 0.018, LEAST = 0.02; // (VOLUME_CONTRIBUTION_PER_TILE x VOLUME_MULTIPLIER; below LEAST the game doesn't even load it)
const OF = new Map<number, number[]>();
GEN_AMBIENCE.forEach((a, i) => { for (const [type, ts] of a.tiles) { const k = type * 1000 + ts; OF.set(k, [...(OF.get(k) ?? []), i]); } });
// how loud each file is; top: what lies on top at dx, dy from you ([tile type, tileset])
export function ambienceAt(top: (dx: number, dy: number) => [number, number]): Map<string, number> {
  const sum = GEN_AMBIENCE.map(() => 0), N = AMBIENCE_NEAR;
  for (let dy = -N; dy < N; dy++) for (let dx = -N; dx < N; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > N) continue;
    const [type, ts] = top(dx, dy);
    for (const i of OF.get(type * 1000 + ts) ?? []) sum[i] += 1 - d / N;
  }
  const out = new Map<string, number>();
  GEN_AMBIENCE.forEach((a, i) => { const v = Math.min(1, sum[i] * PER_TILE * a.vol); if (v > LEAST) out.set(a.file, v); });
  return out;
}
