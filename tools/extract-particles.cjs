// Reads the game's particle effects ("puffs") from your own Core Keeper export and writes
// src/particlesData.json (numbers and file names only; no game files are copied). Usage:
//   node tools/extract-particles.cjs <path to ExportedProject/Assets>
// For every PuffID [decompiled: Pug.Base/PuffID.cs] whose prefab is in Resources/puffs
// [decompiled: EffectsManager.TryGetPuff loads Resources.Load("Puffs/<name>")]: each ParticleSystem in
// the prefab with its transform, and the modules the simulator in src/particles.ts understands
// (main, emission, shape, velocity / limit velocity / force over lifetime, colour, size, rotation,
// texture sheet, collision) plus its renderer (render mode, material's texture and blending).
// Also every entity's TileEffectAuthoring.destroyPuffs (the puffs a tile plays when it breaks).
const fs = require("fs"), path = require("path");
const Y = require("./unity-yaml.cjs");
const A = process.argv[2];
if (!A || !fs.existsSync(path.join(A, "GameObject"))) { console.error("usage: node tools/extract-particles.cjs <ExportedProject/Assets>"); process.exit(1); }
const DEC = process.argv[3] || path.join(A, "../../Decompiled");
const OUT = path.join(__dirname, "../src/particlesData.json");

// guid -> file
const guid = {};
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith(".meta")) { const g = /guid: (\w+)/.exec(fs.readFileSync(p, "utf8").slice(0, 300)); if (g) guid[g[1]] = p.slice(0, -5); } } };
walk(A);

// PuffID enum (name per number)
const puffIds = [];
{
  let i = 0;
  for (const l of fs.readFileSync(path.join(DEC, "Pug.Base/PuffID.cs"), "utf8").split("\n")) {
    const m = /^\s+(\w+)(?:\s*=\s*(-?\d+))?,?\s*$/.exec(l);
    if (!m) continue;
    if (m[2]) i = +m[2];
    puffIds[i++] = m[1];
  }
}

const r4 = (x) => Math.round(x * 1e4) / 1e4;
// MinMaxCurve -> number (constant) or [mode, scalar, minScalar, maxKeys, minKeys]; keys flat (t, v, inSlope, outSlope)
const keys = (c) => (c && c.m_Curve ? c.m_Curve.flatMap((k) => [r4(k.time), r4(k.value), r4(+k.inSlope || 0), r4(+k.outSlope || 0)]) : []);
function curve(c) {
  if (c == null) return 0;
  if (typeof c === "number") return c;
  const m = c.minMaxState;
  if (m === 0) return r4(c.scalar);
  if (m === 3) return [3, r4(c.scalar), r4(c.minScalar)];
  return [m, r4(c.scalar), r4(c.minScalar), keys(c.maxCurve), m === 2 ? keys(c.minCurve) : []];
}
const col = (c) => [r4(c.r), r4(c.g), r4(c.b), r4(c.a)];
function gradKeys(g) {
  const c = [], a = [];
  for (let i = 0; i < g.m_NumColorKeys; i++) c.push(r4(g["ctime" + i] / 65535), ...col(g["key" + i]).slice(0, 3));
  for (let i = 0; i < g.m_NumAlphaKeys; i++) a.push(r4(g["atime" + i] / 65535), r4(g["key" + i].a));
  return { c, a, fixed: g.m_Mode === 1 ? 1 : 0 };
}
// MinMaxGradient: m 0 colour, 1 gradient, 2 two colours, 3 two gradients, 4 random colour (from gradient)
function grad(g) {
  const m = g.minMaxState, o = { m };
  if (m === 0 || m === 2) o.a = col(g.maxColor);
  if (m === 2) o.b = col(g.minColor);
  if (m === 1 || m === 3 || m === 4) o.ga = gradKeys(g.maxGradient);
  if (m === 3) o.gb = gradKeys(g.minGradient);
  return o;
}
const v3 = (v) => [r4(v.x), r4(v.y), r4(v.z)];
// quaternion -> euler degrees (Unity order ZXY)
function euler(q) {
  const { x, y, z, w } = q;
  const sx = 2 * (w * x - y * z);
  const ex = Math.asin(Math.max(-1, Math.min(1, sx)));
  const ey = Math.atan2(2 * (w * y + x * z), 1 - 2 * (x * x + y * y));
  const ez = Math.atan2(2 * (w * z + x * y), 1 - 2 * (x * x + z * z));
  return [ex, ey, ez].map((r) => r4((r * 180) / Math.PI));
}

const textures = new Set();
// a Sprite asset -> [texture file, x, y (from the top), w, h, pivotX, pivotY, pixelsPerUnit]
const pngH = (f) => { const b = fs.readFileSync(f); return b.readUInt32BE(20); };
const spriteCache = new Map();
function sprite(f) {
  if (spriteCache.has(f)) return spriteCache.get(f);
  let out = null;
  const d = Y.parseFile(f).find((x) => x.type === 213);
  const t = d && d.data.m_RD && d.data.m_RD.texture && guid[d.data.m_RD.texture.guid];
  if (t && t.endsWith(".png")) {
    const r = d.data.m_Rect, H = pngH(t);
    textures.add(path.basename(t));
    out = [path.basename(t), r.x, H - r.y - r.height, r.width, r.height, r4(d.data.m_Pivot.x), r4(d.data.m_Pivot.y), d.data.m_PixelsToUnits];
  }
  spriteCache.set(f, out);
  return out;
}

