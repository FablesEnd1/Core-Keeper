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
// The normal push-out is a guess (the prefab value isn't decoded yet)
const SHADOW_QUALITY = "0.75";
const SHADOW_MAX_SAMPLES = 106;
const SHADOW_NORMAL_BIAS = "0.05";
// [decompiled: PugMapLayer2._BuildMeshSingle, clamp(0.4 * height)] how far a wall top's north edge is
// slid south when the row north of its wall is open (also used by game.ts's wall-top mesh)
const TOP_BACK = "0.4";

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
`;

// [decompiled: PugMapLayer2._BuildMeshSingle, BACK face: z = north - clamp(0.4 * height)] where
// the row north of a wall is open, the wall's back face leans: at the floor it stands on the
// wall's north edge, at the top 0.4 further south, so the wall is a wedge, matching its top that
// starts 0.4 in. p = (x, height, row), rows grow southward. (Needs solid() defined first.)
const WEDGE = `
bool wedge(vec3 p){ if(p.y < 0.0) return true; if(p.y > 1.0) return false;
  ivec2 t = ivec2(floor(p.x), floor(p.z)); if(!solid(t)) return false;
  return solid(t - ivec2(0, 1)) || p.z - floor(p.z) >= ${TOP_BACK} * p.y; }`;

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
// [data: PugRP.asset lightFalloffCurve] cubic Hermite, keys (0.0025, 1, slope -2.085631), (1, 0, slope -0.031021466)
float falloff(float t){ const float t0 = 0.0025014356; if(t<=t0) return 1.0; if(t>=1.0) return 0.0;
  float dt = 1.0 - t0, s = (t - t0) / dt, s2 = s*s, s3 = s2*s;
  return (2.0*s3 - 3.0*s2 + 1.0) + (s3 - 2.0*s2 + s) * (-2.085631*dt) + (s3 - s2) * (-0.031021466*dt); }
${WEDGE}
// [Deferred point-light variant with ENABLE_RAYMARCHED_SHADOW] the game marches from the surface
// (pushed out along its normal) to the light and tests each step against the camera's depth
// buffer: a step is shadowed when it lies behind what the camera sees. With walls one tile tall and
// the camera tilted 45 degrees, "behind" means inside a wall, or under one of the at most two wall
// columns the camera ray (up and south) crosses before it clears height 1.
// The walls are wedges (see WEDGE): the camera ray from a point goes up and south and meets the next
// row's wall at height h1; with that wall's north side open its leaning back face only blocks the
// ray if h1 <= 0.6, which is the same as its top (starting 0.4 into the row) covering the point.
bool hidden(vec3 q){ if(q.y < 0.0) return true; if(q.y >= 1.0) return false;
  if(wedge(q)) return true;
  int x = int(floor(q.x));
  float s = q.z - q.y; int r = int(floor(s)) + 1;
  return solid(ivec2(x, r)) && (solid(ivec2(x, r - 1)) || s - floor(s) >= ${TOP_BACK}); }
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
  vec3 sum = vec3(0.0);
  for(int i=0;i<${MAX_LIGHTS};i++){
    if(i>=nLights) break;
    vec3 L = vec3(lp[i].x, lc[i].w, lp[i].y);
    vec3 d = L - P; float dist = length(d), r = lp[i].z;
    if(dist >= r) continue;
    float ndl = max(dot(N, d / dist), 0.0);
    if(ndl <= 0.0) continue;
    // [same variant] steps = clamp(ceil(dist * pixelsPerUnit * quality), 8, maxSamples), blue-noise offset
    vec3 sd = L - S; float n = clamp(ceil(length(sd) * ${TPT}.0 * ${SHADOW_QUALITY}), 8.0, ${SHADOW_MAX_SAMPLES}.0);
    float vis = 1.0;
    for(int k=0;k<${SHADOW_MAX_SAMPLES};k++){ if(float(k) >= n) break;
      if(hidden(S + sd * ((float(k) + jit) / n))){ vis = 0.0; break; } }
    if(vis <= 0.0) continue;
    // [PugRP/Deferred light pass] color.linear * intensity * falloff(|d| / range) * saturate(N.L)
    sum += lc[i].rgb * lp[i].w * falloff(dist / r) * ndl;
  }
  o = vec4(sum, 1.0);
}`;

