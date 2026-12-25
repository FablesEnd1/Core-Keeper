// Reads the Core Commander's flat pictures into src/commanderData.ts: file names, pivots, how many pictures and how long each
// stays (names and numbers only). node tools/extract-commander.cjs <ExportedProject/Assets>
// [data: SpriteAsset coreBossPhase1_{legs,arm,body,head} and SpriteAssetSkin coreBossPhase2_*]
const fs = require("fs"), path = require("path");
const A = process.argv[2], guid = {};
for (const f of fs.readdirSync(path.join(A, "Texture2D"))) if (/^coreBoss.*\.meta$/.test(f)) guid[/guid: (\w+)/.exec(fs.readFileSync(path.join(A, "Texture2D", f), "utf8"))[1]] = f.slice(0, -5);
const width = (f) => fs.readFileSync(path.join(A, "Texture2D", f)).readUInt32BE(16);
const MORE = ["backRune.png", "backRune_emissive.png", "coreBossTriangleProjectile_idle_0.png", "coreBossTriangleProjectile_idle_emissive.png", "energyProjectile_idle.png"]; // the rune behind it, its triangles and its orbs' sparks
const num = (s) => Math.round(+s * 1e4) / 1e4, files = new Set(), out = {};
const pic = (b) => { const t = guid[/ texture: \{fileID: \d+, guid: (\w+)/.exec(b)?.[1]], e = guid[/emissiveTexture: \{fileID: \d+, guid: (\w+)/.exec(b)?.[1]], p = /pivot: \{x: (\S+), y: (\S+)\}/.exec(b); return { f: t && width(t) > 1 ? t : "", e: e && width(e) > 1 ? e : "", p: [num(p[1]), num(p[2])] }; };
for (const part of ["legs", "arm", "body", "head"]) {
  const a = fs.readFileSync(path.join(A, "Data/SpriteAsset", `coreBossPhase1_${part}.asset`), "utf8").replace(/\r/g, ""), s = fs.readFileSync(path.join(A, "Data/SpriteAssetSkin", `coreBossPhase2_${part}.asset`), "utf8").replace(/\r/g, "");
  const events = [...(/m_events:\n((?:  - .*\n)+)/.exec(a)?.[1] ?? "").matchAll(/- (.*)/g)].map((m) => m[1]), skin = {};
  for (const b of s.split(/\n  - m_guid: /).slice(1)) skin[b.slice(0, 36)] = { ...pic(b), inherit: /inheritPivot: 1/.test(b) };
  const blocks = a.split(/\n  - m_guid: /).slice(1), names = {}, clips = (out[part] = {});
  const nameOf = (b) => { const f = guid[/ texture: \{fileID: \d+, guid: (\w+)/.exec(b)?.[1]]; return f.replace(/^coreBossPhase1_[a-z]+_/, "").replace(/\.png$/, ""); };
  for (const b of blocks) names[b.slice(0, 36)] = nameOf(b);
  for (const b of blocks) {
    const g = b.slice(0, 36), one = pic(b), two = skin[g], next = names[/ExitAnimationGuid: ([\w-]+)/i.exec(b)?.[1]] ?? names[/ExitAnimationGuid:\s+(?:m_\w+: )?([\w-]+)/i.exec(b)?.[1]];
    const holds = [...b.matchAll(/holdFrames: (\d+)\n\s+eventMask: (\d+)/g)], ev = holds.flatMap((h, i) => events.filter((_, k) => (+h[2] >> k) & 1).map((n) => [i, n]));
    const p2 = two?.f ? { f: two.f, e: two.e, p: two.inherit ? one.p : two.p } : null;
    clips[names[g]] = { n: +/srcFrameCount: (\d+)/.exec(b)[1], fps: +/fps: (\d+)/.exec(b)[1], ...(/loop: 1/.test(b) ? { loop: 1 } : {}), ...(next ? { next } : {}), hold: holds.map((h) => +h[1]), ...(ev.length ? { ev } : {}), ...(one.f ? { a: one } : {}), ...(p2 ? { b: p2 } : {}) };
    for (const q of [one, p2]) if (q) for (const f of [q.f, q.e]) if (f) files.add(f);
  }
}
fs.writeFileSync(path.join(__dirname, "../src/commanderData.ts"), `// Made by tools/extract-commander.cjs: the Core Commander's pictures and their timing. Don't edit by hand.
export type Look = { f: string; e: string; p: number[] }; // picture, what shines on it, pivot from the bottom left
export type Clip = { n: number; fps: number; loop?: number; next?: string; hold: number[]; ev?: [number, string][]; a?: Look; b?: Look }; // b: in its second form
export type Part = "legs" | "arm" | "body" | "head";
export const CLIPS: Record<Part, Record<string, Clip>> = {
${Object.entries(out).map(([k, v]) => `  ${k}: {\n${Object.entries(v).map(([n, c]) => `    ${n}: ${JSON.stringify(c)},`).join("\n")}\n  },`).join("\n")}
};
export const COMMANDER_FILES: string[] = ${JSON.stringify([...files, ...MORE])};
`);
console.log(files.size, "pictures,", Object.entries(out).map(([k, v]) => k + " " + Object.keys(v).length).join(", "));
