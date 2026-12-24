// Where a held object goes [decompiled: PlacementHandler.FindPlaceablePositionFromMouseOrJoystick, CanPlaceObjectAtPosition]
// The top row and left column of an object w x h tiles big, centred on the mouse (mouse in tiles); its anchor is the
// south-west tile.
export const placeAnchor = (mx: number, my: number, [w, h]: readonly [number, number]): [number, number] =>
  [Math.round(mx - w / 2), Math.round(my - h / 2) + h - 1];
// every tile it covers (it runs east and north of the anchor), the anchor first
export function footprint(ax: number, ay: number, [w, h]: readonly [number, number]): [number, number][] {
  const out: [number, number][] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([ax + i, ay - j]);
  return out;
}

// the sides of a wall in the game's order: north, east, south, west (y down)
export const SIDES: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
// The side of a wall something hangs on: of the neighbours that aren't walls, the one nearest the player (the first on a
// tie); -1 when there is none [decompiled: PlacementHandler.GetWallSideToPlaceOn]. Positions are in tiles, centres whole.
export function wallSide(x: number, y: number, px: number, py: number, isWall: (x: number, y: number) => boolean): number {
  let best = -1, bd = Infinity;
  SIDES.forEach(([dx, dy], i) => {
    if (isWall(x + dx, y + dy)) return;
    const d = (px - x - dx) ** 2 + (py - y - dy) ** 2;
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}

// Which way a door faces: 0 between walls to the east and west, 1 to the north and south, -1 when it has neither and can't
// stay. It keeps the way it faces while that still holds [decompiled: PlacementHandler.AdaptiveVariationCanBePlaced]
export function doorFacing(cur: number, eastWest: boolean, northSouth: boolean): number {
  if (cur === 0 && eastWest) return 0;
  if (northSouth) return 1;
  return eastWest ? 0 : -1;
}
