import { describe, expect, it } from "vitest";
import { Container } from "pixi.js";
import { type BossHost, KING, KingSlime, kingBlobs } from "../src/bosses";
import { BEAMS, ENEMY, ITEM_FROM_OBJECT, PICKAXES, POTIONS, WEAPONS } from "../src/config";
import { C, newCard, petEffect, petSums } from "../src/pets";

const world = (at: { x: number; y: number }) => {
  const log = { hurt: [] as number[], spawned: 0, died: 0, crushed: 0, flooded: 0 };
  const you = { ...at, alive: true };
  const host = {
    T: 16, layer: new Container(), glow: new Container(), tex: () => undefined, player: () => you, hurt: (d: number) => { log.hurt.push(d); }, hurtEnemies() {}, smash() {}, ground() {}, slime() {}, shake() {}, puff() {}, sfx() {},
    spawn: () => { log.spawned++; }, creature: () => null, gone: () => true, remove() {}, free: () => true, died: () => { log.died++; }, crush: () => { log.crushed++; }, flood: () => { log.flooded++; }, shove() {}, count: () => log.spawned,
  } satisfies BossHost;
  return { host, log, you };
};
const one = { hp: 1, damage: 1 }, home = { x: 0, y: 0 };
const run = (k: KingSlime, s: number) => { for (let i = 0; i < s * 60; i++) k.update(1 / 60); };

describe("the King Slime", () => {
  it("isn't there until it's called", () => {
    const { host, log } = world({ x: 1, y: 0 }), k = new KingSlime(host, home, one);
    run(k, 5);
    expect([k.dead, k.parts().length, log.crushed]).toEqual([true, 0, 0]);
    k.call();
    run(k, 0.1);
    expect([k.dead, k.hp, k.fighting]).toEqual([false, KING.hp, true]);
  });
  it("leaps on you, hits when it has landed and leaves slime", () => {
    const { host, log } = world({ x: 4, y: 0 }), k = new KingSlime(host, home, one);
    k.call();
    run(k, KING.windup[0] + 4 / KING.speed[0] + KING.land - 0.05);
    expect(log.hurt.length).toBe(0);
    run(k, 0.15);
    expect(log.hurt).toEqual([KING.damage]);
    expect(k.x).toBeCloseTo(4, 1);
    expect(log.flooded).toBe(1);
    expect(log.crushed).toBeGreaterThan(5);
  });
  it("sheds a blob for every 2.898% of its health, at most 12 near it", () => {
    expect(kingBlobs(KING.hp, KING.hp - 700, KING.hp)).toBe(0);
    expect(kingBlobs(KING.hp, KING.hp - 701, KING.hp)).toBe(1);
    expect(kingBlobs(KING.hp - 701, KING.hp - 1000, KING.hp)).toBe(0);
    const { host, log } = world({ x: 4, y: 0 }), k = new KingSlime(host, home, one);
    k.call();
    run(k, 0.05);
    k.hit(701);
    run(k, 0.05);
    expect(log.spawned).toBe(1);
    k.hit(15000);
    run(k, 0.05);
    expect(log.spawned).toBe(12);
  });
  it("is angry under 30%, calms above 50%, dies once and stays dead in the save", () => {
    const { host, log } = world({ x: 4, y: 0 }), k = new KingSlime(host, home, one);
    k.call();
    run(k, 0.05);
    k.hit(Math.round(KING.hp * 0.75));
    run(k, 0.05);
    expect(k.enraged).toBe(true);
    k.hp = KING.hp * 0.6;
    run(k, 0.05);
    expect(k.enraged).toBe(false);
    expect(new KingSlime(host, home, one, k.save()).dead).toBe(false);
    k.hit(1e6);
    run(k, KING.dyingFor + 0.5);
    expect([log.died, k.dead]).toEqual([1, true]);
    expect(new KingSlime(host, home, one, k.save()).dead).toBe(true);
  });
  it("has slimes that leap and don't last", () => {
    expect(ENEMY.RoyalSlimeBlob).toMatchObject({ hp: 510, damage: 102, hops: true, life: 60 });
    expect(ENEMY.RoyalSlimeBlob.gen!.anims.every((a) => a.down!.file.startsWith("slimeBlob_royal_"))).toBe(true);
  });
});

describe("the last tools and weapons before the wall", () => {
  const id = (o: string) => ITEM_FROM_OBJECT[o];
  it("have their numbers", () => {
    expect(WEAPONS[id("HandMortar")]).toMatchObject({ damage: 27, cooldown: 1.5, ranged: { speed: 15, blast: { damage: 178, tileDamage: 364, radius: 1.5 } } });
    expect(WEAPONS[id("StoneMortar")]).toMatchObject({ damage: 11, cooldown: 0.6, ranged: { lob: { range: 7, air: 0.6 }, wind: { time: 0.5, full: true } } });
    expect(WEAPONS[id("AcidBeam")]).toMatchObject({ damage: 30, cooldown: 0.2, mana: 4, mining: 18, magic: true });
    expect(BEAMS[id("AcidBeam")].reach).toBe(5);
    expect(PICKAXES.find((p) => p.id === id("DrillTool"))).toMatchObject({ mining: 85, melee: 20, cd: 0.2 });
    expect(POTIONS[id("StoneskinPotion")].conds[0]).toMatchObject({ value: 58 });
  });
  it("the warlock pet brings a minion more", () => {
    const s = petSums("PetWarlock", newCard("PetWarlock"));
    expect([s[C.minions], s[C.minionDmg]]).toEqual([1, 72]);
    expect(petEffect(C.minionDmg, 72)).toBe("+7.2% minion damage");
  });
});
