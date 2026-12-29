// ---------- Playing with a controller ----------
// The buttons do what they do in the game [data: Rewired Input Manager.prefab, the joystick maps Default, Ingame, Inventory and Menu].
// What they do is passed on as the mouse and key events the rest of the code already listens to; walking goes by pad.x and pad.y.
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, START = 9, LS = 10, RS = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
import { prefs } from "./prefs";
export const PAD = { walk: 0.25, aim: 0.1, far: 0.25, near: 1.1, step: 0.15, free: 0.7 };
// walk: how far the stick has to be pushed [decompiled: ProcessMovementInput]; aim, far: the same for aiming, and how far off it reaches, in
// screen heights [decompiled: CalculateJoystickScreenPoint]; near: tiles off when you don't aim [approximation: the game tries the tiles before
// you]; step: seconds from slot to slot [decompiled: controllerUIElementMoveCooldown]; free: the pointer's speed in menus [guess]
type Pt = { x: number; y: number };
export type PadHost = {
  canvas: HTMLCanvasElement;
  mode(): "play" | "windows" | "map" | "music" | "menu"; // menu: anything outside the game itself, such as the pause menu
  middle(): Pt; tile(): number; // you on the screen, and how big a tile is there
  reach(): number; // how many tiles off you can aim to each side with what you hold
  spots(): Pt[]; // what the pointer can go to
  slot(d: number): void; row(d: number): void; torch(down: boolean): void; sort(): void; stack(): void; driving(): boolean; drop(): void;
  note(n: number, down: boolean): void; stopMusic(): void; // the 12 notes of an octave
  pan(x: number, y: number): void; zoom(out: boolean): void; // the big map, in screen heights
  marks(): Pt[]; unit(): number; // the markers on it, and how many pixels one of the game's screen units is
  mapKey(what: "place" | "ping" | "prev" | "next" | "edit"): void;
};
export const pad = { on: false, sony: false, x: 0, y: 0, gas: false, back: false, compare: false, next: false, octave: false }; // (gas, back: the two triggers, for a go-kart; compare, next: held in the windows)

// What stands for each button in the game's button font [data: ControllerButtonToCharTable]
const SIGNS = { a: "Ⓐ☓", b: "Ⓑ◯", x: "Ⓧ□", y: "Ⓨ△", lt: "└╚", rt: "┘╝", lb: "┌╔", rb: "┐╗", ls: "◤Ⓛ", rs: "◥₨", down: "◒◒", up: "◓◓", left: "◐◐", right: "◑◑" };
// The notes from C to B, one octave [data: Rewired Input Manager, the map MusicInstrument; the left trigger is the octave above, Start ends it]
const NOTES = [DOWN, LB, UP, LS, LEFT, RIGHT, RT, A, RB, X, Y, B];
const NOTE_SIGNS: (keyof typeof SIGNS)[] = ["down", "lb", "up", "ls", "left", "right", "rt", "a", "rb", "x", "y", "b"];
export const padNote = (n: number) => padSign(NOTE_SIGNS[n % 12]);
export const padSign = (b: keyof typeof SIGNS) => [...SIGNS[b]][pad.sony ? 1 : 0];

