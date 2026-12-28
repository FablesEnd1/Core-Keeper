// ---------- The keys shown while you play an instrument ----------
// [data: Main Manager > InstrumentUI, instrument_ui sprites; decompiled: InstrumentUI, NoteUI, PlayInstrumentHandler]
/** Everything in tiles from the screen's middle, y up. lift: how far the octave button moves the names up */
export const INST_UI = {
  bg: { x: 0.84375, y: -0.34375, w: 9.1875, h: 5.3125 }, octave: { x: -4.25, y: 0.875, w: 0.95, h: 0.875, color: 0x165dd9 }, dx: 0.159, dy: -0.533,
  white: { x: [-3.034, -1.784, -0.534, 0.716, 1.966, 3.216, 4.466], y: [-1.029, 1.408], w: 1.25, h: 2.375, name: -0.4625 },
  black: { x: [-2.337, -1.096, 1.415, 2.646, 3.906], y: [-0.404, 2.033], w: 1, h: 1.125, name: 0.5625 },
  lift: 2.4375, fade: 0.2, open: 0.15, // fade: seconds a note takes to end once its key is let go; open [guess: the animator isn't readable]
};
const WHITE = [0, 2, 4, 5, 7, 9, 11], BLACK = [1, 3, 6, 8, 10];
export type InstKey = { note: number; black: boolean; x: number; y: number; w: number; h: number; nameY: number };
/** The 24 keys, the white ones first, as the black ones lie over them. */
export const INST_KEYS: InstKey[] = [WHITE, BLACK].flatMap((list, b) => [0, 1].flatMap((o) => list.map((n, i) => {
  const k = b ? INST_UI.black : INST_UI.white;
  return { note: n + o * 12, black: !!b, x: k.x[i] + INST_UI.dx, y: k.y[o] + INST_UI.dy, w: k.w, h: k.h, nameY: k.name };
})));
/** Which key a point is on; the black ones come first. */
export const noteAt = (x: number, y: number) => [...INST_KEYS].reverse().find((k) => Math.abs(x - k.x) < k.w / 2 && Math.abs(y - k.y) < k.h / 2)?.note ?? -1;

/** Notes that sound for as long as their key is held. */
export class HeldNotes {
  private on = new Map<string, { note: number; stop: (secs: number) => void }>();
  /** by: the key or button that holds it */
  press(by: string, note: number, stop: ((secs: number) => void) | undefined) { this.release(by); this.on.set(by, { note, stop: stop ?? (() => {}) }); }
  release(by: string) { const n = this.on.get(by); if (n) { n.stop(INST_UI.fade); this.on.delete(by); } }
  clear() { for (const k of [...this.on.keys()]) this.release(k); }
  has(note: number) { for (const n of this.on.values()) if (n.note === note) return true; return false; }
  get size() { return this.on.size; }
}
