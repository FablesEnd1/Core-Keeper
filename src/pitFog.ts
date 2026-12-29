// ---------- The mist in the pits and over the ground of the last biomes ----------
// [disassembled from the installed game: the Amplify/PitFog and Amplify/GroundFog shaders; data: PitFog and GroundFog in
// Player.prefab (three flat layers each) and their materials; decompiled: ShaderTexturesSystem says which tiles have it].
// Our own code from the maths read there. Each layer is a flat sheet at its own height, so it is seen that far further down (a pit's)
// or up (the ground's) the screen; it thins out toward the edge of its area and drifts in four steps of thickness.
// [approximation] The light is the floor's, less for the layers further down (the game reads it at the layer's height); the
// layers don't soften where they touch something.
import { Buffer, BufferUsage, Geometry, GlProgram, Mesh, Shader, State, UniformGroup } from "pixi.js";

// height above the floor, how thick, how light, how much of the floor's light it gets, scale and offset of its pattern
type Layer = [height: number, alpha: number, grey: number, lit: number, scale: number, ox: number, oy: number];
const PIT: Layer[] = [[-2.3, 1, 0.32, 0.4, 0.5, 0, 0], [-1.3, 0.16078432, 0.16, 0.4, 0.8, -4.11, 1.47], [-0.3, 0.078431375, 0.5, 0.6, 0.5, 2.66, 0]];
const GROUND: Layer[] = [[0.33, 0.32156864, 1, 0.8, 0.5, 0, 0], [0.942, 0.05490196, 1, 0.95, 0.61, -4.11, 1.47], [1.32, 0.078431375, 1, 1, 0.81, 2.66, 0]];
// the grounds with mist over them, and its colour [data: GroundFogDataBlock]
export const FOG_TINT: Record<number, [number, number, number, number]> = {
  71: [1, 1, 1, 1], 74: [0.7460335, 0, 0.8666667, 0.7490196], 75: [0.8113208, 0.61975294, 0.3099858, 0.40392157],
};
// a tile's mask holds 3 columns and 6 rows of tiles around it, from this row on: whether each belongs to the area
export const PIT_ROW0 = -4, GROUND_ROW0 = -1;
export const fogMask = (row0: number, inside: (dx: number, dy: number) => boolean): number => {
  let m = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (inside(c - 1, r + row0)) m |= 1 << (r * 3 + c);
  return m;
};

const VERT = `#version 300 es
in vec2 aPosition; in vec2 aWorld; in vec3 aTile; in vec4 aTint;
out vec2 vWorld; flat out vec3 vTile; flat out vec4 vTint;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(void){
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vWorld = aWorld; vTile = aTile; vTint = aTint;
}`;
const f = (n: number) => { const s = String(n); return /[.e]/.test(s) ? s : `${s}.0`; };
const frag = (layers: Layer[], row0: number, player: boolean) => `#version 300 es
precision highp float; precision highp int;
in vec2 vWorld; flat in vec3 vTile; flat in vec4 vTint; out vec4 finalColor;
uniform vec4 uFog; // the time, where the player stands
vec3 perm(vec3 x){ x = (x * 34.0 + 1.0) * x; return x - floor(x / 289.0) * 289.0; }
float snoise(vec2 v){
  vec2 i = floor(v + dot(v, vec2(0.36602540))), x0 = v - i + dot(i, vec2(0.21132487));
  vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + vec4(0.21132487, 0.21132487, -0.57735027, -0.57735027); x12.xy -= i1;
  i -= floor(i / 289.0) * 289.0;
  vec3 p = perm(perm(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m *= m; m *= m;
  vec3 x = 2.0 * fract(p * 0.024390244) - 1.0, h = abs(x) - 0.5, a0 = x - floor(x + 0.5);
  m *= 1.79284291 - 0.85373473 * (a0 * a0 + h * h);
  return 130.0 * dot(m, vec3(a0.x * x0.x + h.x * x0.y, a0.yz * x12.xz + h.yz * x12.yw));
}
bool area(int c, int r){ int b = (r - (${row0})) * 3 + c + 1; return b >= 0 && b < 18 && ((int(vTile.z + 0.5) >> b) & 1) == 1; }
float srgb(float c){ return c <= 0.0031308 ? c * 12.92 : 1.055 * pow(c, 1.0 / 2.4) - 0.055; }
vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
float thick(vec2 w, float scale, vec2 off){
  int r = int(floor(w.y) - vTile.y);
  if(!area(0, r)) return 0.0;
  vec2 u = fract(w), g = vec2(w.x - 0.5, 1.5 - w.y); // (the game's x and z)
  bool n = area(0, r - 1), s = area(0, r + 1), l = area(-1, r), e = area(1, r);
  float k = (n ? 1.0 : u.y) * (s ? 1.0 : 1.0 - u.y) * (l ? 1.0 : u.x) * (e ? 1.0 : 1.0 - u.x);
  if(n && l && !area(-1, r - 1)) k *= min(length(u), 1.0);
  if(n && e && !area(1, r - 1)) k *= min(length(u - vec2(1.0, 0.0)), 1.0);
  if(s && l && !area(-1, r + 1)) k *= min(length(u - vec2(0.0, 1.0)), 1.0);
  if(s && e && !area(1, r + 1)) k *= min(length(u - vec2(1.0)), 1.0);
  if(k <= 0.0) return 0.0;
  float t = uFog.x;
  if(k < 1.0) k *= pow(k, 0.5 * snoise(0.2 * (g + t)));
  float v = 0.5 * snoise(scale * (vec2(0.3 * (g.x + 0.7 * t), g.y) + off)) + 0.5 * snoise(scale * (vec2(0.3 * (g.x - 0.7 * t), g.y) + off));
  k *= roundEven((v + 1.0) * 4.0) * 0.25;
  ${player ? "k *= min(pow(length(w - uFog.yz) / 2.0, 1.5), 1.0); // thin around the player" : ""}
  return clamp(k, 0.0, 1.0);
}
void main(void){
  vec3 col = vec3(0.0); float a = 0.0, k; vec3 tint = lin(vTint.rgb);
  ${layers.map(([h, alpha, grey, lit, scale, ox, oy]) => `k = thick(vec2(vWorld.x, vWorld.y + ${f(h)}), ${f(scale)}, vec2(${f(ox)}, ${f(oy)})) * ${f(alpha)} * vTint.a;
  col = mix(col, lin(vec3(${f(grey)})) * tint * ${f(lit)}, k); a = k + a * (1.0 - k);`).join("\n  ")}
  if(a <= 0.0) discard;
  // (what's behind is mixed as sRGB numbers: written like this it comes out right over the black of a pit)
  ${player ? "col /= a; finalColor = vec4(vec3(srgb(col.r), srgb(col.g), srgb(col.b)) * a, a);" : "finalColor = vec4(srgb(col.r), srgb(col.g), srgb(col.b), a);"}
}`;

