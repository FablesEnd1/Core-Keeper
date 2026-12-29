// Enemies that break what they walk into [data: DamageObjectStateAuthoring; decompiled: DamageObjectStateRequest, DamageObjectStateSystem]
import { SAFE_FROM } from "./smashData";

// damage to a wall or object, how many swings it has in its life, s from the start to the first blow and from each blow to the
// next, and its column in smashData.ts
export type Smasher = { damage: number; max: number; antic: number; hit: number; safe: number };
export const SMASHERS: Record<string, Smasher> = {
  Caveling: { damage: 198, max: 50, antic: 0.35, hit: 0.7, safe: 1 },
  BigLarva: { damage: 151, max: 90, antic: 0.43, hit: 1, safe: 2 },
  RobotMiner: { damage: 2035, max: 50, antic: 1, hit: 0.7, safe: 1 },
};
// whether it goes for a thing: not of a kind it leaves alone, and gone in five blows at most
export const wouldSmash = (s: Smasher, entity: string, hp: number, reduction = 0, cap = Infinity) =>
  !((SAFE_FROM[entity] ?? 0) & s.safe) && Math.min(cap, Math.max(0, s.damage - reduction)) >= hp / 5;

// a raptor that sees you comes up to sniff you, once in 15 minutes [data: ChasePlayerSubStateAuthoring, chaseAtDistance]
export const SNIFF = { kinds: /^Raptor(Baby)?$/, sees: 8, stop: 2, time: 4, every: 900, baby: 1.5 }; // (a baby runs faster and only stands there)
