// ---------- The game's own world generator, run on the GPU ----------
// Core Keeper generates its terrain with a compute shader (ComputeShader/CoreKeeperWorld.asset).
// tools/convert-world-shader.mjs turns that shader (decompiled from its SPIR-V) into a WebGL2
// fragment shader where each output pixel is one tile. This module runs it for an area and returns
// one packed value per tile, laid out like the game's Color32 output:
//   byte 0 = procedural tile type index, byte 1 = biome index, byte 2 low bits = flags
//   (1 floor, 2 roof hole, 8 great wall), byte 3 top 3 bits = resource index.
// The parameters come from the player's "CoreKeeper World Default Parameters.asset".
import fragSrc from "./world.frag?raw";

const VERT = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export type WorldParams = Record<string, number | number[]>;

// Read the parameters asset: top-level numbers and one section per biome, turned into the shader's
// uniform names (_Ring1Size, _Dirt_ChamberThreshold, ...). [decompiled: CoreKeeperWorldParameters
// sets each uniform from the field of the same name]
export function parseWorldParams(text: string): WorldParams {
  const out: WorldParams = {};
  let section = "";
  for (const raw of text.split(/\r?\n/)) {
    const top = /^  (\w+):\s*(.*)$/.exec(raw);
    const sub = /^    (\w+):\s*(.*)$/.exec(raw);
    const m = top ?? sub;
    if (!m) continue;
    const [, key, val] = m;
    if (top) section = val === "" ? key : "";
    const name = sub && section ? `_${section[0].toUpperCase()}${section.slice(1)}_${key[0].toUpperCase()}${key.slice(1)}` : top && val !== "" ? `_${key[0].toUpperCase()}${key.slice(1)}` : null;
    if (!name) continue;
    const vec = /\{x: ([-\d.eE]+), y: ([-\d.eE]+)(?:, z: ([-\d.eE]+), w: ([-\d.eE]+))?\}/.exec(val);
    if (vec) out[name] = vec.slice(1).filter((v) => v !== undefined).map(Number);
    else if (/^-?[\d.eE]+$/.test(val)) out[name] = Number(val);
  }
  return out;
}

// The world shader takes most of the loading time to compile and is the same for every world, so it can be started before one is picked
let early: { gl: WebGL2RenderingContext; prog: WebGLProgram; parts: WebGLShader[] } | null = null;
const beginProgram = (gl: WebGL2RenderingContext) => {
  const prog = gl.createProgram()!;
  const parts = ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fragSrc]] as const).map(([type, src]) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
    return s;
  });
  gl.bindAttribLocation(prog, 0, "a_pos");
  gl.linkProgram(prog);
  return { gl, prog, parts };
};
// PERF: compile the world shader while the menu is up instead of behind the loading screen — same source, same program; only the waiting moves
export function warmWorldGpu() {
  const gl = document.createElement("canvas").getContext("webgl2");
  // (without this extension the browser can't be asked how far it is without waiting for it)
  const ext = gl?.getExtension("KHR_parallel_shader_compile");
  if (!gl || !ext) return;
  const mine = (early = beginProgram(gl));
  // the driver only moves on to the next stage when it's asked; the question itself doesn't wait
  const ask = () => { if (early === mine && !gl.isContextLost() && !gl.getProgramParameter(mine.prog, ext.COMPLETION_STATUS_KHR)) setTimeout(ask, 250); };
  setTimeout(ask, 250);
}

export class WorldGpu {
  private gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private fb: WebGLFramebuffer;
  private tex: WebGLTexture;
  private size = 0;
  private uOrigin: WebGLUniformLocation | null;
  private uFlip: WebGLUniformLocation | null;
  private uHeight: WebGLUniformLocation | null;
  private uStep: WebGLUniformLocation | null;

