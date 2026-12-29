// ---------- Water: the wave simulation and the water's surface ----------
// [disassembled from the installed game: the WaterSim compute shader and the CoreKeeper/Water shader; data: each tileset's
// water material; decompiled: WaterSim.AddImpulse]. Our own code from the maths read there.
// The waves: every 1/16 tile of water has a height, a speed and some foam; 30 times a second each moves toward its
// neighbours, and three drifting height maps keep it stirred. The surface: the water's colour over the lake bed (which fades
// out 3 tiles down), caustic light bent by the waves, and foam in three steps from the shoreline sheet and the waves.
// What stands by or on the water is mirrored in it, bent by the waves.
// Sea foam and crystal water glow by themselves: that part is drawn a second time, over the darkness.
// [approximation] Not in: the bending of the bed, walls in the mirror.
import { Buffer, BufferImageSource, BufferUsage, Geometry, GlProgram, Mesh, type Renderer, RenderTexture, Shader, State, Texture, type TextureSource, UniformGroup } from "pixi.js";

export const SIM_W = 48, SIM_H = 40; // tiles
const PX = 16, W = SIM_W * PX, H = SIM_H * PX;
export const WAVE_STEP = 1 / 30; // [data: TimeManager Fixed Timestep: 4703999 of 141120000 ticks a second]
// how hard something moving pushes the water, for each tile it moves [disassembled: Hidden/WaterSim's circle pass: distance moved
// x the step x movement (1 for boats) x 100]
export const WAKE = 100 * WAVE_STEP;
const mod = (a: number, n: number) => ((a % n) + n) % n;

// The waves worked out by the processor: the rule book for the graphics card's version below, and what's used without one
export type HeightMap = { data: Float32Array; w: number; h: number };
const levelMap = (map?: HeightMap): HeightMap => {
  // (a plain swell when the player's height map is missing)
  const m = map ?? { w: 64, h: 64, data: Float32Array.from({ length: 4096 }, (_, i) => 0.5 + 0.25 * Math.sin((i % 64) * 0.196) + 0.25 * Math.sin((i >> 6) * 0.393)) };
  return { w: m.w, h: m.h, data: m.data.map((x) => x - 0.5) }; // [disassembled: WaterSim]
};
export class WaveSim {
  // the grid wraps around, so a world tile always has the same place in it and nothing moves when you walk
  h = new Float32Array(W * H); v = new Float32Array(W * H); foam = new Float32Array(W * H);
  private h2 = new Float32Array(W * H); private v2 = new Float32Array(W * H); private f2 = new Float32Array(W * H);

  private ox = new Int32Array(SIM_W * SIM_H).fill(0x7fffffff); private oy = new Int32Array(SIM_W * SIM_H);
  private wet = new Uint8Array(SIM_W * SIM_H);
  private slots: number[] = [];
  private runs: number[] = []; // tile row, first and last + 1 column in pixels
  private x0 = 0; private y0 = 0;
  private c1 = new Int32Array(W); private c2 = new Int32Array(W); private c3 = new Int32Array(W);
  private q1 = new Int32Array(H); private q2 = new Int32Array(H); private q3 = new Int32Array(H);
  private map: Float32Array; private mw: number; private mh: number;
  constructor(map?: HeightMap) { const m = levelMap(map); this.map = m.data; this.mw = m.w; this.mh = m.h; }
  get count() { return this.slots.length; }

