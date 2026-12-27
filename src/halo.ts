// The light that something shining by itself spills over its surroundings: the game blooms the finished picture, where the Core's
// blue reaches 4 [data: threshold 1.9, intensity 0.2; decompiled: UpdateBloom]. What is only lit gets this in the light filter;
// this is the same sum for one glowing picture. [approximation: two rings of 6 samples; the glow and the floor are added after the tonemap]
import { Filter, GlProgram, UniformGroup, type Sprite } from "pixi.js";

export const BLOOM = { over: 1.9, strength: 0.2 };
/** Whether a colour of light is bright enough to spill at all. */
export const spills = (em: number[]) => Math.max(...em) > BLOOM.over;

export class Halo {
  private u = new UniformGroup({ uEm: { value: new Float32Array(4), type: "vec4<f32>" } });
  private filter = new Filter({
    padding: 40,
    glProgram: GlProgram.from({
      name: "halo",
      vertex: `in vec2 aPosition; out vec2 vTextureCoord;
        uniform vec4 uInputSize; uniform vec4 uOutputFrame; uniform vec4 uOutputTexture;
        void main(void){
          vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
          position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
          position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
          gl_Position = vec4(position, 0.0, 1.0);
          vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
        }`,
      fragment: `in vec2 vTextureCoord; out vec4 finalColor;
        uniform sampler2D uTexture; uniform highp vec4 uInputSize; uniform vec4 uEm; // the light's colour, the width on the screen
        vec3 toLin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
        vec3 toSrgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        vec3 glare(vec2 o){ return max(toLin(texture(uTexture, vTextureCoord + o * uInputSize.zw).rgb) * uEm.rgb - ${BLOOM.over.toFixed(1)}, 0.0); }
        void main(void){
          vec3 b = glare(vec2(0.0)) * 2.0;
          for(int i = 0; i < 6; i++){ float a = float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)) * uEm.w; b += glare(d * 0.5) + glare(d) * 0.5; }
          vec3 x = clamp(${BLOOM.strength.toFixed(1)} * b / 11.0, 0.0, 1.0);
          finalColor = vec4(toSrgb(x), 0.0);
        }`,
    }),
    resources: { halo: this.u },
  });
  readonly spr: Sprite;
  constructor(spr: Sprite) { this.spr = spr; spr.blendMode = "add"; spr.visible = false; this.filter.blendMode = "add"; spr.filters = [this.filter]; }
  /** em: the light's colour (linear, may be over 1); width: how far it spills, in screen pixels (0: off). */
  show(of: Sprite, em: number[], width: number) {
    const on = this.spr.visible = of.visible && width > 0 && spills(em);
    if (!on) return;
    this.spr.texture = of.texture; this.spr.anchor.copyFrom(of.anchor); this.spr.position.copyFrom(of.position);
    (this.u.uniforms.uEm as Float32Array).set([em[0], em[1], em[2], width]);
  }
}