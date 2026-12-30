// The mouse pointer's and the crosshair's colours: each picture's shades become a skin's colours, dark to light
// [data: GradientMapDataBlock/Cursors; the order of the skins from CursorSkins / AimSkins, whose first is the default]
const C: Record<string, [string[], string]> = {
  White: [["#677fae", "#a1aedd", "#ffffff"], "#ffffff"], Blue: [["#143eab", "#1885d8", "#19bdc6"], "#19bdc6"], Red: [["#5e2a28", "#b43221", "#c76369"], "#b43221"],
  Green: [["#0f5630", "#239029", "#a3ce4a"], "#5ca537"], Yellow: [["#824223", "#a88b37", "#f2df3a"], "#f2df3a"], Purple: [["#4e3c6d", "#954d94", "#ee62a6"], "#ee62a6"],
};
const ORDER = ["White", "Blue", "Red", "Green", "Yellow", "Purple"];
export const cursorRamp = (i: number) => C[i ? ORDER[i - 1] : "Blue"][0];
// (the white outlined crosshair has no colours of its own in the data: black and white [guess])
export const aimRamp = (i: number, outline: boolean) => { const c = C[i ? ORDER[i - 1] : "White"][1]; return outline ? ["#000000", c] : [c]; };
// the pointer's picture is in the blue skin's own colours: which shade a pixel is shows in its red
export const POINTER_REDS = [20, 24, 25];
export const AIM_FILES = ["aim_0.png", "aim_Outline_0.png"];

export function recolour(src: CanvasImageSource, x: number, y: number, w: number, h: number, ramp: string[], reds?: number[]): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  g.drawImage(src, x, y, w, h, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let k = 0; k < d.length; k += 4) {
    if (!d[k + 3]) continue;
    const n = parseInt(ramp[reds ? Math.max(0, reds.indexOf(d[k])) : Math.min(ramp.length - 1, Math.floor((d[k] * ramp.length) / 256))].slice(1), 16);
    d[k] = n >> 16; d[k + 1] = (n >> 8) & 255; d[k + 2] = n & 255;
  }
  g.putImageData(img, 0, 0);
  return cv;
}
