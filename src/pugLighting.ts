// A WebGL2 port of the game's lighting (PugRP, Core Keeper's own render pipeline).
//
// Everything here follows the game's shaders, which were pulled out of the installed game as DXBC
// bytecode and disassembled (PugRP/Deferred, Hidden/PugRP/IndirectLight, the IndirectLight and Blur
// compute shaders, ColorResolve), driven by the settings on the main camera in
// "Global Objects (Main Manager).prefab". Notes in [brackets] mark what is not exact.
//
// The game lights a 48 x 32 tile area around the camera at 16 texels per tile (indirectLightSize,
// indirectLightResolution 768 x 512). Per frame:
//   1. direct light from every point light (falloff curve x N.L, PugRP.asset settings)
//   2. "radiance" = albedo x (direct light + last frame's irradiance x feedback); alpha 0 marks
//      blockers (anything taller than 0.95 above the floor, i.e. walls)
//   3. two bounces of radiance cascades (RadianceCascades gather, 4 cascades with the first skipped,
//      1 sample per cascade, 4 base rays, input blur 4): radiance -> irradiance; the second bounce
//      uses irradiance x albedo as its radiance and adds its result
//   4. final light = direct + boosted irradiance (indirectLightBoost 0.5, limit 0.05)
//   5. Filmic tonemap (ColorResolve), applied as if the surface were the cave's dirt floor, because
//      our light map multiplies an already drawn scene [approximation]
//
// The output is an sRGB light map (one texel per 1/16 tile) that multiplies the scene.

// a light emitter sprite: a patch that gives off light into the bounce light (centre and half size in tiles, linear colour,
// and how much of the light under it it covers: 1 replaces it, 0 only adds)
export type PugEmitter = { x: number; y: number; hw: number; hh: number; color: [number, number, number]; cover: number };
export const MAX_EMITTERS = 64;
/** A standing sprite for the depth map: its picture (and the part of it shown, in pixels), where it is on the map (tiles,
 *  top-left corner and size), and the row it stands on. */
export type PugSprite = { src: object; image: TexImageSource; sw: number; sh: number; u: number; v: number; uw: number; vh: number; x: number; y: number; w: number; h: number; row: number; flip: boolean; player: boolean };
/** A picture on four corners (north-west, north-east, south-west, south-east; tiles): an object's shadow shape, with k its
 *  type (see LT_TYPES), or a piece of ore, with k the row it stands on. */
export type PugQuad = { src: object; image: TexImageSource; sw: number; sh: number; u: number; v: number; uw: number; vh: number; c: number[]; k: number };
export const TALL = 200; // a tile's alpha when what stands there is two tiles high
export type PugLight = { x: number; y: number; range: number; intensity: number; color: [number, number, number]; height: number };

const TPT = 16; // texels per tile
export const AREA_W = 48, AREA_H = 32; // tiles lit [indirectLightSize]
const MARGIN = 10; // extra tiles around the area so walls just outside still cast shadows
export const TILES_W = AREA_W + 2 * MARGIN, TILES_H = AREA_H + 2 * MARGIN;
const W = AREA_W * TPT, H = AREA_H * TPT;
const MAX_LIGHTS = 64;
// raw light output covers 0..LIGHT_RANGE (sqrt-encoded in 8 bits); decode: v^2 * LIGHT_RANGE
export const LIGHT_RANGE = 4;

// main camera settings [Global Objects (Main Manager).prefab]
const BOUNCES = 2; // indirectLightBounceCount
const FEEDBACK = 1 / Math.pow(2, BOUNCES - 0.5); // indirectLightFeedback 1 / 2^(bounces - 0.5)
// [decompiled CameraManager.UpdateLightQuality] overridden at runtime for every quality level:
// radiance cascades 4, skip passes 1, input blur 4; light quality "high" (the default) = 2 bounces
const CASCADES = 4;
const INPUT_BLUR = 4;
const UPSCALING = 10; // indirectLightUpscaling
const BOOST_POW = 0.5; // max(0.001, 1 - indirectLightBoost)
const BOOST_LIMIT = 0.05; // indirectLightBoostLimit

// SSAO, light quality defaults [CameraManager.UpdateAmbientOcclusionSettings, ssaoQuality 2 (default)]:
// 32 samples, radius 1, directionality 0; from the prefab: bias 0.1, strength 4, colorize 0.5,
// normalize edges, bilateral blur width 2 (1 pass)
const SSAO_SAMPLES = 32;
const SSAO_RADIUS = 1;
const SSAO_BIAS = 0.1;
const SSAO_STRENGTH = 4;
const SSAO_COLORIZE = 0.5;
// [CameraManager.UpdateLightQuality, quality 2] raymarched shadows, quality 0.75, at most 106 steps.
// The normal push-out [decompiled PugRPUtils.GetShadowBias: bias 10 x 2 / 768 x sqrt 2; data: PugRP.asset]
// by light quality, Low to Very high: steps a pixel, most steps, and the most samples of an object shadow (15 + 5 x quality)
// [approximation: Low and Medium in the game look shadows up in a map of 128 or 256 (Raymap); ours take fewer steps]
const LIGHT_QUALITY = [[0.25, 64, 15], [0.5, 86, 20], [0.75, 106, 25], [1, 128, 30]];
const SHADOW_MAX_SAMPLES = 128;
const SHADOW_NORMAL_BIAS = "0.0368";
// [decompiled: PugMapLayer2._BuildMeshSingle, clamp(0.4 * height)] how far a wall top's north edge is
// slid south when the row north of its wall is open (also used by game.ts's wall-top mesh)
const TOP_BACK = "0.4";
// [data: main camera indirectLightNormalBias] a surface reads the bounce light this far out along its normal
const IRR_NORMAL_BIAS = "0.15";

// Object shadows [decompiled LightTracingRenderFeature; Deferred, ENABLE_LT_SHADOWS variant, disassembled]. The shadow
// sprites aren't drawn on the floor: they go into a map of the ground, one channel per type, and each light's ray to a
// surface is dimmed where it passes through a type's layer of air above a shadow shape. So an object darkens the ground
// under it and a little way off, away from each light. At the default objectShadows 2 [PrefsManager]: blur 2, sharpen 0.8
// [data: main camera], at most 25 samples [CameraManager.UpdateLightQuality: 15 + 5 x quality 2].
// [data: PugRP.asset objectShadowChannel0-3: Object, Tall, Short, Soft; ObjectShadowChannel.GetShaderUniforms] the heights
// where each type starts, is full, stops being full and ends; only Tall ones darken sprites too
const LT_TYPES = [[-0.05, 0.05, 0.15, 0.25], [-0.01, 0, 1.5, 1.51], [-0.075, 0, 0.075, 0.15], [-0.1, 0, 0, 0.5]];
const ltv = (i: number) => `vec4(${LT_TYPES.map((t) => t[i].toFixed(4)).join(", ")})`;
const LT_BLUR = 2, LT_SHARPEN = 0.8, LT_MAX_SAMPLES = 30;

// UnityEngine.Random (xorshift128, InitState seeds with the 1812433253 recurrence; value = 23 low bits)
function unityRandom(seed: number) {
  let x = seed >>> 0;
  let y = (Math.imul(x, 1812433253) + 1) >>> 0;
  let z = (Math.imul(y, 1812433253) + 1) >>> 0;
  let w = (Math.imul(z, 1812433253) + 1) >>> 0;
  return () => {
    const t = (x ^ (x << 11)) >>> 0;
    x = y; y = z; z = w;
    w = (w ^ (w >>> 19) ^ t ^ (t >>> 8)) >>> 0;
    return (w & 0x7fffff) / 8388607;
  };
}
// [ScreenSpaceAmbientOcclusionRenderFeature.InitializeDistributions] hemisphere kernel: random
// direction (z up), slerped toward +z by the bias, scaled by lerp(0.1, 1, ((i + 0.5) / n)^2)
function ssaoKernel(n: number, bias: number): Float32Array {
  const rnd = unityRandom(0);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let vx = rnd() * 2 - 1, vy = rnd() * 2 - 1, vz = rnd();
    const l = Math.hypot(vx, vy, vz) || 1;
    vx /= l; vy /= l; vz /= l;
    // Vector3.Slerp(v, forward, bias) for unit vectors
    const th = Math.acos(Math.max(-1, Math.min(1, vz)));
    let rx = vx, ry = vy, rz = vz;
    if (th > 1e-6) {
      const a = Math.sin((1 - bias) * th) / Math.sin(th), b = Math.sin(bias * th) / Math.sin(th);
      rx = a * vx; ry = a * vy; rz = a * vz + b;
    }
    const s = 0.1 + 0.9 * Math.pow((i + 0.5) / n, 2);
    out.set([rx * s, ry * s, rz * s], i * 3);
  }
  return out;
}

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
out vec4 o;
uniform vec3 lq; // the light quality: the shadows' steps a pixel, their most steps, and an object shadow's most samples
`;

const FALLOFF = `
// [data: PugRP.asset lightFalloffCurve] cubic Hermite, keys (0.0025, 1, slope -2.085631), (1, 0, slope -0.031021466)
float falloff(float t){ const float t0 = 0.0025014356; if(t<=t0) return 1.0; if(t>=1.0) return 0.0;
  float dt = 1.0 - t0, s = (t - t0) / dt, s2 = s*s, s3 = s2*s;
  return (2.0*s3 - 3.0*s2 + 1.0) + (s3 - 2.0*s2 + s) * (-2.085631*dt) + (s3 - s2) * (-0.031021466*dt); }`;

// [decompiled: PugMapLayer2._BuildMeshSingle, BACK face: z = north - clamp(0.4 * height)] where
// the row north of a wall is open, the wall's back face leans: at the floor it stands on the
// wall's north edge, at the top 0.4 further south, so the wall is a wedge, matching its top that
// starts 0.4 in. p = (x, height, row), rows grow southward. (Needs solid() defined first.)
const WEDGE = `
bool wedge(vec3 p){ if(p.y < 0.0) return true; if(p.y > 1.0) return false;
  ivec2 t = ivec2(floor(p.x), floor(p.z)); if(!solid(t)) return false;
  return solid(t - ivec2(0, 1)) || p.z - floor(p.z) >= ${TOP_BACK} * p.y; }
