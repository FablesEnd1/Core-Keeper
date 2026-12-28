// How the Core and the talking bosses speak: letter by letter, with a bit of voice at each new word
// [decompiled: PugTextEffectEnunciateSyllables; data: the numbers on TheCore, CoreBoss, GiantCicadaBoss and RobotBoss prefabs]
import type { Sfx } from "./soundsData";

export type Voice = "core" | "commander" | "titan" | "pod";
const LETTER = 0.1, SPEED = 1.25; // seconds a letter; the pitch is times 1 + speedMult / 4
const clips = (name: string, n: (number | "")[]) => n.map((i) => `${name}${i}.ogg`);
const CORE = clips("coreSpeech", ["", 2, 3, 4, 5, 6]);
// files, pitch, how much it varies, loudness, the wait at a star
const VOICES: Record<Voice, [string[], number, number, number, number]> = {
  core: [CORE, 0.7 * SPEED, 0.1, 1, 0.5],
  commander: [clips("coreBossSpeech", ["", 2, 3, 4, 5, 6]), 0.7 * SPEED, 0.1, 1, 0.5],
  titan: [clips("giantCicadaVoice", [2, 1, 3, 4, 5, 9]), SPEED, 0.1, 1, 0.8], // Nimruza's and S.A.H.A.B.A.R.'s
  pod: [CORE, 1.25, 0.05, 0.55, 0.5], // the hologram pod, one clip when used [decompiled: AncientHologramPod.Use]
};
export const VOICE_SFX: Record<string, Sfx> = Object.fromEntries(Object.entries(VOICES).flatMap(([v, [files, pitch, dev, vol]]) =>
  files.map((f, i) => [`voice_${v}${i}`, [0, 0, [[[f, vol, pitch, dev]]]] as unknown as Sfx])));

let last = -1;
/** The next clip of a voice: any but the one before. */
export function nextClip(v: Voice, random = Math.random): string {
  const n = VOICES[v][0].length;
  let i = Math.floor(random() * n);
  if (i === last) i = (i + 1 + Math.floor(random() * (n - 1))) % n;
  last = i;
  return `voice_${v}${i}`;
}

type Line = { at: number[]; words: number[]; end: number };
const known = new Map<string, Line>();
/** When each character of a text shows, when its words begin, and when it is all there. */
export function timing(text: string, v: Voice): Line {
  const key = v + text, had = known.get(key);
  if (had) return had;
  const l: Line = { at: [], words: [], end: 0 };
  let fresh = true;
  for (const c of text) {
    l.at.push(l.end);
    if (/\s/.test(c)) { fresh = true; continue; }
    if (c !== "." && c !== "*" && c !== "`" && fresh) { l.words.push(l.end); fresh = false; }
    l.end += c === "*" ? VOICES[v][4] : c === "`" ? 0.2 : LETTER;
  }
  if (known.size > 40) known.clear();
  known.set(key, l);
  return l;
}
/** What of it shows after `t` seconds. */
export const spoken = (text: string, v: Voice, t: number): string => { const { at } = timing(text, v); let n = 0; while (n < at.length && at[n] < t) n++; return [...text].slice(0, n).join(""); };
/** How many words began between two times. */
export const wordsBegun = (text: string, v: Voice, from: number, to: number): number => timing(text, v).words.filter((w) => w >= from && w < to).length;