function material(ref) {
  const f = ref && guid[ref.guid];
  if (!f || !f.endsWith(".mat")) return null;
  const mat = Y.parseFile(f).find((d) => d.type === 21);
  if (!mat) return null;
  const d = mat.data;
  const shader = d.m_Shader && guid[d.m_Shader.guid] ? path.basename(guid[d.m_Shader.guid]) : "?";
  let tex = null, tile = [1, 1], off = [0, 0];
  const asList = (x) => (Array.isArray(x) ? x : Object.entries(x || {}).map(([k, v]) => ({ [k]: v })));
  for (const e of asList(d.m_SavedProperties && d.m_SavedProperties.m_TexEnvs)) {
    const k = Object.keys(e)[0];
    if (!["_MainTex", "_BaseMap", "_MainTexture"].includes(k)) continue;
    const t = e[k].m_Texture;
    if (t && t.guid && guid[t.guid]) { tex = path.basename(guid[t.guid]); tile = [e[k].m_Scale.x, e[k].m_Scale.y]; off = [e[k].m_Offset.x, e[k].m_Offset.y]; break; }
  }
  const floats = {}, colors = {};
  for (const e of asList(d.m_SavedProperties && d.m_SavedProperties.m_Floats)) Object.assign(floats, e);
  for (const e of asList(d.m_SavedProperties && d.m_SavedProperties.m_Colors)) { const k = Object.keys(e)[0]; colors[k] = col(e[k]); }

  if (tex) textures.add(tex);
  // additive if the shader or material says so [approximation: from the shader's name / blend factors]
  const add = /add/i.test(shader) || /add/i.test(path.basename(f)) || (floats._DstBlend === 1 && floats._SrcBlend !== 0);
  return { name: path.basename(f, ".mat"), shader, tex, tile, off, blend: add ? "add" : "normal", tint: colors._TintColor || colors._Color || colors._BaseColor || null };
}

