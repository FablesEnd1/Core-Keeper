import { Filter, GlProgram, UniformGroup } from "pixi.js";
import { prefs } from "./prefs";

// The whole picture's last step: the brightness and colour output settings [decompiled: CameraManager.UpdateTonemappingGammaAndColorDepth:
// outputGamma 1 - brightness / 2, outputLimitColorBitDepth, ditherOutput]. 15-bit keeps 5 bits of each colour
// [guess: the dither is a 4 x 4 pattern over the game's own pixels; its shader isn't in the export]
const VERT = `in vec2 aPosition; out vec2 vTextureCoord;
uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
void main(void){
  vec2 p = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  gl_Position = vec4(p.x * (2.0 / uOutputTexture.x) - 1.0, p.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`;
const POST_FRAG = `in vec2 vTextureCoord; out vec4 finalColor;
uniform sampler2D uTexture; uniform highp vec4 uInputSize; uniform vec4 uPost; // gamma, colours, game pixel
float b2(vec2 a){ a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
void main(void){
  vec4 c = texture(uTexture, vTextureCoord);
  vec3 k = pow(clamp(c.rgb, 0.0, 1.0), vec3(uPost.x));
  if(uPost.y > 0.5){
    vec2 p = mod(floor(vTextureCoord * uInputSize.xy / uPost.z), 4.0);
    float d = uPost.y > 1.5 ? b2(p * 0.5) * 0.25 + b2(p) + 0.03125 : 0.5;
    k = floor(k * 31.0 + d) / 31.0;
  }
  finalColor = vec4(k, c.a);
}`;
export function makePost() {
  const uni = new UniformGroup({ uPost: { value: new Float32Array([1, 0, 1, 0]), type: "vec4<f32>" } });
  const filter = new Filter({ glProgram: GlProgram.from({ name: "cavekit-post", vertex: VERT, fragment: POST_FRAG }), resources: { uni } });
  const on = [filter];
  /** the filters the stage needs now: none while both settings are as they start */
  return (px: number): Filter[] | null => {
    if (!prefs.brightness && !prefs.colors) return null;
    (uni.uniforms.uPost as Float32Array).set([1 - prefs.brightness / 2, prefs.colors, px, 0]);
    uni.update();
    return on;
  };
}
