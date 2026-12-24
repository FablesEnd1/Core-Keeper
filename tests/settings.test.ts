import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { applySettings, SETTINGS } from "../src/worldgen/settings";
import { parseWorldParams } from "../src/worldgen/gpu";

const DIR = join(process.env.CAVEKIT_ASSETS ?? `${process.env.USERPROFILE}/Downloads/CoreKeeper/ExportedProject/Assets`, "MonoBehaviour");
const file = join(DIR, "CoreKeeper Generation Settings.asset");

describe("generation settings", () => {
  it("normal changes nothing; pits keep the threshold's x", () => {
    const p = { _BiomeChaos: 500, _Clay_PitThreshold: [0.5, 0.12] };
    expect(applySettings(p, [])).toEqual(p);
    const got = applySettings(p, [4, 2, 2, 2, 2, 2, 1, 2]);
    expect(got._BiomeChaos).toBe(4000);
    expect(got._Clay_PitThreshold).toEqual([0.5, 0.06]);
    expect(p._BiomeChaos).toBe(500);
  });
  it.skipIf(!existsSync(file))("matches the game's own table, and every parameter exists", () => {
    const want: Record<string, number[]>[] = [];
    let name = "", level = 0;
    for (const l of readFileSync(file, "utf8").split(/\r?\n/)) {
      let m: RegExpExecArray | null;
      if (/^  - type:/.test(l)) want.push({});
      else if ((m = /affectedParameter: (\S+)/.exec(l))) {
        name = "_" + m[1].replace(/\.y$/, "").split(".").map((s) => s[0].toUpperCase() + s.slice(1)).join("_");
        want[want.length - 1][name] = [];
      } else if ((m = /- level: (\d)/.exec(l))) level = +m[1];
      else if ((m = /^\s+value: (\S+)/.exec(l))) want[want.length - 1][name][level < 2 ? level : level - 1] = +m[1];
    }
    const round = (t: Record<string, number[]>[]) => t.map((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.map((x) => +x.toFixed(5))])));
    expect(round(SETTINGS)).toEqual(round(want));
    const params = parseWorldParams(readFileSync(join(DIR, "CoreKeeper World Default Parameters.asset"), "utf8"));
    for (const s of SETTINGS) for (const k of Object.keys(s)) expect(params[k], k).toBeDefined();
  });
});