function system(ps, tf, rend) {
  const out = {};
  out.dur = ps.lengthInSec; out.loop = ps.looping; out.delay = curve(ps.startDelay); out.sim = ps.simulationSpeed;
  const I = ps.InitialModule;
  out.main = {
    life: curve(I.startLifetime), speed: curve(I.startSpeed), size: curve(I.startSize), rot: curve(I.startRotation),
    color: grad(I.startColor), grav: curve(I.gravityModifier), max: I.maxNumParticles, flipRot: I.randomizeRotationDirection || 0,
  };
  if (I.size3D) out.main.sizeY = curve(I.startSizeY);
  const S = ps.ShapeModule;
  if (S.enabled) out.shape = {
    type: S.type, angle: S.angle, len: S.length, radius: S.radius ? S.radius.value : 1, thick: S.radiusThickness, arc: S.arc ? S.arc.value : 360,
    box: v3(S.boxThickness || { x: 0, y: 0, z: 0 }), pos: v3(S.m_Position), rot: v3(S.m_Rotation), scale: v3(S.m_Scale),
    randDir: S.randomDirectionAmount || 0, sphDir: S.sphericalDirectionAmount || 0, randPos: S.randomPositionAmount || 0, align: S.alignToDirection || 0,
    // a burst spread evenly along the edge, one after another
    spread: S.type === 12 && S.radius && S.radius.mode === 3 ? 1 : undefined,
  };
  const E = ps.EmissionModule;
  if (E.enabled) out.emit = { rate: curve(E.rateOverTime), dist: curve(E.rateOverDistance), bursts: (E.m_Bursts || []).map((b) => [b.time, curve(b.countCurve), b.cycleCount, b.repeatInterval, b.probability ?? 1]) };
  const V = ps.VelocityModule;
  if (V.enabled) out.vel = { x: curve(V.x), y: curve(V.y), z: curve(V.z), world: V.inWorldSpace, orbX: curve(V.orbitalX), orbY: curve(V.orbitalY), orbZ: curve(V.orbitalZ), radial: curve(V.radial), speedMul: curve(V.speedModifier) };
  const C = ps.ClampVelocityModule;
  if (C.enabled) out.limit = { sep: C.separateAxis || 0, mag: curve(C.magnitude), x: curve(C.x), y: curve(C.y), z: curve(C.z), dampen: C.dampen, drag: curve(C.drag), dragSize: C.multiplyDragByParticleSize || 0, dragVel: C.multiplyDragByParticleVelocity || 0, world: C.inWorldSpace };
  const F = ps.ForceModule;
  if (F.enabled) out.force = { x: curve(F.x), y: curve(F.y), z: curve(F.z), world: F.inWorldSpace, rand: F.randomizePerFrame };
  const CO = ps.ColorModule;
  if (CO.enabled) out.colorLife = grad(CO.gradient);
  const SZ = ps.SizeModule;
  if (SZ.enabled) out.sizeLife = SZ.separateAxes ? { x: curve(SZ.curve), y: curve(SZ.y) } : { x: curve(SZ.curve) };
  const R = ps.RotationModule;
  if (R.enabled) out.rotLife = curve(R.curve);
  const U = ps.UVModule;
  if (U.enabled) out.uv = { mode: U.mode || 0, tx: U.tilesX, ty: U.tilesY, anim: U.animationType, row: U.rowIndex || 0, randRow: U.randomRow ?? U.rowMode, frame: curve(U.frameOverTime), start: curve(U.startFrame), cycles: U.cycles, timeMode: U.timeMode || 0, fps: U.fps,
    sprites: (U.sprites || []).map((s) => (s.sprite && guid[s.sprite.guid] ? sprite(guid[s.sprite.guid]) : null)) };
  const CL = ps.CollisionModule;
  if (CL.enabled) out.collide = { type: CL.type, dampen: curve(CL.m_Dampen), bounce: curve(CL.m_Bounce), loss: curve(CL.m_EnergyLossOnCollision), minKill: CL.minKillSpeed, maxKill: CL.maxKillSpeed, radius: CL.radiusScale };
  const NO = ps.NoiseModule;
  const TR = ps.TrailModule;
  // a line drawn behind each particle: for this share of its life, this wide against its size, fading along itself
  if (TR && TR.enabled) out.trail = { life: curve(TR.lifetime), width: curve(TR.widthOverTrail), over: grad(TR.colorOverTrail), fade: grad(TR.colorOverLifetime), own: +TR.inheritParticleColor ? 1 : undefined,
    // one line through all the particles instead of one behind each; the line has a material of its own
    ribbon: +TR.mode === 1 ? 1 : undefined };
  if (out.trail && out.trail.ribbon && rend && (rend.m_Materials || [])[1]) { const m = material(rend.m_Materials[1]); if (m && /emissive|additive/i.test(m.shader)) out.trail.bright = 1; }
  // its particles go along with their source
  if (+ps.moveWithTransform === 0) out.local = 1;
  if (NO.enabled) out.noise = { strength: curve(NO.strength), freq: NO.frequency, scroll: curve(NO.scrollSpeed), damp: +NO.damping ? 1 : undefined };
  // the systems its particles set off: which one (its id for now), when (0 born, 1 hits something, 2 dies), what is handed on, how likely
  const SU = ps.SubModule;
  if (SU && SU.enabled) { const l = (SU.subEmitters || []).filter((s) => s.emitter && +s.emitter.fileID).map((s) => [Number(s.emitter.fileID), s.type, s.properties, s.emitProbability ?? 1]); if (l.length) out.subs = l; }
  if (tf) out.tf = { pos: v3(tf.m_LocalPosition), rot: euler(tf.m_LocalRotation), scale: v3(tf.m_LocalScale) };
  if (rend) {
    const mat = material((rend.m_Materials || [])[0]);
    out.render = { mode: rend.m_RenderMode, order: rend.m_SortingOrder, fudge: rend.m_SortingFudge, maxSize: rend.m_MaxParticleSize, minSize: rend.m_MinParticleSize, pivot: v3(rend.m_Pivot), flip: v3(rend.m_Flip || { x: 0, y: 0, z: 0 }), stretch: [rend.m_LengthScale, rend.m_VelocityScale], align: rend.m_RenderAlignment, mat };
    if (rend.m_Enabled === 0) out.render.off = 1;
    // mesh particles: Unity's built-in sphere (diameter 1) or a mesh asset's bounds (half extents)
    if (rend.m_RenderMode === 4 && rend.m_Mesh) {
      if (rend.m_Mesh.fileID === 10207) out.render.mesh = [0.5, 0.5, 0.5];
      else if (rend.m_Mesh.guid && guid[rend.m_Mesh.guid]) {
        const md = Y.parseFile(guid[rend.m_Mesh.guid]).find((d) => d.type === 43);
        const e = md && md.data.m_LocalAABB && md.data.m_LocalAABB.m_Extent;
        if (e) out.render.mesh = v3(e);
      }
    }
  }
  return out;
}

