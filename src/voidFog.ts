// The void a boss fills its place with: a dark cloud with holes where it is safe.
// [approximation: a dark cloud with holes and a bright rim; the game's void shader isn't in the export]
import { type Container, Sprite, Texture } from "pixi.js";

export class VoidFog {
  private a = 0; private skip = 0; private pic: { c: HTMLCanvasElement; t: Texture; s: Sprite } | null = null;
  // reach: how far it goes, in tiles; dot: how many pixels wide one of its dots is; hole: how wide the safe spots are
  private layer: Container; private T: number; private reach: number; private dot: number;
  constructor(layer: Container, T: number, reach: number, dot = 2) { this.layer = layer; this.T = T; this.reach = reach; this.dot = dot; }
  draw(on: boolean, x: number, y: number, safe: { x: number; y: number }[], hole: number, clock: number) {
    const { T, reach: R, dot: D } = this;
    this.a = Math.max(0, Math.min(1, this.a + (on ? 1 : -1) / 120));
    if (!this.a) { if (this.pic) this.pic.s.visible = false; return; }
    const size = (R * 2 * T) / D;
    if (!this.pic) { const c = document.createElement("canvas"); c.width = c.height = size; const t = Texture.from(c); t.source.scaleMode = "nearest"; const s = new Sprite(t); s.scale.set(D); this.layer.addChild(s); this.pic = { c, t, s }; }
    const { c, t, s } = this.pic, g = c.getContext("2d")!, r = on ? hole : 0, u = T / D;
    const blob = (bx: number, by: number, rad: number, k: number) => { g.beginPath(); for (let i = 0; i <= 144; i++) { const a = (i / 144) * Math.PI * 2, q = rad * u + Math.sin(a * 5 + clock * 1.7 + k) * 1.6 + Math.sin(a * 9 - clock * 2.3 + k) * 1.1; g.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q); } g.closePath(); };
    s.visible = true; s.alpha = this.a * 0.82; s.position.set(Math.round((x - R) * T), Math.round((y - R) * T));
    if (this.skip-- > 0) return; // (a new picture every third frame is enough, and a big one takes a while)
    this.skip = 2;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, size, size);
    blob(size / 2, size / 2, R - 0.5, 0); g.fillStyle = "#12061f"; g.fill();
    const specks = Math.round(90 * (R / 25) ** 2);
    g.fillStyle = "#2b215f"; for (let i = 0; i < specks; i++) { const a = i * 2.4, n = Math.sin(i * 12.9898) * 43758.5453, q = Math.sqrt(n - Math.floor(n)) * (R - 1) * u, z = 1 + ((i + Math.floor(clock * 6)) % 4); g.fillRect(Math.round(size / 2 + Math.cos(a + clock * 0.05) * q), Math.round(size / 2 + Math.sin(a + clock * 0.05) * q), z, z); }
    if (r > 0) {
      g.fillStyle = "#8539d1"; safe.forEach((p, i) => { blob((p.x - x + R) * u, (p.y - y + R) * u, r + 0.2, i); g.fill(); });
      g.globalCompositeOperation = "destination-out"; safe.forEach((p, i) => { blob((p.x - x + R) * u, (p.y - y + R) * u, r, i); g.fill(); });
    }
    t.source.update();
  }
  clear() { this.skip = 0; if (this.pic) { this.pic.s.destroy(); this.pic.t.destroy(true); this.pic = null; } this.a = 0; }
}
