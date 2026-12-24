// Turns the game's world-generation compute shader (decompiled to GLSL 450 from the SPIR-V in the
// player's ComputeShader/CoreKeeperWorld.asset, see tools/README-worldgen.md) into a WebGL2
// fragment shader that computes one world tile per output pixel.
//
//   node tools/convert-world-shader.mjs <world.glsl> src/worldgen/world.frag
//
// Changes made (the generation math itself is left exactly as decompiled):
// - GLSL 450 compute header -> GLSL ES 3.00 fragment header
// - the CGlobals uniform block loses its binding qualifier (WebGL2 sets bindings from JS)
// - the position input buffer is replaced by the pixel's world position (u_origin + pixel + 0.5,
//   passed as the same float bits the game's point buffer holds)
// - the output buffer write becomes a write to an unsigned integer render target
// - bitfieldInsert (not in GLSL ES 3.00) gets an equivalent helper
import fs from "node:fs";

const [inFile, outFile] = process.argv.slice(2);
let src = fs.readFileSync(inFile, "utf8").replace(/\r\n/g, "\n");

// header
src = src.replace(/^#version 450\nlayout\(local_size_x = \d+, local_size_y = \d+, local_size_z = \d+\) in;\n/, "");
const header = [
  "#version 300 es",
  "precision highp float;",
  "precision highp int;",
  "uniform vec2 u_origin; // world position of output pixel (0, 0)",
  "uniform float u_flipY; // 1 = output row 0 is the northmost row",
  "uniform float u_height;",
  "uniform float u_step; // tiles between output pixels (1 = every tile; more for a coarse map)",
  "layout(location = 0) out uvec4 o_data;",
  "int cavekit_ftoi(float x) { return int(x); }",
  "ivec4 cavekit_ftoi(vec4 x) { return ivec4(x); }",
  "int cavekit_bitfieldInsert(int base, int insert, int offset, int bits) {",
  "  int mask = (bits >= 32) ? -1 : (((1 << bits) - 1) << offset);",
  "  return (base & ~mask) | ((insert << offset) & mask);",
  "}",
  "",
].join("\n");

// uniform block: drop binding
src = src.replace(/layout\(binding = \d+, std140\) uniform CGlobals/, "layout(std140) uniform CGlobals");

// storage buffers -> removed
src = src.replace(/layout\(binding = \d+, std430\) readonly buffer _PositionBuffer\n\{[^}]*\} (_\d+);\n/, (_m, name) => {
  globalThis.posName = name;
  return "";
});
src = src.replace(/layout\(binding = \d+, std430\) buffer _DataBuffer_origX0X\n\{[^}]*\} (_\d+);\n/, (_m, name) => {
  globalThis.dataName = name;
  return "";
});
if (!globalThis.posName || !globalThis.dataName) throw new Error("buffer blocks not found");

// position reads: buffer[i].value[0] / value[1] -> bits of the pixel's world position
src = src.replace(new RegExp(`${globalThis.posName}\\._PositionBuffer_buf\\[[^\\]]+\\]\\.value\\[0\\]`, "g"), "floatBitsToUint(cavekit_pos.x)");
src = src.replace(new RegExp(`${globalThis.posName}\\._PositionBuffer_buf\\[[^\\]]+\\]\\.value\\[1\\]`, "g"), "floatBitsToUint(cavekit_pos.y)");
// output write
src = src.replace(new RegExp(`${globalThis.dataName}\\._DataBuffer_origX0X_buf\\[[^\\]]+\\]\\.value\\[0\\] = ([^;]+);`, "g"), "o_data = uvec4($1, 0u, 0u, 1u);");
src = src.replace(/gl_GlobalInvocationID\.x/g, "0u");
src = src.replace(/\bbitfieldInsert\(/g, "cavekit_bitfieldInsert(");

// Small integers kept as raw bits inside float variables (the compiler's habit) become denormal
// floats, which GPUs flush to zero. Store them as ordinary floats instead: denormal literals become
// float(N), intBitsToFloat(n) becomes float(n) and floatBitsToInt(x) becomes int(x) (exact for the
// small values involved). The real float bitcasts (positions, the 1.0 mask) are left alone.
const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer);
src = src.replace(/(-?)(\d+\.\d+(?:e-?\d+)?)/g, (m, sign, num) => {
  const v = Number(num);
  if (v === 0 || Math.abs(v) >= 1.1754943508222875e-38) return m;
  f32[0] = v;
  return `${sign}float(${i32[0]})`;
});
src = src.replace(/\bintBitsToFloat\(/g, "float(");
src = src.replace(/\bfloatBitsToInt\(/g, "cavekit_ftoi(");

// the pixel's world position, computed at the start of main()
src = src.replace(/void main\(\)\n\{\n/, "void main()\n{\n    vec2 cavekit_px = floor(gl_FragCoord.xy);\n    if (u_flipY > 0.5) cavekit_px.y = u_height - 1.0 - cavekit_px.y;\n    vec2 cavekit_pos = u_origin + cavekit_px * max(u_step, 1.0) + 0.5;\n");

fs.writeFileSync(outFile, header + src);
console.log(`wrote ${outFile} (${(header + src).length} chars)`);
