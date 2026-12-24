// Fishing nets: they float on 3 x 3 tiles of water; each of their 4 slots takes one critter as bait, which becomes a fish of that
// water in 8 to 12 minutes [data: FishingNetEntity prefabTileSize 3 x 3, InventoryAuthoring 2 x 2 with one item a slot and
// only critters (tag 31, Critter), CraftingAuthoring minMaxRandomDefaultCraftingTime 480-720; decompiled: InventoryUtility.Fish]
export const NET = { item: "fishingnet", half: 1, slots: 4, time: [480, 720] as const };
export const NET_FILES = ["fishingnet_0.png", "fishingnet_up.png", "fishingnet_side.png", "fishingnet_side2.png", "fishingnet_net.png"];
// its pieces from the middle of its middle tile: right, up, depth (tiles south), and what point of the picture sits there
// [data: FishingNet.prefab; which side picture is the left one: guess; approximation: the net under water is half seen]
export const NET_PARTS: { file: string; x: number; up: number; z: number; ax: number; ay: number; alpha: number }[] = [
  { file: "fishingnet_net.png", x: 0, up: -0.125, z: -99, ax: 0.5, ay: 0.5, alpha: 0.5 },
  { file: "fishingnet_up.png", x: 0, up: 1.075, z: -1, ax: 0.5, ay: 0.875, alpha: 1 },
  { file: "fishingnet_side.png", x: -1.25, up: 0.125, z: 0, ax: 0.5, ay: 0.5, alpha: 1 },
  { file: "fishingnet_side2.png", x: 1.25, up: 0.125, z: 0, ax: 0.5, ay: 0.5, alpha: 1 },
  { file: "fishingnet_0.png", x: 0, up: -1.375, z: 1.5, ax: 0.5, ay: 0.85714, alpha: 1 },
];
export const NET_BAIT: [number, number][] = [[-0.5, 0.34], [0.5, 0.34], [-0.5, -0.66], [0.5, -0.66]]; // right, up
export type NetStack = { id: string; n: number };
export type NetSave = { x: number; y: number; slots: (NetStack | null)[]; t: number[] }; // x, y: its middle tile; t: seconds left
export const newNet = (x: number, y: number): NetSave => ({ x, y, slots: Array(NET.slots).fill(null), t: Array(NET.slots).fill(0) });
// time passes; true when something was caught
export function netStep(n: NetSave, dt: number, bait: (id: string) => boolean, fish: () => string | null, rnd = Math.random): boolean {
  let got = false;
  n.slots.forEach((s, i) => {
    if (!s || !bait(s.id)) { n.t[i] = 0; return; }
    if (n.t[i] <= 0) { n.t[i] = NET.time[0] + rnd() * (NET.time[1] - NET.time[0]); return; }
    if ((n.t[i] -= dt) > 0) return;
    n.t[i] = 0;
    const id = fish();
    if (id) { n.slots[i] = { id, n: 1 }; got = true; }
  });
  return got;
}
export const netCovers = (n: { x: number; y: number }, tx: number, ty: number) => Math.abs(tx - n.x) <= NET.half && Math.abs(ty - n.y) <= NET.half;