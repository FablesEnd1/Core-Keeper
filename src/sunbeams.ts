// ---------- Ceiling holes: the sun beams and the dust in them ----------
// What the game shows for a roofHole tile (37) [data: tileset_main.asset]:
// - layer 27 (sunBeam): a 16 x 128 px piece of the Dirt master sheet, picked by which of the tiles left and right are
//   holes too, on the tile's back edge moved 0.2 toward you (padding -0.2, TileFace BACK), from the floor to 9 tiles up
//   (1 + heightStretch 8) [decompiled: PugMapLayer2._BuildMeshSingle]
// - layer 2 (roofHole) is a white patch on the render layer "CeilingHole". Nothing draws it: no camera has that layer in
//   its mask and CeilingLightRenderer.Draw is never called [decompiled: FewesLight, PugRP; data: camera masks]. Only its
//   dust (SunBeamParticles) is seen. So a hole adds no light of its own.
// The beam's shader [disassembled: SunBeamAmplify, blend One One]:
//   out = volumetric light x texture x _Color (2.996) x texture alpha x 0.01 x noise((x + 0.15 t) x 0.2) x noise((x - 0.165 t) x 0.3)
// so a beam shows where light reaches it, and faintly.
// [approximation] The game's volumetric light is a 3D grid; here it is the floor's light at the foot of the beam. The sum
// is tonemapped as if it lay over the dirt floor, since our scene is already tonemapped.
import { Buffer, BufferUsage, Geometry, GlProgram, Mesh, Shader, State, type Texture, UniformGroup } from "pixi.js";

// the sheet column (px) of each piece, by "hole to the right" + 2 x "hole to the left" [data: layer 27 lookup table]
export const BEAM_X = [144, 80, 112, 96];
export const BEAM_H = 9, BEAM_IN = 0.2, BEAM_STRENGTH = 2.9960785 * 0.01;
// Dust [data: SunBeamParticles.prefab, its material's _Multiplier 0.25]: 2 a second x 4 corners / 32 for each tile
// [decompiled: PlayParticles], 3 s, rising 0.1 to 1 tiles a second, 0.01 to 0.1 wide, alpha 0 1 1 0 at 0, 0.18, 0.65, 1
const DUST_LIFE = 3, DUST_EVERY = 4, DUST_STRENGTH = 0.25;
export const dustAlpha = (k: number) => (k < 0 || k > 1 ? 0 : k < 0.1824 ? k / 0.1824 : k < 0.65 ? 1 : (1 - k) / 0.35);

export type Hole = { x: number; y: number; left: boolean; right: boolean; wallBelow: boolean };
const rand = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// 8 numbers per corner: place (px), sheet place (0..1, or -1 for dust), foot of the beam (px), noise on (1) / off (0), strength
export function beamQuads(holes: Hole[], time: number, tile: number, sheetW: number, sheetH: number): number[] {
  const out: number[] = [];
  const quad = (x: number, y: number, w: number, h: number, u0: number, v0: number, u1: number, v1: number, fx: number, fy: number, noise: number, k: number) => {
    out.push(x, y, u0, v0, fx, fy, noise, k, x + w, y, u1, v0, fx + (noise ? w : 0), fy, noise, k,
      x + w, y + h, u1, v1, fx + (noise ? w : 0), fy, noise, k, x, y + h, u0, v1, fx, fy, noise, k);
  };
  for (const o of holes) {
    const sx = BEAM_X[(o.right ? 1 : 0) + (o.left ? 2 : 0)];
    // a wall right below covers the hole's tile, so the beam starts at the tile's top there
    const foot = o.y + BEAM_IN, cut = o.wallBelow ? BEAM_IN : 0;
    const v0 = (sheetH - 128) / sheetH, v1 = 1 - (cut / BEAM_H) * (128 / sheetH);
    quad(o.x * tile, (foot - BEAM_H) * tile, tile, (BEAM_H - cut) * tile, sx / sheetW, v0, (sx + 16) / sheetW, v1, o.x * tile, (o.y + 0.5) * tile, 1, BEAM_STRENGTH);
    if (o.wallBelow) continue;
    const seed = rand(o.x, o.y) * DUST_EVERY, n = Math.floor((time + seed) / DUST_EVERY), age = time + seed - n * DUST_EVERY;
    if (age >= DUST_LIFE) continue;
    const a = rand(o.x + n * 3.1, o.y), b = rand(o.x, o.y + n * 1.7), s = (0.01 + 0.09 * rand(n, o.x * 7 + o.y)) * tile;
    const px = (o.x + a) * tile, py = (o.y + b) * tile;
    quad(px - s / 2, py - (0.1 + 0.9 * rand(o.y, n + o.x)) * age * tile - s / 2, s, s, -1, -1, -1, -1, px, py, 0, DUST_STRENGTH * dustAlpha(age / DUST_LIFE));
  }
  return out;
}

