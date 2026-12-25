import { describe, expect, it } from "vitest";
import { GAME_SUBTITLE, GAME_TITLE } from "../src/config";
import { deflateRawSync } from "node:zlib";
import { dotsOf, hourglassFill } from "../src/loading";
import { openZip, unpacked } from "../src/zip";

// a small zip: one file stored as it is, one squeezed
const zipOf = (files: [string, string, boolean][]) => {
  const parts: Buffer[] = [], list: Buffer[] = []; let at = 0;
  for (const [name, text, squeeze] of files) {
    const n = Buffer.from(name), raw = Buffer.from(text), body = squeeze ? deflateRawSync(raw) : raw, h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(squeeze ? 8 : 0, 8); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(squeeze ? 8 : 0, 10); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    parts.push(h, n, body); list.push(c, n); at += 30 + n.length + body.length;
  }
  const l = Buffer.concat(list), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(l.length, 12); e.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, l, e]);
};

describe("loading", () => {
  it("has a letter for all it writes", () => {
    for (const ch of `${GAME_TITLE}${GAME_SUBTITLE}Choose folderChoose zips0123456789%`.toUpperCase().replace(/ /g, "")) {
      expect(dotsOf(ch), ch).toHaveLength(7);
      expect(dotsOf(ch).every((r) => r >= 0 && r < 32), ch).toBe(true);
    }
  });
  it("reads files straight out of a zip, whatever folder they are in", async () => {
    const z = await openZip(new Blob([zipOf([["Assets/a.png", "first", false], ["Assets/deep/b.asset", "again ".repeat(500), true], ["Assets/deep/", "", false]])]));
    expect(z.map((f) => [f.name, f.size])).toEqual([["a.png", 5], ["b.asset", 3000]]);
    expect(await Promise.all(z.map(async (f) => new TextDecoder().decode(await f.arrayBuffer())))).toEqual(["first", "again ".repeat(500)]);
  });
  it("says which zip is broken and keeps the rest", async () => {
    const good = zipOf([["x.png", "x", false]]), r = await unpacked([new File([good], "one.zip"), new File([good.subarray(0, 20)], "two.zip"), new File(["y"], "y.png")]);
    expect(r.bad).toEqual(["two.zip"]); expect(r.all.map((f) => f.name)).toEqual(["x.png", "y.png"]);
  });
  it("fills the hourglass in 32 steps and never past its ends", () => {
    expect([hourglassFill(-1), hourglassFill(0), hourglassFill(0.5), hourglassFill(2)]).toEqual([0, 0, 0.5, 1]);
    expect(new Set(Array.from({ length: 1001 }, (_, i) => hourglassFill(i / 1000))).size).toBe(33);
  });
});