  // which tiles the grid covers (its north-west tile) and which of them are water
  window(x0: number, y0: number, isWater: (tx: number, ty: number) => boolean) {
    this.slots.length = this.runs.length = 0;
    this.x0 = x0; this.y0 = y0;
    for (let ty = y0; ty < y0 + SIM_H; ty++)
      for (let tx = x0; tx < x0 + SIM_W; tx++) {
        const s = mod(ty, SIM_H) * SIM_W + mod(tx, SIM_W), w = isWater(tx, ty) ? 1 : 0;
        if (this.ox[s] !== tx || this.oy[s] !== ty || this.wet[s] !== w) {
          if (this.wet[s]) this.clear(s);
          this.ox[s] = tx; this.oy[s] = ty; this.wet[s] = w;
        }
        if (w) this.slots.push(s);
      }
    // the water as runs along the grid's rows: going row by row is several times faster than tile by tile
    for (let s = 0; s < SIM_W * SIM_H; s++) {
      if (!this.wet[s]) continue;
      const first = s, row = Math.floor(s / SIM_W);
      while (s + 1 < (row + 1) * SIM_W && this.wet[s + 1]) s++;
      this.runs.push(row, (first % SIM_W) * PX, ((s % SIM_W) + 1) * PX);
    }
  }
  private clear(s: number) {
    const sx = (s % SIM_W) * PX, sy = Math.floor(s / SIM_W) * PX;
    for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) {
      const i = (sy + y) * W + sx + x;
      this.h[i] = this.v[i] = this.foam[i] = this.h2[i] = this.v2[i] = this.f2[i] = 0;
    }
  }
  private slotOf(tx: number, ty: number) {
    const s = mod(ty, SIM_H) * SIM_W + mod(tx, SIM_W);
    return this.wet[s] && this.ox[s] === tx && this.oy[s] === ty ? s : -1;
  }
  heightAt(x: number, y: number) { return this.slotOf(Math.floor(x), Math.floor(y)) < 0 ? 0 : this.h[mod(Math.floor(y * PX), H) * W + mod(Math.floor(x * PX), W)]; }
  // push the water down in a circle (place and radius in tiles), hardest in the middle and fading out smoothly to its edge
  // [decompiled: WaterSim.AddImpulse, by default 0.5 wide and 1 high; disassembled: Hidden/WaterSim's circle pass adds
  // -amplitude * smoothstep(1 - distance / radius) to the height]. A hard edge here breaks up into grainy foam that never settles
  impulse(x: number, y: number, radius = 0.5, amplitude = 1) {
    for (let py = Math.floor((y - radius) * PX); py <= (y + radius) * PX; py++)
      for (let px = Math.floor((x - radius) * PX); px <= (x + radius) * PX; px++) {
        const s = 1 - Math.hypot((px + 0.5) / PX - x, (py + 0.5) / PX - y) / radius;
        if (s <= 0) continue;
        if (this.slotOf(Math.floor(px / PX), Math.floor(py / PX)) >= 0) this.h[mod(py, H) * W + mod(px, W)] -= amplitude * s * s * (3 - 2 * s);
      }
  }
  get unsettled() { return false; }
  calm() { for (const a of [this.h, this.v, this.foam]) a.fill(0); }
  step(dt: number, time: number) {
    const { h, v, foam, h2, v2, f2, map, mw, mh } = this;
    const push = dt * 0.0175, k = Math.min(1, 20 * dt), damp = Math.min(1, 1 - 0.05 * dt);
    // the three height maps' drift, in map pixels
    const a = mw / PX, b = mh / PX, t = 0.1 * time;
    // (the same for a whole row or column of the grid, so worked out once for each)
    const { c1, c2, c3, q1, q2, q3 } = this;
    for (let g = 0; g < W; g++) {
      const px = this.x0 * PX + mod(g - this.x0 * PX, W) + 0.5;
      c1[g] = mod(Math.floor(px * 0.1 * a), mw); c2[g] = mod(Math.floor(px * 0.15 * a - t * mw), mw); c3[g] = mod(Math.floor(px * 0.2 * a + t * mw), mw);
    }
    for (let g = 0; g < H; g++) {
      const py = this.y0 * PX + mod(g - this.y0 * PX, H) + 0.5;
      q1[g] = mod(Math.floor(py * 0.1 * b + t * mh), mh) * mw; q2[g] = mod(Math.floor(py * 0.15 * b - t * mh), mh) * mw; q3[g] = mod(Math.floor(py * 0.2 * b - t * mh), mh) * mw;
    }
    const runs = this.runs;
    for (let gy = 0, q = 0; gy < H; gy++) {
      const ty = gy >> 4;
      if ((gy & 15) === 0) while (q < runs.length && runs[q] < ty) q += 3;
      for (let j = q; j < runs.length && runs[j] === ty; j += 3) {
        const row = gy * W, up = (gy === 0 ? H - 1 : gy - 1) * W, dn = (gy === H - 1 ? 0 : gy + 1) * W;
        const r1 = q1[gy], r2 = q2[gy], r3 = q3[gy];
        for (let gx = runs[j + 1], end = runs[j + 2]; gx < end; gx++) {
          const i = row + gx, l = row + (gx === 0 ? W - 1 : gx - 1), r = row + (gx === W - 1 ? 0 : gx + 1), n = up + gx, d = dn + gx;
          const h0 = h[i], v0 = v[i];
          // the tilted camera squeezes north-south, so those neighbours count for 3/4
          const avg = (h[l] + h[r] + 2 * h0 + 0.75 * (h[n] + h[d] - 2 * h0)) * 0.25;
          const h1 = h0 + 0.02 * (avg - h0);
          const v1 = (avg - h1 + v0) * damp;
          const hn = h1 + (map[r1 + c1[gx]] + map[r2 + c2[gx]] + map[r3 + c3[gx]]) * push + k * v1;
          const keep = 1 - 5 * dt * (hn < 0 ? -hn : hn);
          h2[i] = keep > 0 ? hn * keep : 0;
          v2[i] = v1;
          const vl = v[l], vr = v[r], vn = v0 + 0.75 * (v[n] - v0), vd = v0 + 0.75 * (v[d] - v0);
          let vm = vl > vr ? vl : vr;
          if (vn > vm) vm = vn;
          if (vd > vm) vm = vd;
          f2[i] = 0.2 * foam[i] + 16 * (v1 > vm ? v1 - vm : vm - v1);
        }
      }
    }
    this.h = h2; this.h2 = h; this.v = v2; this.v2 = v; this.foam = f2; this.f2 = foam;
  }
}