function prefabSystems(file, from) {
  const docs = Y.parseFile(file);
  const byId = new Map(docs.map((d) => [d.id, d]));
  const comps = new Map(); // go -> docs
  for (const d of docs) { const g = d.data && d.data.m_GameObject && d.data.m_GameObject.fileID; if (g) { if (!comps.has(String(g))) comps.set(String(g), []); comps.get(String(g)).push(d); } }
  const res = [], indexOf = new Map(); // a ParticleSystem's id (rounded, as the reader gives them where they are pointed to) -> its place in res
  // walk from the root transform so parents come before children
  const tfs = docs.filter((d) => d.type === 4);
  // from: start at the GameObject of that name (an effect inside a creature's prefab) as if it were the root
  const nameOf = (d) => { const g = byId.get(String(d.data.m_GameObject.fileID)); return g && g.data.m_Name; };
  // ("A/B": the B somewhere under the A, where a prefab has several of that name)
  const [over, under] = from && from.includes("//") ? from.split("//") : [null, from];
  const inside = (d) => { for (let q = d; q; q = q.data.m_Father && byId.get(String(q.data.m_Father.fileID))) if (nameOf(q) === over) return true; return false; };
  const root = from ? tfs.find((d) => nameOf(d) === under && (!over || inside(d)))
    : tfs.find((d) => !d.data.m_Father || !d.data.m_Father.fileID);
  const visit = (t, parent) => {
    const go = String(t.data.m_GameObject.fileID);
    const goDoc = byId.get(go);
    if (goDoc && goDoc.data.m_IsActive === 0 && t !== root) return; // (the one asked for is switched on by its own code)
    const ps = (comps.get(go) || []).find((d) => d.type === 198);
    const rend = (comps.get(go) || []).find((d) => d.type === 199);
    let idx = parent;
    if (ps) { const s = system(ps.data, t === root ? null : t.data, rend && rend.data); if ((comps.get(go) || []).some((d) => d.type === 114 && d.data.m_Script && +d.data.m_Script.fileID === -781645029)) delete s.local; // (that one is ParticleWorldSimulationSpace: they stay where they are)
      s.name = goDoc ? goDoc.data.m_Name : "?"; s.parent = parent; idx = res.length; indexOf.set(Number(ps.id), idx); res.push(s); }
    for (const c of t.data.m_Children || []) { const ct = byId.get(String(c.fileID)); if (ct) visit(ct, idx); }
  };
  if (root) visit(root, -1);
  for (const s of res) if (s.subs) { s.subs = s.subs.filter((e) => indexOf.has(e[0])).map((e) => [indexOf.get(e[0]), ...e.slice(1)]); if (!s.subs.length) delete s.subs; }
  return res;
}

const puffDir = path.join(A, "Resources/puffs");
const files = new Map(fs.readdirSync(puffDir).filter((f) => f.endsWith(".prefab")).map((f) => [f.slice(0, -7).toLowerCase(), path.join(puffDir, f)]));
const puffs = {};
let n = 0;
for (const name of puffIds) {
  if (!name || name.startsWith("__")) continue;
  const f = files.get(name.toLowerCase());
  if (!f) continue;
  try { puffs[name] = prefabSystems(f); n++; } catch (e) { console.warn("skip", name, e.message); }
}