// [Deferred, ENABLE_RAYMARCHED_SHADOW, disassembled; decompiled PugRP: _WorldToIndirect, _IndirectBlockerDepthTexture,
// _IndirectBlockerMinZ; data: main camera indirectLightThreshold 0.95] a step of a light's ray is shadowed where it lies
// below what a camera looking straight down sees. The step's height counts as 0.95 at most, just under the walls' tops, so
// a wall stops light at every height, also light passing over it
// The same goes for the hidden boxes of big objects (blk: the top height of what is there, 16 texels per tile as in the game)
uniform sampler2D blk;
float boxTop(vec2 xz){ ivec2 i = ivec2(floor((xz - area0) * ${TPT}.0)); if(i.x<0||i.y<0||i.x>=${W}||i.y>=${H}) return 0.0; return texelFetch(blk, i, 0).r; }
bool blocked(vec3 q){ float y = min(q.y, 0.95); return wedge(vec3(q.x, y, q.z)) || boxTop(q.xz) > y; }

// An object with such a box shows its front, which stands just south of the box: the row of that front at x, for a sprite
// standing at this row, or -1000 [approximation: the sprites' own places in depth aren't known]
float frontOf(float x, float row){ float f = -1000.0;
  for(int k=-4;k<=8;k++) for(int j=-1;j<=1;j++){ float z = row + float(k) / ${TPT}.0; if(boxTop(vec2(x + float(j) * 0.2, z)) > 0.0) f = z + ${1.5 / TPT}; }
  return f; }`;

// 0. the standing sprites' part of the game's depth buffer. Each covered texel holds the row (from the area's top) the
// sprite stands on: r objects and creatures, g the player; b the same for ore on walls. -1000 where there is none. Sprites stand upright, so a point
// (x, height, row) lies behind one when the sprite covers its place on screen, (x, row - height), and stands further south.
const VS_SPRITE = `#version 300 es
in vec2 p; in vec4 uvRect, north, south; in float rowOf; out vec2 uv; flat out float row;
void main(){ row = rowOf; uv = uvRect.xy + p * uvRect.zw; vec2 q = mix(mix(north.xy, north.zw, p.x), mix(south.xy, south.zw, p.x), p.y); gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }`;
const FS_SPRITE = COMMON + `
in vec2 uv; uniform sampler2D img; flat in float row;
void main(){ if(texture(img, uv).a < 0.5) discard; o = vec4(row); }`;
const SPRITE_ROW = `
uniform sampler2D occ;
vec2 spriteRows(vec2 screen){ ivec2 i = ivec2(floor((screen - area0) * ${TPT}.0)); if(i.x<0||i.y<0||i.x>=${W}||i.y>=${H}) return vec2(-1000.0); return texelFetch(occ, i, 0).rg; }
// ore on a wall's top or face, unless something stands in front of it
bool oreAt(ivec2 i){ vec3 r = texelFetch(occ, i, 0).rgb; return r.b > -999.0 && r.b >= max(r.r, r.g); }`;

// 0b. the shadow map's blur [PugRPUtils.BlurTexture; the same weights as the light's input blur, without its edge test]
const FS_LTBLUR = COMMON + `
uniform sampler2D src; uniform ivec2 axis;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), hi = ivec2(${W - 1}, ${H - 1}); vec4 s = texelFetch(src, p, 0); float n = 1.0;
  for(int i=1;i<=${LT_BLUR};i++){ float t = 1.0 - float(i) / ${LT_BLUR + 1}.0, k = t*t*(3.0 - 2.0*t);
    s += k * (texelFetch(src, clamp(p - axis*i, ivec2(0), hi), 0) + texelFetch(src, clamp(p + axis*i, ivec2(0), hi), 0)); n += 2.0 * k; }
  o = s / n; }`;

// 0c. the sun [data: Global Objects (Main Manager).prefab > Directional Light: white, 0.85, straight down, culling mask layers 19 and 23
// (CeilingHole); decompiled: PugLight.UpdateDirectional, PugRP.DrawDirectionalLight]. The holes in the roof (tileset layer 2, hidden where a
// wall stands) are drawn into a picture of the ground at 16 texels a tile, which is blurred (directionalTextureBlur 8: sqrt(8) = 2.83 steps of
// WideBlur, blended 0.8 over the sharp one) and which the sun then shines through, onto the ground and into the volumetric grid
// [approximation: a hole is a full white square; the game's picture reaches 40 x 30 tiles, ours the lit area]
export const SUN = 0.85;
const SUN_BLUR = Math.sqrt(8), SUN_BLEND = 0.8;
const FS_SUN = COMMON + `
uniform sampler2D holes;
void main(){ o = vec4(vec3(texelFetch(holes, ivec2(gl_FragCoord.xy) / ${TPT} + ${MARGIN}, 0).r), 1.0); }`;
// how much sun comes down at a place [Deferred directional pass, disassembled]: the picture x smoothstep(0, 1, picture x 10)
const SUN_AT = `
uniform sampler2D sun; uniform int hasSun;
float sunAt(vec2 xz, vec2 a0){ if(hasSun == 0) return 0.0; float s = clamp(texture(sun, (xz - a0) / vec2(${AREA_W}.0, ${AREA_H}.0)).r, 0.0, 1.0); return ${SUN} * s * smoothstep(0.0, 1.0, s * 10.0); }`;

// 1. direct light. Shadows: a light stops at the first wall between it and the texel (the texel's own
// wall doesn't count, so wall faces still catch light), and a wall boxed in on all four sides gets
// none [our line test, not the game's raymarched shadow maps]
const FS_DIRECT = COMMON + `
uniform sampler2D tiles; // r,g,b albedo (sRGB), a: 1 = blocks light
uniform vec2 area0;      // world tile of the area's top-left corner
uniform int nLights;
uniform vec4 lp[${MAX_LIGHTS}]; // x, y, range, intensity
uniform vec4 lc[${MAX_LIGHTS}]; // linear r, g, b, height
bool solid(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; return texelFetch(tiles, i, 0).a > 0.5; }
${FALLOFF}
${WEDGE}
${SPRITE_ROW}
${SUN_AT}
uniform sampler2D lt; // object shadows: 1 = none, per type
// the light's colour map [LightTracingRenderFeature lightTracingTransmittance: camera layer 20 over white]: the glass in
// its colour, per tile (see lightTile in glass.ts). A thick wall's square sits one pixel south [data: layer 50 offset z
// -0.0625]; a thin one is a strip 4 px wide north-south and 3 px wide east-west [data: tileset_Glass_thinWallColorShadow],
// its north edge slid south when nothing joins there [layer 53 skewInTopVertices]
uniform sampler2D glass; uniform int hasGlass;
vec4 glassAt(vec2 q){ ivec2 i = ivec2(floor(q - area0)) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return vec4(0.0); return texelFetch(glass, i, 0); }
vec3 glassTint(vec2 q){
  vec4 g = glassAt(q - vec2(0.0, 0.0625));
  if(g.a > 0.5) return g.rgb;
  g = glassAt(q); int c = int(g.a * 255.0 + 0.5) - 1;
  if(c < 0 || c > 15) return vec3(1.0);
  vec2 p = fract(q); if((c & 8) == 0) p.y = (p.y - 0.4) / 0.6;
  p *= 16.0;
  bool ns = p.x >= 6.0 && p.x < 10.0 && p.y >= ((c & 8) != 0 ? 0.0 : 7.0) && p.y < ((c & 2) != 0 ? 16.0 : 10.0);
  bool ew = p.y >= 7.0 && p.y < 10.0 && p.x >= ((c & 4) != 0 ? 0.0 : 6.0) && p.x < ((c & 1) != 0 ? 16.0 : 10.0);
  return ns || ew ? g.rgb : vec3(1.0); }
vec3 tint; // what objectShadow's march leaves of each colour: the least of every step, whatever the height
// how much light gets past the shadow shapes on its way from the light (from + d) to the surface (from) [ENABLE_LT_SHADOWS loop]
float objectShadow(vec3 from, vec3 d, float jit, bool sprite){
  float n = max(ceil(length(d) * ${TPT}.0), 2.0), off = 0.5;
  if(n > lq.z){ n = lq.z; off = jit; }
  from.z += ${1 / TPT}; // the game starts one pixel nearer the camera
  vec4 s = vec4(1.0); tint = vec3(1.0);
  for(int k=0;k<${LT_MAX_SAMPLES};k++){ if(float(k) >= n) break;
    vec3 q = from + d * (1.0 - (off + float(k)) / n);
    if(hasGlass > 0) tint = min(tint, glassTint(q.xz));
    vec4 m = clamp((texture(lt, (q.xz - area0) / vec2(${AREA_W}.0, ${AREA_H}.0)) - ${(0.499 * LT_SHARPEN).toFixed(5)}) / ${(1 - 0.998 * LT_SHARPEN).toFixed(5)}, 0.0, 1.0);
    m = m*m*(3.0 - 2.0*m);
    vec4 h0 = ${ltv(0)}, h1 = ${ltv(1)}, h2 = ${ltv(2)}, h3 = ${ltv(3)};
    vec4 a = clamp((q.y - h0) / (h1 - h0), 0.0, 1.0), b = clamp((h3 - q.y) / (h3 - h2), 0.0, 1.0);
    s = min(s, 1.0 + a*a*(3.0 - 2.0*a) * b*b*(3.0 - 2.0*b) * (m - 1.0)); }
  return sprite ? s.y : s.x * s.y * s.z * s.w; }
