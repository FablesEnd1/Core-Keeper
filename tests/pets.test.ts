import { describe, expect, it } from "vitest";
import { canTake, freePoints, newCard, Pet, petDamage, petEffect, petHit, type PetHost, petLevel, petSums, petXpFor, petXpFrom, PETS } from "../src/pets";
import { PET_POOLS, PET_TALENTS } from "../src/petsData";

const host = (o: Partial<PetHost> = {}): PetHost => ({ x: 0, y: 0, foes: () => [], free: () => true, strike: () => {}, shoot: () => {}, came: () => {}, ...o });
const run = (p: Pet, h: PetHost, s: number) => { for (let t = 0; t < s; t += 0.02) p.update(0.02, 10, h); };

describe("pets", () => {
  it("level up from experience, to 10 at most, and hit harder", () => {
    expect([0, 199, 201].map(petLevel)).toEqual([1, 1, 2]);
    for (let l = 2; l <= 10; l++) { expect(petLevel(petXpFor(l))).toBe(l); expect(petLevel(petXpFor(l) - 2)).toBe(l - 1); }
    expect(petLevel(1e9)).toBe(10);
    expect(petDamage(0, "melee")).toBe(12);
    expect(petDamage(0, "range")).toBe(10);
    expect(petDamage(petXpFor(10), "melee")).toBe(576);
    expect([1, 100, 1e6].map(petXpFrom)).toEqual([1, 5, 250]);
  });
  it("have nine talents from their own pool; a point every 2 levels, a row opens as points are spent", () => {
    for (const n of Object.keys(PETS)) { const c = newCard(n); expect(c.talents.length).toBe(9); expect(c.talents.every((t) => PET_POOLS[n].talents.includes(t))).toBe(true); if (n !== "PetDave") expect(PET_POOLS[n].skins[c.skin]).toBeTruthy(); } // (Dave has only the one look)
    const c = newCard("PetDog", petXpFor(4), () => 0.2);
    expect(c.talents[0]).toBe("CritChance");
    expect([freePoints(c), canTake(c, 0), canTake(c, 3)]).toEqual([2, true, false]);
    c.on |= 1;
    expect([freePoints(c), canTake(c, 0), canTake(c, 3), canTake(c, 6)]).toEqual([1, false, true, false]);
    expect(petSums("PetDog", c)[12]).toBe(18); // 8 of its own and 10
    c.on |= 8;
    expect(freePoints(c)).toBe(0);
    for (const t of Object.values(PET_TALENTS)) expect(petEffect(t.cond, t.value || t.buff)).not.toBe("");
  });
  it("hit harder with what they have", () => {
    const hit = (s: Record<number, number>, t: { health: number; boss?: boolean; stunned?: boolean }, r = 0.99) => petHit(100, s, false, t, 1.5, () => r).dmg;
    expect(hit({}, { health: 1 })).toBe(100);
    expect(hit({ 10: 100 }, { health: 1 })).toBe(110);
    expect(hit({ 96: 15 }, { health: 1, boss: true })).toBe(115);
    expect(hit({ 96: 15 }, { health: 1 })).toBe(100);
    expect(hit({ 223: 30 }, { health: 0.5 })).toBe(115);
    expect(hit({ 12: 10, 99: 30 }, { health: 1 }, 0.05)).toBe(180);
    expect(hit({ 222: 7 }, { health: 1 }, 0.05)).toBe(300);
  });
  it("follow you, stop near you, and jump to you when lost or stuck", () => {
    const p = new Pet("PetDog", 8, 0);
    run(p, host(), 4);
    expect(Math.hypot(p.x, p.y)).toBeLessThan(2.1);
    expect(p.anim).toBe("idle");
    let came = 0;
    const far = new Pet("PetDog", 30, 0);
    far.update(0.02, 10, host({ came: () => came++ }));
    expect([came, far.x]).toEqual([1, 0.2]);
    const walled = new Pet("PetDog", 8, 0);
    run(walled, host({ free: (x) => x > 7.5, came: () => came++ }), 2);
    expect(came).toBe(2);
  });
  it("fight what fights you: a bite, a shot, a jump; a bird only follows", () => {
    const hits: number[] = [], shots: number[] = [], foes = () => [{ x: 4, y: 0 }];
    const h = host({ foes, strike: (x, y, r, d) => { if (Math.hypot(4 - x, y) <= r) hits.push(d); }, shoot: (_x, _y, a, d) => shots.push(a, d) });
    run(new Pet("PetDog", 0, 0), h, 3);
    expect(hits[0]).toBe(10);
    run(new Pet("PetCat", 0, 0), h, 1);
    expect(shots).toEqual([0, 10]);
    hits.length = 0;
    run(new Pet("PetSlimeBlob", 0, 0), h, 3);
    expect(hits[0]).toBe(7); // 10 x 0.65
    hits.length = shots.length = 0;
    run(new Pet("PetBird", 0, 0), h, 3);
    expect([hits.length, shots.length]).toEqual([0, 0]);
  });
});