// effects that live inside a creature's prefab and are played by its own code, keyed "<Prefab>/<GameObject>"
// [decompiled: SlimeBoss.AE_LandingEffect plays landingExplosion: the GameObject "Explosion"]
// [decompiled: RoofingToolEffect plays openRoofHoleEffect or closeRoofHoleEffect]
for (const [pf, go] of [["SlimeBoss", "Explosion"], ["RoofingToolEffect", "OpenRoofEffect"], ["RoofingToolEffect", "CloseRoofEffect"],
  // the smoke and embers of a working station [decompiled: Furnace.SetActiveState plays its ParticleSystems]
  ["Furnace", "ParticleSystems"], ["GlassSmelter", "ParticleSystems"], ["SmelterKiln", "ParticleSystems"], ["CookingPot", "ParticleSystems"],
  // a shoal's fish, ripples and glints, one set for each kind of water [decompiled: FishShoal.SetFishTypeActive]
  ["FishShoal", "NormalFish"], ["FishShoal", "LarvaFish"], ["FishShoal", "MoldFish"],
  // you, coming out of the Core [decompiled: PlayerController.SpawningFromCoreCoroutine]
  ["SpawnEffect", "Particle Systems"],
  ["AmoebaGiantSegment", "Slime trail"], ["AmoebaGiantSegment", "CytoplasmBlobs"],
  ["WayPoint", "RisingParticles"],
  // a go-kart's dust, smoke and brakes [data: GoKart.prefab]
  ["GoKart", "DirtParticles"], ["GoKart", "Smoke"], ["GoKart", "BrakeDust"],
  // a sprinkler's water [decompiled: Sprinkler.ps]
  ["Sprinkler", "waterParticles"],
  // flames on whoever burns, by size [decompiled: ConditionsEffectsHandler.burnEffect]
  ["BurnEffect", "BurnEffect"], ["BurnEffectLarge", "BurnEffectLarge"], ["BurnEffectBoss", "BurnEffectBoss"],
  // the arcane staff's shot, the sun staff's trail, and what flies off the beams of the staffs [data: Player.prefab; decompiled: MagicBeamFX, AcidBeamFX]
  ["ArcaneStaffProjectile", "arrow"], ["SunStaffProjectileTrail", "SunStaffProjectileTrail"],
  ...["AcidBeamFX", "MagicBeamFX", "BugsprayBeamFX"].flatMap((b) => ["StartSystem", "HitParticleSystem", "ContiniousSystem", "EndSystem"].map((g) => ["Player", `${b}//${g}`])),
  // the streaks of a feather's dash [decompiled: PlayerController.SpawnDashEffect]
  ["Player", "DashEffects"],
  // snow falling on you [decompiled: ConditionsEffectsHandler.snowEffect]
  ["SnowEffect", "SnowEffect"],
  // hearts round whoever is in love [decompiled: ConditionsEffectsHandler.loveEffect]
  ["LoveEffect", "LoveEffect"],
  // the glitter on ore in walls [data: tileset_main meshParticlePrefab], and a swarm of fireflies
  ["OreParticles", "OreParticles"], ["Firefly", "Fireflies"],
  // a bomb's burning fuse
  ["BombSparks", "BombSparks"],
  // the dust behind a charging mushroom, brute or robot miner
  ["RunParticles", "RunParticles"], ["RobotChargerRunParticles", "RobotChargerRunParticles"], ["DrillSmoke", "DrillSmoke"], ["DrillSparksWide", "DrillSparksWide"],
  // the circle of light an explosion throws, over its own area [decompiled: Explosion.circleEffect]
  ...["CircleBasic", "CircleOil", "CircleSun", "CircleVoid", "CircleVoid2", "CircleSulfur", "CirclePoison", "CircleStun"].map((g) => ["Explosion", g]), ["LargeExplosion", "circle_area"], ["SmallExplosion", "CircleSmallBasic"], ["SmallExplosion", "CircleSmallVoid2"],
  // the title's floating dust and the Core's sparks [data: Background_TITLE.prefab]
  ["Background_TITLE", "TitleDust"], ["Background_TITLE", "CoreParticles"],
  // the glints around a legendary item on the ground [data: DroppedItem LegendaryBeam Effects]
  ["LegendaryBeamParticles", "Particles"],
  // a flamethrower turret's flames and smoke [decompiled: FlamethrowerFX]
  ["FlamethrowerTurret", "FlamethrowerTurretFX"],
  // fireworks: burning, flying and going off [decompiled: Firework, FireworkBig, FireworkExplosion]
  ["Firework", "Fire"], ["Firework", "Sparks"], ["Firework", "Smoke"], ["FireworkBig", "Fire"], ["FireworkBig", "Sparks"], ["FireworkBig", "Trail"], ["FireworkBig", "TakeOff"],
  ["FireworkExplosion", "FireworkExplosion"],
  // the hydras: coming up, going under, and what they throw [decompiled: HydraBoss, HydraBossStalactiteMortarProjectile, HydraBossLavaMortarProjectile]
  ...["BurrowDirtExplosion", "BurrowWaterExplosion", "BurrowGhostExplosion", "BaseDirtParticles", "BaseGhostParticles", "BurrowDirt", "BurrowWater", "BurrowVoid"].map((g) => ["HydraBoss", g]), ["HydraBossStalactiteMortarProjectile", "Debris"], ["EnemySpawnerPlatform", "SpawnEffect"], ["EnemySpawnerPlatform", "PreSpawnEffect"], ["EventTerminal", "Kill Particles"],
  // Urschleim: what drips off it, its bulbs and its head [decompiled: WallBoss, WallBossBulb, WallBossHead]
  ...["Slime Balls (Attached)", "Smoke", "Rage Particles", "WallBossDyingSlime"].map((g) => ["WallBoss", g]), ...["Bulp Erupt Particles", "Renew Particles"].map((g) => ["WallBossBulb", g]),
  ...["Emerge Particles", "Emerged Particles", "Retract Particles", "DeadThumpParticles"].map((g) => ["WallBossHead", g]),
  // the Core Commander, its orbs and whirlwinds, and the meteor it sleeps in [decompiled: CoreBoss, CoreBossOrb, CrystalMeteor]
  ...["VulnerableCrashParticles", "BackParticles", "PoweredUpParticles", "AnticipationParticles", "ExplosionParticles", "TeleportEffect"].map((g) => ["CoreBoss", g]), ...["CoreOrbDownZap", "VulnerableParticles"].map((g) => ["CoreBossOrb", g]), ["CoreBossWhirlwindProjectile", "Particles"], ["CrystalMeteor", "CrackEffects"], ["CrystalMeteor", "CrystalMeteorPulse"],
  // the void cavelings' powers [decompiled: AffixArcaneBeam, AffixElectricOrb, AffixFireBomb, ConditionsEffectsHandler]
  ...["AffixArcaneOrbLoop", "AffixElectricOrbLoop", ...["ElectricOrb", "ArcaneBeam", "FireBomb"].flatMap((a) => [`AffixConditionEffect${a}`, `AffixConditionActiveEffect${a}`])].map((a) => [a, a]),
  ["AffixArcaneBeam", "HitParticleSystem"], ["MummyMortarProjectile", "Buildup"], ["MummyMortarProjectile", "Hit"], ["AffixFireBomb", "AffixFireExplosionAnticipation"],
  // Azeos' beams [decompiled: BirdBossBeam]
  ["BirdBossBeam", "BeamProjectileAnticipation"], ["BeamProjectileLoop", "BeamProjectileLoop"], ["OctopusBossProjectile", "Particles"], ["FallingRockMortarProjectile", "SpawnDebris"], ["OctopusBoss", "WaterEffects"], ["GiantCicadaBoss", "SandExplosionParticles"], ["GiantCicadaBoss", "SpawnParticles"], ["GiantCicadaBoss", "AttackAnticipation"], ["GiantCicadaBoss", "ClawRelease"], ["CicadaBossBuzzMortarProjectile", "AOERingSuck"], ["CicadaBossBuzzMortarProjectile", "AOERingBlast"], ["ScarabBoss", "SandEffects"], ["ScarabBoss", "SandExplosion"], ["SandExplosion", "SandExplosionParticles"], ["SandExplosionAnticipation", "SandExplosionAnticipation"]]) {
  try { const s = prefabSystems(path.join(A, "GameObject", pf + ".prefab"), go); if (s.length) { puffs[pf + "/" + go] = go === "CrystalMeteorPulse" ? s.filter((q) => q.name !== "ShockWaves") : s; n++; } else console.warn("no systems in", pf, go); }
  catch (e) { console.warn("skip", pf, go, e.message); }
}

