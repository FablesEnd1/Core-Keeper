import { LAZY_SOUNDS, MUSIC_VOLUME, SFX, SFX_VOLUME, SOUND_FILES } from "./config";
import { AMBIENCE_FILES } from "./ambience";
import { MUSIC_FILES } from "./music";
import { prefs } from "./prefs";

// The volume settings: the game's middle is as loud as our sounds were made to be [approximation]
type Group = "sfx" | "music" | "ambient" | "instruments";
export const level = (g: Group) => prefs.master * prefs[g] * 2;

// ---------- Sound ----------
// Browsers only allow audio after the first click or key press, so decoding waits for that.
export const sound = {
  ctx: null as AudioContext | null,
  raw: {} as Record<string, ArrayBuffer>,
  buf: {} as Record<string, AudioBuffer>,
  musicOn: true,
  started: false,
};
export function initSound(assets: Record<string, ArrayBuffer>) {
  for (const [key, file] of Object.entries(SOUND_FILES)) if (assets[file]) sound.raw[key] = assets[file];
  for (const f of [...MUSIC_FILES, ...AMBIENCE_FILES]) if (assets[f]) sound.raw[f] = assets[f];
}
export async function startSound() {
  if (sound.started || Object.keys(sound.raw).length === 0) return;
  sound.started = true;
  try {
    sound.ctx = new AudioContext();
    for (const [key, data] of Object.entries(sound.raw)) {
      if (LAZY_SOUNDS.has(key) || MUSIC_FILES.includes(key) || AMBIENCE_FILES.includes(key)) continue; // hundreds of them: decoded when first heard
      try {
        sound.buf[key] = await sound.ctx.decodeAudioData(data.slice(0));
      } catch (err) {
        console.warn("Could not decode sound", key, err);
      }
    }
  } catch (err) {
    console.warn("Sound unavailable:", err);
  }
}
export function play(key: string, volume = 1, pitchVary = 0.08, rate = 1, group: Group = "sfx") {
  const ctx = sound.ctx, b = sound.buf[key];
  if (!ctx || !b) return;
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * pitchVary);
  const g = ctx.createGain();
  g.gain.value = volume * SFX_VOLUME * level(group);
  src.connect(g).connect(ctx.destination);
  src.start();
  return src;
}
/** Plays a note; what comes back fades it out over some seconds and ends it [decompiled: PoolableAudioSource.FadeOutAndStop] */
export function sustain(key: string, rate: number, group: Group): ((secs: number) => void) | undefined {
  const ctx = sound.ctx, b = sound.buf[key];
  if (!ctx || !b) return undefined;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = b; src.playbackRate.value = rate;
  g.gain.value = SFX_VOLUME * level(group);
  src.connect(g).connect(ctx.destination);
  src.start();
  return (secs) => { const t = ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + secs); src.stop(t + secs); };
}
// A sound's file, decoded the first time it is asked for
const decoding = new Map<string, Promise<void>>();
function fetchBuf(file: string): Promise<void> | undefined {
  const ctx = sound.ctx, raw = sound.raw[file];
  if (!ctx || !raw || sound.buf[file]) return undefined;
  let p = decoding.get(file);
  if (!p) decoding.set(file, (p = ctx.decodeAudioData(raw.slice(0)).then((b) => { sound.buf[file] = b; }, (err) => console.warn("Could not decode sound", file, err))));
  return p;
}
// How much of a sound is left `dist` tiles away [data: maxSpatialDistance, maxSpatialBlendDistance; decompiled:
// PoolableAudioSource: the further off, the more the distance counts; guess: it falls off in a straight line]
export function heard(name: string, dist: number): number {
  const s = SFX[name];
  if (!s) return 0;
  const [max, blend] = s;
  if (!max) return 1;
  const b = Math.min(1, dist / Math.max(blend, 0.1));
  return 1 - b + b * Math.max(0, 1 - dist / max);
}
// One of the game's sounds, `dist` tiles from you. A sound's versions take turns.
const turn = new Map<string, number>(), lone = new Map<string, AudioBufferSourceNode[]>(); // (lone: what still sounds of those that don't stack)
export const heardLog: string[] = []; // the last ones played (for tests)
export function sfx(name: string, dist = 0, mul = 1) {
  const s = SFX[name];
  if (!s) return;
  const vol = heard(name, dist) * mul;
  if (vol < 0.01) return;
  heardLog.push(name);
  if (heardLog.length > 40) heardLog.shift();
  if (!sound.ctx) return;
  const n = turn.get(name) ?? Math.floor(Math.random() * s[2].length);
  turn.set(name, n + 1);
  // [data: stackable; decompiled: AudioManager.FreeAnyNonStackableSfxTableIDElementAudios]
  const mine: AudioBufferSourceNode[] = [];
  if (s[3]) { for (const a of lone.get(name) ?? []) a.stop(); lone.set(name, mine); }
  for (const [file, v, pitch, dev] of s[2][n % s[2].length]) {
    const go = () => { const a = !s[3] || lone.get(name) === mine ? play(file, v * vol, dev / pitch, pitch) : undefined; if (a) mine.push(a); }, t0 = performance.now();
    if (sound.buf[file]) go();
    else void fetchBuf(file)?.then(() => { if (performance.now() - t0 < 250) go(); });
  }
}
// Sounds that go on: for each of the game's sounds how far off its nearest maker is (missing: it fades out). One plays
// per sound, however many things make it.
const going = new Map<string, { src: AudioBufferSourceNode; gain: GainNode; vol: number }>();
// (what hums around you follows the Ambience volume [approximation], a song you play the instruments')
const SONG = /^(harp|flute|cello|ocarina|drumkit|piano)[A-Z]/;
// how: a sound's own loudness and pitch right now (a kart's motor)
export function loopSounds(want: Map<string, number>, how?: Map<string, [number, number]>) {
  const ctx = sound.ctx;
  if (!ctx) return;
  for (const name of want.keys()) for (const [i, [file, , pitch]] of SFX[name][2][0].entries()) {
    const key = `${name}|${i}`; // (some are a few files at once)
    if (going.has(key)) continue;
    if (!sound.buf[file]) { void fetchBuf(file); continue; }
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = sound.buf[file];
    src.playbackRate.value = pitch;
    src.loop = true;
    gain.gain.value = 0;
    src.connect(gain).connect(ctx.destination);
    src.start();
    going.set(key, { src, gain, vol: 0 });
  }
  for (const [id, g] of going) {
    const [key, part] = id.split("|"), base = SFX[key][2][0][Number(part)];
    const own = how?.get(key);
    if (own) g.src.playbackRate.setTargetAtTime(own[1] * base[2], ctx.currentTime, 0.05);
    const vol = want.has(key) ? (own?.[0] ?? 1) * heard(key, want.get(key)!) * base[1] * SFX_VOLUME * level(SONG.test(key) ? "instruments" : "ambient") : 0;
    if (Math.abs(vol - g.vol) > 0.005 || (vol === 0 && g.vol !== 0)) { g.gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.1); g.vol = vol; }
    if (!want.has(key)) { g.src.stop(ctx.currentTime + 0.6); going.delete(id); }
  }
}
// The background round you (see ambience.ts): each file loops from its own player and glides to how loud it should be. These are minutes
// long, so they stream like the music.
const beds = new Map<string, { el: HTMLAudioElement | null; vol: number; at: number }>();
export function ambience(want: Map<string, number>, dt: number) {
  if (!sound.started) return;
  for (const f of want.keys()) if (!beds.has(f)) {
    const b: { el: HTMLAudioElement | null; vol: number; at: number } = { el: null, vol: 0, at: 0 };
    beds.set(f, b);
    const go = (blob: Blob) => { const e = new Audio(URL.createObjectURL(blob)); e.loop = true; e.volume = 0; b.el = e; };
    if (sound.raw[f]) go(new Blob([sound.raw[f]], { type: "audio/ogg" }));
    else if (import.meta.env.DEV) void fetch(`/__devassets/file?name=${encodeURIComponent(f)}`).then(async (r) => { if (r.ok) go(new Blob([await r.arrayBuffer()], { type: "audio/ogg" })); }).catch(() => {});
  }
  for (const [f, b] of beds) {
    const to = want.get(f) ?? 0;
    b.vol += Math.max(-dt / 2, Math.min(dt / 2, to - b.vol)); // [approximation: the game steps to it at once]
    if (!b.el) continue;
    const v = Math.min(1, b.vol * SFX_VOLUME * level("ambient"));
    if (v > 0.002) { if (Math.abs(b.el.volume - v) > 0.002) b.el.volume = v; if (b.el.paused) b.el.play().catch(() => {}); }
    else if (!b.el.paused) b.el.pause(); // (it goes on from there next time)
  }
}
export const ambienceNow = () => [...beds].filter(([, b]) => b.vol > 0).map(([f, b]) => [f, +b.vol.toFixed(2), b.el ? !b.el.paused : null]);
// Music streams from its file, so a long tune doesn't have to be decoded all at once
let el: HTMLAudioElement | null = null, tune = "", fadeFrom = 0, fadeLen = 0;
// the music dips over 2 s and comes back over 2 s as a region's name shows [decompiled: RegionTitleHandler]
let hushed = false, hushT = -Infinity;
const HUSH = 2;
export function hushMusic(on: boolean) { if (on !== hushed) { hushed = on; hushT = performance.now(); } }
const hush = () => { const f = Math.min(1, (performance.now() - hushT) / 1000 / HUSH); return hushed ? 1 - f : f; };
const urls = new Map<string, string>();
const loud = () => hush() * Math.min(1, sound.musicOn ? MUSIC_VOLUME * level("music") : 0) * (fadeLen > 0 ? Math.max(0, 1 - (performance.now() - fadeFrom) / 1000 / fadeLen) : 1);
export const musicDeck = {
  playing: () => tune !== "",
  play(file: string, repeat: boolean) {
    tune = file; fadeLen = 0;
    const go = (url: string) => {
      if (tune !== file) return;
      el ??= new Audio();
      el.src = url; el.loop = repeat; el.volume = loud();
      el.onended = () => { if (tune === file) tune = ""; };
      el.play().catch((err) => { console.warn("Music unavailable:", file, err); });
    };
    const have = urls.get(file);
    if (have) { go(have); return; }
    const raw = sound.raw[file];
    const keep = (b: Blob) => { const url = URL.createObjectURL(b); urls.set(file, url); go(url); };
    if (raw) keep(new Blob([raw], { type: "audio/ogg" }));
    else if (import.meta.env.DEV) void fetch(`/__devassets/file?name=${encodeURIComponent(file)}`).then(async (r) => { if (r.ok) keep(new Blob([await r.arrayBuffer()], { type: "audio/ogg" })); }).catch(() => {});
  },
  fade(secs: number) { fadeFrom = performance.now(); fadeLen = secs; },
  stop() { tune = ""; fadeLen = 0; el?.pause(); },
};
export const musicNow = () => ({ tune, at: el?.currentTime ?? 0, volume: el?.volume ?? 0, paused: el?.paused ?? true });
export function musicVolume() { if (el && tune) { const v = loud(); if (Math.abs(el.volume - v) > 0.002) el.volume = v; } }
export function toggleMusic() { sound.musicOn = !sound.musicOn; musicVolume(); }