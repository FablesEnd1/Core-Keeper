// Seeing and walking round walls [decompiled: ChaseStateRequest / ChaseStateSystem, PathFindSystem]: a creature notices you only
// with a clear line between you; when it loses sight it follows a path (four directions) to you, and gives up if there is none.

export type Blocked = (tx: number, ty: number) => boolean;

/** Whether no blocking tile lies on the line between two points (in tiles); the tiles it starts and ends in don't count. */
export function clearLine(x0: number, y0: number, x1: number, y1: number, blocked: Blocked): boolean {
  let tx = Math.floor(x0), ty = Math.floor(y0);
  const ex = Math.floor(x1), ey = Math.floor(y1), dx = x1 - x0, dy = y1 - y0, sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
  const stepX = dx ? Math.abs(1 / dx) : Infinity, stepY = dy ? Math.abs(1 / dy) : Infinity;
  let nx = dx ? (dx > 0 ? tx + 1 - x0 : x0 - tx) * stepX : Infinity, ny = dy ? (dy > 0 ? ty + 1 - y0 : y0 - ty) * stepY : Infinity;
  for (let n = Math.abs(ex - tx) + Math.abs(ey - ty); n > 0; n--) {
    if (nx < ny) { tx += sx; nx += stepX; } else { ty += sy; ny += stepY; }
    if ((tx !== ex || ty !== ey) && blocked(tx, ty)) return false;
  }
  return true;
}

/** The next tile on the shortest way from one tile to another, or null when there is none within `far` tiles of the start. */
export function nextStep(sx: number, sy: number, tx: number, ty: number, blocked: Blocked, far = 12): [number, number] | null {
  if (sx === tx && sy === ty) return [tx, ty];
  const w = far * 2 + 1, seen = new Uint8Array(w * w), at = (x: number, y: number) => (y - sy + far) * w + (x - sx + far);
  const inside = (x: number, y: number) => Math.abs(x - sx) <= far && Math.abs(y - sy) <= far;
  if (!inside(tx, ty)) return null;
  // from the target outward, so the tile it reaches the start from is the next step
  const queue: number[] = [tx, ty];
  seen[at(tx, ty)] = 1;
  for (let i = 0; i < queue.length; i += 2) {
    const x = queue[i], y = queue[i + 1];
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + ox, ny = y + oy;
      if (nx === sx && ny === sy) return [x, y];
      if (!inside(nx, ny) || seen[at(nx, ny)] || blocked(nx, ny)) continue;
      seen[at(nx, ny)] = 1;
      queue.push(nx, ny);
    }
  }
  return null;
}
