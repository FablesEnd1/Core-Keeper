import { expect, it } from "vitest";
import { pageWidth } from "../src/phone";

it("leaves room for the whole 480 by 270 picture, twice as big, on any phone", () => {
  for (const [w, h] of [[844, 390], [390, 844], [915, 412], [667, 375], [960, 360], [360, 640]]) {
    const W = pageWidth(w, h), H = (W * h) / w;
    expect(W, `${w}x${h}`).toBeGreaterThanOrEqual(960); expect(H, `${w}x${h}`).toBeGreaterThanOrEqual(540);
  }
});
