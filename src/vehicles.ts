// Boats, minecarts and go-karts: how they move. Positions are in tiles, y down.
// sheets and frames [x, y from the top, w, h]; sit: how much higher than standing the rider is drawn, in px [data: Boat.prefab
// visualSitPosition y 0.5 in place of the usual 0.6875; decompiled: MinecartRiding sets none]
export type VehicleInfo = { cart: boolean; speed: number; back: string; front: string; sit: number; kart?: KartInfo };
// how it drifts, speeds up and brakes, and its sounds; the motor's slowest pitch [data: SpeederGoKartEntity / RenegadeGoKartEntity /
// PrimitiveGoKartEntity VehicleAuthoring; decompiled: GoKart.UpdateSounds]
export type KartInfo = { drift: number; accel: number; brake: number; motor: string; low: number; honk: string };
export const VEHICLES: Record<string, VehicleInfo> = {
  boat: { cart: false, speed: 1, back: "boat2.png", front: "boat_front.png", sit: -3 },
  speederboat: { cart: false, speed: 1.3, back: "boat3.png", front: "boat3_front.png", sit: -3 },
  minecart: { cart: true, speed: 800, back: "minecart_back.png", front: "minecart.png", sit: 0 },
  wonkyminecart: { cart: true, speed: 500, back: "wonkyMinecart_back.png", front: "wonkyMinecart.png", sit: 0 },
};
export const VEHICLE_FILES = [...new Set(Object.values(VEHICLES).flatMap((v) => [v.back, v.front]))];
const kart = (speed: number, sheet: string, k: KartInfo): VehicleInfo => ({ cart: false, speed, back: sheet, front: sheet, sit: 0, kart: k });
Object.assign(VEHICLES, {
  speedergokart: kart(1.1, "Buggy1_SpriteSheet.png", { drift: 1.2, accel: 1, brake: 1, motor: "gokartSpeederMotorSfx", low: 0.7, honk: "gokartSpeederHonk" }),
  renegadegokart: kart(0.85, "Buggy2_SpriteSheet.png", { drift: 0, accel: 1.5, brake: 2, motor: "gokartRenegadeMotorSfx", low: 0.7, honk: "gokartRenegadeHonk" }),
  primitivegokart: kart(0.6, "RuinBuggy.png", { drift: 1, accel: 1, brake: 1.5, motor: "gokartPrimitiveMotorSfx", low: 0.83, honk: "gokartPrimitiveHonk" }),
});
// (an older pick of the game's files doesn't have these: the karts can't be seen then)
export const KART_SHADOW = "Buggy_Shadow_SpriteSheet.png", KART_FILES = ["Buggy1_SpriteSheet.png", "Buggy2_SpriteSheet.png", "RuinBuggy.png", KART_SHADOW, "goKartWorkbench.png"];
export type Dir = "D" | "U" | "R" | "L";
export const BOAT_FRAMES: Record<"back" | "front", Record<"D" | "U" | "R", [number, number, number, number]>> = {
  back: { D: [0, 0, 16, 12], R: [16, 0, 20, 12], U: [0, 18, 16, 15] },
  front: { D: [0, 0, 16, 18], R: [16, 0, 20, 18], U: [0, 18, 16, 18] },
};
// how far up each half is drawn, in px [data: Boat / Minecart SR and SRBack local y + z]
export const LIFT = { boat: { front: 2, back: 5 }, cart: { front: 3, back: 3 } };
export const dirOf = (x: number, y: number): Dir => (Math.abs(y) > Math.abs(x) ? (y > 0 ? "D" : "U") : x < 0 ? "L" : "R");

