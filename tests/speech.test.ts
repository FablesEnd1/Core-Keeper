import { describe, expect, it } from "vitest";
import { nextClip, spoken, timing, VOICE_SFX, wordsBegun } from "../src/speech";
import { OPTIONAL_FILES, REQUIRED_FILES, SFX } from "../src/config";

describe("speech", () => {
  it("shows a letter every 0.1 s and doesn't wait between words", () => {
    const l = timing("How odd.", "core");
    expect(l.end).toBeCloseTo(0.7);
    expect(spoken("How odd.", "core", 0.25)).toBe("How");
    expect(spoken("How odd.", "core", 9)).toBe("How odd.");
  });
  it("starts one bit of voice at each word, once, whatever the frame rate", () => {
    const text = "One two\nthree ...";
    for (const dt of [0.016, 0.05, 0.3]) {
      let n = 0;
      for (let t = 0; t < 5; t += dt) n += wordsBegun(text, "titan", t, t + dt);
      expect(n).toBe(3);
    }
  });
  it("never plays the same clip twice in a row", () => {
    let was = "";
    for (let i = 0; i < 300; i++) { const c = nextClip("core"); expect(c).not.toBe(was); expect(SFX[c]).toBeDefined(); was = c; }
  });
  it("doesn't make older picks of the game's files fail", () => {
    for (const s of Object.values(VOICE_SFX)) { const f = s[2][0][0][0]; expect(OPTIONAL_FILES).toContain(f); expect(REQUIRED_FILES).not.toContain(f); }
  });
});
it("the sounds round the talking are known", () => { for (const s of ["menuSkip", "podUp"]) expect(SFX[s], s).toBeTruthy(); });
