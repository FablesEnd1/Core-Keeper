// What the off-hand button (Space) does with the thing in your off-hand slot
// [decompiled: OffHandEquipmentUpdateSystem, PlayerState.UseOffHand, Player*RoutineSystem; key: data, Rewired Input Manager action 112]
export type OffHand = { does: "shield" | "dash" | "teleport" | "detonate" | "remote" | "hook"; value: number; cd: number; sheet?: string };
// by object [data: OffHandAuthoring mechanic, mechanicValue; CooldownAuthoring cooldown; the sheets are 4 x 3 frames of 26 px:
// raising it, a row each for down, side and up]
export const OFFHANDS: Record<string, OffHand> = {
  WoodShield: { does: "shield", value: 0.7, cd: 0, sheet: "woodenShield.png" },
  IronShield: { does: "shield", value: 0.7, cd: 0, sheet: "iron_shield.png" },
  PoisonousShield: { does: "shield", value: 0.7, cd: 0, sheet: "poisonousShield.png" },
  GolemShield: { does: "shield", value: 0.7, cd: 0, sheet: "golem_shield.png" },
  HydraBoneShield: { does: "shield", value: 0.7, cd: 0, sheet: "hydraBoneShield.png" },
  LavaShield: { does: "shield", value: 0.7, cd: 0, sheet: "lava_shield.png" },
  OctarineShield: { does: "shield", value: 0.7, cd: 0, sheet: "octarine_shield.png" },
  SwiftFeather: { does: "dash", value: 2, cd: 0.7 },
  AzeosSwiftFeather: { does: "dash", value: 2.6, cd: 0.7 },
  RiftLensOffhand: { does: "teleport", value: 4, cd: 2 }, // (the 4 tiles are in the code)
  MinionDetonator: { does: "detonate", value: 5, cd: 1 },
  MinionDetonatorMinor: { does: "detonate", value: 3, cd: 1 },
  RemoteDetonatorOffHand: { does: "remote", value: 1, cd: 1 },
  GrapplingHook: { does: "hook", value: 7, cd: 0.8 },
  StrongGrapplingHook: { does: "hook", value: 10, cd: 0.6 },
};
export const OFFHAND_FILES = Object.values(OFFHANDS).flatMap((o) => (o.sheet ? [o.sheet] : []));
export const OFFHAND_WORDS: Record<OffHand["does"], string> = {
  shield: "Hold Space to block", dash: "Space: dash", teleport: "Space: teleport", detonate: "Space: blow up your minions", remote: "Space: set off remote explosives nearby", hook: "Space: fire the hook",
};
// a shield stays up at least 0.2 s; in its first 0.2 s it takes the whole hit and stuns who struck you for 2 s; a dash lasts 0.15 s
// (a casual character has 0.4 s for it)
export const SHIELD = { min: 0.2, parry: 0.2, parryCasual: 0.4, stun: 2 }, DASH_TIME = 0.15;
export const REMOTE_REACH = 8; // [decompiled: PlayerRemoteDetonatorRoutineSystem: explosives that touch a circle of 8 tiles]

// what is left of a hit (after armour) behind a shield [decompiled: AttackPlayerSystem.RegisterPlayerHit]
export const blocked = (dmg: number, value: number, parry: boolean) => (parry ? 0 : Math.max(0, dmg - Math.round(dmg * value)));

type At = (tx: number, ty: number) => "open" | "pit" | "solid";
// where a teleport ends: half a tile at a time, over water and holes, up to the first solid thing; null: nowhere to go
export function teleportTo(x: number, y: number, dx: number, dy: number, reach: number, at: At): [number, number] | null {
  let to: [number, number] | null = null;
  for (let i = 1; i * 0.5 <= reach; i++) {
    const nx = x + dx * i * 0.5, ny = y + dy * i * 0.5, t = at(Math.floor(nx), Math.floor(ny));
    if (t === "solid") break;
    if (t === "open") to = [nx, ny];
  }
  return to;
}
// where the hook goes: hit: how far to the first solid thing within its reach (null: none, it comes back empty); pull: how far
// it takes you, to the last spot before that which you can stand on
export function hookTo(x: number, y: number, dx: number, dy: number, reach: number, at: At): { hit: number | null; pull: number } {
  let pull = 0;
  for (let d = 0; d <= reach; d += 1 / 16) {
    const t = at(Math.floor(x + dx * d), Math.floor(y + dy * d));
    if (t === "solid") return { hit: d, pull };
    if (t === "open") pull = d;
  }
  return { hit: null, pull: 0 };
}
// how far along the hook's way it meets something round, or null; the hook is 0.2 thick [decompiled: UseOffHand.GrapplyVsEnemiesStop]
export function hookMeets(x: number, y: number, dx: number, dy: number, far: number, ox: number, oy: number, r: number): number | null {
  const along = (ox - x) * dx + (oy - y) * dy, off = Math.abs((ox - x) * dy - (oy - y) * dx), reach = r + 0.2;
  if (off >= reach) return null;
  const at = along - Math.sqrt(reach * reach - off * off);
  return along <= 0 || at >= far ? null : Math.max(0, at);
}
export const hookTime = (pull: number, reach: number) => 0.1 + 0.5 * Math.min(1, pull / reach); // [data: minMaxTime 0.1 - 0.6]
// how much of the way it has pulled you, by the part of its time gone [data: mechanicCurve]
export const hookCurve = (t: number) => { const u = Math.max(0, Math.min(1, (t - 0.2) / 0.8)); return 2 * u * u - u * u * u; };
