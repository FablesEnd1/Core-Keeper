// Boats and minecarts: how they move. Positions are in tiles, y down.
// sheets and frames [x, y from the top, w, h]; sit: how much higher than standing the rider is drawn, in px [data: Boat.prefab
// visualSitPosition y 0.5 in place of the usual 0.6875; decompiled: MinecartRiding sets none]
export type VehicleInfo = { cart: boolean; speed: number; back: string; front: string; sit: number };
export const VEHICLES: Record<string, VehicleInfo> = {
  boat: { cart: false, speed: 1, back: "boat2.png", front: "boat_front.png", sit: -3 },
  speederboat: { cart: false, speed: 1.3, back: "boat3.png", front: "boat3_front.png", sit: -3 },
  minecart: { cart: true, speed: 800, back: "minecart_back.png", front: "minecart.png", sit: 0 },
  wonkyminecart: { cart: true, speed: 500, back: "wonkyMinecart_back.png", front: "wonkyMinecart.png", sit: 0 },
};
export const VEHICLE_FILES = [...new Set(Object.values(VEHICLES).flatMap((v) => [v.back, v.front]))];
export type Dir = "D" | "U" | "R" | "L";
export const BOAT_FRAMES: Record<"back" | "front", Record<"D" | "U" | "R", [number, number, number, number]>> = {
  back: { D: [0, 0, 16, 12], R: [16, 0, 20, 12], U: [0, 18, 16, 15] },
  front: { D: [0, 0, 16, 18], R: [16, 0, 20, 18], U: [0, 18, 16, 18] },
};
// how far up each half is drawn, in px [data: Boat / Minecart SR and SRBack local y + z]
export const LIFT = { boat: { front: 2, back: 5 }, cart: { front: 3, back: 3 } };
export const dirOf = (x: number, y: number): Dir => (Math.abs(y) > Math.abs(x) ? (y > 0 ? "D" : "U") : x < 0 ? "L" : "R");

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
