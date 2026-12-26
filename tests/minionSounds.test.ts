import { expect, test } from "vitest";
import { MINION_SOUNDS } from "../src/minions";
import * as sounds from "../src/soundsData";

// every sound named for a minion, its orders and the bag's two modes is in the sound table
test("minion and bag sounds exist", () => {
  const all = JSON.stringify(sounds);
  for (const s of [...Object.values(MINION_SOUNDS), "commandMinionAttack", "commandMinionMove", "MinionDetonationImpending", "cowMountOffSfx",
    "inventorySFXSlotLock", "inventorySFXSlotUnlock", "uiBinToggleOnSfx", "uiBinToggleOffSfx", "uiBinMoveSfx", "uiBinLockedClickSfx"]) expect(all).toContain(`"${s}"`);
});
