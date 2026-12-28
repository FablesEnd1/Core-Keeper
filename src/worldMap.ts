// The explored world as pictures, one pixel a tile like the game's [decompiled: MapUpdateSystem], in pieces of 64 x 64 tiles.
// What was explored is kept as cells of 4 x 4 tiles ("x,y", see game.ts); their colours are worked out when the map first shows them.
import { Rectangle, Texture } from "pixi.js";

import { CELL, WHOLE } from "./mapCells";
export { CELL };
export const PIECE = 64;
type Piece = { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; tex: Texture; todo: Set<string>; dirty: boolean };

export class WorldMap {
  private pieces = new Map<string, Piece>();
  private known = new Map<string, number>(); // the tiles of a cell that show, a bit each
  private colorAt: (tx: number, ty: number) => number;
  constructor(colorAt: (tx: number, ty: number) => number) { this.colorAt = colorAt; }
  private piece(px: number, py: number): Piece {
    const key = `${px},${py}`;
    let p = this.pieces.get(key);
    if (!p) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = PIECE;
      const tex = Texture.from(cv);
      tex.source.scaleMode = "nearest";
      this.pieces.set(key, (p = { cv, g: cv.getContext("2d")!, tex, todo: new Set(), dirty: false }));
    }
    return p;
  }
  has(cell: string) { return this.known.has(cell); }
  // a cell to be painted (again) when it is next looked at
  touch(cell: string, bits = WHOLE) {
    const [x, y] = cell.split(",").map(Number), n = PIECE / CELL;
    this.known.set(cell, bits);
    this.piece(Math.floor(x / n), Math.floor(y / n)).todo.add(cell);
  }
  // the pieces that lie in a stretch of tiles, painted as far as the time (ms) allows; done: nothing is left to paint
  show(x0: number, y0: number, x1: number, y1: number, ms: number): { list: { tex: Texture; cv: HTMLCanvasElement; x: number; y: number }[]; done: boolean } {
    const list: { tex: Texture; cv: HTMLCanvasElement; x: number; y: number }[] = [], until = performance.now() + ms;
    let done = true;
    for (const [key, p] of this.pieces) {
      const [px, py] = key.split(",").map(Number), x = px * PIECE, y = py * PIECE;
      if (x > x1 || y > y1 || x + PIECE < x0 || y + PIECE < y0) continue;
      for (const cell of p.todo) {
        if (performance.now() > until) { done = false; break; }
        p.todo.delete(cell);
        this.paint(p, cell, x, y);
        p.dirty = true;
      }
      if (p.dirty) { p.tex.source.update(); p.dirty = false; }
      list.push({ tex: p.tex, cv: p.cv, x, y });
    }
    return { list, done };
  }
  private img: ImageData | null = null;
  private paint(p: Piece, cell: string, x: number, y: number) {
    const [cx, cy] = cell.split(",").map(Number), img = (this.img ??= p.g.createImageData(CELL, CELL)), bits = this.known.get(cell) ?? 0;
    for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) {
      const on = bits & (1 << (j * CELL + i)), c = on ? this.colorAt(cx * CELL + i, cy * CELL + j) : 0, o = (j * CELL + i) * 4;
      img.data[o] = c >> 16; img.data[o + 1] = (c >> 8) & 255; img.data[o + 2] = c & 255; img.data[o + 3] = on ? 255 : 0;
    }
    p.g.putImageData(img, cx * CELL - x, cy * CELL - y);
  }
}

// The small map's window: the part around a tile, drawn into one picture of its own (so that nothing sticks out of the frame)
export class MiniView {
  private cv = document.createElement("canvas");
  private g: CanvasRenderingContext2D;
  readonly tex: Texture;
  readonly w: number;
  readonly h: number;
  constructor(w: number, h: number) {
    this.w = w; this.h = h;
    this.cv.width = w; this.cv.height = h;
    this.g = this.cv.getContext("2d")!;
    const t = Texture.from(this.cv);
    t.source.scaleMode = "nearest";
    this.tex = new Texture({ source: t.source, frame: new Rectangle(0, 0, w, h) });
  }
  draw(map: WorldMap, x0: number, y0: number, ms: number) {
    this.g.fillStyle = "#000";
    this.g.fillRect(0, 0, this.w, this.h);
    for (const p of map.show(x0, y0, x0 + this.w, y0 + this.h, ms).list) this.g.drawImage(p.cv, p.x - x0, p.y - y0);
    this.tex.source.update();
  }
}