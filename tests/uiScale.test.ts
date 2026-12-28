import { describe, expect, it } from "vitest";
import { UI_TALL, uiScale } from "../src/phone";

describe("the UI's size", () => {
  it("stays as it was where everything fits", () => {
    expect(uiScale(1920, 1080, false)).toBe(4);
    expect(uiScale(1366, 768, false)).toBe(3);
    expect(uiScale(2400, 1350, false)).toBe(5);
  });
  it("never cuts the top or bottom off in a low window", () => {
    for (const [w, h] of [[1264, 625], [1920, 945], [1280, 720], [1536, 730], [2560, 600]]) {
      const k = uiScale(w, h, false);
      expect(k * UI_TALL).toBeLessThanOrEqual(h);
    }
    expect(uiScale(1264, 625, false)).toBe(2);
  });
  it("is never less than 1, and a phone goes by both its sides", () => {
    expect(uiScale(300, 150, false)).toBe(1);
    expect(uiScale(1170, 540, true)).toBe(2);
  });
});