const FLOATS = 11;
export type FogPart = "pit" | "pitLow" | "pitHigh" | "low" | "high"; // (pitLow, pitHigh: the thick mist and the thin over it)
export const MIST_Y = PIT[0][0];
export function makeFog() {
  const uni = new UniformGroup({ uFog: { value: new Float32Array(4), type: "vec4<f32>" } });
  const shader = (name: string, layers: Layer[], row0: number, player: boolean) => new Shader({ glProgram: GlProgram.from({ name, vertex: VERT, fragment: frag(layers, row0, player) }), resources: { uni } });
  const made: Partial<Record<FogPart, Shader>> = {};
  const shaderOf = (part: FogPart) => (made[part] ??= part === "pit" ? shader("pit-fog", PIT, PIT_ROW0, false) : part === "pitLow" || part === "pitHigh" ? shader(`pit-fog-${part}`, part === "pitLow" ? PIT.slice(0, 1) : PIT.slice(1), PIT_ROW0, false) : shader(`ground-fog-${part}`, part === "low" ? GROUND.slice(0, 1) : GROUND.slice(1), GROUND_ROW0, true));
  return {
    // one mesh for a chunk's tiles: `quads` holds, for each tile, its corners (8 numbers), its place, its mask and its colour
    mesh(part: FogPart, quads: { v: number[]; tx: number; ty: number; mask: number; tint?: [number, number, number, number] }[]) {
      const data = new Float32Array(quads.length * 4 * FLOATS), ix = new Uint32Array(quads.length * 6);
      quads.forEach(({ v, tx, ty, mask, tint = [1, 1, 1, 1] }, q) => {
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => data.set([v[i * 2], v[i * 2 + 1], tx + x, ty + y, tx, ty, mask, ...tint], (q * 4 + i) * FLOATS));
        ix.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
      });
      const buffer = new Buffer({ data, usage: BufferUsage.VERTEX });
      const at = (offset: number, format: "float32x2" | "float32x3" | "float32x4") => ({ buffer, format, stride: FLOATS * 4, offset });
      const geometry = new Geometry({ attributes: { aPosition: at(0, "float32x2"), aWorld: at(8, "float32x2"), aTile: at(16, "float32x3"), aTint: at(28, "float32x4") }, indexBuffer: new Buffer({ data: ix, usage: BufferUsage.INDEX }) });
      const m = new Mesh({ geometry, shader: shaderOf(part), state: State.for2d() });
      m.on("destroyed", () => geometry.destroy(true));
      return m;
    },
    update(time: number, px: number, py: number) {
      (uni.uniforms.uFog as Float32Array).set([time, px, py, 0]);
      uni.update();
    },
  };
}
