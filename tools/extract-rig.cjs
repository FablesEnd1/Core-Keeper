// Reads the joints and movements of a boss made of 3D meshes into src/rigData.ts (names and numbers only; the meshes and
// colour ramps themselves are read from your own export while the game runs).
// node tools/extract-rig.cjs <ExportedProject/Assets>
// [data: the prefab's transforms, MeshFilter / MeshRenderer, its materials, its animation clips' curves]
const fs = require("fs"), path = require("path");
const A = process.argv[2];
const RIGS = { nimruza: { prefab: "GiantCicadaBoss", root: "XScaler", clips: ["Idle", "AttackLeftFar", "AttackLeft", "AttackCenter", "AttackRight", "AttackRightFar", "AttackCenterFar", "Block", "Scream", "Spawn", "Death", "DeadHead", "HeadExplode"].map((c) => [c, "GiantCicadaBoss" + c]) } };
// the hydras: a head and a segment that repeats down the neck; what each neck does is in src/hydraClips.ts
for (const [k, p] of [["nature", "Nature"], ["sea", "Ice"], ["desert", "Lava"], ["void", "Void"]]) {
  RIGS[k + "Head"] = { prefab: p + "HydraHead", root: p + "HydraHead", clips: [], skip: /BiteFX|EyesEmpty/, lids: true };
  RIGS[k + "Seg"] = { prefab: p + "HydraSegment", root: p + "HydraSegment", clips: [] };
}
// S.A.H.A.B.A.R.: a body, and a leg that is there four times; src/sahabar.ts puts them together
RIGS.sahabar = { prefab: "RobotBoss", root: "XScaler", skip: /^(ScanShape|TargetPosition|FinalDeathAnticipation|Particle systems|Explosion_Large|SpeechContainer)$/, keep: /^(MonitorSO|ShouldAnchorPoint)$/, clips: [["Inactive", "inactive"], ["GetUp", "firstGetUp"], ["Stand", "standing_idle"], ["Rockets", "ShotRockets"], ["Fall", "walk_fallToGround"], ["BackUp", "walk_getBackUp"], ["Death", "death"]].map(([c, f]) => [c, "RobotBoss_" + f]) };
RIGS.sahabarLeg = { prefab: "RobotBossLeg", root: "XScaler", skip: /^(BrokenParticles|SandExplosionParticles|robotBoss_thigh|WaterSimSphere|ConditionEffects)$/, keep: /^pointTightEnd$/, clips: [] };
// Urschleim: a lump that is there eleven times with another between each two, a bulb on three of them, and a neck of four
// pieces with a head, laid along four points; src/urschleim.ts puts them together
RIGS.wallBody = { prefab: "WallBoss", root: "XScaler", clips: [] };
RIGS.wallBulb = { prefab: "WallBossBulb", root: "XScaler", clips: [] };
RIGS.wallNeck = { prefab: "WallBossHead_Segment", root: "WallBossHead_Segment", clips: [] };
RIGS.wallHead = { prefab: "WallBossHead_EndSegment", root: "WallBossHead_EndSegment", clips: [] };
RIGS.wallPath = { prefab: "WallBossHead", root: "XScaler", keep: /^ControlPoint\d$/, clips: [["Idle", "WallBossIdle"], ["Die", "WallBossDie"], ["Dead", "WallBossDead"]] };
// the Core Commander's three orbs (the rest of it is flat pictures)
RIGS.coreOrb = { prefab: "CoreBossOrb", root: "XZScale", skip: /^ConditionEffects/, clips: [["Idle", "CoreBossOrbIdle"], ["Down", "CoreBossOrbDisable"], ["Off", "CoreBossOrbDisabledLoop"], ["Up", "CoreBossOrbRecover"]] };
// the Colossal Amoeba: a head, a body and a tail; src/amoeba.ts lays them out
RIGS.amoeba = { prefab: "AmoebaGiantSegment", root: "AmoebaGiantSegment", skip: /^(AmoebaGiantHead|WaterSimSphere|ConditionEffectsLarge)$/, clips: [] };
const guid = {};
for (const d of ["Mesh", "Material", "Texture2D"]) for (const f of fs.readdirSync(path.join(A, d))) if (f.endsWith(".meta")) {
  const g = /guid: ([0-9a-f]{32})/.exec(fs.readFileSync(path.join(A, d, f), "utf8")); if (g) guid[g[1]] = f.slice(0, -5);
}
const r = (n) => { const v = +n; return Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : 0; };
const vec = (s) => [...s.matchAll(/[xyzw]: ([^,}\s]+)/g)].map((m) => r(m[1]));
const files = new Set(), out = {};
for (const [id, R] of Object.entries(RIGS)) {
  const t = fs.readFileSync(path.join(A, "GameObject", R.prefab + ".prefab"), "utf8").replace(/\r/g, "");
  const go = {}, tf = {};
  for (const doc of t.split(/^--- /m)) {
    const h = /^!u!(\d+) &(\d+)/.exec(doc); if (!h) continue;
    const g = /m_GameObject: \{fileID: (\d+)\}/.exec(doc)?.[1];
    if (h[1] === "1") (go[h[2]] ??= {}).name = /m_Name: (.*)/.exec(doc)[1].replace(/^'|'$/g, "").trim();
    else if (h[1] === "4" && /m_LocalRotation/.test(doc)) tf[h[2]] = { go: g, rot: vec(/m_LocalRotation: (.*)/.exec(doc)[1]), pos: vec(/m_LocalPosition: (.*)/.exec(doc)[1]), sc: vec(/m_LocalScale: (.*)/.exec(doc)[1]), up: /m_Father: \{fileID: (\d+)/.exec(doc)[1] };
    else if (h[1] === "33") (go[g] ??= {}).mesh = guid[/m_Mesh: .*guid: (\w+)/.exec(doc)?.[1]];
    else if (h[1] === "137") go[g] = { ...go[g], mesh: guid[/m_Mesh: .*guid: (\w+)/.exec(doc)?.[1]], mats: [...(/m_Materials:\n((?:  - .*\n)+)/.exec(doc)?.[1] ?? "").matchAll(/guid: (\w+)/g)].map((m) => guid[m[1]]) };
    else if (h[1] === "23") Object.assign((go[g] ??= {}), { off: /m_Enabled: 0/.test(doc) || /m_CastShadows: 3/.test(doc), mats: [...(/m_Materials:\n((?:  - .*\n)+)/.exec(doc)?.[1] ?? "").matchAll(/guid: (\w+)/g)].map((m) => guid[m[1]]) });
  }
  const pathOf = (k) => { const x = tf[k]; if (!x || x.up === "0") return ""; const p = pathOf(x.up); return (p ? p + "/" : "") + go[x.go].name; };
  const inside = (k) => { for (let c = k; tf[c]; c = tf[c].up) if (go[tf[c].go].name === R.root) return true; return false; };
  const keys = Object.keys(tf).filter(inside), depth = (k) => (tf[k] ? 1 + depth(tf[k].up) : 0);
  keys.sort((a, b) => depth(a) - depth(b));
  const cutOff = (k) => { for (let c = k; tf[c]; c = tf[c].up) if (R.skip?.test(go[tf[c].go].name)) return true; return false; };
  const mats = {}, used = keys.filter((k) => { // joints with something drawn below them
    if (cutOff(k)) return false;
    const drawn = (q) => { const g = go[tf[q].go]; if (R.skip?.test(g.name)) return false; return R.keep?.test(g.name) || (g.mesh && !g.off && !/Shadow/.test(g.name)) || keys.some((c) => tf[c].up === q && drawn(c)); };
    return drawn(k);
  });
  const nodes = used.map((k) => {
    const g = go[tf[k].go], n = { n: g.name, up: used.indexOf(tf[k].up), pos: tf[k].pos, rot: tf[k].rot, sc: tf[k].sc };
    if (g.mesh && !g.off && !/Shadow/.test(g.name)) { n.mesh = g.mesh; n.mats = g.mats.map((m) => m.replace(/\.mat$/, "")); files.add(g.mesh); for (const m of n.mats) mats[m] ??= null; }
    return n;
  });
  for (const m of Object.keys(mats)) {
    const x = fs.readFileSync(path.join(A, "Material", m + ".mat"), "utf8"), f = (n) => r(new RegExp(`- ${n}: (\\S+)`).exec(x)?.[1] ?? /./.exec("0")[0]) || r(new RegExp(`      ${n}: (\\S+)`).exec(x)?.[1]);
    const T = (n) => guid[new RegExp(`${n}:\\s+m_Texture: \\{fileID: \\d+, guid: (\\w+)`).exec(x)?.[1]];
    mats[m] = { ramp: T("_ShadingProfile"), glow: T("_EmissiveProfile"), offset: f("_ShadingOffset"), exp: f("_ShadingExponent"), occ: f("_Occlusion"), occExp: f("_OcclusionExponent"), bright: f("_EmissiveExponent") };
    // metal that takes its colour from a picture of a lit ball, and parts that only shine
    const cap = T("_MatCapTex"); if (cap) mats[m] = { ...mats[m], cap }; else if (/Emissive/.test(m) && id.startsWith("sahabar")) mats[m] = { ...mats[m], shine: 1 };
    // a picture that floats inside the slime
    const inner = T("_InnerSprite"); if (inner && id === "amoeba") mats[m].inner = inner;
    for (const k of ["ramp", "glow", "cap", "inner"]) if (mats[m][k]) files.add(mats[m][k]);
  }
  const byPath = Object.fromEntries(used.map((k, i) => [pathOf(k), i])), clips = {};
  for (const [name, file] of R.clips) {
    const c = fs.readFileSync(path.join(A, "AnimationClip", file + ".anim"), "utf8").replace(/\r/g, ""), curves = [], on = [];
    const sec = (n) => new RegExp(`^  ${n}:\\n([\\s\\S]*?)(?=^  m_)`, "m").exec(c)?.[1] ?? "";
    for (const [n, kind] of [["m_RotationCurves", "q"], ["m_EulerCurves", "e"], ["m_PositionCurves", "p"], ["m_ScaleCurves", "s"]])
      for (const cv of sec(n).split(/^  - /m).slice(1)) {
        const node = byPath[/^    path: (.*)$/m.exec(cv)?.[1].trim()]; if (node === undefined) continue;
        const ks = [...cv.matchAll(/time: (\S+)\n\s+value: (\{.*\})\n\s+inSlope: (\{.*\})\n\s+outSlope: (\{.*\})/g)].map((m) => [r(m[1]), ...vec(m[2]), ...vec(m[3]), ...vec(m[4])]);
        // a joint that stays put needs one key
        const w = kind === "q" ? 4 : 3, still = ks.every((k) => k.slice(1).every((v, i) => (i < w ? v === ks[0][1 + i] : v === 0)));
        curves.push({ node, kind, keys: still ? [ks[0].slice(0, 1 + w)] : ks });
      }
    for (const cv of sec("m_FloatCurves").split(/^  - /m).slice(1)) {
      const a = /^    attribute: (.*)$/m.exec(cv)?.[1].trim(), node = byPath[/^    path: (.*)$/m.exec(cv)?.[1].trim()];
      if (node === undefined || (a !== "m_IsActive" && a !== "m_Enabled")) continue;
      on.push({ node, self: a === "m_Enabled" ? 1 : undefined, keys: [...cv.matchAll(/time: (\S+)\n\s+value: (\S+)/g)].map((m) => [r(m[1]), +m[2]]) });
    }
    clips[name] = { len: r(/m_StopTime: (\S+)/.exec(c)[1]), loop: /m_LoopTime: 1/.test(c) ? 1 : undefined, curves, on: on.length ? on : undefined };
  }
  out[id] = { nodes, mats, clips };
  // how the eyelids and the jaw turn between open and shut [data: HydraBossHeadController eyeLids, jaw]
  if (R.lids) out[id].lids = [...t.matchAll(/transform: \{fileID: (\d+)\}\n\s+openRotation: (\{.*\})\n\s+closedRotation: (\{.*\})/g)].map((m) => ({ node: used.indexOf(m[1]), open: vec(m[2]), shut: vec(m[3]) })).filter((l) => l.node >= 0);
}
const js = `// Made by tools/extract-rig.cjs: the joints and movements of the bosses built from 3D meshes. Don't edit by hand.
export type RigMat = { ramp?: string; glow?: string; offset: number; exp: number; occ: number; occExp: number; bright: number; cap?: string; shine?: number; inner?: string };
export type RigNode = { n: string; up: number; pos: number[]; rot: number[]; sc: number[]; mesh?: string; mats?: string[] };
export type RigClip = { len: number; loop?: number; curves: { node: number; kind: string; keys: number[][] }[]; on?: { node: number; self?: number; keys: number[][] }[] };
export type Rig = { nodes: RigNode[]; mats: Record<string, RigMat>; clips: Record<string, RigClip>; lids?: { node: number; open: number[]; shut: number[] }[] };
export const RIG_FILES: string[] = ${JSON.stringify([...files])};
export const RIGS: Record<string, Rig> = {
${Object.entries(out).map(([k, v]) => `  ${k}: { nodes: ${JSON.stringify(v.nodes)},\n    mats: ${JSON.stringify(v.mats)},\n    clips: {\n${Object.entries(v.clips).map(([c, q]) => `      ${c}: ${JSON.stringify(q)},`).join("\n")}\n    }${v.lids ? `, lids: ${JSON.stringify(v.lids)}` : ""} },`).join("\n")}
};
`;
// The hydras' necks: six points each clip moves, thinned to the keys that matter [data: HydraBoss_*.anim]
{
  const names = ["Bite", "Death", "DeathLoop", "IceBeam", "Idle", "LaserAnticipation", "LaserAnticipationLoop", "LaserAttackEnd", "LaserAttackLoop", "LaserAttackStart", "LavaMortar", "NukeAnticipation", "NukeAnticipationLoop", "Scream1", "VulnerableEnd", "VulnerableLoop", "VulnerableStart"], res = {};
  for (const name of names) {
    const c = fs.readFileSync(path.join(A, "AnimationClip", "HydraBoss_" + name + ".anim"), "utf8").replace(/\r/g, ""), len = +/m_StopTime: (\S+)/.exec(c)[1];
    const sec = (n) => new RegExp(`^  ${n}:\\n([\\s\\S]*?)(?=^  m_)`, "m").exec(c)?.[1] ?? "", pos = [], rot = [];
    for (const [n, to, w] of [["m_PositionCurves", pos, 3], ["m_RotationCurves", rot, 4]]) for (const cv of sec(n).split(/^  - /m).slice(1)) {
      const i = +/ControlPoint(\d)/.exec(/^    path: (.*)$/m.exec(cv)[1])[1], num = (s) => [...s.matchAll(/[xyzw]: ([^,}\s]+)/g)].map((m) => (Number.isFinite(+m[1]) ? +m[1] : 0));
      const ks = [...cv.matchAll(/time: (\S+)\n\s+value: (\{.*\})\n\s+inSlope: (\{.*\})\n\s+outSlope: (\{.*\})/g)].map((m) => ({ t: +m[1], v: num(m[2]), a: num(m[3]), b: num(m[4]) }));
      const at = (t) => {
        if (t <= ks[0].t) return ks[0].v; const z = ks[ks.length - 1]; if (t >= z.t) return z.v;
        let q = 1; while (ks[q].t < t) q++; const p = ks[q - 1], k = ks[q], d = k.t - p.t, u = (t - p.t) / d, u2 = u * u, u3 = u2 * u;
        return p.v.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * p.b[j] + (3 * u2 - 2 * u3) * k.v[j] + (u3 - u2) * d * k.a[j]);
      };
      const N = Math.max(1, Math.round(len * 30)), S = Array.from({ length: N + 1 }, (_, q) => [(q / N) * len, ...at((q / N) * len)]), keep = new Set([0, N]), tol = w === 3 ? 0.02 : 0.012;
      const cut = (a, b) => { let worst = tol, at2 = -1; for (let q = a + 1; q < b; q++) { const u = (q - a) / (b - a); for (let j = 1; j <= w; j++) { const e = Math.abs(S[a][j] + (S[b][j] - S[a][j]) * u - S[q][j]); if (e > worst) { worst = e; at2 = q; } } } if (at2 > 0) { keep.add(at2); cut(a, at2); cut(at2, b); } };
      cut(0, N);
      let K = [...keep].sort((a, b) => a - b).map((q) => S[q].map((v) => Math.round(v * 1e3) / 1e3));
      if (K.length === 2 && K[0].slice(1).every((v, j) => Math.abs(v - K[1][j + 1]) < tol)) K = [K[0]];
      to[i] = K;
    }
    const ev = [...(/^  m_Events:\n([\s\S]*)/m.exec(c)?.[1] ?? "").matchAll(/- time: (\S+)\n\s+functionName: (\w+)/g)].map((m) => [Math.round(+m[1] * 1e3) / 1e3, m[2]]);
    res[name] = { len: Math.round(len * 1e3) / 1e3, pos, rot, ev };
  }
  const s = `// Made by tools/extract-rig.cjs: how the hydras' necks move, as six points along each. Don't edit by hand.
export type NeckClip = { len: number; pos: number[][][]; rot: number[][][]; ev: [number, string][] };
export const NECK_CLIPS: Record<string, NeckClip> = {
${Object.entries(res).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}
};
`;
  fs.writeFileSync(path.join(__dirname, "../src/hydraClips.ts"), s);
  console.log("hydra clips", (s.length / 1024).toFixed(0), "KB");
}
fs.writeFileSync(path.join(__dirname, "../src/rigData.ts"), js);
for (const [k, v] of Object.entries(out)) {
  console.log(k, v.nodes.map((n, i) => `${i}:${n.n}<${n.up}${n.mesh ? "*" : ""}`).join(" "));
  console.log(JSON.stringify(v.mats));
  console.log(Object.entries(v.clips).map(([c, q]) => `${c} ${q.len}s ${q.curves.length}c ${q.curves.reduce((s, x) => s + x.keys.length, 0)}k`).join("; "));
}
console.log((js.length / 1024).toFixed(0), "KB", [...files].join(" "));
// what the vertices carry
for (const f of files) if (f.endsWith(".asset")) {
  const t = fs.readFileSync(path.join(A, "Mesh", f), "utf8"), b = Buffer.from(/_typelessdata: (\w*)/.exec(t)[1], "hex"), n = +/m_VertexCount: (\d+)/.exec(t)[1], st = b.length / n;
  const ch = [...t.matchAll(/- stream: (\d+)\s+offset: (\d+)\s+format: (\d+)\s+dimension: (\d+)/g)].slice(0, 6).map((m) => m.slice(1).join("/")).join(" ");
  const co = +([...t.matchAll(/- stream: \d+\s+offset: (\d+)\s+format: 2\s+dimension: 4/g)][0]?.[1] ?? -1), q = [0, 1, 2, 3].map((c) => { if (co < 0) return "-"; const v = []; for (let i = 0; i < n; i++) v.push(b[i * st + co + c]); v.sort((x, y) => x - y); return [0, 0.25, 0.5, 0.75, 1].map((p) => v[Math.min(n - 1, Math.floor(p * n))]).join(","); });
  console.log(f, n, "stride", st, ch, "| rgba", q.join(" | "));
}