// The march goes from the surface (pushed out along its normal) to the light; see blocked() for the test
void main(){
  vec2 w = area0 + (gl_FragCoord.xy) / ${TPT}.0; // world tile position of this texel's center
  ivec2 own = ivec2(floor(w));
  bool inWall = solid(own);
  // the surface this texel shows, as (x, height, row): floor, a wall's south face, or a wall top.
  // [decompiled: PugMapLayer2._BuildMeshSingle] a wall's top is flat at height 1 with its normal
  // straight up; it covers the floor row north of its wall, but its north edge is slid 0.4 south
  // (skewInTopVertices) whenever that row is open, so the north 0.4 of the row is still floor
  vec3 P, N = vec3(0.0, 1.0, 0.0);
  bool southWall = solid(own + ivec2(0, 1));
  if(!inWall && (!southWall || w.y - float(own.y) < ${TOP_BACK})) P = vec3(w.x, 0.0, w.y);
  else if(inWall && !southWall) { float s = float(own.y + 1); P = vec3(w.x, s - w.y, s); N = vec3(0.0, 0.0, 1.0); }
  else P = vec3(w.x, 1.0, w.y + 1.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 S = P + N * ${SHADOW_NORMAL_BIAS};
  // what a sprite covers is the sprite, not the floor behind it: it keeps the floor's light at that spot
  // [approximation: sprites' own normals aren't known]
  vec2 here = spriteRows(w); bool onSprite = max(here.x, here.y) > -999.0;
  if(here.x > -999.0 && here.x >= here.y){ float f = frontOf(w.x, here.x + area0.y); if(f > -999.0) S = vec3(w.x, max(f - w.y, 0.0), f); }
  // [Deferred, G-buffer normal alpha 0.6667, which Amplify/WallResource writes] ore takes light whichever way it faces: on a
  // top always, on a face more and more up to half its height. Like a sprite it has no object shadows but Tall ones
  bool ore = oreAt(ivec2(gl_FragCoord.xy));
  float facing = ore ? (N.y > 0.707 ? 0.0 : 1.0 - clamp(2.0 * P.y, 0.0, 1.0)) : 1.0;
  vec3 sum = vec3(sunAt(S.xz, area0) * mix(1.0, max(N.y, 0.0), facing)); // [same pass: N.L with the light straight above]
  for(int i=0;i<${MAX_LIGHTS};i++){
    if(i>=nLights) break;
    vec3 L = vec3(lp[i].x, lc[i].w, lp[i].y);
    vec3 d = L - P; float dist = length(d), r = lp[i].z;
    if(dist >= r) continue;
    float ndl = mix(1.0, max(dot(N, d / dist), 0.0), facing);
    if(ndl <= 0.0) continue;
    // [same variant] steps = clamp(ceil(dist * pixelsPerUnit * quality), 8, maxSamples), blue-noise offset
    vec3 sd = L - S; float n = clamp(ceil(length(sd) * ${TPT}.0 * lq.x), 8.0, lq.y);
    float vis = 1.0;
    for(int k=0;k<${SHADOW_MAX_SAMPLES};k++){ if(float(k) >= n) break;
      vec3 q = S + sd * ((float(k) + jit) / n);
      if(blocked(q)){ vis = 0.0; break; } }
    if(vis <= 0.0) continue;
    vis = objectShadow(P, d, jit, onSprite || ore);
    // [PugRP/Deferred light pass] color.linear * intensity * falloff(|d| / range) * saturate(N.L)
    sum += lc[i].rgb * lp[i].w * falloff(dist / r) * ndl * vis * tint;
  }
  o = vec4(sum, 1.0);
}`;

// 1b. the light on wall tops. [Amplify/TopWall pixel shader, disassembled] a top adds its full colour times the game's
// volumetric light (a 3D grid, VolumetricLightRenderFeature) on top of the normal lighting, and the grid's point lights
// have no N.L [Deferred, VOLUMETRIC_INPUT variant]. That is what lights the rims: a torch hangs lower than the tops, so
// the normal light misses them. [data: main camera] 48 x 32 x 10 tiles around height 0, 8 texels per tile, 4 slices, so
// the slices sit at 3.75, 1.25, -1.25 and -3.75 and a top at height 1 reads 0.9 of the one at 1.25 and 0.1 of the one at
// -1.25, which is under the floor and gets no direct light
const VOL_H = "1.25";
const FS_VOL = COMMON + `
uniform sampler2D tiles; uniform vec2 area0; uniform int nLights;
uniform sampler2D lt; uniform vec4 lp[${MAX_LIGHTS}]; uniform vec4 lc[${MAX_LIGHTS}];
bool solid(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; return texelFetch(tiles, i, 0).a > 0.5; }
${FALLOFF}
${WEDGE}
void main(){
  vec2 w = area0 + gl_FragCoord.xy / ${TPT / 2}.0;
  vec3 P = vec3(w.x, ${VOL_H}, w.y), sum = vec3(0.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for(int i=0;i<${MAX_LIGHTS};i++){
    if(i>=nLights) break;
    vec3 d = vec3(lp[i].x, lc[i].w, lp[i].y) - P; float dist = length(d), r = lp[i].z;
    if(dist >= r) continue;
    float n = clamp(ceil(dist * ${TPT}.0 * lq.x), 8.0, lq.y), vis = blocked(P) ? 0.0 : 1.0;
    if(vis <= 0.0) break;
    for(int k=0;k<${SHADOW_MAX_SAMPLES};k++){ if(float(k) >= n) break; vec3 q = P + d * ((float(k) + jit) / n);
      if(blocked(q)){ vis = 0.0; break; }
      // Tall object shadows dim it too, at every height from the floor to 1.5 [see LT_TYPES; one look-up in the march that is there anyway]
      float m = clamp((texture(lt, (q.xz + vec2(0.0, ${1 / TPT}) - area0) / vec2(${AREA_W}.0, ${AREA_H}.0)).g - ${(0.499 * LT_SHARPEN).toFixed(5)}) / ${(1 - 0.998 * LT_SHARPEN).toFixed(5)}, 0.0, 1.0);
      vis = min(vis, m*m*(3.0 - 2.0*m)); }
    sum += lc[i].rgb * lp[i].w * falloff(dist / r) * vis;
  }
  o = vec4(sum, 1.0);
}`;

// 2. radiance input [Deferred, INDIRECT_INPUT variant]: albedo x (direct + feedback x previous
// irradiance); alpha = 1 where the surface is low enough to be open floor, 0 for blockers
const FS_RADIANCE = COMMON + `
uniform sampler2D tiles, direct, prevIrr, blk, tileGlow; uniform vec2 area0; uniform vec2 prevShift; uniform float feedback;
uniform int nEm; uniform vec4 ep[${MAX_EMITTERS}]; uniform vec4 ec[${MAX_EMITTERS}];
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+0.055)/1.055, vec3(2.4)), step(0.04045, c)); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 t = texelFetch(tiles, p / ${TPT} + ${MARGIN}, 0);
  vec3 alb = lin(t.rgb);
  vec2 pp = gl_FragCoord.xy + prevShift;
  vec3 prev = (pp.x < 0.0 || pp.y < 0.0 || pp.x >= ${W}.0 || pp.y >= ${H}.0) ? vec3(0.0) : texelFetch(prevIrr, ivec2(pp), 0).rgb;
  // [data: the emitters' shaders, SpriteObject/StandardCK and Amplify/Additive] emitter sprites are drawn over the lit
  // scene: light x (1 - cover) + their own (a black one darkens its patch)
  vec2 w = area0 + (gl_FragCoord.xy) / ${TPT}.0; vec3 em = alb * (texelFetch(direct, p, 0).rgb + feedback * prev);
  for(int i=0;i<${MAX_EMITTERS};i++){ if(i>=nEm) break; vec2 d = abs(w - ep[i].xy); if(d.x <= ep[i].z && d.y <= ep[i].w) em = em * (1.0 - ec[i].a) + ec[i].rgb; }
  em += texelFetch(tileGlow, p / ${TPT} + ${MARGIN}, 0).rgb; // water and blocks that shine by themselves
  o = vec4(em, t.a > 0.5 || texelFetch(blk, p, 0).r > 0.95 ? 0.0 : 1.0);
}`;

// [IndirectLight compute, Downsample kernel] average of 2 x 2
const FS_DOWN = COMMON + `
uniform sampler2D src;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy) * 2;
  o = 0.25 * (texelFetch(src, p, 0) + texelFetch(src, p + ivec2(0,1), 0) + texelFetch(src, p + ivec2(1,0), 0) + texelFetch(src, p + ivec2(1,1), 0)); }`;

// [Blur compute, PseudoGaussian kernel, bilateral alpha] separable: weight smoothstep(1 - i/(w+1)),
// each side stops spreading across alpha changes (x exp(-100 |a0 - ai|)); reads outside are 0
const FS_BLUR = COMMON + `
uniform sampler2D src; uniform ivec2 axis; uniform float width; uniform ivec2 size;
vec4 at(ivec2 p){ return (p.x<0||p.y<0||p.x>=size.x||p.y>=size.y) ? vec4(0.0) : texelFetch(src, p, 0); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = at(p);
  vec3 sum = c.rgb; float wsum = 1.0; float fa = 1.0, fb = 1.0;
  for(int i=1;i<=64;i++){ if(float(i) > width) break;
    vec4 a = at(p - axis*i), b = at(p + axis*i);
    float t = clamp(1.0 - float(i)/(width+1.0), 0.0, 1.0); float k = t*t*(3.0 - 2.0*t);
    fa *= exp(-100.0 * abs(c.a - a.a)); fb *= exp(-100.0 * abs(c.a - b.a));
    sum += a.rgb * k * fa + b.rgb * k * fb; wsum += k*fa + k*fb; }
  o = vec4(sum / wsum, c.a); }`;

// [IndirectLight compute, RadianceCascade kernel] rays stored side by side: ray z occupies columns
// [z*w, (z+1)*w). One sample per ray at (offset + 0.5) input texels; blockers (1 - a) build up
// occlusion x blockerWeight, and what's behind them is hidden
const FS_CASCADE = COMMON + `
uniform sampler2D src; uniform vec2 inSize; uniform ivec2 outSize; uniform float rays, index, offset, sampleWeight, blockerWeight;
void main(){ ivec2 f = ivec2(gl_FragCoord.xy); int z = f.x / outSize.x; ivec2 xy = ivec2(f.x - z*outSize.x, f.y);
  float j = fract(index*0.5);
  float ang = (float(z) + j) / rays * 6.283185; vec2 dir = vec2(cos(ang), sin(ang));
  vec2 uv = (vec2(xy) + 0.5) / vec2(outSize);
  float occ = 0.0; vec3 rad = vec3(0.0);
  float d = offset + 0.5;
  vec4 s = texture(src, uv + d * dir / inSize);
  occ += (1.0 - s.a) * blockerWeight; float vis = clamp(1.0 - occ, 0.0, 1.0);
  rad += s.rgb * vis;
  o = vec4(rad * sampleWeight, clamp(1.0 - occ, 0.0, 1.0)); }`;

// [RadianceCascadeMerge kernel] add the coarser cascade, seen through this ray's transmittance. The
// coarser cascade has twice the rays; the game reads it with trilinear filtering, two taps per ray
const FS_MERGE = COMMON + `
uniform sampler2D cur, up; uniform ivec2 curSize, upSize; uniform float rays;
vec4 upRay(vec2 uv, int r){ int R = int(rays)*2; r = ((r % R) + R) % R;
  vec2 px = clamp(uv * vec2(upSize), vec2(0.5), vec2(upSize) - 0.5);
  return texture(up, vec2((px.x + float(r*upSize.x)) / float(R*upSize.x), px.y / float(upSize.y))); }
