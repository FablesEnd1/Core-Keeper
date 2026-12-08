import { MUSIC_VOLUME, SFX_VOLUME, SOUND_FILES } from "./config";

// ---------- Sound ----------
// Browsers only allow audio after the first click or key press, so decoding waits for that.
export const sound = {
  ctx: null as AudioContext | null,
  raw: {} as Record<string, ArrayBuffer>,
  buf: {} as Record<string, AudioBuffer>,
  music: null as AudioBufferSourceNode | null,
  musicGain: null as GainNode | null,
  musicOn: true,
  started: false,
};
export function initSound(assets: Record<string, ArrayBuffer>) {
  for (const [key, file] of Object.entries(SOUND_FILES)) if (assets[file]) sound.raw[key] = assets[file];
}
export async function startSound() {
  if (sound.started || Object.keys(sound.raw).length === 0) return;
  sound.started = true;
  try {
    sound.ctx = new AudioContext();
    for (const [key, data] of Object.entries(sound.raw)) {
      try {
        sound.buf[key] = await sound.ctx.decodeAudioData(data.slice(0));
      } catch (err) {
        console.warn("Could not decode sound", key, err);
      }
    }
    startMusic();
  } catch (err) {
    console.warn("Sound unavailable:", err);
  }
}
export function play(key: string, volume = 1, pitchVary = 0.08, rate = 1) {
  const ctx = sound.ctx, b = sound.buf[key];
  if (!ctx || !b) return;
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * pitchVary);
  const g = ctx.createGain();
  g.gain.value = volume * SFX_VOLUME;
  src.connect(g).connect(ctx.destination);
  src.start();
}
export function startMusic() {
  const ctx = sound.ctx, b = sound.buf.music;
  if (!ctx || !b || sound.music) return;
  const src = ctx.createBufferSource();
  src.buffer = b;
  src.loop = true;
  const g = ctx.createGain();
  g.gain.value = sound.musicOn ? MUSIC_VOLUME : 0;
  src.connect(g).connect(ctx.destination);
  src.start();
  sound.music = src;
  sound.musicGain = g;
}
export function toggleMusic() {
  sound.musicOn = !sound.musicOn;
  if (sound.musicGain) sound.musicGain.gain.value = sound.musicOn ? MUSIC_VOLUME : 0;
}