// ----- Go-karts [decompiled: VehicleRiding] -----
// ang: the way it points, 0 = right and on clockwise; speed: -0.5 to 2; vx, vy: how it really goes, in the player's running speeds; skid: 1 while
// braking with the gas on, then off over half a second
export type Kart = { ang: number; speed: number; vx: number; vy: number; skid: number };
export type KartInput = { gas: boolean; back: boolean; brake: boolean; turn: number };
export const KART = { top: 2, reverse: -0.5, slow: 2, turn: (300 * Math.PI) / 180, exit: Math.sqrt(75), hitEvery: 0.02, hitR: 0.8, hitAt: 0.7, dmg: 10 };
export const newKart = (ang = Math.PI / 2): Kart => ({ ang, speed: 0, vx: 0, vy: 0, skid: 0 });
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function kartStep(k: Kart, input: KartInput, info: VehicleInfo, dt: number, slippery = false): Kart {
  const K = info.kart!, held = input.gas || input.back;
  let { ang, speed, skid } = k;
  const push = dt * mix(2, 0.1, clamp(speed / 2)) * K.accel;
  const fall = (by: number) => { speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - by); };
  if (input.gas) speed += push;
  else if (input.back) speed -= push * 4;
  else fall(KART.slow * dt);
  if (input.brake) {
    if (held) speed /= Math.pow(1.075, dt * 20); // (each of the game's 20 steps a second)
    fall(mix(1, 0.1, clamp(speed / 2)) * K.brake * dt);
  }
  speed = clamp(speed, KART.reverse, KART.top);
  skid = input.brake && held ? 1 : Math.max(0, skid - dt / 0.5);
  if (Math.abs(speed) > 0.1) ang += KART.turn * input.turn * Math.sign(speed) * dt;
  ang = Math.atan2(Math.sin(ang), Math.cos(ang));
  const tx = Math.cos(ang) * speed * info.speed, ty = Math.sin(ang) * speed * info.speed, t = clamp(speed / 2);
  const grip = slippery ? 0.985 : mix(clamp(0.75 * K.drift), 0.8 + clamp(0.05 * K.drift, 0, 0.1), t * t);
  const keep = Math.pow(clamp(grip + 0.075 * skid, 0, 0.985), 60 * dt);
  let vx = mix(tx, k.vx, keep), vy = mix(ty, k.vy, keep);
  if (Math.hypot(vx, vy) < 0.25 && Math.hypot(tx, ty) < 0.1) vx = vy = 0;
  return { ang, speed, vx, vy, skid };
}
// the sheets' five directions (down, down-right, right, up-right, up) and whether it's mirrored; its shadow's picture and whether that is
// [data: GoKart.controller and its clips]
const KART_DIRS: [number, boolean, number, boolean][] = [[2, false, 2, false], [1, false, 1, true], [0, false, 0, false], [1, true, 1, false], [2, true, 2, false], [3, true, 1, true], [4, false, 0, false], [3, false, 1, false]];
export const kartDir = (ang: number) => KART_DIRS[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8];
// a half's place on the sheet: empty, standing (2 pictures) or going (4), 20 a second
export function kartFrame(ang: number, back: boolean, ridden: boolean, going: boolean, t: number): [number, number, number, number] {
  const d = kartDir(ang)[0], n = going ? 4 : ridden ? 2 : 1, row = going ? 4 : ridden ? 2 : 0;
  return [(d * n + (Math.floor(t / 0.05) % n)) * 48, (row + (back ? 0 : 1)) * 48, 48, 48];
}
// the way you look while driving
export const kartFace = (ang: number): Dir => (-Math.sin(ang) > 0.38 ? "U" : Math.abs(Math.cos(ang)) > 0.38 ? (Math.cos(ang) < 0 ? "L" : "R") : "D");

// [decompiled: BoatRiding] the speed (1 = full) eases towards the keys: 0.87 of the old speed stays every 1/20 s
export function boatStep(v: [number, number], input: [number, number], dt: number): [number, number] {
  const t = Math.pow(0.87, 20 * dt);
  const x = input[0] + (v[0] - input[0]) * t, y = input[1] + (v[1] - input[1]) * t;
  return Math.hypot(x, y) < 0.2 && Math.hypot(...input) < 0.1 ? [0, 0] : [x, y];
}

// [decompiled: MinecartRiding] speeds are 60 = 1 tile a second
export const CART = { input: 1000, friction: 600, brake: 1000, unit: 60, exit: 500 };
export type Cart = { x: number; y: number; dx: number; dy: number; v: number };
// One step along the rails. At the middle of each tile the cart takes the way you hold, else straight on, else the only
// way to the side; a dead end or a fork with nothing held stops it.
export function cartStep(c: Cart, input: [number, number], dt: number, max: number, rail: (tx: number, ty: number) => boolean): Cart {
  let { x, y, dx, dy, v } = c;
  const [ix, iy] = input, E = 1e-6, held = Math.hypot(ix, iy) > 0.1;
  const tx = () => Math.floor(x), ty = () => Math.floor(y);
  const way = (ax: number, ay: number) => rail(tx() + ax, ty() + ay);
  if (v <= 0) {
    if (!held) return { x, y, dx, dy, v: 0 };
    const offX = x - tx() - 0.5, offY = y - ty() - 0.5;
    const ways: [number, number][] = Math.abs(ix) >= Math.abs(iy) ? [[Math.sign(ix), 0], [0, Math.sign(iy)]] : [[0, Math.sign(iy)], [Math.sign(ix), 0]];
    const go = ways.find(([ax, ay]) => {
      if (!ax && !ay) return false;
      if (ax ? Math.abs(offY) > E : Math.abs(offX) > E) return false; // between two tiles: only along the rail
      return (ax ? offX * ax : offY * ay) < -E || way(ax, ay);
    });
    if (!go) return { x, y, dx, dy, v: 0 };
    [dx, dy] = go;
  }
  const along = ix * dx + iy * dy;
  if (along < -0.1) v -= CART.brake * dt;
  else if (held) v += CART.input * dt;
  else v -= CART.friction * dt;
  v = Math.max(0, Math.min(max, v));
  let left = (v / CART.unit) * dt;
  for (let guard = 0; left > E && guard < 32; guard++) {
    const at = dx ? (x - tx() - 0.5) * dx : (y - ty() - 0.5) * dy; // how far past the tile's middle
    if (Math.abs(at) <= E) {
      x = tx() + 0.5; y = ty() + 0.5;
      const px = Math.abs(dy) && Math.abs(ix) > 0.1 ? Math.sign(ix) : 0, py = Math.abs(dx) && Math.abs(iy) > 0.1 ? Math.sign(iy) : 0;
      const sides = ([[dy, dx], [-dy, -dx]] as [number, number][]).filter(([ax, ay]) => way(ax, ay));
      if ((px || py) && way(px, py)) { dx = px; dy = py; }
      else if (!way(dx, dy)) {
        if (sides.length !== 1) return { x, y, dx, dy, v: 0 };
        [dx, dy] = sides[0];
      }
    }
    const step = Math.min(left, at < -E ? -at : 1 - Math.max(0, at));
    x += dx * step; y += dy * step;
    left -= step;
  }
  return { x, y, dx, dy, v };
}