vec4 upAt(vec2 uv, float w){ float c = w * rays * 2.0 - 0.5; float f0 = floor(c); float t = c - f0;
  return mix(upRay(uv, int(f0)), upRay(uv, int(f0)+1), t); }
void main(){ ivec2 f = ivec2(gl_FragCoord.xy); int z = f.x / curSize.x; ivec2 xy = ivec2(f.x - z*curSize.x, f.y);
  vec2 uv = (vec2(xy) + 0.5) / vec2(curSize); float w = (float(z) + 0.5) / rays; float hr = 0.5 / rays;
  vec4 m = upAt(uv, w + hr) + upAt(uv, w - hr);
  vec4 c = texelFetch(cur, f, 0); m *= c.a;
  o = vec4(c.rgb + m.rgb * 0.5, m.a * 0.5); }`;

// [RadianceCascadeFinal kernel] average the rays
const FS_FINAL = COMMON + `
uniform sampler2D src; uniform ivec2 size; uniform int rays;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec4 s = vec4(0.0);
  for(int z=0;z<16;z++){ if(z>=rays) break; s += texelFetch(src, p + ivec2(z*size.x, 0), 0); }
  o = s / float(rays); }`;

// [Hidden/PugRP/IndirectLight, Upscale pass, leak prevention 0] bilinear, nudged toward open space
// along the alpha gradient (x indirectLightUpscaling x 0.3536 input texels)
const FS_UPSCALE = COMMON + `
uniform sampler2D src; uniform vec2 inSize; uniform vec2 outSize; uniform float upscaling;
void main(){ vec2 uv = gl_FragCoord.xy / outSize; vec2 tx = 1.0 / inSize;
  float amm = texture(src, uv - tx*0.5).a, app = texture(src, uv + tx*0.5).a;
  float apm = texture(src, uv + vec2(tx.x, -tx.y)*0.5).a, amp = texture(src, uv + vec2(-tx.x, tx.y)*0.5).a;
  float a = app - amm, b = apm - amp;
  vec2 g = vec2(a + b, a - b) * tx * upscaling * 0.353553;
  vec4 s = texture(src, uv + g);
  o = vec4(s.rgb, clamp(s.a, 0.0, 1.0)); }`;

const FS_ADD = COMMON + `
uniform sampler2D a, b; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); o = texelFetch(a, p, 0) + texelFetch(b, p, 0); }`;

// [NextBounceInput pass] irradiance x albedo, keeping the radiance's blocker alpha
const FS_NEXT = COMMON + `
uniform sampler2D irr, tiles, rad;
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+0.055)/1.055, vec3(2.4)), step(0.04045, c)); }
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec3 alb = lin(texelFetch(tiles, p / ${TPT} + ${MARGIN}, 0).rgb);
  o = vec4(texelFetch(irr, p, 0).rgb * alb, texelFetch(rad, p, 0).a); }`;

// SSAO [SSAO compute, Main kernel]: hemisphere samples around the surface point; a sample counts as
// occluded when the scene seen through it from the camera is in front of it, weighted by
// exp(-depth difference / radius); ao = (1 - occluded / samples)^strength. Our scene is the tile
// grid rebuilt in 3D the way the game's camera sees it: floor at height 0, walls 1 tall whose south
// face fills the wall's own tile on screen, viewed from the south at 45 degrees (PugRP's ortho camera
// with outputSkewAngle 45). [The game reads its depth buffer, which also has sprites in it; per-pixel
// rotation here is a hash instead of the game's blue-noise texture]
const FS_SSAO = COMMON + `
uniform sampler2D tiles; uniform vec2 area0; uniform vec3 kern[${SSAO_SAMPLES}]; uniform float radius, strength;
bool solid(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; return texelFetch(tiles, i, 0).a > 0.5; }
// p = (x, height, row) in tiles; rows grow southward
${WEDGE}
bool occupied(vec3 p){ return wedge(p); }
${SPRITE_ROW}
void main(){
  vec2 w = area0 + gl_FragCoord.xy / ${TPT}.0; ivec2 own = ivec2(floor(w));
  vec3 P, N; float kind;
  if(!solid(own)) { P = vec3(w.x, 0.0, w.y); N = vec3(0.0, 1.0, 0.0); kind = 0.0; }
  else if(!solid(own + ivec2(0, 1))) { float s = float(own.y + 1); P = vec3(w.x, s - w.y, s); N = vec3(0.0, 0.0, 1.0); kind = 1.0; }
  else { o = vec4(1.0, 2.0, 0.0, 1.0); return; }
  vec3 ref = abs(N.y) > 0.7 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 T = normalize(cross(N, ref)), B = cross(N, T);
  float a = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.283185;
  vec3 T2 = T * cos(a) + B * sin(a), B2 = cross(N, T2);
  P += N * 0.002;
  // floor the game's camera can't see (it's behind the wall to its south, where the game shows that
  // wall's top) is drawn as floor in our 2D map; give it the wall top's open sky
  // (the north part of the row isn't covered: the top's north edge is slid back there)
  if(kind == 0.0 && w.y - float(own.y) >= ${TOP_BACK}) for(int j = 1; j <= 8; j++){ if(occupied(P + vec3(0.0, 0.70710678, 0.70710678) * (float(j) / 8.0 * 1.41421356))) { o = vec4(1.0, 0.0, 0.0, 1.0); return; } }
  vec2 here = spriteRows(w); bool onSprite = max(here.x, here.y) > -999.0;
  // PERF: on open floor with no wall in any tile the samples' lines can cross (at most 1 tile out, then 1 more to the south), no line needs following — none could hit
  bool walls = kind != 0.0 || radius > 1.0;
  for(int j = -2; j <= 3 && !walls; j++) walls = solid(own + ivec2(-1, j)) || solid(own + ivec2(0, j)) || solid(own + ivec2(1, j));
  float occl = 0.0, cnt = 0.0;
  for(int i = 0; i < ${SSAO_SAMPLES}; i++){
    vec3 k = kern[i]; vec3 s = P + (k.x * T2 + k.y * B2 + k.z * N) * radius;
    cnt += 1.0;
    // a standing sprite in front of the sample, as deep in front as it stands further south
    float front = -1.0;
    if(!onSprite){ vec2 r = spriteRows(vec2(s.x, s.z - s.y)); float dz = area0.y + max(r.x, r.y) - s.z; if(dz > 0.0 && dz < 100.0) front = dz * 1.41421356; }
    if(s.y >= 1.0){ if(front >= 0.0) occl += exp(-front / radius); continue; }
    // toward the camera: up and south; find the frontmost solid point on that line
    if(!walls && s.y >= 0.001){ if(front >= 0.0) occl += exp(-front / radius); continue; }
    float tmax = (1.0 - s.y) * 1.41421356;
    // PERF: the part of the line at heights 0 to 1 crosses at most 3 rows of one column: read those and the row before them once, and leave the line out when none is solid — occupied() would answer the same at every step
    int row0 = int(floor(s.z + (1.0 - s.y) - 1.01)) - 1, col = int(floor(s.x));
    int rows = (solid(ivec2(col, row0 + 1)) ? 2 : 0) | (solid(ivec2(col, row0 + 2)) ? 4 : 0) | (solid(ivec2(col, row0 + 3)) ? 8 : 0);
    if(rows != 0 || s.y < 0.001){
      if(rows != 0 && solid(ivec2(col, row0))) rows |= 1;
      for(int j = 0; j <= 16; j++){
        float t = tmax * (1.0 - float(j) / 16.0);
        if(t <= front) break;
        vec3 p = s + vec3(0.0, 0.70710678, 0.70710678) * t;
        if(p.y < 0.0){ front = t; break; }
        if(p.y > 1.0) continue;
        int i0 = int(floor(p.z)) - row0;
        if(((rows >> i0) & 1) != 0 && (((rows >> (i0 - 1)) & 1) != 0 || p.z - floor(p.z) >= ${TOP_BACK} * p.y)){ front = t; break; }
      }
    }
    if(front >= 0.0) occl += exp(-front / radius);
  }
  o = vec4(pow(max(1.0 - occl / max(cnt, 1.0), 0.0), strength), kind, 0.0, 1.0);
}`;

// [SSAO compute, Filter kernel; blur width 2, 1 pass] keeps to the same kind of surface
// [the game weighs by depth and normal; ours by surface kind]
const FS_AOBLUR = COMMON + `
uniform sampler2D src; uniform ivec2 axis;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(src, p, 0); float s = c.r, n = 1.0;
  for(int i = -2; i <= 2; i++){ if(i == 0) continue; ivec2 q = p + axis * i;
    if(q.x < 0 || q.y < 0 || q.x >= ${W} || q.y >= ${H}) continue; vec4 d = texelFetch(src, q, 0);
    if(abs(d.g - c.g) < 0.5){ s += d.r; n += 1.0; } }
  o = vec4(s / n, c.g, 0.0, 1.0); }`;

// The bounce light at a texel of its map, read with the game's 4-tap B-spline filter and boosted (see FS_OUT)
const BICUBIC = `
vec3 bicubic(sampler2D t, vec2 px){ vec2 sz = vec2(textureSize(t,0)); vec2 c = px - 0.5; vec2 f0 = floor(c); vec2 f = c - f0;
  vec2 w0 = (1.0/6.0)*(-f*f*f + 3.0*f*f - 3.0*f + 1.0), w1 = (1.0/6.0)*(3.0*f*f*f - 6.0*f*f + 4.0), w2 = (1.0/6.0)*(-3.0*f*f*f + 3.0*f*f + 3.0*f + 1.0), w3 = (1.0/6.0)*f*f*f;
  vec2 g0 = w0 + w1, g1 = w2 + w3; vec2 h0 = w1 / g0 - 1.0, h1 = w3 / g1 + 1.0;
  vec2 p0 = (f0 + h0 + 0.5) / sz, p1 = (f0 + h1 + 0.5) / sz;
  return g0.y * (g0.x * texture(t, vec2(p0.x, p0.y)).rgb + g1.x * texture(t, vec2(p1.x, p0.y)).rgb)
       + g1.y * (g0.x * texture(t, vec2(p0.x, p1.y)).rgb + g1.x * texture(t, vec2(p1.x, p1.y)).rgb); }`;
const BOUNCE = `
vec3 bounce(vec2 px){ vec3 e = max(bicubic(irr, px), 0.0) * irrScale;
  float el = max(dot(e, vec3(0.212673, 0.715152, 0.072175)), 0.0);
  vec3 ep = pow(e, vec3(boostPow)); return max(ep + pow(el, boostLimit) * (e - ep), 0.0); }`;

// 3b. the volumetric grid's bounce light [decompiled: VolumetricLightRenderFeature.ExecuteLate], the same at every height
const FS_VOLIRR = COMMON + `
uniform sampler2D irr; uniform float boostPow, boostLimit, irrScale;
${BICUBIC}
${BOUNCE}
${SUN_AT}
uniform vec2 area0;
void main(){ o = vec4(bounce(gl_FragCoord.xy * 2.0) + sunAt(area0 + gl_FragCoord.xy / ${TPT / 2}.0, area0), 1.0); }`; // (and the sun, which is the same at every height too)
// The grid is then blurred [decompiled: PugRPUtils.WideBlur; data: volumetricLightBlur 1; Shaders/WideBlur, disassembled]:
// 9 taps across, 9 taps down into half the size, nothing from past the edge; reading it back uses the B-spline filter.
// Light reaches about half a tile in over the walls this way, which is what lights their rims
const FS_VOLBLUR = COMMON + `
uniform sampler2D src; uniform vec2 size; uniform ivec2 axis;
void main(){ vec2 uv = gl_FragCoord.xy / size; vec2 px = 1.0 / vec2(textureSize(src, 0)); vec3 s = vec3(0.0);
  float k[5] = float[5](0.227027, 0.194595, 0.121622, 0.054054, 0.016216);
  for(int i=-4;i<=4;i++){ vec2 q = uv + vec2(axis) * float(i) * px;
    if(q.x >= 0.0 && q.y >= 0.0 && q.x <= 1.0 && q.y <= 1.0) s += texture(src, q).rgb * k[abs(i)]; }
  o = vec4(s, 1.0); }`;

const FS_WIDEUP = COMMON + `
uniform sampler2D src; uniform vec2 size;
${BICUBIC}
void main(){ o = vec4(bicubic(src, gl_FragCoord.xy / size * vec2(textureSize(src, 0))), 1.0); }`;
const FS_MIX = COMMON + `
uniform sampler2D a, b; uniform float k;
void main(){ ivec2 p = ivec2(gl_FragCoord.xy); o = vec4(mix(texelFetch(a, p, 0).rgb, texelFetch(b, p, 0).rgb, k), 1.0); }`;

// 4/5. final [Deferred screen pass + ColorResolve Filmic]. The irradiance is read with the same
// 4-tap B-spline filter the game uses, boosted: lerp(E^pow, E, lum(E)^limit), added to the direct
// light, tonemapped as lighting dirt floor, and stored as the sRGB ratio that multiplies the scene
const FS_OUT = COMMON + `
uniform sampler2D direct, irr, ao, tiles, vol, volIrr; uniform vec2 area0, player; uniform float oreSee; uniform float boostPow, boostLimit, irrScale, colorize; uniform int debugView, rawOut;
bool solid(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; return texelFetch(tiles, i, 0).a > 0.5; }
${BICUBIC}
${BOUNCE}
float srgb(float c){ return c <= 0.0031308 ? c*12.92 : 1.055*pow(c, 1.0/2.4) - 0.055; }
${SPRITE_ROW}
// the volumetric light at (x, height, row): the share of the slice at 1.25 (see FS_VOL; the others get no direct light, or
// for the one at 3.75 very little), plus the bounce light, which the grid holds at every height
vec3 volAt(vec3 q){ float w = q.y > ${VOL_H} ? 1.0 - (q.y - ${VOL_H}) / 2.5 : (q.y + ${VOL_H}) / 2.5;
  vec2 px = (q.xz - area0) * ${TPT / 4}.0; return bicubic(vol, px) * w + bicubic(volIrr, px); }
