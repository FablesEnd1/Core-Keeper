// Worms that turn up around you by themselves in the Passage
// [data: PlayerGhostEntity.prefab SpawnAroundObjectAuthoring entries 3165 and 3163; decompiled: SpawnAroundEntitySystem]
export type Roamer = { kind: string; most: number; every: [number, number]; pause: [number, number] };
export const ROAM = { biome: 10, range: 50, minDist: 21, pad: 31 }; // minDist: 441 squared; pad: nothing but the Passage this far round you
// most: how many near you at once; every: seconds between tries; pause: the wait once that many have come
export const ROAMERS: Roamer[] = [
  { kind: "AmoebaGiantSegment", most: 2, every: [8, 10], pause: [120, 300] },
  { kind: "AmoebaWormSegment", most: 5, every: [2, 4], pause: [120, 420] },
];
export type RoamState = { t: number; came: number };
export type RoamHost = {
  near: (kind: string) => number; // how many of them are within range of you
  you: { x: number; y: number }; // tiles
  fits: (tx: number, ty: number) => boolean; // bare ground of the Passage with nothing on it
  inside: () => boolean; // nothing but the Passage round you
};
const between = ([a, b]: [number, number], rnd: () => number) => a + rnd() * (b - a);
/** One spawner's turn: the tile where one comes up, or nothing. (The game also names Urschleim as something to keep away from, but only
 *  ever looks for it among the amoebas, so it never counts [decompiled].) */
export function roam(r: Roamer, s: RoamState, dt: number, h: RoamHost, rnd: () => number = Math.random): [number, number] | null {
  s.t -= dt;
  if (s.t > 0) return null;
  s.t = between(r.every, rnd);
  if (h.near(r.kind) >= r.most) return null;
  if (s.came >= r.most) { s.came = 0; s.t = between(r.pause, rnd); return null; }
  const a = rnd() * Math.PI * 2, d = rnd() * ROAM.range, tx = Math.floor(h.you.x + Math.cos(a) * d), ty = Math.floor(h.you.y + Math.sin(a) * d);
  if (!h.fits(tx, ty) || !h.inside()) return null;
  if (Math.hypot(tx + 0.5 - h.you.x, ty + 0.5 - h.you.y) < ROAM.minDist) { s.t = r.every[0]; return null; }
  s.came++;
  return [tx, ty];
}
