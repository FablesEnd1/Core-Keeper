import { describe, expect, it } from "vitest";
import { CREATURE_BY_ID, OPTIONAL_FILES, REQUIRED_FILES } from "../src/config";
import { FIRST_FILES, FIRST_FOES } from "../src/firstFoes";
import { curveAt, FLASHES, flashMix } from "../src/flash";
import { Pet, type PetHost } from "../src/pets";

describe("the first four creatures' animations", () => {
  it("name only animations they have", () => {
    for (const [kind, f] of Object.entries(FIRST_FOES)) {
      const names = f.anims.map((a) => a.name);
      expect(names, kind).toContain("idle"); expect(names, kind).toContain("move");
      for (const a of f.anims) { if (a.exit) expect(names, `${kind} ${a.name}`).toContain(a.exit); if (a.hold) expect(a.hold.length).toBe(a.frames); }
    }
  });
  it("last as long as what they show", () => {
    const secs = (k: string, n: string) => { const a = FIRST_FOES[k].anims.find((q) => q.name === n)!; return (a.frames + (a.hold ?? []).reduce((x, y) => x + y, 0)) / a.fps; };
    expect(secs("shrooman", "chargeAnticipation")).toBeCloseTo(1, 1); // a wind-up of 1 s
    expect(secs("shrooman", "collide")).toBeCloseTo(1, 5); // and 1 s after a crash
    expect(secs("larva", "attack")).toBeCloseTo(0.5, 5);
  });
  it("an older pick of files still opens", () => {
    for (const f of FIRST_FILES) expect(OPTIONAL_FILES, f).toContain(f);
    for (const f of ["shrooman_charge.png", "slimeBlob_orange_jump.png", "larva_idle.png"]) expect(REQUIRED_FILES).not.toContain(f);
  });
});

describe("flashes", () => {
  it("a hit starts all red and fades away", () => {
    const a = flashMix(FLASHES.hit, 0), b = flashMix(FLASHES.hit, 1);
    expect(a.mul).toBeCloseTo(0, 5); expect(a.add[0]).toBeCloseTo(1, 3); expect(a.add[1]).toBeCloseTo(0, 5);
    expect(b.mul).toBeCloseTo(1, 5); for (const v of b.add) expect(v).toBeCloseTo(0, 3);
  });
  it("follow the game's curves", () => {
    expect(curveAt(FLASHES.heal.curve, 0.6)).toBeCloseTo(0.2, 5);
    expect(curveAt(FLASHES.target.curve, 0)).toBeCloseTo(0.8, 5);
    expect(curveAt(FLASHES.target.curve, 0.6)).toBeLessThan(0.05);
    expect(curveAt(FLASHES.hit.curve, 0.5)).toBeCloseTo(0.5, 5);
  });
});

describe("pets with nothing to do", () => {
  const host: PetHost = { x: 0, y: 0, foes: () => [], free: () => true, strike() {}, shoot() {}, came() {} };
  const emotes = { cd: [1, 1], anims: [{ name: "sitting", pre: [0.5, 0.5], dur: 2 }] };
  it("play their own little animations, then stand again", () => {
    const p = new Pet("PetDog", 0.5, 0); p.emotes = emotes;
    const seen: string[] = [];
    for (let i = 0; i < 80; i++) { p.update(0.05, 1, host); if (seen[seen.length - 1] !== p.anim) seen.push(p.anim); }
    expect(seen).toEqual(["idle", "sitting", "idle"]);
  });
  it("drop them to follow you", () => {
    const p = new Pet("PetDog", 0.5, 0), h = { ...host }; p.emotes = emotes;
    for (let i = 0; i < 40; i++) p.update(0.05, 1, h);
    expect(p.anim).toBe("sitting");
    h.x = 5; p.update(0.05, 1, h);
    expect(p.anim).toBe("move");
  });
  it("are petted by hand and made happy by a treat", () => {
    const p = new Pet("PetCat", 0.5, 0);
    p.pat(host); expect(p.anim).toBe("petting");
    p.pat(host, "happy"); expect(p.anim).toBe("happy");
  });
});

it("the void and other mushrooms keep their own data", () => expect(CREATURE_BY_ID[3180]).toBeDefined());