// The same waves on the graphics card: height, speed and foam in a texture, each step drawn into a second one
const STEP_VERT = `#version 300 es
in vec2 aPosition;
void main(void){ gl_Position = vec4(aPosition, 0.0, 1.0); }`;
const SPLASHES = 8;
const STEP_FRAG = `#version 300 es
precision highp float; precision highp int;
out vec4 finalColor;
uniform highp sampler2D uState; uniform highp sampler2D uWet; uniform highp sampler2D uMap;
uniform vec4 uOrigin; uniform vec4 uMapSize; uniform vec4 uSplash[${SPLASHES}];
const ivec2 S = ivec2(${W}, ${H}); const float dt = ${WAVE_STEP.toFixed(7)};
vec3 at(ivec2 p){ return texelFetch(uState, (p + S) % S, 0).xyz; }
float mapAt(vec2 q){ return texelFetch(uMap, ivec2(mod(q, uMapSize.xy)), 0).x; }
// (smoothed between the map's pixels [data: WaterHeight.png filterMode 1]; float textures can't always do it themselves)
float hill(vec2 p, float size, vec2 drift){
  vec2 q = (p * size / 16.0 + drift) * uMapSize.xy - 0.5, i = floor(q), f = q - i;
  return mix(mix(mapAt(i), mapAt(i + vec2(1.0, 0.0)), f.x), mix(mapAt(i + vec2(0.0, 1.0)), mapAt(i + 1.0), f.x), f.y);
}
void main(void){
  ivec2 g = ivec2(gl_FragCoord.xy);
  float wet = texelFetch(uWet, g / 16, 0).x;
  if(wet < 0.25){ finalColor = vec4(0.0); return; }
  vec2 sz = vec2(S), world = uOrigin.xy + mod(vec2(g) - uOrigin.xy, sz) + 0.5;
  vec3 c = at(g), l = at(g - ivec2(1, 0)), r = at(g + ivec2(1, 0)), n = at(g - ivec2(0, 1)), d = at(g + ivec2(0, 1));
  if(wet < 0.75) c = l = r = n = d = vec3(0.0); // (new water starts out still)
  float avg = (l.x + r.x + 2.0 * c.x + 0.75 * (n.x + d.x - 2.0 * c.x)) * 0.25;
  float h1 = c.x + 0.02 * (avg - c.x), v1 = (avg - h1 + c.y) * (1.0 - 0.05 * dt), t = uOrigin.z;
  float hill3 = hill(world, 0.1, vec2(0.0, t)) + hill(world, 0.15, vec2(-t, -t)) + hill(world, 0.2, vec2(t, -t));
  float h = h1 + hill3 * dt * 0.0175 + min(1.0, 20.0 * dt) * v1;
  h *= clamp(1.0 - 5.0 * dt * abs(h), 0.0, 1.0);
  float vm = max(max(l.y, r.y), c.y + 0.75 * max(n.y - c.y, d.y - c.y));
  for(int i = 0; i < ${SPLASHES}; i++) if(uSplash[i].z > 0.0){ float s = max(0.0, 1.0 - distance(world, uSplash[i].xy) / uSplash[i].z); h -= uSplash[i].w * s * s * (3.0 - 2.0 * s); }
  finalColor = vec4(h, v1, 0.2 * c.z + 16.0 * abs(v1 - vm), 1.0);
}`;
export class GpuWaves {
  count = 0;
  private wet = new Uint8Array(SIM_W * SIM_H); // 0 dry, 128 new water, 255 water
  private ox = new Int32Array(SIM_W * SIM_H).fill(0x7fffffff); private oy = new Int32Array(SIM_W * SIM_H);
  private wetTex = new BufferImageSource({ resource: this.wet, width: SIM_W, height: SIM_H, format: "r8unorm", scaleMode: "nearest", alphaMode: "no-premultiply-alpha" });
  private splashes: number[][] = [];
  private fresh = false;
  private x0 = 0; private y0 = 0; private now = 0;
  private a: RenderTexture; private b: RenderTexture; private mesh: Mesh<Geometry, Shader>; private uni: UniformGroup; private renderer: Renderer;
  constructor(renderer: Renderer, map?: HeightMap) {
    this.renderer = renderer;
    const m = levelMap(map), target = () => RenderTexture.create({ width: W, height: H, resolution: 1, format: "rgba32float", scaleMode: "nearest", alphaMode: "no-premultiply-alpha", antialias: false });
    this.a = target(); this.b = target();
    this.uni = new UniformGroup({
      uOrigin: { value: new Float32Array(4), type: "vec4<f32>" }, uMapSize: { value: new Float32Array([m.w, m.h, 0, 0]), type: "vec4<f32>" },
      uSplash: { value: new Float32Array(SPLASHES * 4), type: "vec4<f32>", size: SPLASHES },
    });
    const hills = new BufferImageSource({ resource: m.data, width: m.w, height: m.h, format: "r32float", scaleMode: "nearest", alphaMode: "no-premultiply-alpha" });
    const state = new State();
    state.blend = false;
    this.mesh = new Mesh({
      geometry: new Geometry({ attributes: { aPosition: { buffer: new Buffer({ data: new Float32Array([-1, -1, 3, -1, -1, 3]), usage: BufferUsage.VERTEX }), format: "float32x2" } }, indexBuffer: new Buffer({ data: new Uint32Array([0, 1, 2]), usage: BufferUsage.INDEX }) }),
      shader: new Shader({ glProgram: GlProgram.from({ name: "waves", vertex: STEP_VERT, fragment: STEP_FRAG }), resources: { uni: this.uni, uState: this.a.source, uWet: this.wetTex, uMap: hills } }), state,
    });
  }
  get source(): TextureSource { return this.a.source; }
  get before(): TextureSource { return this.b.source; } // the step before
  window(x0: number, y0: number, isWater: (tx: number, ty: number) => boolean) {
    this.x0 = x0; this.y0 = y0; this.count = 0;
    let changed = false;
    for (let ty = y0; ty < y0 + SIM_H; ty++)
      for (let tx = x0; tx < x0 + SIM_W; tx++) {
        const s = mod(ty, SIM_H) * SIM_W + mod(tx, SIM_W), w = isWater(tx, ty);
        if (w) this.count++;
        if (this.ox[s] === tx && this.oy[s] === ty && this.wet[s] > 0 === w) continue;
        this.ox[s] = tx; this.oy[s] = ty; this.wet[s] = w ? 128 : 0;
        changed = true;
      }
    if (changed) { this.fresh = true; this.wetTex.update(); }
  }
  get unsettled() { return this.fresh; }
  /** puts all the water to rest */
  calm() { for (let i = 0; i < this.wet.length; i++) if (this.wet[i]) this.wet[i] = 128; this.splashes.length = 0; this.fresh = true; this.wetTex.update(); }
  impulse(x: number, y: number, radius = 0.5, amplitude = 1) { if (this.splashes.length < 64) this.splashes.push([x * PX, y * PX, radius * PX, amplitude]); }
  // (reading the card back would hold everything up; a float just bobs) [approximation]
  heightAt(x: number, y: number) { return 0.06 * Math.sin(this.now * 2.1 + x) + 0.04 * Math.sin(this.now * 3.4 + y); }
  step(_dt: number, time: number) {
    const u = this.uni.uniforms as { uOrigin: Float32Array; uSplash: Float32Array };
    this.now = time;
    u.uOrigin.set([this.x0 * PX, this.y0 * PX, (0.1 * time) % 1]);
    u.uSplash.fill(0);
    this.splashes.splice(0, SPLASHES).forEach((s, i) => u.uSplash.set(s, i * 4));
    this.uni.update();
    this.mesh.shader!.resources.uState = this.a.source;
    this.renderer.render({ container: this.mesh, target: this.b, clear: false });
    [this.a, this.b] = [this.b, this.a];
    if (this.fresh) { // the new water has been stilled
      this.fresh = false;
      for (let i = 0; i < this.wet.length; i++) if (this.wet[i]) this.wet[i] = 255;
      this.wetTex.update();
    }
  }
}
// the card can do it when it can draw into number textures
export const gpuWaves = (renderer: Renderer, map?: HeightMap) => {
  const gl = (renderer as unknown as { gl?: WebGL2RenderingContext }).gl;
  return gl?.getExtension("EXT_color_buffer_float") ? new GpuWaves(renderer, map) : new WaveSim(map);
};