float aces(float x){ return x*(2.51*x + 0.03)/(x*(2.43*x + 0.59) + 0.14); }
const float REF_ALB = ${Math.pow((210 / 255 + 0.055) / 1.055, 2.4)}; const float REF_SRGB = ${210 / 255}; const float REF_LUM = 0.375;
float toMap(float l, float lum){ float x = REF_ALB * l; float a = aces(x); float t = a + (x - a) * exp(-REF_LUM * lum * 3.0); return min(1.0, srgb(max(t, 0.0)) / REF_SRGB); }
// the Great Wall stands two tiles high (its tiles are marked by their alpha, see TALL)
bool tall(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; float a = texelFetch(tiles, i, 0).a; return a > 0.5 && a < 0.9; }
void main(){ ivec2 p = ivec2(gl_FragCoord.x, ${H}.0 - gl_FragCoord.y); // canvas rows run top-down
  // so its top and the upper half of its front show a tile further up than a wall's: they take the light of the tile below
  // [approximation: the light falls on it as on a wall one tile high]
  ivec2 at = ivec2(floor(area0 + (vec2(p) + 0.5) / ${TPT}.0));
  if(tall(at + ivec2(0, 1)) || tall(at + ivec2(0, 2))) p.y = min(p.y + ${TPT}, ${H - 1});
  // [PugRP IndirectLight: the irradiance lives on a top-down world grid (WorldToIndirect) and each
  // pixel reads it at its own world position] a wall's south face stands on the wall's south edge,
  // so it reads the grid there, on the open side (the upscale's leak prevention pushes reads toward
  // open space); our map would otherwise read it inside the wall, where there is none
  vec2 sp = vec2(p) + 0.5;
  ivec2 own = ivec2(floor(area0 + sp / ${TPT}.0));
  vec2 wp = area0 + sp / ${TPT}.0;
  bool topHere = solid(own + ivec2(0, 1)) && (solid(own) || wp.y - float(own.y) >= ${TOP_BACK});
  if(solid(own) && !solid(own + ivec2(0, 1))) sp.y = (float(own.y + 1) + ${IRR_NORMAL_BIAS} - area0.y) * ${TPT}.0;
  // a wall top stands a wall's height up, so one row further south in the world
  else if(topHere) sp.y += ${TPT}.0;
  vec3 e = bounce(sp);
  // [Deferred screen pass, SSAO_ENABLED] ambient occlusion darkens only the indirect light, tinted
  // toward its own color: x ao * (1 - n * colorize) + n * colorize, n = normalize(e)
  vec3 lift = vec3(0.0);
  bool ore = oreAt(p); float matte = 1.0;
  if(ore){
    // [Amplify/WallResource pixel shader, disassembled; data: OreTopAmplify.mat, OreFrontAmplify.mat] ore's own light, as a
    // multiple of its colour: a soft light from the volumetric grid around it (tops only, it goes with how far up the
    // surface faces), a shine (faces only: specularity 0.25, which also takes a quarter off the normal light; stronger
    // toward the player within 2 tiles), and a glow around the player, 2 tiles wide and as many more as your gear gives (VisibleOreDistance)
    bool face = solid(own) && !solid(own + ivec2(0, 1));
    vec3 q = face ? vec3(wp.x, float(own.y + 1) - wp.y, float(own.y + 1)) : vec3(wp.x, 1.0, wp.y + 1.0);
    vec3 toP = vec3(player.x, 0.0, player.y) - q; float d3 = length(toP), d2 = length(toP.xz);
    float near = 0.03 * (1.0 - min(d2 / (2.0 + oreSee), 1.0));
    if(face){
      matte = 0.75;
      float w = clamp(1.0 - 0.5 * d3, 0.0, 1.0); w = w*w*(3.0 - 2.0*w);
      float s = clamp(dot(toP / d3, vec3(0.0, -0.70710678, 0.70710678)), 0.0, 1.0); s *= s; s *= s;
      lift = volAt(q + vec3(0.0, 0.0, 1.0)) * (5.0 + 30.0 * w * s) * 0.25 + near;
    } else {
      vec3 m = max(max(volAt(q + vec3(1.0, 1.0, -1.0)), volAt(q + vec3(-1.0, -1.0, 1.0))), max(volAt(q + vec3(0.0, 0.0, -1.0)), volAt(q + vec3(0.0, 0.0, 1.0))));
      vec3 atPlayer = volAt(vec3(player.x, 0.0, player.y));
      lift = 0.35 * sqrt(m) + atPlayer * (0.1 - 0.05 * min(d2, 2.0)) + near;
    }
  } else if(topHere){
    // the wall top's share of the volumetric light (see FS_VOL): point lights, plus the bounce light once more, which
    // the grid holds at every height
    lift = volAt(vec3(wp.x, 1.0, wp.y + 1.0));
  }
  float occl = texelFetch(ao, p, 0).r; vec3 nn = e * inversesqrt(max(dot(e, e), 1e-12));
  e *= occl * (1.0 - nn * colorize) + nn * colorize;
  vec3 l = (texelFetch(direct, p, 0).rgb + e) * matte + lift;
  if(rawOut == 1){
    // raw linear light for the per-pixel composite (game.ts): albedo x light, then the tonemap on
    // the real color. 8-bit canvas, so stored as sqrt(l / LIGHT_RANGE) to keep precision in the dark
    o = vec4(sqrt(clamp(l / ${LIGHT_RANGE}.0, 0.0, 1.0)), 1.0);
  } else {
    float lum = dot(l, vec3(0.2126, 0.7152, 0.0722));
    o = vec4(toMap(l.r, lum), toMap(l.g, lum), toMap(l.b, lum), 1.0);
  }
  if(debugView == 1) o = vec4(vec3(occl), 1.0); }`;

// Which tiles have light on them, a pixel each: enough for the map [decompiled: MapUpdateSystem REVEAL_THRESHOLD 0.0015, read at the
// tile's own place in the light picture; approximation: direct and bounced light at the tile's middle]
const LIT = 17;
const FS_LIT = COMMON + `
uniform sampler2D direct, irr; uniform vec2 area0, from; uniform float irrScale;
void main(){ ivec2 p = ivec2((floor(gl_FragCoord.xy) + from - area0 + 0.5) * ${TPT}.0);
  if(p.x < 0 || p.y < 0 || p.x >= ${W} || p.y >= ${H}){ o = vec4(0.0); return; }
  vec3 l = texelFetch(direct, p, 0).rgb + texelFetch(irr, p, 0).rgb * irrScale;
  o = vec4(vec3(step(0.0015, dot(l, vec3(0.2126, 0.7152, 0.0722)))), 1.0); }`;

type Tgt = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };

export class PugLighting {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private progs = new Map<string, { p: WebGLProgram; u: Map<string, WebGLUniformLocation | null> }>();
  private tilesTex!: WebGLTexture;
  private glassTex!: WebGLTexture;
  private glowTex!: WebGLTexture;
  private t: Record<string, Tgt> = {};
  private holesTex: WebGLTexture | null = null;
  private sunKey = "";
  private solidPic = (() => { const c = document.createElement("canvas"); c.width = c.height = 1; c.getContext("2d")!.fillRect(0, 0, 1, 1); return c; })(); // one opaque pixel
  private hasHistory = false;
  private kernel = ssaoKernel(SSAO_SAMPLES, SSAO_BIAS);
  private prevArea: [number, number] | null = null;
  readonly ok: boolean;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = W;
    this.canvas.height = H;
    const gl = this.canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
    this.gl = gl as WebGL2RenderingContext;
    this.ok = !!gl && !!gl.getExtension("EXT_color_buffer_float");
    if (!this.ok) { this.tilesTex = null as unknown as WebGLTexture; return; }
    const buf = (this.full = gl!.createBuffer());
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW);
    for (const k of ["tilesTex", "glassTex"] as const) {
      this[k] = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, this[k]);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, TILES_W, TILES_H, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
      this.params(gl!.NEAREST);
    }
    this.glowTex = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, this.glowTex);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA32F, TILES_W, TILES_H, 0, gl!.RGBA, gl!.FLOAT, null);
    this.params(gl!.NEAREST);
    for (const [name, w, h, lin] of [
      ["direct", W, H, false], ["rad", W, H, true], ["irr", W, H, true], ["prev", W, H, true], ["up", W, H, false], ["sum", W, H, true],
      ["fin", W / 2, H / 2, true], ["vol", W / 2, H / 2, true], ["volx", W / 2, H / 2, true], ["voly", W / 4, H / 4, true], ["virr", W / 2, H / 2, true], ["virry", W / 4, H / 4, true], ["occ", W, H, false], ["blk", W, H, false], ["lt", W, H, true], ["lttmp", W, H, false], ["ao", W, H, false], ["aotmp", W, H, false],
    ] as [string, number, number, boolean][]) this.t[name] = this.target(w, h, lin);
    // per cascade k >= 1: input at 1/2^k resolution (+ blur temp), and its rays side by side (4 x 2^(k-1));
    // the merged result of cascade k goes into "m<k>"
    for (let k = 1; k < CASCADES; k++) {
      const w = W >> k, h = H >> k, rays = 4 << (k - 1);
      this.t["in" + k] = this.target(w, h, true);
      this.t["tmp" + k] = this.target(w, h, false);
      this.t["c" + k] = this.target(w * rays, h, true);
      this.t["m" + k] = this.target(w * rays, h, true);
    }
  }

  private params(filter: number) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  private target(w: number, h: number, linear: boolean): Tgt {
    const gl = this.gl;
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    this.params(linear ? gl.LINEAR : gl.NEAREST);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }

  private prog(name: string, fs: string) {
    let e = this.progs.get(name);
    if (e) return e;
    const gl = this.gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + ": " + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ": " + gl.getProgramInfoLog(p));
    e = { p, u: new Map() };
    this.progs.set(name, e);
    return e;
  }

  // draw a full-screen pass into `dst` (null = the canvas)
  private pass(name: string, fs: string, dst: Tgt | null, uni: Record<string, number | number[] | Float32Array | WebGLTexture | { i: number[] }>) {
    const gl = this.gl;
    const e = this.prog(name, fs);
    gl.useProgram(e.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null);
    gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H);
    let unit = 0;
    const loc = (k: string) => {
      if (!e!.u.has(k)) e!.u.set(k, gl.getUniformLocation(e!.p, k));
      return e!.u.get(k)!;
    };
    for (const [k, v] of Object.entries(uni)) {
      const l = loc(k);
      if (l === null) continue;
      if (v instanceof WebGLTexture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, v);
        gl.uniform1i(l, unit++);
      } else if (typeof v === "number") gl.uniform1f(l, v);
      else if (v instanceof Float32Array) {
        if (k === "kern") gl.uniform3fv(l, v); else gl.uniform4fv(l, v);
      }
      else if ("i" in (v as object)) {
        const a = (v as { i: number[] }).i;
        if (a.length === 1) gl.uniform1i(l, a[0]); else gl.uniform2i(l, a[0], a[1]);
      } else {
        const a = v as number[];
        if (a.length === 2) gl.uniform2f(l, a[0], a[1]); else if (a.length === 3) gl.uniform3f(l, a[0], a[1], a[2]); else gl.uniform4f(l, a[0], a[1], a[2], a[3]);
      }
    }
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private full: WebGLBuffer | null = null; // the full-screen triangle
  private spriteTex = new WeakMap<object, WebGLTexture>();
  private spriteProg: { p: WebGLProgram } | null = null;
  private quad: WebGLBuffer | null = null;
  private inst: WebGLBuffer | null = null; // the pictures' places, 13 numbers each: north, south, uvRect, row
  private instData = new Float32Array(13 * 256);
  // draw pictures into a map, each into some of its channels (a bit each, red = 1) as one value
  private drawQuads(d: Tgt, clear: number, list: { q: PugQuad; mask: number; val: number }[], area0: [number, number]) {
    const gl = this.gl;
    if (!this.spriteProg) {
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("sprite depth: " + gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram()!;
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS_SPRITE));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS_SPRITE));
      ["p", "north", "south", "uvRect", "rowOf"].forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("sprite depth: " + gl.getProgramInfoLog(p));
      this.spriteProg = { p };
      this.inst = gl.createBuffer();
      for (let i = 1; i < 5; i++) gl.vertexAttribDivisor(i, 1);
      const full = gl.getParameter(gl.ARRAY_BUFFER_BINDING) as WebGLBuffer;
      this.quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, full);
    }
    const full = gl.getParameter(gl.ARRAY_BUFFER_BINDING) as WebGLBuffer, e = this.spriteProg;
    gl.bindFramebuffer(gl.FRAMEBUFFER, d.fb);
    gl.viewport(0, 0, d.w, d.h);
    gl.clearColor(clear, clear, clear, clear);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(e.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    // PERF: one instanced draw per run of pictures with the same sheet and channels, not one draw and four uniforms each — same numbers (32-bit floats either way), same order, same corners, so the same pixels
    const X = (x: number) => (x - area0[0]) / AREA_W, Y = (y: number) => (y - area0[1]) / AREA_H;
    if (this.instData.length < list.length * 13) this.instData = new Float32Array(list.length * 26);
    const D = this.instData;
    let at = 0;
    for (const { q: s, val } of list) {
      D[at] = X(s.c[0]); D[at + 1] = Y(s.c[1]); D[at + 2] = X(s.c[2]); D[at + 3] = Y(s.c[3]);
      D[at + 4] = X(s.c[4]); D[at + 5] = Y(s.c[5]); D[at + 6] = X(s.c[6]); D[at + 7] = Y(s.c[7]);
      D[at + 8] = s.u / s.sw; D[at + 9] = s.v / s.sh; D[at + 10] = s.uw / s.sw; D[at + 11] = s.vh / s.sh;
      D[at + 12] = val;
      at += 13;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.inst);
    if (at) gl.bufferData(gl.ARRAY_BUFFER, D, gl.STREAM_DRAW, 0, at);
    for (let i = 1; i < 5; i++) gl.enableVertexAttribArray(i);
    for (let from = 0, to = 0; from < list.length; from = to) {
      const { q: s, mask } = list[from];
      for (to = from + 1; to < list.length && list[to].q.src === s.src && list[to].mask === mask;) to++;
      let tex = this.spriteTex.get(s.src);
      if (!tex) {
        tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.image);
        this.params(gl.NEAREST);
        this.spriteTex.set(s.src, tex);
      } else gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.colorMask(!!(mask & 1), !!(mask & 2), !!(mask & 4), !!(mask & 8));
      for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i + 1, i < 3 ? 4 : 1, gl.FLOAT, false, 52, from * 52 + i * 16);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
    }
    for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i);
    gl.colorMask(true, true, true, true);
    gl.bindBuffer(gl.ARRAY_BUFFER, full);
  }

  // One gather bounce: radiance (full res) -> irradiance (full res, in `out`)
  private gather(rad: Tgt, out: Tgt) {
    const t = this.t;
    // [IndirectLightRenderFeature.GatherRadianceCascades] sample weights 2^k / sum over all cascades
    // (cascade 0 counts though it's skipped); offset starts at 0 and becomes (offset + 1) / 2 per cascade
    let total = 0;
    for (let k = 0; k < CASCADES; k++) total += Math.pow(2, k);
    this.pass("down", FS_DOWN, t.in1, { src: rad.tex });
    let offset = 0;
    for (let k = 1; k < CASCADES; k++) {
      const w = W >> k, h = H >> k, rays = 4 << (k - 1);
      const inp = t["in" + k];
      this.pass("cascade", FS_CASCADE, t["c" + k], { src: inp.tex, inSize: [w, h], outSize: { i: [w, h] }, rays, index: k, offset,
        sampleWeight: Math.pow(2, k) / total, blockerWeight: Math.pow(Math.pow(2, k), k) });
      offset = (offset + 1) / 2;
      if (k < CASCADES - 1) {
        // the next cascade's input: this one's, downsampled, then blurred
        const nx = t["in" + (k + 1)], tmp = t["tmp" + (k + 1)];
        this.pass("down", FS_DOWN, nx, { src: inp.tex });
        this.pass("blur", FS_BLUR, tmp, { src: nx.tex, axis: { i: [1, 0] }, width: INPUT_BLUR, size: { i: [nx.w, nx.h] } });
        this.pass("blur", FS_BLUR, nx, { src: tmp.tex, axis: { i: [0, 1] }, width: INPUT_BLUR, size: { i: [nx.w, nx.h] } });
      }
    }
    // merge from the coarsest cascade down to cascade 1
    let upper = t["c" + (CASCADES - 1)];
    for (let k = CASCADES - 2; k >= 1; k--) {
      const w = W >> k, h = H >> k;
      this.pass("merge", FS_MERGE, t["m" + k], { cur: t["c" + k].tex, up: upper.tex, curSize: { i: [w, h] }, upSize: { i: [w >> 1, h >> 1] }, rays: 4 << (k - 1) });
      upper = t["m" + k];
    }
    const hw = W / 2, hh = H / 2;
    this.pass("final", FS_FINAL, t.fin, { src: upper.tex, size: { i: [hw, hh] }, rays: { i: [4] } });
    this.pass("upscale", FS_UPSCALE, out, { src: t.fin.tex, inSize: [hw, hh], outSize: [W, H], upscaling: UPSCALING });
  }

  /** tiles: TILES_W x TILES_H RGBA (albedo sRGB, a = 255 for light blockers), starting MARGIN tiles
   *  above and left of the area; area0 = world tile of the area's top-left corner */
  /** debug: scale the feedback term (1 = as ported) */
  feedbackScale = 1;
  /** debug: scale the indirect light in the output (1 = as ported) */
  irrScale = 1;
  /** debug: 0 = lighting, 1 = ambient occlusion only */
  debugView = 0;
  // output raw light for a per-pixel composite instead of a light map to multiply the scene by
  rawOut = false;
  // the light and ambient occlusion settings [decompiled: CameraManager.UpdateLightQuality: one bounce on Low and Medium, two on High and Very
  // high; UpdateAmbientOcclusionSettings: radius 0.5 on Medium, 1 on High, none on Low; approximation: always 32 samples]
  bounces = BOUNCES;
  quality = 2; // see LIGHT_QUALITY
  oreSee = 0; // how many tiles further off ore shows round the player [decompiled: ShaderTexturesFinalizeSystem]
  aoRadius = SSAO_RADIUS; // 0: off
  // the part of the area anything will look at, in texels [west, north, east, south]; null: all of it
  view: [number, number, number, number] | null = null;
  private last: ((view: [number, number, number, number] | null) => void) | null = null;
  // draws the last frame's light again with nothing left out, for when more of it turns out to be looked at than `view` said
  finish() {
    if (!this.ok || !this.last) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full);
    gl.colorMask(true, true, true, true);
    this.last(null);
  }
  private lit: { dst: Tgt; buf: WebGLBuffer; sync: WebGLSync | null; x: number; y: number } | null = null;
  // asks for the light on the tiles around a tile; one question at a time
  askLit(x: number, y: number) {
    if (!this.ok || !this.prevArea || this.lit?.sync) return;
    const gl = this.gl;
    if (!this.lit) {
      const dst = this.target(LIT, LIT, false), buf = gl.createBuffer()!;
      gl.bindTexture(gl.TEXTURE_2D, dst.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LIT, LIT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, LIT * LIT * 4, gl.STREAM_READ);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      this.lit = { dst, buf, sync: null, x: 0, y: 0 };
    }
    const L = this.lit, r = (LIT - 1) / 2;
    L.x = x; L.y = y;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full);
    gl.colorMask(true, true, true, true);
    this.pass("lit", FS_LIT, L.dst, { direct: this.t.direct.tex, irr: this.t.prev.tex, area0: this.prevArea, from: [x - r, y - r], irrScale: this.irrScale });
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, L.buf);
    gl.readPixels(0, 0, LIT, LIT, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    L.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }
  // the answer, once it is there
  takeLit(): { x: number; y: number; lit: (tx: number, ty: number) => boolean } | null {
    const gl = this.gl, L = this.lit;
    if (!L?.sync || gl.clientWaitSync(L.sync, 0, 0) === gl.TIMEOUT_EXPIRED) return null;
    gl.deleteSync(L.sync); L.sync = null;
    const px = new Uint8Array(LIT * LIT * 4), r = (LIT - 1) / 2, { x, y } = L;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, L.buf);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    return { x, y, lit: (tx, ty) => { const i = tx - x + r, j = ty - y + r; return i >= 0 && j >= 0 && i < LIT && j < LIT && px[(j * LIT + i) * 4] > 127; } };
  }
  // the sun's picture of the holes in the roof (see FS_SUN), made again only when it changes
  private drawSun(holes: Uint8Array, key: string) {
    const gl = this.gl, t = this.t;
    if (!this.holesTex) {
      this.holesTex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, this.holesTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, TILES_W, TILES_H, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      this.params(gl.NEAREST);
      for (let i = 0; i < 4; i++) for (const n of i ? ["sun", "sunx", "sunm"] : ["sun", "suns", "sunx", "sunm"]) t[n + i] = this.target(W >> i, H >> i, true);
    }
    if (key === this.sunKey) return;
    this.sunKey = key;
    gl.bindTexture(gl.TEXTURE_2D, this.holesTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES_W, TILES_H, gl.RED, gl.UNSIGNED_BYTE, holes);
    this.pass("sun", FS_SUN, t.suns0, { holes: this.holesTex });
    // [decompiled: PugRPUtils.WideBlur] down in halves, then up again, each step mixed in by how much of it the size covers
    const steps = Math.ceil(SUN_BLUR);
    for (let i = 0; i < steps; i++) {
      const from = i ? t["sun" + i] : t.suns0, x = t["sunx" + i], to = t["sun" + (i + 1)];
      this.pass("volblur", FS_VOLBLUR, x, { src: from.tex, size: [x.w, x.h], axis: { i: [1, 0] } });
      this.pass("volblur", FS_VOLBLUR, to, { src: x.tex, size: [to.w, to.h], axis: { i: [0, 1] } });
    }
    let low = t["sun" + steps];
    for (let i = steps - 1; i >= 0; i--) {
      const sharp = i ? t["sun" + i] : t.suns0, up = t["sunx" + i], to = i ? t["sunm" + i] : t.sun0;
      this.pass("wideup", FS_WIDEUP, up, { src: low.tex, size: [up.w, up.h] });
      this.pass("mix", FS_MIX, to, { a: sharp.tex, b: up.tex, k: Math.min(1, SUN_BLUR - i) * (i ? 1 : SUN_BLEND) });
      low = to;
    }
  }
  render(tiles: Uint8Array, area0: [number, number], lights: PugLight[], emitters: PugEmitter[] = [], sprites: PugSprite[] = [], shadows: PugQuad[] = [], ore: PugQuad[] = [], player: [number, number] = [-1e4, -1e4], boxes: number[][] = [], glass: Uint8Array | null = null, glow: Float32Array | null = null, holes: { tiles: Uint8Array; key: string } | null = null) {
    if (!this.ok) return;
    const gl = this.gl, t = this.t;
    // (an error halfway through a frame would otherwise leave the sprites' buffer in place, and most of the light standing still)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.full);
    gl.colorMask(true, true, true, true);
    gl.bindTexture(gl.TEXTURE_2D, this.tilesTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES_W, TILES_H, gl.RGBA, gl.UNSIGNED_BYTE, tiles);
    if (glow) {
      gl.bindTexture(gl.TEXTURE_2D, this.glowTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES_W, TILES_H, gl.RGBA, gl.FLOAT, glow);
    }
    if (glass) {
      gl.bindTexture(gl.TEXTURE_2D, this.glassTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES_W, TILES_H, gl.RGBA, gl.UNSIGNED_BYTE, glass);
    }
    if (holes) this.drawSun(holes.tiles, holes.key);
    const sun = { sun: holes ? t.sun0.tex : this.tilesTex, hasSun: { i: [holes ? 1 : 0] } };
    const lp = new Float32Array(MAX_LIGHTS * 4), lc = new Float32Array(MAX_LIGHTS * 4);
    const n = Math.min(MAX_LIGHTS, lights.length);
    for (let i = 0; i < n; i++) {
      const L = lights[i];
      lp.set([L.x, L.y, L.range, L.intensity], i * 4);
      lc.set([L.color[0], L.color[1], L.color[2], L.height], i * 4);
    }
    // the standing sprites, the southernmost last (it's in front), then the ore
    this.drawQuads(t.occ, -1000, [...sprites].sort((a, b) => a.row - b.row).map((s): { q: PugQuad; mask: number; val: number } => {
      const l = s.flip ? s.x + s.w : s.x, r = s.flip ? s.x : s.x + s.w;
      return { q: { ...s, c: [l, s.y, r, s.y, l, s.y + s.h, r, s.y + s.h], k: 0 }, mask: s.player ? 2 : 1, val: s.row - area0[1] };
    }).concat(ore.map((q) => ({ q, mask: 4, val: q.k - area0[1] }))), area0);
    // the light-blocking boxes, the tallest last: [west, north, east, south, top]
    this.drawQuads(t.blk, 0, [...boxes].sort((a, b) => a[4] - b[4]).map(([x0, y0, x1, y1, top]) => ({ q: { src: this.solidPic, image: this.solidPic, sw: 1, sh: 1, u: 0, v: 0, uw: 1, vh: 1, k: 0, c: [x0, y0, x1, y0, x0, y1, x1, y1] }, mask: 15, val: top })), area0);
    this.drawQuads(t.lt, 1, shadows.map((q) => ({ q, mask: 1 << q.k, val: 0 })), area0);
    this.pass("ltblur", FS_LTBLUR, t.lttmp, { src: t.lt.tex, axis: { i: [1, 0] } });
    this.pass("ltblur", FS_LTBLUR, t.lt, { src: t.lttmp.tex, axis: { i: [0, 1] } });
    this.pass("direct", FS_DIRECT, t.direct, { ...sun, lq: LIGHT_QUALITY[this.quality], glass: this.glassTex, hasGlass: { i: [glass ? 1 : 0] }, occ: t.occ.tex, lt: t.lt.tex, blk: t.blk.tex, tiles: this.tilesTex, area0, nLights: { i: [n] }, lp, lc });
    this.pass("vol", FS_VOL, t.vol, { lq: LIGHT_QUALITY[this.quality], blk: t.blk.tex, lt: t.lt.tex, tiles: this.tilesTex, area0, nLights: { i: [n] }, lp, lc });
    // last frame's irradiance, lined up with this frame's area [PrevWorldToIndirect]
    const shift = this.prevArea ? [(area0[0] - this.prevArea[0]) * TPT, (area0[1] - this.prevArea[1]) * TPT] : [0, 0];
    const ep = new Float32Array(MAX_EMITTERS * 4), ec = new Float32Array(MAX_EMITTERS * 4), ne = Math.min(MAX_EMITTERS, emitters.length);
    for (let i = 0; i < ne; i++) { const e = emitters[i]; ep.set([e.x, e.y, e.hw, e.hh], i * 4); ec.set([...e.color, e.cover], i * 4); }
    this.pass("radiance", FS_RADIANCE, t.rad, { nEm: { i: [ne] }, ep, ec, tileGlow: this.glowTex, blk: t.blk.tex, tiles: this.tilesTex, direct: t.direct.tex, prevIrr: t.prev.tex, area0, prevShift: shift, feedback: this.hasHistory ? (this.bounces === BOUNCES ? FEEDBACK : 1 / Math.pow(2, this.bounces - 0.5)) * this.feedbackScale : 0 });
    // bounce 1 -> irr; each later bounce lights irr x albedo and adds its result. The total ends up
    // in t.prev, which is also next frame's feedback
    this.gather(t.rad, t.irr);
    let acc = t.irr, spare = t.prev;
    for (let b = 1; b < this.bounces; b++) {
      this.pass("next", FS_NEXT, t.sum, { irr: acc.tex, tiles: this.tilesTex, rad: t.rad.tex });
      this.gather(t.sum, t.up);
      this.pass("add", FS_ADD, spare, { a: acc.tex, b: t.up.tex });
      [acc, spare] = [spare, acc];
    }
    if (acc !== t.prev) [t.prev, t.irr] = [acc, spare];
    const boost = { boostPow: BOOST_POW, boostLimit: BOOST_LIMIT, irrScale: this.irrScale };
    this.pass("volirr", FS_VOLIRR, t.virr, { ...sun, area0, irr: t.prev.tex, ...boost });
    for (const [from, to] of [[t.vol, t.voly], [t.virr, t.virry]]) {
      this.pass("volblur", FS_VOLBLUR, t.volx, { src: from.tex, size: [t.volx.w, t.volx.h], axis: { i: [1, 0] } });
      this.pass("volblur", FS_VOLBLUR, to, { src: t.volx.tex, size: [to.w, to.h], axis: { i: [0, 1] } });
    }
    // PERF: the ambient occlusion is worked out only for the part in `view` (and the 2 texels around it that the blur reads) — only "out" reads it, texel for texel, so what's looked at gets the same numbers
    const radius = this.aoRadius || SSAO_RADIUS, strength = this.aoRadius ? SSAO_STRENGTH : 0, prev = t.prev;
    const within = (view: [number, number, number, number] | null, more: number, draw: () => void) => {
      if (!view) return draw();
      const x = Math.max(0, Math.floor(view[0]) - more), y = Math.max(0, Math.floor(view[1]) - more);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, Math.max(0, Math.min(W, Math.ceil(view[2]) + more) - x), Math.max(0, Math.min(H, Math.ceil(view[3]) + more) - y));
      draw();
      gl.disable(gl.SCISSOR_TEST);
    };
    this.last = (view) => {
    within(view, 2, () => this.pass("ssao", FS_SSAO, t.ao, { occ: t.occ.tex, tiles: this.tilesTex, area0, kern: this.kernel, radius, strength }));
    within(view, 2, () => this.pass("aoblur", FS_AOBLUR, t.aotmp, { src: t.ao.tex, axis: { i: [1, 0] } }));
    within(view, 0, () => this.pass("aoblur", FS_AOBLUR, t.ao, { src: t.aotmp.tex, axis: { i: [0, 1] } }));
    this.pass("out", FS_OUT, null, { occ: t.occ.tex, player, oreSee: this.oreSee, direct: t.direct.tex, irr: prev.tex, vol: t.voly.tex, volIrr: t.virry.tex, ao: t.ao.tex, tiles: this.tilesTex, area0, ...boost, colorize: SSAO_COLORIZE, debugView: { i: [this.debugView] }, rawOut: { i: [this.rawOut ? 1 : 0] } });
    };
    this.last(this.view);
    this.hasHistory = true;
    this.prevArea = [area0[0], area0[1]];
  }
}