// 2. radiance input [Deferred, INDIRECT_INPUT variant]: albedo x (direct + feedback x previous
// irradiance); alpha = 1 where the surface is low enough to be open floor, 0 for blockers
const FS_RADIANCE = COMMON + `
uniform sampler2D tiles, direct, prevIrr; uniform vec2 area0; uniform vec2 prevShift; uniform float feedback;
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+0.055)/1.055, vec3(2.4)), step(0.04045, c)); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 t = texelFetch(tiles, p / ${TPT} + ${MARGIN}, 0);
  vec3 alb = lin(t.rgb);
  vec2 pp = gl_FragCoord.xy + prevShift;
  vec3 prev = (pp.x < 0.0 || pp.y < 0.0 || pp.x >= ${W}.0 || pp.y >= ${H}.0) ? vec3(0.0) : texelFetch(prevIrr, ivec2(pp), 0).rgb;
  o = vec4(alb * (texelFetch(direct, p, 0).rgb + feedback * prev), t.a > 0.5 ? 0.0 : 1.0);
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
  float occ = 0.0, cnt = 0.0;
  for(int i = 0; i < ${SSAO_SAMPLES}; i++){
    vec3 k = kern[i]; vec3 s = P + (k.x * T2 + k.y * B2 + k.z * N) * radius;
    cnt += 1.0;
    if(s.y >= 1.0) continue;
    // toward the camera: up and south; find the frontmost solid point on that line
    float tmax = (1.0 - s.y) * 1.41421356;
    for(int j = 0; j <= 16; j++){
      float t = tmax * (1.0 - float(j) / 16.0);
      if(occupied(s + vec3(0.0, 0.70710678, 0.70710678) * t)){ occ += exp(-t / radius); break; }
    }
  }
  o = vec4(pow(max(1.0 - occ / max(cnt, 1.0), 0.0), strength), kind, 0.0, 1.0);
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

// 4/5. final [Deferred screen pass + ColorResolve Filmic]. The irradiance is read with the same
// 4-tap B-spline filter the game uses, boosted: lerp(E^pow, E, lum(E)^limit), added to the direct
// light, tonemapped as lighting dirt floor, and stored as the sRGB ratio that multiplies the scene
const FS_OUT = COMMON + `
uniform sampler2D direct, irr, ao, tiles; uniform vec2 area0; uniform float boostPow, boostLimit, irrScale, colorize; uniform int debugView, rawOut;
bool solid(ivec2 t){ ivec2 i = t - ivec2(area0) + ${MARGIN}; if(i.x<0||i.y<0||i.x>=${TILES_W}||i.y>=${TILES_H}) return false; return texelFetch(tiles, i, 0).a > 0.5; }
vec3 bicubic(sampler2D t, vec2 px){ vec2 sz = vec2(textureSize(t,0)); vec2 c = px - 0.5; vec2 f0 = floor(c); vec2 f = c - f0;
  vec2 w0 = (1.0/6.0)*(-f*f*f + 3.0*f*f - 3.0*f + 1.0), w1 = (1.0/6.0)*(3.0*f*f*f - 6.0*f*f + 4.0), w2 = (1.0/6.0)*(-3.0*f*f*f + 3.0*f*f + 3.0*f + 1.0), w3 = (1.0/6.0)*f*f*f;
  vec2 g0 = w0 + w1, g1 = w2 + w3; vec2 h0 = w1 / g0 - 1.0, h1 = w3 / g1 + 1.0;
  vec2 p0 = (f0 + h0 + 0.5) / sz, p1 = (f0 + h1 + 0.5) / sz;
  return g0.y * (g0.x * texture(t, vec2(p0.x, p0.y)).rgb + g1.x * texture(t, vec2(p1.x, p0.y)).rgb)
       + g1.y * (g0.x * texture(t, vec2(p0.x, p1.y)).rgb + g1.x * texture(t, vec2(p1.x, p1.y)).rgb); }