// ---------- The materials [data: each tileset's water material] ----------
// water, caustics, foam and tint are written as in the materials, in screen colours; Unity turns those into linear ones for the shader
// [data: m_ActiveColorSpace 1, and only the glows are marked [HDR] in CoreKeeper_Water.shader], done below the table
export type WaterMat = { water: number[]; caustics: number[]; foam: number[][]; steps?: number[]; fog?: number; fresnel?: number; glow?: number[]; foamGlow?: number; glitter?: number[]; lava?: boolean;
  ice?: number; tint?: number[]; // the shore sheet shows in its own colours, pushed about this many times as far; the bed's colour is multiplied by tint
  foamShine?: number; // the foam's own light counts this many times for its surroundings [data: _IndirectEmissiveMultiplier; disassembled]
  shine?: number[] }; // the light it gives its surroundings: its own glow x _IndirectEmissiveMultiplier (lava: _Color0 x _IndirectMultiplier)
export const WATER_MATS: Record<number, WaterMat> = {
  0: { water: [0.03, 0.16, 0.32], caustics: [0.25, 0.4, 0.5, 0.38], foam: [[0.9, 0.9, 0.95, 1], [0.67, 0.8, 1, 0.5], [0.6, 0.69, 1, 0.25]] },
  6: { water: [0.738, 0.551, 0.114], caustics: [1, 0.745, 0.154, 1], foam: [[1, 0.887, 0.722, 1], [1, 0.855, 0.514, 0.5], [1, 0.745, 0.153, 0.25]] },
  9: { water: [0.4, 0.588, 0.525], caustics: [0.362, 0.681, 0.504, 1], foam: [[0.925, 0.949, 0.854, 1], [0.866, 1, 0.8, 0.5], [0.7, 1, 0.791, 0.25]] },
  10: { water: [0.184, 0.195, 0.561], caustics: [0.199, 0.532, 0.78, 1], foam: [[0.027, 0.52, 1, 1], [0, 0.478, 1, 0.5], [0, 0.384, 1, 0.25]], glow: [0, 0.0004, 0.0016], foamGlow: 0.504, shine: [0, 0.0033, 0.0134], foamShine: 8.37 },
  55: { water: [0.624, 0.88, 1], caustics: [0.199, 0.532, 0.78, 1], foam: [[0.82, 0.91, 1, 1], [0.757, 0.886, 1, 0.5], [0.467, 0.738, 1, 0.25]], glow: [0.106, 0.696, 1], shine: [0.042, 0.2, 0.26] }, // (its glitter is switched off [data: _GlitterON 0]; its shine is a third of its glow [approximation: set by a screenshot of the game, at full strength it burns out here])
  60: { water: [0.15, 0.15, 0.15], caustics: [0, 0, 0, 0], foam: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], steps: [0.708, 0.518, 0.234], fog: 0.6, fresnel: 5 },
  // lava [data: LavaAmplify.mat _Color0 (0.651, 0.301, 0), emissive; its own shader (Amplify_Lava) scrolls lava.png and lava2.png
  // through a noise texture, which we stand in for with the caustics sheet and flow [approximation]]; it is drawn over the
  // darkness, as an emissive surface
  // (_Color0 is a colour picker value, so it is turned to linear here: 0.651, 0.301 -> 0.381, 0.074; the hot veins and shore
  // [approximation: bright orange to yellow, as the emissive lava.png reads])
  3: { water: [0.381, 0.074, 0], caustics: [1, 0.3, 0.02, 1], foam: [[1, 0.62, 0.12, 1], [1, 0.45, 0.05, 0.7], [1, 0.3, 0.02, 0.4]], fog: 1, lava: true, shine: [0.762, 0.148, 0] },
  // the dirt water at Christmas: ice along the shore [data: Dirt.asset seasonalOverrideMaterial 3 -> ChristmasWater.mat, USE_TILESHEET_FOAM_COLOR]
  1000: { water: [0.25, 0.569, 0.745], caustics: [0.304, 0.571, 0.934, 0.325], foam: [[0.9, 0.9, 0.95, 1], [0.67, 0.8, 1, 0.5], [0.6, 0.69, 1, 0.25]], fresnel: 4, ice: 3, tint: [0, 0.598, 1] },
};
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const linearRgb = (c: number[]) => c.map((v, i) => (i < 3 ? linear(v) : v));
for (const m of Object.values(WATER_MATS)) {
  if (m.lava) continue; // (written in linear ones)
  m.water = linearRgb(m.water); m.caustics = linearRgb(m.caustics); m.foam = m.foam.map(linearRgb);
  if (m.tint) m.tint = linearRgb(m.tint);
}
// The light a tile of water gives its surroundings: its own, and the foam's along each side that is shore. The foam line covers about
// a tenth of a tile for each side [approximation: the game draws the line itself into its light map]
const SHORE_PART = 0.1, shores = new Map<string, number[]>();
export function waterShine(ts: number, sides: number): number[] | undefined {
  const m = WATER_MATS[matOf(ts)];
  if (!m.foamShine || !sides) return m.shine;
  const key = `${matOf(ts)}:${sides}`;
  let c = shores.get(key);
  if (!c) shores.set(key, (c = m.foam[0].slice(0, 3).map((v, i) => (m.shine?.[i] ?? 0) + v * (m.foamGlow ?? 0) * m.foamShine! * SHORE_PART * sides)));
  return c;
}
const WINTER_MAT = 1000;
// says which tilesets' water is frozen at the shore now (those that show the dirt set's Christmas sheet)
export const winter: { has: ((ts: number) => boolean) | null } = { has: null };
export const glows = (ts: number) => !!WATER_MATS[matOf(ts)].glow;
export const matOf = (ts: number) => (winter.has?.(ts) ? WINTER_MAT : WATER_MATS[ts] ? ts : 0);
const srgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
// the colour the light bounces off, 0..255
export const waterAlbedo = (ts: number) => WATER_MATS[matOf(ts)].water.map((c) => srgb(c) * 255) as [number, number, number];