// The next thing that way: near, and as straight on as can be
export function nextSpot(from: Pt, spots: Pt[], dx: number, dy: number): Pt | null {
  let best: Pt | null = null, least = Infinity;
  for (const s of spots) {
    const x = s.x - from.x, y = s.y - from.y, on = x * dx + y * dy, off = Math.abs(x * dy - y * dx);
    if (on < 2 || off > on * 2) continue;
    const c = on + off * 2; if (c < least) { least = c; best = s; }
  }
  return best;
}
// where a stick aims, kept inside a square around you
// How hard a marker on the map pulls at the pointer, d units off (1 = 16 of the game's pixels), as a share of the stick's full speed
// [data: MapUI.markerAttractionCurve: time, value, slope in, slope out]
const PULL = [[0, 0.5, 0, 2.5], [0.2, 1, 0, 0], [0.4, 1, 0, 0], [0.6, 0.25, -3.75, -25], [0.61, 0, -25, 0]];
export const MAP_PULL = { speed: 10, moving: 0.25, soft: 0.0625, line: 0.125 }; // units a second [decompiled: MapUI.UpdateMapPanning]
export function markerPull(d: number): number {
  const i = PULL.findIndex((k) => d < k[0]);
  if (i < 1) return 0;
  const [t0, v0, , m0] = PULL[i - 1], [t1, v1, m1] = PULL[i], w = t1 - t0, s = (d - t0) / w, s2 = s * s, s3 = s2 * s;
  return ((2 * s3 - 3 * s2 + 1) * v0 + (s3 - 2 * s2 + s) * w * m0 + (3 * s2 - 2 * s3) * v1 + (s3 - s2) * w * m1) * Math.min(1, d / MAP_PULL.soft);
}
// where the pointer goes in dt seconds from `at`, already moved by the stick (moving) or left alone; both in units
export function pulled(at: Pt, marks: Pt[], moving: boolean, dt: number): Pt {
  let m: Pt | null = null, d = Infinity;
  for (const q of marks) { const e = Math.hypot(q.x - at.x, q.y - at.y); if (e < d) { d = e; m = q; } }
  const go = m && d > 1e-6 ? markerPull(d) * MAP_PULL.speed * dt * (moving ? MAP_PULL.moving : 1) : 0;
  if (!m || !go) return at;
  return !moving && go >= d ? { ...m } : { x: at.x + ((m.x - at.x) / d) * go, y: at.y + ((m.y - at.y) / d) * go };
}
export const aimAt = (x: number, y: number, most: number): Pt => ({ x: Math.max(-most, Math.min(most, x)), y: Math.max(-most, Math.min(most, y)) });
// a stick as a direction to walk in: nothing at all, or full speed [decompiled: ProcessMovementInput]
export const walkOf = (x: number, y: number): Pt => { const l = Math.hypot(x, y); return l < PAD.walk ? { x: 0, y: 0 } : { x: x / l, y: y / l }; };

