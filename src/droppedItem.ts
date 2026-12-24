// How an item on the ground looks and comes to you [data: DroppedItem.prefab; decompiled: DroppedItem, PickUpItemSystem, PickUpSystemHelpers]
type Key = [t: number, value: number, slope: number];
const SPAWN_Y: Key[] = [[0, 0.3925, 0.08876913], [0.182, 1.1, -0.013801845], [0.3962, 0.6, -0.054568868], [0.5838, 0.8125, 0.043223016]];
const SPAWN_SX: Key[] = [[0, 0.7, 0.9318192], [0.182, 0.8, 1.4209125], [0.3962, 1.2, 0.00987419], [0.5838, 1, 0.0074535706]];
const SPAWN_SY: Key[] = [[0, 0.7, 0], [0.182, 1.0955521, 0.009579301], [0.3962, 0.8, -0.04624543], [0.5838, 1, 0.011453137]];
const FLOAT_Y: Key[] = [[0, 0.8125, 0], [0.8333333, 0.6375, 0.004543409], [1.67, 0.8125, 0.0040283096]];
export const SPAWN_TIME = 0.5838, FLOAT_TIME = 1.67;

/** A Unity curve between its keys. */
function curve(keys: Key[], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0, m0] = keys[i - 1], [t1, v1, m1] = keys[i];
    if (t > t1) continue;
    const d = t1 - t0, u = (t - t0) / d, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * d * m0 + (3 * u2 - 2 * u3) * v1 + (u3 - u2) * d * m1;
  }
  return keys[keys.length - 1][1];
}

/** Its height (tiles) and stretch, t seconds after it appeared; fresh: it was just dropped, so it pops up first. */
export function droppedPose(t: number, fresh: boolean): { y: number; sx: number; sy: number } {
  // (the game reads the pop by the share of its time, so it is over a little before that time is)
  if (fresh && t < SPAWN_TIME) { const u = t / SPAWN_TIME; return { y: curve(SPAWN_Y, u), sx: curve(SPAWN_SX, u), sy: curve(SPAWN_SY, u) }; }
  return { y: curve(FLOAT_Y, (fresh ? t - SPAWN_TIME : t) % FLOAT_TIME), sx: 1, sy: 1 };
}

export const PICKUP_DELAY = 0.3, PICKUP_SPEED = 8, PICKUP_NEAR = 0.3, REENTER = 1.5;
/** How far (tiles) an item comes nearer between t - dt and t seconds after it started for you: it waits, then speeds up. */
export function pickupStep(t: number, dt: number): number {
  const moved = (s: number) => (s > PICKUP_DELAY ? (s - PICKUP_DELAY) ** 2 * PICKUP_SPEED : 0);
  return moved(t) - moved(t - dt);
}
