import { beforeEach, describe, expect, it, vi } from "vitest";
import zlib from "node:zlib";

// the database, as a plain map
const { store } = vi.hoisted(() => ({ store: new Map<string, any>() }));
vi.mock("../src/db", () => ({
  dbGet: async (k: string) => store.get(k),
  dbKeys: async () => [...store.keys()],
  dbWrite: async (put: Record<string, unknown>, remove: string[] = []) => { for (const k of remove) store.delete(k); for (const [k, v] of Object.entries(put)) store.set(k, v); },
}));
import * as S from "../src/saves";
import { defaultLook } from "../src/character";
import { CONTENT_BUNDLES, ROLE_PERKS, WORLD_ICONS } from "../src/menuData";
import { MENU_ROLES } from "../src/menuLayout";
import { BOSS_SITES, BUNDLE_SITES, ITEM_LABEL, skillLevelFromXp } from "../src/config";

const world = (mode: number, index = 0): S.World => ({ ...S.newWorldInfo({ name: "W", seed: 5, seedString: "5", worldMode: mode, iconIndex: 3, contentBundles: ["GuaranteedOases"] }), index });
const person = (index = 0, role = 1): S.Character => ({ ...S.newCharacter("A", "hardcore", defaultLook(), role), index });
const state = (data: any = {}, map: string[] = ["1,2"]) => ({ slots: Array(60).fill(null), skills: { mining: 7 }, hp: 50, maxHealth: 100, hunger: 60, seen: [], data: { player: { x: 1, y: 2 }, chunks: {}, ...data }, map });

beforeEach(() => store.clear());

describe("save files", () => {
  it("gzip round-trips chunks, compressed or stored", async () => {
    const v = { chunks: { "0,0": new Uint16Array([1, 500, 65535]), b: new Uint8Array([7, 8]) }, big: "x".repeat(200000) };
    for (const bytes of [await S.packGzip(v), S.packStored(v)]) {
      expect(zlib.gunzipSync(bytes).length).toBeGreaterThan(200000); // a real gzip file, checksum and all
      const back = await S.unpackGzip(bytes);
      expect(back.chunks["0,0"]).toEqual(v.chunks["0,0"]);
      expect(back.chunks.b).toEqual(v.chunks.b);
    }
  });
  it("a world is its info and settings; the map appears on the first visit", async () => {
    await S.createWorld(world(0), { Chaos: 4 });
    await S.saveCharacter(person());
    expect([...store.keys()].sort()).toEqual(["saves/0.json", "worldgenparams/0.json", "worldinfos/0.worldinfo"]);
    S.openSaves(person(), world(0));
    await S.readGame();
    expect(store.has("maps/0/0.mapparts.gzip")).toBe(true);
    await S.writeGame(state({ statueCrystals: ["glurcheye"] }));
    const got = await S.readGame();
    expect(got.map).toEqual(["1,2"]);
    expect(got.data!.player).toEqual({ x: 1, y: 2 });
    expect((await S.loadWorlds())[0].activatedCrystals).toEqual(["SlimeBossCrystal"]);
    expect(JSON.parse(store.get("saves/0.json")).type).toBe("hardcore");
  });
  it("a character isn't tied to a world: what it carries goes along, and the other world stays as it was", async () => {
    const me = person(2);
    S.openSaves(me, world(0));
    await S.readGame();
    const bag = [{ id: "torch", n: 7 }, ...Array(59).fill(null)];
    await S.writeGame({ ...state({ player: { x: 1, y: 2 } }), slots: bag, souls: ["azeos"] } as any);
    const back = (await S.loadCharacters()).find((c) => c.index === 2)!;
    S.openSaves(back, world(0, 1));
    const got = await S.readGame();
    expect(got.data).toBeUndefined(); // the second world knows nothing of the first
    expect(got.map ?? []).toEqual([]);
    expect(got.character.inventory![0]).toEqual({ id: "torch", n: 7 });
    expect(got.character.skills.mining).toBe(7);
    expect(got.character.stats.souls).toEqual(["azeos"]);
    // and somebody else can go into the first world
    S.openSaves(person(5), world(0));
    expect((await S.readGame()).data!.player).toEqual({ x: 1, y: 2 });
  });
  it("a closing save beats an older one still being packed", async () => {
    S.openSaves(person(), world(0));
    const slow = S.writeGame(state({}, ["old"]));
    await S.writeGame(state({}, ["new"]), true);
    await slow;
    expect((await S.readGame()).map).toEqual(["new"]);
  });
  it("a hardcore death removes the character, and later saves only write the world", async () => {
    S.openSaves(person(3), world(0));
    await S.readGame();
    await S.writeGame(state());
    await S.permaKill();
    await S.writeGame(state({}, ["late"]));
    await S.writeGame(state({}, ["late"]), true);
    expect([...store.keys()].sort()).toEqual(["worldinfos/0.worldinfo", "worlds/0.world.gzip"]);
  });
  it("modes: 0 normal and casual, 1 hard, 2 creative", () => {
    expect([0, 4, 1, 2].map((m) => world(m).mode)).toEqual([0, 0, 1, 2]);
    expect(world(4).worldMode).toBe(4);
    expect([0, 29, 30, 59, 60].map(S.isCreativeCharacter)).toEqual([false, false, true, true, false]);
  });
  it("removing takes the maps along", async () => {
    for (const k of ["saves/1.json", "maps/1/0.mapparts.gzip", "maps/1/2.mapparts.gzip", "maps/10/2.mapparts.gzip", "maps/10/12.mapparts.gzip", "worldinfos/2.worldinfo"]) store.set(k, "x");
    await S.removeCharacter(1);
    expect([...store.keys()]).toEqual(["maps/10/2.mapparts.gzip", "maps/10/12.mapparts.gzip", "worldinfos/2.worldinfo"]);
    await S.removeWorld(2);
    expect([...store.keys()]).toEqual(["maps/10/12.mapparts.gzip"]);
  });
});