let host: PadHost | null = null, began = false;
/** Shakes the controller you play with [decompiled: PlayerInput.RumbleNow; approximation: one steady strength instead of its curve] */
export function rumble(secs: number, strength = 1) {
  if (!pad.on || !prefs.vibration || strength <= 0 || typeof navigator === "undefined") return;
  const p = [...(navigator.getGamepads?.() ?? [])].find((q) => q && q.connected && q.buttons.length >= 12), m = Math.min(1, strength * prefs.vibration);
  void p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: secs * 1000, strongMagnitude: m, weakMagnitude: m })?.catch(() => {});
}
export const setPadHost = (h: PadHost) => { host = h; };
export function startPad() {
  if (began || typeof navigator === "undefined" || !navigator.getGamepads) return;
  began = true;
  let was: boolean[] = [], at: Pt = { x: innerWidth / 2, y: innerHeight / 2 }, dir: Pt = { x: 0, y: 1 }, wait = 0, last = 0, wheel = 0, mode = "", held: { button: number; el: Element } | null = null;
  let drawn = false; // on the big map: whether markers pull at the pointer
  let rtFor = 0; // how long the right trigger is held
  let stacked = false; // the right trigger was held for quick stacking
  const keysDown = new Map<number, string>();
  const arrow = document.createElement("canvas"); arrow.width = arrow.height = 9;
  arrow.style.cssText = "position:fixed;left:0;top:0;width:27px;height:27px;image-rendering:pixelated;pointer-events:none;z-index:2147483647;display:none";
  const g = arrow.getContext("2d")!;
  for (let y = 0; y < 9; y++) for (let x = 0; x <= Math.min(y, 8 - (y > 6 ? y - 4 : 0)); x++) { g.fillStyle = x === 0 || x === y || y >= 7 ? "#1a0f0a" : "#ffe9b0"; g.fillRect(x, y, 1, 1); }
  document.body.appendChild(arrow);

  const away = (e: Event) => { if (!e.isTrusted || !pad.on) return; pad.on = pad.compare = pad.next = false; pad.x = pad.y = 0; letGo(); arrow.style.display = "none"; };
  for (const n of ["pointerdown", "pointermove", "keydown", "wheel"]) addEventListener(n, away, { capture: true, passive: true });

  const under = () => (mode === "menu" || !host ? document.elementFromPoint(at.x, at.y) : host.canvas) ?? document.body;
  const send = (el: Element, type: "move" | "down" | "up", button = 0, shiftKey = false) => {
    const q = { clientX: at.x, clientY: at.y, button, buttons: type === "down" ? (button === 2 ? 2 : 1) : 0, shiftKey, bubbles: true, cancelable: true };
    el.dispatchEvent(new PointerEvent(`pointer${type}`, q)); el.dispatchEvent(new MouseEvent(`mouse${type}`, q));
    if (type === "up" && button === 0 && el.tagName !== "CANVAS") el.dispatchEvent(new MouseEvent("click", q));
  };
  const press = (button: number, shift = false) => { letGo(); const el = under(); held = { button, el }; send(el, "down", button, shift); };
  const letGo = () => { if (held) { const h = held; held = null; send(h.el, "up", h.button); } for (const [, k] of keysDown) key("keyup", k); keysDown.clear(); };
  const click = (button: number, shift = false) => { press(button, shift); const h = held; held = null; if (h) send(h.el, "up", h.button); };
  const key = (type: "keydown" | "keyup", k: string) => dispatchEvent(new KeyboardEvent(type, { key: k, code: k.length === 1 && k !== " " ? `Key${k.toUpperCase()}` : k === " " ? "Space" : k, bubbles: true, cancelable: true }));
  const tap = (k: string) => { key("keydown", k); key("keyup", k); };
  const hold = (b: number, k: string) => { keysDown.set(b, k); key("keydown", k); };

  const read = (ms: number) => {
    const dt = Math.min(0.1, (ms - last) / 1000); last = ms;
    const p = [...navigator.getGamepads()].find((q) => q && q.connected && q.buttons.length >= 12);
    if (!p) { if (pad.on) { pad.on = pad.gas = pad.back = pad.compare = pad.next = false; pad.x = pad.y = 0; letGo(); arrow.style.display = "none"; } was = []; return; }
    const now = p.buttons.map((b) => b.pressed || b.value > 0.5), hit = (b: number) => !!now[b] && !was[b], up = (b: number) => !now[b] && !!was[b];
    const [lx = 0, ly = 0, rx = 0, ry = 0] = p.axes;
    if (!pad.on) {
      if (!now.some((b, i) => b && !was[i]) && Math.hypot(lx, ly) < 0.4 && Math.hypot(rx, ry) < 0.4) { was = now; return; }
      pad.on = true; pad.sony = /054c|dualshock|dualsense|playstation/i.test(p.id);
    }
    const m = host?.mode() ?? "menu";
    if (m !== mode) {
      letGo(); mode = m; drawn = false; was = now.map((b, i) => b || !!was[i]); wait = 0; pad.x = pad.y = 0;
      if (m === "windows") { const s = host!.spots(), c = host!.middle(); if (s.length) at = s.reduce((a, q) => (Math.hypot(q.x - c.x, q.y - c.y) < Math.hypot(a.x - c.x, a.y - c.y) ? q : a)); send(under(), "move"); }
    }
    arrow.style.display = m === "menu" || m === "map" ? "block" : "none";
    // quick stack: the cross to the left as in the game, or B or X with the right trigger held [the player's wish]
    if ((m === "play" || m === "windows") && !host!.driving() && now[RT] && (hit(B) || hit(X))) { stacked = true; letGo(); host!.stack(); was = now; return; }
    if (stacked && !now[RT]) { stacked = false; rtFor = 0; was = now; return; }
    pad.compare = m === "windows" && !!now[RS]; pad.next = pad.compare && !!now[DOWN];
    pad.gas = m === "play" && !!now[RT]; pad.back = m === "play" && !!now[LT];
    pad.octave = m === "music" && !!now[LT];
    if (m === "music") {
      // what sounds ends when the octave changes, and starts anew in the other one while its key is held [decompiled: UpdateTones]
      if (hit(LT) || up(LT)) NOTES.forEach((b, n) => { host!.note(n, false); if (now[b] && was[b]) host!.note(n, true); });
      NOTES.forEach((b, n) => { if (hit(b)) host!.note(n, true); else if (up(b)) host!.note(n, false); });
      if (hit(START)) { host!.stopMusic(); was = now; return; }
    } else if (m === "map") {
      // the left stick moves the pointer, the right one the map; the shoulders zoom [data: Rewired Input Manager, the map MapView]
      const v = PAD.free * innerHeight * dt, moving = Math.hypot(lx, ly) > PAD.walk || Math.hypot(rx, ry) > PAD.walk;
      if (moving) drawn = true; // [decompiled: _attractToNearbyMarker: only once the stick was used]
      if (Math.hypot(lx, ly) > PAD.walk) { at = { x: Math.max(0, Math.min(innerWidth - 1, at.x + lx * v)), y: Math.max(0, Math.min(innerHeight - 1, at.y + ly * v)) }; send(under(), "move"); }
      if (Math.hypot(rx, ry) > PAD.walk) host!.pan(rx * v, ry * v);
      // [approximation: a marker kept at the map's edge pulls too]
      if (drawn) {
        const u = host!.unit(), to = pulled({ x: at.x / u, y: at.y / u }, host!.marks().map((q) => ({ x: q.x / u, y: q.y / u })), moving, dt);
        if (Math.hypot(to.x * u - at.x, to.y * u - at.y) > 1e-3) { at = { x: to.x * u, y: to.y * u }; send(under(), "move"); } else if (!moving) drawn = false;
      }
      if (hit(RB)) host!.zoom(false); else if (hit(LB)) host!.zoom(true);
      // [data: MapPlaceMarker on element 4, MapPing on 13, MapPreviousMarker 22, MapNextMarker 20, MapEditSelectedPreset 21]
      if (hit(A)) host!.mapKey("place");
      if (hit(RT)) host!.mapKey("ping");
      if (hit(LEFT)) host!.mapKey("prev"); else if (hit(RIGHT)) host!.mapKey("next"); else if (hit(DOWN)) host!.mapKey("edit");
      if (hit(B)) tap("Escape");
    } else if (m === "play") {
      const w = walkOf(lx, ly); pad.x = w.x; pad.y = w.y;
      // you aim with the right stick, or look where you walk
      const c = host!.middle(), aim = Math.hypot(rx, ry) > PAD.aim + 0.08; // (a little over the game's, as sticks here come raw)
      if (aim) { const l = Math.hypot(rx, ry); dir = { x: rx / l, y: ry / l }; } else if (w.x || w.y) dir = w;
      const far = aim ? Math.max(host!.tile() * PAD.near, Math.hypot(rx, ry) * PAD.far * innerHeight) : host!.tile() * PAD.near;
      const off = aimAt(dir.x * far, dir.y * far, host!.reach() * host!.tile()), to = { x: c.x + off.x, y: c.y + off.y };
      if (Math.hypot(to.x - at.x, to.y - at.y) > 0.5) { at = to; send(host!.canvas, "move"); }
      if (hit(RT)) press(0); else if (hit(LT)) press(2);
      if (held && ((held.button === 0 && !now[RT]) || (held.button === 2 && !now[LT]))) { const h = held; held = null; send(h.el, "up", h.button); }
      if (hit(LB)) host!.slot(-1);
      if (hit(RB)) host!.slot(1);
      if (hit(A)) { hold(A, "e"); if (host!.mode() === "play") tap("r"); }
      if (hit(B)) hold(B, " ");
      if (hit(RS)) tap("h"); // the horn [data: Rewired Input Manager: Honk on element 18, the right stick pressed]
      if (hit(LS)) host!.torch(true);
      // the cross works outside the bag too [data: Rewired Input Manager, the map Inventory is always on; decompiled: PlayerController: only sorting wants the bag open]
      if (hit(LEFT)) host!.stack();
      if (hit(UP)) host!.row(-1); else if (hit(DOWN)) host!.row(1); // [decompiled: SWAP_NEXT_HOTBAR -> ItemSlotsBarUI.MoveToNextHotBar: the row above]
    } else {
      // from slot to slot in the windows, freely anywhere else; the cross only moves it in menus, in the windows it has its own uses
      const cross = m === "windows" ? { x: 0, y: 0 } : { x: +!!now[RIGHT] - +!!now[LEFT], y: +!!now[DOWN] - +!!now[UP] };
      const sx = Math.hypot(lx, ly) > PAD.walk ? lx : cross.x, sy = Math.hypot(lx, ly) > PAD.walk ? ly : cross.y, spots = m === "windows" ? host!.spots() : [];
      wait -= dt;
      if (!sx && !sy) wait = 0;
      else if (spots.length) {
        if (wait <= 0) { const side = Math.abs(sx) > Math.abs(sy), n = nextSpot(at, spots, side ? Math.sign(sx) : 0, side ? 0 : Math.sign(sy)); wait = PAD.step; if (n) { at = { x: n.x, y: n.y }; send(under(), "move"); } }
      } else { const v = PAD.free * innerHeight * dt; at = { x: Math.max(0, Math.min(innerWidth - 1, at.x + sx * v)), y: Math.max(0, Math.min(innerHeight - 1, at.y + sy * v)) }; send(under(), "move"); }
      if ((wheel -= dt) <= 0 && Math.abs(ry) > 0.4) { wheel = PAD.step; under().dispatchEvent(new WheelEvent("wheel", { deltaY: Math.sign(ry) * 100, clientX: at.x, clientY: at.y, bubbles: true, cancelable: true })); }
      if (hit(A)) { if (m === "windows") press(0); else click(0); } // (stays down while held, so that a recipe goes on being made)
      if (!host && hit(A)) hold(A, " "); // (held to skip the opening)
      if (hit(B)) tap("Escape");
      if (m === "windows") {
        // the left shoulder takes half, the right one takes one and goes on while held; the left stick pressed opens the shortcuts
        // [data: PickUpHalf on element 10, PickUpItems on 12, ToggleShortCutsWindow on 17, Compare on 18, EquippedNext on 21]
        if (hit(LB)) click(2, true); else if (hit(RB)) press(2);
        if (held && ((held.button === 2 && !now[RB]) || (held.button === 0 && !now[A]))) { const h = held; held = null; send(h.el, "up", h.button); }
        if (hit(LS)) tap("s");
        // (as it is let go, and only after a short press, so that holding it for quick stack moves or puts on nothing)
        rtFor = now[RT] ? rtFor + dt : rtFor;
        if (up(RT) && rtFor < 0.35) click(0, true);
        if (!now[RT]) rtFor = 0;
        if (hit(LT)) host!.drop();
        if (hit(RIGHT)) host!.sort();
        if (hit(LEFT)) host!.stack();
        if (hit(UP)) host!.row(-1); // [data: SwapNextHotbar on element 19, up; SwapPreviousHotbar on 21, down]
        if (hit(DOWN) && !pad.compare) host!.row(1); // [ours: while you compare, it's only for the other ring]
      }
    }
    if (host && m !== "menu" && m !== "music") { if (hit(X)) tap("Tab"); if (hit(Y)) tap("m"); }
    if (hit(START)) tap("Escape");
    if (host && up(LS)) host.torch(false);
    for (const [b, k] of keysDown) if (!now[b]) { keysDown.delete(b); key("keyup", k); }
    arrow.style.transform = `translate(${Math.round(at.x)}px,${Math.round(at.y)}px)`;
    was = now;
  };
  const tick = (ms: number) => { requestAnimationFrame(tick); read(ms); };
  requestAnimationFrame(tick);
  if (import.meta.env?.DEV) (window as any).__pad = { read, pad, at: () => at };
}
