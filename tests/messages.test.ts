import { describe, expect, it } from "vitest";
import { ageMessages, message, messageAlpha } from "../src/messages";
import { RARITY_TEXT } from "../src/hover";

describe("messages at the bottom left", () => {
  it("say what happened, in the item's colour or their own", () => {
    expect(message("newItem", ["Torch"], 2)).toMatchObject({ text: "New item: Torch", color: RARITY_TEXT[3] });
    expect(message("extra", [2, "Torch"]).text).toBe("Gained 2 extra Torch!");
    expect(message("talent", ["Mining"], 4)).toMatchObject({ text: "New talent point available in Mining!", color: 0xffe339 });
  });
  it("the Core's whisper stays three times as long", () => {
    const m = message("core"), list = [m];
    expect(m.text).toBe("A whisper echoes from the Core...");
    ageMessages(list, 11.9); expect(list).toHaveLength(1);
    expect(messageAlpha(9.6, m.life)).toBeCloseTo(1, 6);
    ageMessages(list, 0.2); expect(list).toHaveLength(0);
  });
  it("stay 3.2 s, fade, and are gone after 4", () => {
    expect(messageAlpha(3.2)).toBeCloseTo(1, 6);
    expect(messageAlpha(3.6)).toBeCloseTo(0.525, 3);
    expect(messageAlpha(4)).toBeCloseTo(0, 6);
    const list = [message("worn"), message("pet", [3])];
    ageMessages(list, 2);
    list.push(message("worn"));
    ageMessages(list, 2.5);
    expect(list).toHaveLength(1);
  });
});
