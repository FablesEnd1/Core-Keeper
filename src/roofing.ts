// The Roofing Gadget's rules [decompiled: RoofingToolSlot.ToggleRoof, PlacementHandlerRoofingTool, EquipmentSlot.ChangeSize]
export const ROOF_SIZES = 3; // 1 x 1, 2 x 2 or 3 x 3 [data: RoofingToolEntity prefabTileSize 3], changed with the Rotate key
export const ROOF_COOLDOWN = 0.4;
// a paint brush covers up to 5 x 5; both start at the smallest [data: PaintBrush*Entity, RoofingToolEntity StartOnSmallestSize 1]
export const BRUSH_SIZES = 5;
// the first tile of an area n wide around the mouse (mouse in tiles) [decompiled: FindPlaceablePositionFromMouseOrJoystick]
export const roofCorner = (m: number, n: number) => Math.round(m - n / 2);
// Walls are left alone. If any other tile has a ceiling, all of them open; if none has, all close. Gives the tiles that
// change, or null over nothing but walls.
export function toggleRoof(x: number, y: number, n: number, isWall: (x: number, y: number) => boolean, isOpen: (x: number, y: number) => boolean) {
  const free: [number, number][] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!isWall(x + i, y + j)) free.push([x + i, y + j]);
  if (!free.length) return null;
  const open = free.some(([a, b]) => !isOpen(a, b));
  return { open, tiles: free.filter(([a, b]) => isOpen(a, b) !== open) };
}