const VERT = `in vec2 aPosition; in vec2 aUV; in vec2 aFoot; in vec2 aInfo;
out vec2 vUV; out vec2 vFoot; out vec2 vHere; out vec2 vInfo; out float vX;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(void){
  mat3 m = uWorldTransformMatrix * uTransformMatrix;
  vec3 p = m * vec3(aPosition, 1.0);
  gl_Position = vec4((uProjectionMatrix * p).xy, 0.0, 1.0);
  vUV = aUV; vInfo = aInfo; vHere = p.xy; vFoot = (m * vec3(aFoot, 1.0)).xy; vX = aPosition.x;
}`;
const frag = (range: number, tile: number) => `in vec2 vUV; in vec2 vFoot; in vec2 vHere; in vec2 vInfo; in float vX; out vec4 finalColor;
uniform sampler2D uSheet; uniform sampler2D uLight; uniform vec4 uLightRect; uniform float uTime;
vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 aces(vec3 x){ return x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14); }
vec3 shown(vec3 x){ float l = dot(x, vec3(0.2126, 0.7152, 0.0722)); vec3 a = aces(x); return toSrgb(clamp(a + (x - a) * exp(-l * 3.0), 0.0, 1.0)); }
vec3 light(vec2 s){ vec2 uv = (s - uLightRect.xy) / uLightRect.zw; if(uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec3(0.0);
  vec3 e = texture(uLight, uv).rgb; return e * e * ${range}.0; }
// simplex noise (Ashima), 0..1, as in the game's shader
vec3 mod289(vec3 x){ return x - floor(x / 289.0) * 289.0; }
vec3 permute(vec3 x){ return mod289((x * 34.0 + 1.0) * x); }
float noise(vec2 v){
  const vec4 C = vec4(0.211325, 0.366025, -0.577350, 0.024390);
  vec2 i = floor(v + dot(v, C.yy)), x0 = v - i + dot(i, C.xx);
  vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
  i = mod289(vec3(i, 0.0)).xy;
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m *= m; m *= m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0, h = abs(x) - 0.5, a0 = x - floor(x + 0.5);
  m *= 1.792843 - 0.853735 * (a0 * a0 + h * h);
  vec3 g = vec3(a0.x * x0.x + h.x * x0.y, a0.yz * x12.xz + h.yz * x12.yw);
  return 65.0 * dot(m, g) + 0.5;
}
void main(void){
  float k = vInfo.y;
  if(vInfo.x > 0.5){
    float x = vX / ${tile}.0 - 0.5; // the game's x: whole numbers are tile centres
    k *= texture(uSheet, vUV).a * noise(vec2((x + 0.15 * uTime) * 0.2)) * noise(vec2((x - 0.165 * uTime) * 0.3));
  }
  vec3 under = vec3(0.638, 0.314, 0.209) * light(vHere); // the dirt floor's colour
  finalColor = vec4(max(shown(under + light(vFoot) * k) - shown(under), 0.0), 0.0);
}`;

export function makeSunBeams(sheet: Texture, light: Texture, lightUniforms: UniformGroup, range: number, tile: number) {
  const data = new Buffer({ data: new Float32Array(32), usage: BufferUsage.VERTEX | BufferUsage.COPY_DST });
  const index = new Buffer({ data: new Uint32Array(6), usage: BufferUsage.INDEX | BufferUsage.COPY_DST });
  const at = (offset: number) => ({ buffer: data, format: "float32x2" as const, stride: 32, offset });
  const geometry = new Geometry({ attributes: { aPosition: at(0), aUV: at(8), aFoot: at(16), aInfo: at(24) }, indexBuffer: index });
  const beam = new UniformGroup({ uTime: { value: 0, type: "f32" } });
  const state = State.for2d();
  state.blendMode = "add";
  const mesh = new Mesh({ geometry, state, shader: new Shader({
    glProgram: GlProgram.from({ name: "sun-beams", vertex: VERT, fragment: frag(range, tile) }),
    resources: { litUniforms: lightUniforms, beam, uSheet: sheet.source, uSheetSampler: sheet.source.style, uLight: light.source, uLightSampler: light.source.style },
  }) });
  mesh.blendMode = "add";
  mesh.visible = false;
  let quads = 0;
  return {
    mesh,
    update(holes: Hole[], time: number) {
      mesh.visible = holes.length > 0;
      if (!holes.length) return;
      const v = beamQuads(holes, time, tile, sheet.width, sheet.height), n = v.length / 32;
      // the buffers only grow; quads left over from before become empty
      if (n > quads) {
        quads = Math.max(64, n * 2);
        const ix = new Uint32Array(quads * 6);
        for (let q = 0; q < quads; q++) ix.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
        index.data = ix;
      }
      const d = new Float32Array(quads * 32);
      d.set(v);
      data.data = d;
      beam.uniforms.uTime = time;
      beam.update();
    },
  };
}
