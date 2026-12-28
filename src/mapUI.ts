// The big map's window: its frame, the markers you put on it, the presets they come from and the pings
// [data: Main Manager MapUI; decompiled: MapUI, MapMarkerSelectionPanel, MapMarkerCustomizationPanel, CoordinatesUI].
// Places are in UI units, as in the rest of the game's windows: (0, 0) is the screen's middle, +y is up.

export type MapMarker = { x: number; y: number; icon: number; hue: number; name?: string }; // (x, y in tiles, as everywhere here: +y is down)
export type Preset = { icon: number; hue: number; name?: string };

export const MAP_UI = {
  frame: { x: -0.1875, y: 0, w: 24.5, h: 12.5 }, edge: 0.125, back: 0.8,
  // the presets, bottom left: "remove all" comes first [data: the template's two places are 1.28125 apart, its ends 0.625 from them]
  bar: { x: -12.4375, y: -5.625, h: 1.25, first: 0.625, step: 1.28125 },
  coords: { x: 11.5625, y: 5.5625, dist: 5 },
  hints: { x: -12.5625, zoom: -2.3125, edit: -3.3125, pick: -4.3125, next: 0.9375, text: 1.7 }, // [approximation: where their words start]
  // changing a marker: its rows [data: markerCustomizationPanel; approximation: the background's size, which the game works out]
  edit: { w: 10, top: 3.75, bottom: -3.1, title: 3.0625, line: 2.75, icons: 1.9375, hues: 0.6875, name: -0.3125, nameW: 8.25, buttons: -1.8125, button: 2.125, buttonW: 3.75, step: 0.8125 },
};
// [data: map_marker_large: 9 rows of 10 colours, 8 of them yours to pick: MapMarkerIconDataBlock cross, dot, flag, home, pickaxe, question
// mark, skull, star; decompiled: PRESET count 5]
export const ICONS = 9, PICK_ICONS = 8, HUES = 10, PRESETS = 5;
export const MAX_MARKERS = 512, NAME_MAX = 21; // [decompiled: PlaceMapMarker; data: maxNameLength]
export const PING = { life: 6, every: 0.1, most: 64, fps: 10 }; // [decompiled: MapUI.Ping; guess: how fast it blinks]
// what you start with: dot, question mark, skull, flag, pickaxe [data: MapUI defaultPresets, by the icons' addresses]
export const FIRST_PRESETS: Preset[] = [{ icon: 1, hue: 2 }, { icon: 5, hue: 9 }, { icon: 6, hue: 0 }, { icon: 2, hue: 3 }, { icon: 4, hue: 1 }];
const WRONG_FIRST = [0, 1, 2, 3, 4]; // the shapes they had here at first: one that was never changed becomes the right one

/** Where on the bar the nth place is: 0 is "remove all", 1 to 5 the presets. */
export const barX = (n: number) => MAP_UI.bar.x + MAP_UI.bar.first + n * MAP_UI.bar.step;
export const barW = 2 * MAP_UI.bar.first + PRESETS * MAP_UI.bar.step;

/** A mark off the map sits where the line from it to the middle meets the edge [decompiled: MoveMarkersWithinBounds]. */
export function keepIn(x: number, y: number, l: number, t: number, r: number, b: number): { x: number; y: number; off: boolean } {
  if (x >= l && x <= r && y >= t && y <= b) return { x, y, off: false };
  const cx = (l + r) / 2, cy = (t + b) / 2, dx = x - cx, dy = y - cy;
  const k = Math.min(dx ? (r - l) / 2 / Math.abs(dx) : Infinity, dy ? (b - t) / 2 / Math.abs(dy) : Infinity);
  return { x: cx + dx * k, y: cy + dy * k, off: true };
}

/** What the pointer is on, as the game writes it: "x, y" with y up, and how far that is from the Core [decompiled: CoordinatesUI]. */
export function coordText(x: number, y: number): [string, string] {
  const gx = Math.floor(x), gy = Math.floor(-y);
  return [`${gx}, ${gy === 0 ? 0 : gy}`, `(${Math.round(Math.hypot(gx, gy))})`];
}

const whole = (v: unknown, n: number) => (typeof v === "number" && v >= 0 && v < n ? Math.floor(v) : 0);
const named = (v: unknown) => (typeof v === "string" && v.trim() ? { name: v.slice(0, NAME_MAX) } : {});
/** Markers out of a save, without anything broken. */
export function cleanMarkers(raw: unknown): MapMarker[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((m) => m && Number.isFinite(m.x) && Number.isFinite(m.y)).slice(0, MAX_MARKERS).map((m) => ({ x: m.x, y: m.y, icon: whole(m.icon, ICONS), hue: whole(m.hue, HUES), ...named(m.name) }));
}
export function readPresets(text: string | null): Preset[] {
  let raw: unknown;
  try { raw = JSON.parse(text ?? ""); } catch { raw = null; }
  return FIRST_PRESETS.map((d, i) => { const p = Array.isArray(raw) ? raw[i] : null; return p && typeof p === "object" && !(p.icon === WRONG_FIRST[i] && p.hue === d.hue && !p.name) ? { icon: whole(p.icon, ICONS), hue: whole(p.hue, HUES), ...named(p.name) } : { ...d }; });
}
