// What of the world a character has seen, in cells of 4 x 4 tiles: a cell's name "x,y" and a bit for each of its tiles.
// Saved as "x,y" when all of it is known (older saves have only those) and as "x,y,bits" otherwise.
export const CELL = 4, WHOLE = 0xffff;
export const cellOf = (tx: number, ty: number) => `${Math.floor(tx / CELL)},${Math.floor(ty / CELL)}`;
export const bitOf = (tx: number, ty: number) => 1 << ((ty - Math.floor(ty / CELL) * CELL) * CELL + tx - Math.floor(tx / CELL) * CELL);
export const readCells = (list: string[], into: Map<string, number>) => {
  for (const s of list) { const [x, y, bits] = s.split(","), k = `${x},${y}`; into.set(k, (into.get(k) ?? 0) | (bits === undefined ? WHOLE : Number(bits) & WHOLE)); }
  return into;
};
export const writeCells = (known: Map<string, number>) => [...known].map(([k, bits]) => (bits === WHOLE ? k : `${k},${bits}`));

// Tiles whose wall is gone, 16 x 16 to a piece: a bit each, saved as one hexadecimal text for a piece.
export class TileBits {
  private m = new Map<string, Uint8Array>();
  private at(tx: number, ty: number): [string, number] { const cx = Math.floor(tx / 16), cy = Math.floor(ty / 16); return [`${cx},${cy}`, (ty - cy * 16) * 16 + tx - cx * 16]; }
  has(tx: number, ty: number) { if (!this.m.size) return false; const [k, i] = this.at(tx, ty), b = this.m.get(k); return !!b && (b[i >> 3] & (1 << (i & 7))) !== 0; }
  add(tx: number, ty: number) { const [k, i] = this.at(tx, ty); let b = this.m.get(k); if (!b) this.m.set(k, (b = new Uint8Array(32))); b[i >> 3] |= 1 << (i & 7); }
  save(): [string, string][] { return [...this.m].map(([k, b]) => [k, [...b].map((v) => v.toString(16).padStart(2, "0")).join("")]); }
  load(list: [string, string][] | undefined) { this.m.clear(); for (const [k, s] of list ?? []) this.m.set(k, Uint8Array.from({ length: 32 }, (_, i) => parseInt(s.slice(i * 2, i * 2 + 2), 16) || 0)); }
}

export const SEE = 7; // [decompiled: MapUpdateSystem DISTANCE_TO_UPDATE_MAP]
/** The tiles around you that go on the map: within 7 tiles, open ones with light on them, and walls with such a tile on one of
 *  their eight sides [decompiled: MapUpdateSystem.IsLit] */
export function seenTiles(px: number, py: number, wall: (x: number, y: number) => boolean, lit: (x: number, y: number) => boolean): [number, number][] {
  const out: [number, number][] = [], open = (x: number, y: number) => !wall(x, y) && lit(x, y);
  for (let y = -SEE; y <= SEE; y++) for (let x = -SEE; x <= SEE; x++) {
    if (x * x + y * y > SEE * SEE) continue;
    const tx = px + x, ty = py + y;
    let on = open(tx, ty);
    if (!on && wall(tx, ty)) for (let j = -1; j <= 1 && !on; j++) for (let i = -1; i <= 1 && !on; i++) on = (i !== 0 || j !== 0) && open(tx + i, ty + j);
    if (on) out.push([tx, ty]);
  }
  return out;
}
