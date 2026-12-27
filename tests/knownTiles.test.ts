import { afterEach, expect, it } from "vitest";
import { generate, setCreative, setSeed, setStartScene, setupWorld, zoneOf } from "../src/worldgen";

// generate and zoneOf remember single tiles; what a world is made of must make them forget
const look = () => { const out: number[] = []; for (let y = -70; y < 70; y += 3) for (let x = -70; x < 70; x += 3) out.push(generate(x, y), zoneOf(x, y)); return out; };
const world = (seed: number) => { setSeed(seed); setupWorld(); return look(); };
afterEach(() => { setCreative(false); setStartScene(null, undefined); setSeed(0); });

it("gives the same tiles when asked again, and other ones for another seed", () => {
  const a = world(11);
  expect(look()).toEqual(a);
  const b = world(12);
  expect(b).not.toEqual(a);
  expect(world(11)).toEqual(a);
});

it("forgets its tiles when the kind of world or the start room changes", () => {
  const a = world(11);
  setCreative(true);
  expect(look()).not.toEqual(a);
  setCreative(false);
  expect(look()).toEqual(a);
  const was = generate(40, 40);
  const cells = new Map([["40,40", { floor: 0, wall: was === 0 }]]);
  setStartScene({ cells, objects: [] } as never, undefined);
  expect(generate(40, 40) === 0).toBe(was !== 0);
  setStartScene(null, undefined);
  expect(generate(40, 40)).toBe(was);
});