// what flies behind shots, thrown things and minions, and what a creature's state shows: every ParticleEffectSpawner's effect in
// those prefabs [decompiled: ParticleEffectSpawner; ConditionsEffectsHandler]
{
  const dir = path.join(A, "Data/ParticleEffectDataBlock"), blocks = {}, want = new Set(["PoisonEffect", "SlimeSlowdownEffect", "ColdSlowdownEffect", "RadiationEffect", "HealingEffect", "SlipperyMovementEffect", "CursedEffect"]);
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".asset")) { const m = /\r?\n  m_address:\s+m_low: (-?\d+)/.exec(fs.readFileSync(path.join(dir, f), "utf8")); if (m) blocks[m[1]] = f.slice(0, -6); }
  for (const f of fs.readdirSync(path.join(A, "GameObject"))) if (/(Projectile\w*|^Minion\w+|^BatMinion)\.prefab$/.test(f))
    for (const m of fs.readFileSync(path.join(A, "GameObject", f), "utf8").matchAll(/particleRef:\s+m_address:\s+m_low: (-?\d+)/g)) if (blocks[m[1]]) want.add(blocks[m[1]]);
  for (const b of [...want].sort()) {
    if (puffs[b + "/" + b]) continue;
    try { const s = prefabSystems(path.join(A, "GameObject", b + ".prefab")); if (s.length) { puffs[b + "/" + b] = s; n++; } } catch (e) { console.warn("skip", b, e.message); }
  }
}

// TileEffectAuthoring.destroyPuffs per entity prefab (entity name -> [puffId, count, rx, ry, rz][])
const tilePuffs = {};
const tileScript = Object.entries(guid).find(([, p]) => /TileEffectAuthoring\.cs$/.test(p));
for (const f of fs.readdirSync(path.join(A, "GameObject"))) {
  if (!f.endsWith(".prefab")) continue;
  const txt = fs.readFileSync(path.join(A, "GameObject", f), "utf8");
  if (!txt.includes("destroyPuffs:")) continue;
  for (const d of Y.parseDocs(txt)) if (d.type === 114 && d.data.destroyPuffs) {
    tilePuffs[f.slice(0, -7)] = d.data.destroyPuffs.map((p) => [p.puff, p.particleCount, ...v3(p.relativePosition)]);
  }
}
void tileScript;