// 12 numbers a corner would do; 9 are used: place (px), place in the world (px), place in the tile (0..16), the shoreline
// picture's corner in its sheet (px, -1 none) and how many tiles of water lie to the north (3 = too deep to see the bed)
export const FLOATS = 9;
const VERT = `#version 300 es
in vec2 aPosition; in vec2 aWorld; in vec2 aCell; in vec2 aSheet; in float aDepth;
out vec2 vWorld; out vec2 vCell; flat out vec2 vSheet; out float vDepth;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main(void){
  gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vWorld = aWorld; vCell = aCell; vSheet = aSheet; vDepth = aDepth;
}`;
const frag = (cpu: boolean) => `#version 300 es
precision highp float;
in vec2 vWorld; in vec2 vCell; flat in vec2 vSheet; in float vDepth; out vec4 finalColor;
uniform highp sampler2D uWave; uniform highp sampler2D ${cpu ? "uFoam" : "uBefore"}; uniform sampler2D uSheet; uniform sampler2D uCaustic; uniform sampler2D uFlow; uniform sampler2D uOffset;
uniform float uTime; uniform float uPart; uniform vec4 uView; uniform sampler2D uMirror; uniform vec4 uOver; uniform sampler2D uFront; uniform sampler2D uRock; uniform sampler2D uHot; uniform sampler2D uCrust;
// the lava's noise [disassembled: Amplify_Lava, a 2D simplex noise]
vec3 mod289(vec3 x){ return x - floor(x / 289.0) * 289.0; }
vec3 permute(vec3 x){ return mod289((x * 34.0 + 1.0) * x); }
float snoise(vec2 v){
  vec2 i = floor(v + dot(v, vec2(0.366025))), a0 = v - i + dot(i, vec2(0.211325)), s = a0.x > a0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 a1 = a0 + 0.211325 - s, a2 = a0 - 0.57735; i -= floor(i / 289.0) * 289.0;
  vec3 q = permute(permute(i.y + vec3(0.0, s.y, 1.0)) + i.x + vec3(0.0, s.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(a0, a0), dot(a1, a1), dot(a2, a2)), 0.0); m *= m; m *= m;
  vec3 x = 2.0 * fract(q * 0.024390) - 1.0, h = abs(x) - 0.5, z = x - floor(x + 0.5);
  m *= 1.792843 - 0.853735 * (z * z + h * h);
  return 130.0 * dot(m, vec3(z.x * a0.x + h.x * a0.y, z.y * a1.x + h.y * a1.y, z.z * a2.x + h.z * a2.y));
}
// [disassembled: ColorResolve, the filmic curve with weight 0.75]
vec3 filmic(vec3 x){ vec3 y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return y + (x - y) * exp(-3.0 * dot(x, vec3(0.2126, 0.7152, 0.0722))); }
uniform vec4 uWater; uniform vec4 uCausticColor; uniform vec4 uFoam1; uniform vec4 uFoam2; uniform vec4 uFoam3; uniform vec4 uSteps; uniform vec4 uGlitter; uniform vec4 uLava; uniform vec4 uGlow; uniform vec4 uTint;
vec3 toSrgb(vec3 c){ c = max(c, vec3(0.0)); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
ivec2 cell(vec2 px){ return ivec2(mod(floor(px), vec2(${W}.0, ${H}.0))); }
// height and foam, blended from the last step to this one [disassembled: _WaterSimDelta]
vec2 stateAt(vec2 px){ ${cpu ? "return vec2(texelFetch(uWave, cell(px), 0).x, texelFetch(uFoam, cell(px), 0).x);" : "return mix(texelFetch(uBefore, cell(px), 0).xz, texelFetch(uWave, cell(px), 0).xz, uPart);"} }
float waveAt(vec2 px){ return stateAt(px).x; }
float toLinear(float c){ return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void paint(void){
  if(uTint.a > 0.5){ // the bed's tint, multiplied over it before the water goes on: half of it at the shore, none 3 deep [disassembled]
    finalColor = vec4(toSrgb(mix(vec3(1.0), uTint.rgb, 0.5 * clamp(1.0 - floor(vDepth * 16.0) / 48.0, 0.0, 1.0))), 1.0);
    return;
  }
  vec2 px = floor(vWorld) + 0.5, p = px / 16.0; // drawn on the game's pixels
  // the surface's slope (its normal's x and z)
  float h0 = waveAt(px); vec2 n = -16.0 * (vec2(waveAt(px + vec2(1.0, 0.0)), waveAt(px + vec2(0.0, 1.0))) - h0); n /= sqrt(dot(n, n) + 1.0);
  // (the game's maps count upward, ours down the screen)
  vec2 o = (texture(uOffset, p * 0.65 - vec2(0.0, uTime * 0.2)).xy - 0.5) * vec2(1.0, -1.0);
  float seen = pow(clamp(1.0 - floor(vDepth * 16.0) / 48.0, 0.0, 1.0), uWater.a);
  vec3 col = uWater.rgb * (1.0 - seen); float a = 1.0 - seen; // the bed under it shows through the rest
  // the mirror: more of it the flatter you look at the water (the camera looks down at 45 degrees [approximation])
  vec2 m = floor(px + n * 16.0 - vec2(0.0, 4.0)) - uView.xy;
  if(m.x >= 0.0 && m.y >= 0.0 && m.x < uView.z && m.y < uView.w){
    vec4 r = texelFetch(uMirror, ivec2(m), 0);
    if(r.a > 0.0){
      float face = 0.7071 * (sqrt(max(0.0, 1.0 - dot(n, n))) + n.y), k = 0.05 + 0.95 * pow(clamp(1.0 - face, 0.0, 1.0), uSteps.w);
      col += vec3(toLinear(r.r / r.a), toLinear(r.g / r.a), toLinear(r.b / r.a)) * r.a * k;
      a = 1.0 - (1.0 - a) * (1.0 - k * r.a);
    }
  }
  // foam: the shoreline picture, moved a little by the noise and the waves, raised where the waves foam
  float fa = 0.0; vec4 ice = vec4(0.0);
  if(vSheet.x >= 0.0){
    vec2 c = clamp(floor(vCell) + 0.5 + o * max(uLava.z, 1.0) + n * 3.0, vec2(0.5), vec2(15.5));
    vec4 s = texelFetch(uSheet, ivec2(vSheet + c), 0);
    if(uLava.z > 0.0){ if(s.a > 0.0) ice = vec4(toLinear(s.r / s.a), toLinear(s.g / s.a), toLinear(s.b / s.a), s.a); } else fa = s.a;
  }
  float f = stateAt(px + o * 3.2).y;
  if(f > uSteps.z) fa = max(fa, 0.4472);
  if(f > uSteps.y) fa = max(fa, 0.7071);
  if(f > uSteps.x) fa = 1.0;
  vec4 foam = fa > 0.7746 ? uFoam1 : fa > 0.5477 ? uFoam2 : fa > 0.0 ? uFoam3 : vec4(0.0);
  foam = vec4(mix(foam.rgb, ice.rgb, ice.a), max(foam.a, ice.a)); // [disassembled: the USE_TILESHEET_FOAM_COLOR variant]
  if(uLava.y > 0.0){ // only the glow, added to what is there [disassembled: water colour + _EmissiveColor, foam x (light + _FoamEmissiveColor)]
    // what floats on glowing water is lit by it: foam and the caustics [approximation: at half the glow's strength]
    vec3 own = uGlow.rgb * 0.5;
    vec3 g = mix(uGlow.rgb * (1.0 - seen), foam.rgb * (uGlow.a + own), foam.a);
    vec2 gw = (texture(uFlow, (p * 0.04 - vec2(0.0, uTime * 0.002)) * vec2(1.0, 2.0)).xy - 0.5) * vec2(1.0, -1.0);
    float gc = toLinear(texture(uCaustic, (p * 0.05 + n * 0.1 + gw * 0.4) * vec2(1.0, 2.0)).x);
    g += gc * uCausticColor.rgb * uCausticColor.a * own;
    // (its own light falls back on it through the light map, so only a part is added here [approximation: set by a screenshot of the game])
    finalColor = vec4(min(toSrgb(g * (uGlow.g > 0.1 ? 0.03 : 1.0)), vec3(1.0)), 0.0);
    return;
  }
  col = mix(col, foam.rgb, foam.a); a = mix(a, 1.0, foam.a);
  // caustics: one sheet of light, bent by a slow flow map and by the waves
  vec2 w = (texture(uFlow, (p * 0.04 - vec2(0.0, uTime * 0.002)) * vec2(1.0, 2.0)).xy - 0.5) * vec2(1.0, -1.0);
  // (its picture is in screen colours, the maths in linear ones [data: caustics_1.png sRGBTexture 1])
  float c = toLinear(texture(uCaustic, (p * 0.05 + n * 0.1 + w * 0.4) * vec2(1.0, 2.0)).x);
  float ca = c * uCausticColor.a;
  col = col * (1.0 - ca) + c * uCausticColor.rgb; a = 1.0 - (1.0 - a) * (1.0 - ca);
  if(uGlitter.a > 0.0){
    float g = sin(hash(px) * 12.566 + uTime * 0.6 + (n.x + n.y) * 0.5);
    col += uGlitter.rgb * smoothstep(0.99, 1.0, g) * pow(hash(px + 17.0), 1.0 / uGlitter.a);
  }
  if(uLava.x > 0.0 && uLava.w > 0.0){
    // lava [disassembled: Amplify_Lava]: two pictures carried about by the noise; the hot one shines, cooling to crust along the shore
    vec2 at = vec2(p.x, -p.y) + vec2(-0.5, 0.5), dr = vec2(0.25 * uTime, 0.0);
    vec2 uv = at + 0.3 * (0.5 + 0.5 * vec2(snoise((at + dr) * 0.3), snoise((at - dr) * 0.3)));
    // how far the nearest shore is, side by side and corner by corner (vSheet.x: the sides without lava)
    vec2 c = vCell / 16.0; int sides = int(vSheet.x + 0.5); float e = 1.0;
    if((sides & 1) != 0) e *= c.x; if((sides & 2) != 0) e *= 1.0 - c.x; if((sides & 4) != 0) e *= c.y; if((sides & 8) != 0) e *= 1.0 - c.y;
    if((sides & 16) != 0) e *= min(length(c), 1.0); if((sides & 32) != 0) e *= min(length(c - vec2(1.0, 0.0)), 1.0);
    if((sides & 64) != 0) e *= min(length(c - vec2(0.0, 1.0)), 1.0); if((sides & 128) != 0) e *= min(length(c - 1.0), 1.0);
    vec2 tx = vec2(uv.x, -uv.y);
    vec4 hot = texture(uHot, tx), rock = texture(uRock, tx);
    float crust = (texture(uCrust, vec2(at.x, -at.y) * 0.25).r - 0.5) * 1.72;
    float b = min(pow(max((crust * (1.0 - e) + hot.a) * e * 8.3, 0.0), 2.5), 1.0);
    vec3 h3 = hot.rgb / max(hot.a, 0.004), glow = vec3(toLinear(h3.r), toLinear(h3.g), toLinear(h3.b)) * b * 2.5;
    // the rock under it, in the lava's own light [approximation: a fixed light, as the light map isn't read here]
    vec3 lit = vec3(toLinear(rock.r), toLinear(rock.g), toLinear(rock.b)) * vec3(1.5, 0.5, 0.2);
    finalColor = vec4(min(toSrgb(filmic(glow + lit)), vec3(1.0)), 1.0);
    return;
  }
  if(uLava.x > 0.0){
    // lava: its own veined picture, solid [data: tileset_Lava_water.png], with a slow drifting glow [approximation: Amplify_Lava wasn't read]
    float v = texture(uCaustic, vec2(p.x, p.y * 2.0) * 0.035 + w * 0.8 + vec2(uTime * 0.004, uTime * 0.002)).x;
    col = uWater.rgb;
    if(vSheet.x >= 0.0){ vec3 s = texelFetch(uSheet, ivec2(vSheet + clamp(floor(vCell) + 0.5, vec2(0.5), vec2(15.5))), 0).rgb; col = vec3(toLinear(s.r), toLinear(s.g), toLinear(s.b)); }
    col *= 0.7 + 0.6 * smoothstep(0.15, 0.85, v);
    a = 1.0;
  }
  a = clamp(a, 0.0, 1.0);
  finalColor = vec4(a > 0.0 ? min(toSrgb(col / a), vec3(1.0)) * a : vec3(0.0), a);
}
// lava and what glows is drawn after all that stands, so what stands over it is left out of it here
void main(void){
  paint();
  vec2 q = floor(vWorld) - uOver.xy;
  if((uLava.x > 0.5 || uLava.y > 0.5) && q.x >= 0.0 && q.y >= 0.0 && q.x < uOver.z && q.y < uOver.w) finalColor *= 1.0 - texelFetch(uFront, ivec2(q), 0).a;
}`;