describe("new characters", () => {
  it("every background has known items and its skill at level 3", () => {
    expect(ROLE_PERKS.length).toBe(MENU_ROLES.length);
    ROLE_PERKS.forEach((p, role) => {
      const c = person(0, role), got = c.inventory!.filter((x) => x);
      expect(got.map((x) => x!.n)).toEqual(MENU_ROLES[role].items.map((i) => i.amount));
      for (const x of got) expect(ITEM_LABEL[x!.id], x!.id).toBeTruthy();
      if (p.skill) expect(skillLevelFromXp(p.skill, c.skills[p.skill]), p.skill).toBe(3);
    });
    expect(S.newCharacter("A", "standard", defaultLook(), 0, true).equipment![7]).toEqual({ id: "orblantern", n: 1 });
    expect(WORLD_ICONS.length).toBe(40);
    expect(CONTENT_BUNDLES.length).toBe(8);
  });
  it("a world remembers what was switched off, and every place it names exists", () => {
    const o = { name: "W", seed: 1, seedString: "1", worldMode: 0, iconIndex: 0, contentBundles: [], bundlesOff: ["BiomeStatues"] };
    expect(S.newWorldInfo(o).bundlesOff).toEqual(["BiomeStatues"]);
    expect(S.newWorldInfo({ ...o, bundlesOff: [] }).bundlesOff).toBeUndefined();
    const ids = new Set(CONTENT_BUNDLES.map((b) => b.id)), keys = new Set(BOSS_SITES.map((s) => s.key));
    for (const [id, sites] of Object.entries(BUNDLE_SITES)) { expect(ids.has(id), id).toBe(true); for (const s of sites) expect(keys.has(s), s).toBe(true); }
  });
});

describe("old saves", () => {
  it("are copied into files once and left in place", async () => {
    const look = defaultLook(), slots = Array(60).fill(null);
    slots[3] = { id: "wood", n: 5 }; slots[50] = { id: "helm", n: 1, d: 9 };
    store.set("characters", [{ id: "c1", name: "Old", look, created: 1, played: 2, slot: 4, role: 1 }, { id: "c2", name: "Two", look, created: 2, played: 2, slot: 4 }]);
    store.set("worlds", [{ id: "w1", name: "Home", seed: -12, created: 5, played: 6, slot: 2, mode: 4, params: [0, 1, 2, 3, 4, 2, 2, 2] }]);
    store.set("char:c1", { slots, skills: { mining: 9, melee: 1 }, hp: 33, hunger: 44, seen: ["wood"] });
    store.set("world:w1", { player: { x: 1, y: 1 }, positions: { c1: { x: 8, y: 9 } }, explored: ["3,3"], chunks: { "0,0": new Uint16Array([513]) } });
    const before = new Map(store);
    await S.migrateSaves();
    for (const [k, v] of before) expect(store.get(k)).toBe(v);
    const cs = await S.loadCharacters(), ws = await S.loadWorlds();
    expect(cs.map((c) => [c.index, c.name])).toEqual([[0, "Two"], [4, "Old"]]);
    expect(ws[0]).toMatchObject({ index: 2, seed: -12, worldMode: 4, mode: 0, guid: "w1", creationDate: 5 });
    expect(await S.loadParams(2)).toMatchObject({ Chaos: 2, OreDensity: 2, Rivers: 2 });
    S.openSaves(cs[1], ws[0]);
    const g = await S.readGame();
    expect(g.character.inventory![3]).toEqual({ id: "wood", n: 5 });
    expect(g.character.equipment![0]).toEqual({ id: "helm", n: 1, d: 9 });
    expect(g.map).toEqual(["3,3"]);
    expect(g.data!.chunks["0,0"]).toEqual(new Uint16Array([513]));
    expect(store.has("maps/0/2.mapparts.gzip")).toBe(false); // never been there
    store.delete("saves/4.json");
    await S.migrateSaves();
    expect(store.has("saves/4.json")).toBe(false); // only once
  });
});