// EntityMonoBehaviour.particleOptions.particlesToSpawn of every object's graphical prefab
// [decompiled: EntityMonoBehaviour.PlayParticleEffect; TriggerEvent 0 OnDeath, 1 OnSpawn, 2 OnTakeDamage]:
// objectID -> [occasion, puffId, count, x, y, z][] (x, y, z: the position transform's offset from the root)
const gfxByAddr = {};
for (const f of fs.readdirSync(path.join(A, "Data/GraphicalObjectDataBlock"))) {
  if (!f.endsWith(".asset")) continue;
  const t = fs.readFileSync(path.join(A, "Data/GraphicalObjectDataBlock", f), "utf8");
  const m = /\n  m_address:\s*\n\s+m_low: (-?\d+)/.exec(t), g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(t);
  if (m && g && guid[g[1]]) gfxByAddr[m[1]] = guid[g[1]];
}
const objPuffs = {};
// And what an object's own class plays as it breaks or is hurt: PlayPuff calls in OnDeath, and in HandleAnimationTrigger
// under its death (-414722770) and takeDamage (-1533413595) triggers. A call behind any other condition is left out (and said so).
const { unityFileID } = require("../.claude/skills/cavekit-port/scripts/_lib.cjs");
const codeOf = new Map(), clsOf = new Map(); // class -> { base, calls: [occasion, puffId, position, count][], vars }
{
  const bodyAt = (t, re) => { const i = t.search(re); if (i < 0) return null; const o = t.indexOf("{", i); let n = 0, k = o; for (; k < t.length; k++) { if (t[k] === "{") n++; if (t[k] === "}" && !--n) break; } return t.slice(o + 1, k); };
  const args = (s) => { const out = [""]; let n = 0; for (const c of s) { if (c === "(" || c === "[") n++; if (c === ")" || c === "]") n--; if (c === "," && !n) out.push(""); else out[out.length - 1] += c; } return out.map((a) => a.trim()); };
  const idOf = new Map(puffIds.map((n, i) => [n, i]));
  for (const d of fs.readdirSync(DEC)) {
    const dir = path.join(DEC, d);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".cs")) continue;
      const p = path.join(dir, f);
      if (fs.statSync(p).size > 4e5) continue;
      const t = fs.readFileSync(p, "utf8").replace(/\r/g, ""), head = /\nnamespace ([\w.]+)/.exec(t), c = /\bclass (\w+) : (\w+)/.exec(t);
      if (!c || c[1] !== f.slice(0, -3)) continue;
      const cls = { base: c[2], own: false, calls: [], vars: {} };
      for (const [re, trig] of [[/override void OnDeath\(\)/, false], [/override void HandleAnimationTrigger\(/, true]]) {
        const b = bodyAt(t, re);
        if (b === null) continue;
        cls.own = true;
        const st = [];
        let prev = "";
        for (const l0 of b.split("\n")) {
          const l = l0.trim();
          if (l === "{") { st.push(prev); continue; }
          if (l === "}") { st.pop(); continue; }
          const v = /^Vector3 (\w+) = (.*);$/.exec(l), m = /PlayPuff\((.*)\);/.exec(l);
          if (v) cls.vars[v[1]] = v[2];
          if (m) {
            const occ = !trig ? (st.length ? -1 : 0) : st.join() === "if (animID == -414722770)" ? 0 : st.join() === "if (animID == -1533413595)" ? 2 : -1;
            const a = args(m[1]), id = idOf.get(a[0].replace("PuffID.", ""));
            if (occ >= 0 && id !== undefined && (a[2] === undefined || /^\d+$/.test(a[2]))) cls.calls.push([occ, id, a[1], +(a[2] ?? 10)]);
            else cls.left = (cls.left || 0) + 1;
          }
          if (l) prev = l;
        }
      }
      codeOf.set(c[1], cls);
      clsOf.set(unityFileID(head ? head[1] : "", c[1]), c[1]);
    }
  }
}
// where a call plays, from the object's root: a named or numbered place of the prefab, plus what is added to it
function placeOf(expr, cls, data, offset, deep = 0) {
  const o = [0, 0, 0];
  let e = expr;
  for (const m of e.matchAll(/([+-])\s*new Vector3\((-?[\d.]+)f, (-?[\d.]+)f, (-?[\d.]+)f\)/g)) for (let i = 0; i < 3; i++) o[i] += (m[1] === "-" ? -1 : 1) * +m[i + 2];
  for (const m of e.matchAll(/([+-])\s*Vector3\.(up|right|forward|left)(?: \* (-?[\d.]+)f)?/g)) { const n = (m[1] === "-" ? -1 : 1) * +(m[3] ?? 1); if (m[2] === "up") o[1] += n; else if (m[2] === "forward") o[2] += n; else o[0] += m[2] === "left" ? -n : n; }
  const root = /^\(*(?:\(Component\))?(\w+)/.exec(e)?.[1], num = /particleSpawnLocations\[(\d+)\]/.exec(e);
  if (root === "center") { o[1] += 0.5; return o.map(r4); } // [decompiled: EntityMonoBehaviour.center; a wide object's shift to its middle is left out]
  const at = num ? data.particleOptions && (data.particleOptions.particleSpawnLocations || [])[+num[1]] : data[root];
  if (at && at.fileID) { const q = offset(at.fileID); return o.map((v, i) => r4(v + q[i])); }
  if (cls.vars[root] && deep < 4) { const q = placeOf(cls.vars[root], cls, data, offset, deep + 1); return o.map((v, i) => r4(v + q[i])); }
  return o.map(r4);
}
const byCode = new Set();
const gfxCache = new Map();
function gfxPuffs(file) {
  if (gfxCache.has(file)) return gfxCache.get(file);
  let res = null;
  const txt = fs.readFileSync(file, "utf8");
  const scripts = [...txt.matchAll(/m_Script: \{fileID: (-?\d+)/g)].map((m) => clsOf.get(+m[1])).filter(Boolean);
  const callsOf = (name) => { let c = codeOf.get(name), g = 0; while (c && !c.own && g++ < 8) c = codeOf.get(c.base); return c && c.calls.length ? c : null; };
  if (txt.includes("particlesToSpawn:") || scripts.some(callsOf)) {
    const docs = Y.parseDocs(txt), byId = new Map(docs.map((d) => [d.id, d]));
    const offset = (id) => { const o = [0, 0, 0]; let t = byId.get(String(id)); let guard = 0; while (t && t.type === 4 && guard++ < 50) { const p = t.data.m_LocalPosition; o[0] += p.x; o[1] += p.y; o[2] += p.z; const f = t.data.m_Father && t.data.m_Father.fileID; t = f ? byId.get(String(f)) : null; } return o.map(r4); };
    res = [];
    for (const d of docs) for (const s of (d.type === 114 && d.data.particleOptions && d.data.particleOptions.particlesToSpawn) || [])
      for (const p of s.particles || []) res.push([s.spawnOccasion, s.objectID || 0, p.puff, p.particleCount, ...offset(p.positionTransform && p.positionTransform.fileID)]);
    // (the object's own class is on the prefab's root)
    for (const d of docs) if (d.type === 114 && d.data.m_Script) {
      const name = clsOf.get(+d.data.m_Script.fileID), c = name && callsOf(name), tf = c && docs.find((t) => t.type === 4 && String(t.data.m_GameObject.fileID) === String(d.data.m_GameObject.fileID));
      if (!c || !tf || (tf.data.m_Father && tf.data.m_Father.fileID)) continue;
      byCode.add(name);
      for (const [occ, id, where, n] of c.calls) res.push([occ, 0, id, n, ...placeOf(where, c, d.data, offset)]);
    }
    if (!res.length) res = null;
  }
  gfxCache.set(file, res);
  return res;
}
const entFiles = [];
(function rd(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) rd(p); else if (e.name.endsWith(".asset")) entFiles.push(p); } })(path.join(A, "Data/EntityAuthoringDataBlock"));
for (const f of entFiles) {
  const g = /prefab: \{fileID: \d+, guid: ([0-9a-f]{32})/.exec(fs.readFileSync(f, "utf8"));
  const pf = g && guid[g[1]];
  if (!pf || !pf.endsWith(".prefab")) continue;
  const t = fs.readFileSync(pf, "utf8");
  const id = (/\n  objectInfo:\s*\n    objectID: (\d+)/.exec(t) || /objectID: (\d+)/.exec(t) || [])[1];
  const gr = /graphicalRef:\s+m_address:\s+m_low: (-?\d+)/.exec(t);
  const gp = gr && gfxByAddr[gr[1]];
  if (!id || !gp) continue;
  const list = gfxPuffs(gp);
  const mine = list && list.filter((e) => e[1] === 0 || e[1] === +id).map(([occ, , ...rest]) => [occ, ...rest]);
  if (mine && mine.length) objPuffs[id] = mine;
}

// SpriteTempEffect animations [decompiled: SpriteTempEffect.Play / SpriteTempEffectID; data:
// AnimationClip/SpriteTempEffect_<name>.anim]: sprite keys [time, sprite], colour keys per channel
// (time, value; stepped like the clip's tangents), the renderer's m_Enabled keys and the clip length
const tempIds = [], clipOf = {};
{
  const src = fs.readFileSync(path.join(DEC, "Pug.Base/SpriteTempEffectID.cs"), "utf8");
  const body = /enum ID\s*\{([\s\S]*?)\}/.exec(src);
  if (body) for (const m of body[1].matchAll(/(\w+)/g)) tempIds.push(m[1]);
  // the ids are hashes of the clip's name, which can differ from the id's (FootstepOilSplat = "FootstepOil")
  for (const m of src.matchAll(/int (\w+) = Animator\.StringToHash\("(\w+)"\)/g)) clipOf[m[1]] = m[2];
}
const tempSprites = {};
for (const id of new Set([...tempIds, ...Object.keys(clipOf)])) {
  const name = clipOf[id] ?? id.replace(/ID$/, "");
  const f = path.join(A, "AnimationClip", `SpriteTempEffect_${name}.anim`);
  if (!fs.existsSync(f)) continue;
  const clip = Y.parseFile(f).find((d) => d.type === 74);
  if (!clip) continue;
  const c = clip.data, out = { len: (c.m_AnimationClipSettings && c.m_AnimationClipSettings.m_StopTime) || 0, sprites: [], color: {}, enabled: [] };
  for (const pc of c.m_PPtrCurves || []) if (pc.attribute === "m_Sprite")
    for (const k of pc.curve || []) { const s = k.value && guid[k.value.guid] ? sprite(guid[k.value.guid]) : null; if (s) out.sprites.push([r4(k.time), s]); }
  for (const fc of c.m_FloatCurves || []) {
    const keys = ((fc.curve && fc.curve.m_Curve) || []).flatMap((k) => [r4(k.time), r4(k.value)]);
    const ch = /m_Color\.([rgba])/.exec(fc.attribute || "");
    if (ch) out.color[ch[1]] = keys;
    else if (fc.attribute === "m_Enabled") out.enabled = keys;
  }
  if (out.sprites.length) tempSprites[id] = out;
}

fs.writeFileSync(OUT, JSON.stringify({ puffIds, puffs, tilePuffs, objPuffs, tempSprites, textures: [...textures].sort() }));
// the textures are loaded with the other optional files, so their names are needed up front
fs.writeFileSync(path.join(__dirname, "../src/particleTextures.ts"),
  "// written by tools/extract-particles.cjs: the textures the game's particle effects use\nexport const PARTICLE_TEXTURES = " + JSON.stringify([...textures].sort()) + ";\n");
console.log(`${byCode.size} classes' own effects; left out for a condition: ${[...codeOf].filter(([, c]) => c.left).map(([k, c]) => k + " " + c.left).join(", ")}`);
console.log(`${n} puffs, ${Object.keys(tilePuffs).length} tile entities, ${Object.keys(objPuffs).length} objects, ${textures.size} textures -> ${OUT} (${(fs.statSync(OUT).size / 1024) | 0} KB)`);