export function makeWater(sim: WaveSim | GpuWaves, caustic: Texture, flow: Texture, offset: Texture, lava?: { rock: Texture; hot: Texture; crust: Texture }) {
  const grid = (resource: Float32Array) => new BufferImageSource({ resource, width: W, height: H, format: "r32float", scaleMode: "nearest", alphaMode: "no-premultiply-alpha" });
  const cpu = sim instanceof WaveSim ? { wave: grid(sim.h), foam: grid(sim.foam) } : null;
  const time = new UniformGroup({ uTime: { value: 0, type: "f32" }, uPart: { value: 1, type: "f32" }, uView: { value: new Float32Array(4), type: "vec4<f32>" }, uOver: { value: new Float32Array(4), type: "vec4<f32>" } });
  let mirror: Texture = Texture.EMPTY, front: Texture = Texture.EMPTY;
  const glProgram = GlProgram.from({ name: "water", vertex: VERT, fragment: frag(!!cpu) });
  const shaders = new Map<string, Shader>();
  const vec = (v: number[]) => ({ value: new Float32Array(v), type: "vec4<f32>" as const });
  const shaderFor = (ts: number, sheet: Texture, glow: boolean, tint: boolean) => {
    const key = `${ts}:${sheet.source.uid}:${glow}:${tint}`;
    let s = shaders.get(key);
    if (!s) {
      const m = WATER_MATS[ts], fog = m.fog ?? 0.3;
      const mat = new UniformGroup({
        uWater: vec([...m.water, fog ** 4 * 100]), uCausticColor: vec(m.caustics), uFoam1: vec(m.foam[0]), uFoam2: vec(m.foam[1]), uFoam3: vec(m.foam[2]),
        uSteps: vec([...(m.steps ?? [0.75, 0.5, 0.25]), m.fresnel ?? 2]), uGlitter: vec(m.glitter ?? [0, 0, 0, 0]), uLava: vec([m.lava ? 1 : 0, glow ? 1 : 0, m.ice ?? 0, lava ? 1 : 0]), uTint: vec([...(m.tint ?? [1, 1, 1]), tint ? 1 : 0]), uGlow: vec([...(m.glow ?? [0, 0, 0]), m.foamGlow ?? 0]),
      });
      s = new Shader({ glProgram, resources: { time, mat, uWave: cpu?.wave ?? (sim as GpuWaves).source, ...(cpu ? { uFoam: cpu.foam } : { uBefore: (sim as GpuWaves).before }), uMirror: mirror.source, uFront: front.source, uRock: (lava?.rock ?? caustic).source, uRockSampler: (lava?.rock ?? caustic).source.style, uHot: (lava?.hot ?? caustic).source, uHotSampler: (lava?.hot ?? caustic).source.style, uCrust: (lava?.crust ?? caustic).source, uCrustSampler: (lava?.crust ?? caustic).source.style, uSheet: sheet.source, uCaustic: caustic.source, uCausticSampler: caustic.source.style, uFlow: flow.source, uFlowSampler: flow.source.style, uOffset: offset.source, uOffsetSampler: offset.source.style } });
      shaders.set(key, s);
    }
    return s;
  };
  let left = 0, clock = 0, was = 2;
  return {
    sim,
    // the upside-down picture of what stands by the water, and where its corner lies (world px)
    setMirror(t: Texture, x: number, y: number) {
      if (t !== mirror) { mirror = t; for (const s of shaders.values()) s.resources.uMirror = t.source; }
      (time.uniforms.uView as Float32Array).set([x, y, t.width, t.height]);
      time.update();
    },
    // the picture of what stands over the lava, and where its corner lies (world px); empty: nothing does
    setFront(t: Texture, x: number, y: number) {
      if (t !== front) { front = t; for (const s of shaders.values()) s.resources.uFront = t.source; }
      (time.uniforms.uOver as Float32Array).set(t === Texture.EMPTY ? [0, 0, 0, 0] : [x, y, t.width, t.height]);
      time.update();
    },
    realLava: !!lava, // its tiles say which sides are shore instead of a place in the sheet
    // one mesh for the water tiles of a chunk that share a material
    mesh(ts: number, sheet: Texture, corners: number[], glow = false, tint = false) {
      const quads = corners.length / FLOATS / 4, ix = new Uint32Array(quads * 6);
      for (let q = 0; q < quads; q++) ix.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
      const buffer = new Buffer({ data: new Float32Array(corners), usage: BufferUsage.VERTEX });
      const at = (offset: number, format: "float32x2" | "float32" = "float32x2") => ({ buffer, format, stride: FLOATS * 4, offset });
      const geometry = new Geometry({ attributes: { aPosition: at(0), aWorld: at(8), aCell: at(16), aSheet: at(24), aDepth: at(32, "float32") }, indexBuffer: new Buffer({ data: ix, usage: BufferUsage.INDEX }) });
      const m = new Mesh({ geometry, shader: shaderFor(ts, sheet, glow, tint), state: State.for2d() });
      if (tint) m.blendMode = "multiply";
      m.on("destroyed", () => geometry.destroy(true));
      return m;
    },
    // quality: 0 the water lies still, 1 at half speed, 2 in full [decompiled: CameraManager.UpdateDynamicWaterSetting; approximation: at 1 the game
    // also works out coarser waves with a quarter of the foam]
    update(dt: number, now: number, quality = 2) {
      time.uniforms.uTime = now;
      if (quality !== was) { was = quality; if (!quality) sim.calm(); }
      left = Math.min(left + dt * (quality === 1 ? 0.5 : 1), WAVE_STEP * 2.99); // (never more than 2 steps a frame)
      let ran = false;
      while (left >= WAVE_STEP) { left -= WAVE_STEP; clock += WAVE_STEP; if (sim.count && (quality || sim.unsettled)) { sim.step(WAVE_STEP, clock); ran = true; } }
      time.uniforms.uPart = left / WAVE_STEP;
      time.update();
      if (!ran) return;
      if (sim instanceof WaveSim) { cpu!.wave.resource = sim.h; cpu!.foam.resource = sim.foam; cpu!.wave.update(); cpu!.foam.update(); }
      else for (const s of shaders.values()) { s.resources.uWave = sim.source; s.resources.uBefore = sim.before; }
    },
  };
}
export type Water = ReturnType<typeof makeWater>;