float srgb(float c){ return c <= 0.0031308 ? c*12.92 : 1.055*pow(c, 1.0/2.4) - 0.055; }
float aces(float x){ return x*(2.51*x + 0.03)/(x*(2.43*x + 0.59) + 0.14); }
const float REF_ALB = ${Math.pow((210 / 255 + 0.055) / 1.055, 2.4)}; const float REF_SRGB = ${210 / 255}; const float REF_LUM = 0.375;
float toMap(float l, float lum){ float x = REF_ALB * l; float a = aces(x); float t = a + (x - a) * exp(-REF_LUM * lum * 3.0); return min(1.0, srgb(max(t, 0.0)) / REF_SRGB); }
void main(){ ivec2 p = ivec2(gl_FragCoord.x, ${H}.0 - gl_FragCoord.y); // canvas rows run top-down
  // [PugRP IndirectLight: the irradiance lives on a top-down world grid (WorldToIndirect) and each
  // pixel reads it at its own world position] a wall's south face stands on the wall's south edge,
  // so it reads the grid there, on the open side (the upscale's leak prevention pushes reads toward
  // open space); our map would otherwise read it inside the wall, where there is none
  vec2 sp = vec2(p) + 0.5;
  ivec2 own = ivec2(floor(area0 + sp / ${TPT}.0));
  vec2 wp = area0 + sp / ${TPT}.0;
  bool topHere = solid(own + ivec2(0, 1)) && (solid(own) || wp.y - float(own.y) >= ${TOP_BACK});
  if(solid(own) && !solid(own + ivec2(0, 1))) sp.y = (float(own.y + 1) - area0.y) * ${TPT}.0 + 0.5;
  else if(topHere) {
    // a wall top (a wall's height up, so it stands one row further south in the world): read at its
    // world spot, moved across the nearest open edge within half a tile [approximation of the
    // game's leak prevention; it lights the rock rims along corridor sides like the floor next to them]
    vec2 q = wp + vec2(0.0, 1.0); ivec2 c = ivec2(floor(q)); vec2 f = q - vec2(c);
    // (the rim over the floor row is at most a tile from that row, so it always finds the floor)
    float best = solid(own) ? 0.5 : 1.0, e = 0.5 / ${TPT}.0; vec2 tg = q;
    if(!solid(c + ivec2(1, 0)) && 1.0 - f.x < best){ best = 1.0 - f.x; tg = vec2(float(c.x + 1) + e, q.y); }
    if(!solid(c - ivec2(1, 0)) && f.x < best){ best = f.x; tg = vec2(float(c.x) - e, q.y); }
    if(!solid(c + ivec2(0, 1)) && 1.0 - f.y < best){ best = 1.0 - f.y; tg = vec2(q.x, float(c.y + 1) + e); }
    if(!solid(c - ivec2(0, 1)) && f.y < best){ best = f.y; tg = vec2(q.x, float(c.y) - e); }
    sp = (tg - area0) * ${TPT}.0;
  }
  vec3 e = max(bicubic(irr, sp), 0.0) * irrScale;
  float el = max(dot(e, vec3(0.212673, 0.715152, 0.072175)), 0.0);
  vec3 ep = pow(e, vec3(boostPow)); e = max(ep + pow(el, boostLimit) * (e - ep), 0.0);
  // [Deferred screen pass, SSAO_ENABLED] ambient occlusion darkens only the indirect light, tinted
  // toward its own color: x ao * (1 - n * colorize) + n * colorize, n = normalize(e)
  float occl = texelFetch(ao, p, 0).r; vec3 nn = e * inversesqrt(max(dot(e, e), 1e-12));
  e *= occl * (1.0 - nn * colorize) + nn * colorize;
  vec3 l = texelFetch(direct, p, 0).rgb + e;
  if(rawOut == 1){
    // raw linear light for the per-pixel composite (game.ts): albedo x light, then the tonemap on
    // the real color. 8-bit canvas, so stored as sqrt(l / LIGHT_RANGE) to keep precision in the dark
    o = vec4(sqrt(clamp(l / ${LIGHT_RANGE}.0, 0.0, 1.0)), 1.0);
  } else {
    float lum = dot(l, vec3(0.2126, 0.7152, 0.0722));
    o = vec4(toMap(l.r, lum), toMap(l.g, lum), toMap(l.b, lum), 1.0);
  }
  if(debugView == 1) o = vec4(vec3(occl), 1.0); }`;

type Tgt = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };

export class PugLighting {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private progs = new Map<string, { p: WebGLProgram; u: Map<string, WebGLUniformLocation | null> }>();
  private tilesTex: WebGLTexture;
  private t: Record<string, Tgt> = {};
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
    const buf = gl!.createBuffer();
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW);
    this.tilesTex = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, this.tilesTex);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA8, TILES_W, TILES_H, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
    this.params(gl!.NEAREST);
    for (const [name, w, h, lin] of [
      ["direct", W, H, false], ["rad", W, H, true], ["irr", W, H, true], ["prev", W, H, false], ["up", W, H, false], ["sum", W, H, true],
      ["fin", W / 2, H / 2, true], ["ao", W, H, false], ["aotmp", W, H, false],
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
  render(tiles: Uint8Array, area0: [number, number], lights: PugLight[]) {
    if (!this.ok) return;
    const gl = this.gl, t = this.t;
    gl.bindTexture(gl.TEXTURE_2D, this.tilesTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES_W, TILES_H, gl.RGBA, gl.UNSIGNED_BYTE, tiles);
    const lp = new Float32Array(MAX_LIGHTS * 4), lc = new Float32Array(MAX_LIGHTS * 4);
    const n = Math.min(MAX_LIGHTS, lights.length);
    for (let i = 0; i < n; i++) {
      const L = lights[i];
      lp.set([L.x, L.y, L.range, L.intensity], i * 4);
      lc.set([L.color[0], L.color[1], L.color[2], L.height], i * 4);
    }
    this.pass("direct", FS_DIRECT, t.direct, { tiles: this.tilesTex, area0, nLights: { i: [n] }, lp, lc });
    // last frame's irradiance, lined up with this frame's area [PrevWorldToIndirect]
    const shift = this.prevArea ? [(area0[0] - this.prevArea[0]) * TPT, (area0[1] - this.prevArea[1]) * TPT] : [0, 0];
    this.pass("radiance", FS_RADIANCE, t.rad, { tiles: this.tilesTex, direct: t.direct.tex, prevIrr: t.prev.tex, area0, prevShift: shift, feedback: this.hasHistory ? FEEDBACK * this.feedbackScale : 0 });
    // bounce 1 -> irr; each later bounce lights irr x albedo and adds its result. The total ends up
    // in t.prev, which is also next frame's feedback
    this.gather(t.rad, t.irr);
    let acc = t.irr, spare = t.prev;
    for (let b = 1; b < BOUNCES; b++) {
      this.pass("next", FS_NEXT, t.sum, { irr: acc.tex, tiles: this.tilesTex, rad: t.rad.tex });
      this.gather(t.sum, t.up);
      this.pass("add", FS_ADD, spare, { a: acc.tex, b: t.up.tex });
      [acc, spare] = [spare, acc];
    }
    if (acc !== t.prev) [t.prev, t.irr] = [acc, spare];
    this.pass("ssao", FS_SSAO, t.ao, { tiles: this.tilesTex, area0, kern: this.kernel, radius: SSAO_RADIUS, strength: SSAO_STRENGTH });
    this.pass("aoblur", FS_AOBLUR, t.aotmp, { src: t.ao.tex, axis: { i: [1, 0] } });
    this.pass("aoblur", FS_AOBLUR, t.ao, { src: t.aotmp.tex, axis: { i: [0, 1] } });
    this.pass("out", FS_OUT, null, { direct: t.direct.tex, irr: t.prev.tex, ao: t.ao.tex, tiles: this.tilesTex, area0, boostPow: BOOST_POW, boostLimit: BOOST_LIMIT, irrScale: this.irrScale, colorize: SSAO_COLORIZE, debugView: { i: [this.debugView] }, rawOut: { i: [this.rawOut ? 1 : 0] } });
    this.hasHistory = true;
    this.prevArea = [area0[0], area0[1]];
  }
}