  constructor(params: WorldParams, seed: number) {
    const begun = early && !early.gl.isContextLost() ? early : null;
    early = null;
    const gl = begun?.gl ?? document.createElement("canvas").getContext("webgl2");
    if (!gl) throw new Error("WebGL2 is not available");
    this.gl = gl;
    const { prog, parts } = begun ?? beginProgram(gl);
    for (const s of parts) if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("world shader: " + gl.getShaderInfoLog(s));
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("world shader link: " + gl.getProgramInfoLog(prog));
    this.prog = prog;
    gl.useProgram(prog);
    // full-screen triangle
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.uOrigin = gl.getUniformLocation(prog, "u_origin");
    this.uFlip = gl.getUniformLocation(prog, "u_flipY");
    this.uHeight = gl.getUniformLocation(prog, "u_height");
    this.uStep = gl.getUniformLocation(prog, "u_step");
    this.fillUniformBlock(params, seed);
    this.fb = gl.createFramebuffer()!;
    this.tex = gl.createTexture()!;
  }

  // Fill the CGlobals uniform block, using the offsets the driver reports for each field
  private fillUniformBlock(params: WorldParams, seed: number) {
    const gl = this.gl, prog = this.prog;
    const block = gl.getUniformBlockIndex(prog, "CGlobals");
    const size = gl.getActiveUniformBlockParameter(prog, block, gl.UNIFORM_BLOCK_DATA_SIZE) as number;
    const indices = gl.getActiveUniformBlockParameter(prog, block, gl.UNIFORM_BLOCK_ACTIVE_UNIFORM_INDICES) as Uint32Array;
    const offsets = gl.getActiveUniforms(prog, [...indices], gl.UNIFORM_OFFSET) as number[];
    const data = new ArrayBuffer(size);
    const f = new Float32Array(data), i32 = new Int32Array(data), u32 = new Uint32Array(data);
    [...indices].forEach((idx, k) => {
      const info = gl.getActiveUniform(prog, idx)!;
      const name = info.name.replace(/^CGlobals\./, "");
      const at = offsets[k] / 4;
      // the seed goes through a float first, exactly like the game ((int)(float)globalSeed)
      if (name === "_GlobalSeed") { u32[at] = Math.fround(seed | 0) >>> 0; return; } // (globalSeed is a signed int)
      // the compute shader skips threads past _Count; every pixel here is a real point
      if (name === "_Count") { u32[at] = 0x7fffffff; return; }
      const v = params[name];
      if (v === undefined) return;
      if (info.type === gl.INT) i32[at] = Number(v);
      else if (info.type === gl.UNSIGNED_INT) u32[at] = Number(v) >>> 0;
      else if (Array.isArray(v)) v.forEach((x, j) => (f[at + j] = x));
      else f[at] = v;
    });
    const ubo = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferData(gl.UNIFORM_BUFFER, data, gl.STATIC_DRAW);
    gl.uniformBlockBinding(prog, block, 0);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
  }

  // Generate a size x size area whose first tile sits at world position (x0, z0) in the game's
  // coordinates (x east, z north); row r of the result is z0 + r.
  // (step > 1: one output pixel every step tiles, for a coarse map of a big area)
  generate(x0: number, z0: number, size: number, step = 1): Uint32Array {
    const gl = this.gl;
    // (a smaller picture uses a corner of the last one's)
    if (size > this.size || this.size > 256) {
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32UI, size, size, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
      this.size = size;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.viewport(0, 0, size, size);
    gl.useProgram(this.prog);
    gl.uniform2f(this.uOrigin, x0, z0);
    gl.uniform1f(this.uFlip, 0);
    gl.uniform1f(this.uHeight, size);
    gl.uniform1f(this.uStep, step);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const px = new Uint32Array(size * size * 4);
    gl.readPixels(0, 0, size, size, gl.RGBA_INTEGER, gl.UNSIGNED_INT, px);
    const out = new Uint32Array(size * size);
    for (let k = 0; k < out.length; k++) out[k] = px[k * 4];
    return out;
  }
}
