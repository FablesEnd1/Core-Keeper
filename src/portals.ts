// Waypoints and portals [decompiled: PortalSystem, WayPoint, Portal, MapMarkerUIElement]: each one charges up second by second;
// a charged one takes you, over the map, to any other charged one. Positions are in tiles, y down: x, y is the south-west tile.
export const FULL = 360, WAITS = 358; // seconds of charge it works at; where a waypoint waits for you to come close
export const WAKE = 2.5; // tiles [data: distanceToActivate]
export const RISE = 2, SETTLE = 2; // its glow comes up in 2 s, then falls to half in 2 more [decompiled: WayPoint]
export type GateKind = "core" | "waypoint" | "portal";
export type Gate = { x: number; y: number; kind: GateKind; amount: number; t: number }; // t: seconds since it came on
export type GateSave = [number, number, GateKind, number];

export const newGate = (x: number, y: number, kind: GateKind, amount: number): Gate => ({ x, y, kind, amount, t: RISE + SETTLE });
export const isOn = (g: Gate) => g.amount >= FULL;
export const charge = (g: Gate) => Math.min(1, g.amount / FULL);
export const middle = (g: Gate) => ({ x: g.x + 1.5, y: g.kind === "portal" ? g.y + 0.5 : g.y - 0.5 });
export const saveGate = (g: Gate): GateSave => [g.x, g.y, g.kind, Math.floor(g.amount)];
// how strongly it glows, 0 to 1
export const glow = (g: Gate) => (!isOn(g) ? 0 : g.t < RISE ? g.t / RISE : 1 - 0.5 * Math.min(1, (g.t - RISE) / SETTLE));

// Time passes; tells which ones came on. A waypoint waits just short of full until you're close; the Core's comes on with the first other one
export function stepGates(gates: Gate[], dt: number, px: number, py: number): Gate[] {
  const on: Gate[] = [];
  const others = gates.some((g) => g.kind !== "core" && isOn(g));
  for (const g of gates) {
    if (isOn(g)) { g.t = Math.min(RISE + SETTLE, g.t + dt); continue; }
    if (g.kind === "core") { if (others) g.amount = FULL; }
    else if (g.kind === "portal") g.amount = Math.min(FULL, g.amount + dt);
    else {
      g.amount = Math.min(WAITS, g.amount + dt);
      const m = middle(g);
      if (g.amount >= WAITS && Math.hypot(m.x - px, m.y - py) <= WAKE) g.amount = FULL;
    }
    if (isOn(g)) { g.t = 0; on.push(g); }
  }
  return on;
}
// what using one does [decompiled: Portal.Use]
export const useAnswer = (gates: Gate[], g: Gate): "alone" | "charging" | "go" => (gates.length <= 1 ? "alone" : !isOn(g) ? "charging" : "go");
// where you come out [decompiled: MapMarkerUIElement: (1, 1) from a waypoint's corner; data: Portal spawnLocation (1, -0.25)]. A portal
// fills its whole tiles here, so you stand just in front of it [approximation]
export const exitOf = (g: Gate) => (g.kind === "portal" ? { x: g.x + 1.5, y: g.y + 1.5 } : { x: g.x + 1.5, y: g.y - 0.5 });
