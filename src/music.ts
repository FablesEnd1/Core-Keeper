// Which music plays where. Track lists [data: Global Objects (Main Manager) MusicManager.musicRosters, their asset ids
// looked up in the addressables catalog]; the rules [decompiled: GameMusicHandler, MusicManager, MusicAreaSystem].
export type RosterKind = "biome" | "dungeon" | "other"; // [data: musicType 1 / 2 / 0]
export const ROSTERS: Record<string, { kind: RosterKind; tracks: string[]; intro?: string }> = { // intro: played once before
  title: { kind: "other", tracks: ["Main_Menu.ogg"] },
  intro: { kind: "other", tracks: ["Intro.ogg"] }, ending: { kind: "other", tracks: ["Ending_Slides.ogg"] },
  slime: { kind: "biome", tracks: ["Base_Theme_v4.ogg", "Dirt_Biome_3_R1.ogg", "Dirt_Biome_4.ogg", "Dirt_Biome_1 (Mysteries Uncovered).ogg", "Dirt_Biome_2 (Light From Above).ogg"] },
  stone: { kind: "biome", tracks: ["Stone_Biome_1_v2.ogg", "Stone_Biome_2_R1.ogg", "Stone_Biome_3.ogg"] },
  larva: { kind: "biome", tracks: ["Larva_Biome_1.ogg", "Larva_Biome_2.ogg", "Larva_Biome_3.ogg"] },
  nature: { kind: "biome", tracks: ["Nature_Biome_1_R1.ogg", "Nature_Biome_2.ogg", "Nature_Biome_3.ogg"] },
  sea: { kind: "biome", tracks: ["Sea_Biome_1.ogg", "Sea_Biome_2.ogg"] },
  desert: { kind: "biome", tracks: ["Desert_Biome_1.ogg", "Desert_Biome_2.ogg"] },
  crystal: { kind: "biome", tracks: ["Crystal_Biome_1.ogg", "Crystal_Biome_2.ogg", "Crystal_Biome_4.ogg"] },
  passage: { kind: "biome", tracks: ["Passage_1a.ogg"] },
  excavation: { kind: "biome", tracks: ["Excavation_Biome.ogg"] },
  mold: { kind: "dungeon", tracks: ["Mold_Dungeon_v6.ogg"] },
  city: { kind: "dungeon", tracks: ["Sunken_City_v3.ogg"], intro: "Sunken_City_Intro1.ogg" },
  lava: { kind: "dungeon", tracks: ["Lava_Biome.ogg"] },
  oasis: { kind: "dungeon", tracks: ["Oasis Biome 2.ogg", "Oasis_Biome_1.ogg"] },
  robotDungeon: { kind: "dungeon", tracks: ["The_Final_Excavation.ogg"] },
  terminal: { kind: "other", tracks: ["Combat_Events_Loop.ogg"], intro: "Combat_Events_Intro.ogg" },
  meadow: { kind: "biome", tracks: ["Animal_SubBiome_idea2_finished.ogg"] },
  moss: { kind: "biome", tracks: ["Moss_Sub_biome_1.ogg"] },
  glurch: { kind: "other", tracks: ["Boss_Theme_full.ogg"] },
  king: { kind: "other", tracks: ["KingSlime_Music.ogg"] },
  omoroth: { kind: "other", tracks: ["Omoroth_the_Sea_Titan_R1.ogg"] },
  raakar: { kind: "other", tracks: ["Scarab_Titan.ogg"] },
  nimruza: { kind: "other", tracks: ["Giant_Cicada_Boss_R1.ogg"] },
  commander: { kind: "other", tracks: ["Final_Boss_Phase_1.ogg"], intro: "Final_Boss_Intro.ogg" }, commander2: { kind: "other", tracks: ["Final_Boss_Enraged.ogg"] },
  sahabar: { kind: "other", tracks: ["Robot Boss Phase 1.ogg"] }, sahabarAngry: { kind: "other", tracks: ["Robot Boss Phase 2.ogg"] },
  druidra: { kind: "other", tracks: ["Hydra_Bosses.ogg"] }, crydra: { kind: "other", tracks: ["Hydra_Bosses.ogg"] }, pyrdra: { kind: "other", tracks: ["Hydra_Bosses.ogg"] }, oblidra: { kind: "other", tracks: ["Hydra_Bosses.ogg"] },
  worm: { kind: "other", tracks: ["Snake_Boss.ogg"] },
  ivy: { kind: "other", tracks: ["Ivy_the_Poisonous_Mass.ogg"] },
  morpha: { kind: "other", tracks: ["Morpha_the_Aquatic_Mass.ogg"] },
  igneous: { kind: "other", tracks: ["Igneous_the_Molten_Mass.ogg"] },
  ghorm: { kind: "other", tracks: ["Ghorm_the_Devourer.ogg"] },
  hiveAsleep: { kind: "other", tracks: ["Hive_Mother_Asleep.ogg"] },
  hive: { kind: "other", tracks: ["Hive_Mother_v2.ogg"] },
  malugaz: { kind: "other", tracks: ["Malguaz_the_Corrupted_Shaman_R1.ogg"] },
  azeos: { kind: "other", tracks: ["Azeos_the_Sky_Titan.ogg"] },
};
export const MUSIC_FILES = [...new Set(Object.values(ROSTERS).flatMap((r) => [...r.tracks, ...(r.intro ? [r.intro] : [])]))];
export const BIOME_MUSIC: Record<number, string> = { 1: "slime", 2: "larva", 3: "stone", 5: "nature", 7: "sea", 8: "desert", 9: "crystal", 10: "passage", 11: "excavation" }; // by the game's Biome
// Smaller places inside a biome, by the tiles around you [data: Main.unity GameMusicHandler.subBiomeMusics]. wall: the
// tiles counted are walls of that tileset, not ground.
export const PLACES: { roster: string; biomes: number[]; wall: boolean; sets: number[] }[] = [
  { roster: "mold", biomes: [5], wall: true, sets: [9] },
  { roster: "city", biomes: [7], wall: true, sets: [24] },
  { roster: "lava", biomes: [8], wall: true, sets: [3] },
  { roster: "oasis", biomes: [8], wall: false, sets: [66, 8] },
  { roster: "robotDungeon", biomes: [11], wall: false, sets: [70] },
  { roster: "meadow", biomes: [1, 5], wall: false, sets: [35] },
  { roster: "moss", biomes: [3], wall: false, sets: [75] },
];
export const PLACE_KEEP = 10, PLACE_START = 120, PLACE_HALF = 10; // of the 20 x 20 tiles round you
// A boss's music [data: MusicAreaAuthoring on its entity: startAtDistance, stopAtDistance, prio]
export const BOSS_MUSIC: Record<string, { start: number; stop: number; prio: number }> = {
  glurch: { start: 10, stop: 25, prio: 0 }, king: { start: 10, stop: 25, prio: 0 }, ghorm: { start: 15, stop: 40, prio: 0 }, malugaz: { start: 10, stop: 20, prio: 0 },
  azeos: { start: 15, stop: 30, prio: 0 }, omoroth: { start: 15, stop: 30, prio: 0 }, raakar: { start: 15, stop: 30, prio: 0 }, nimruza: { start: 15, stop: 40, prio: 1 },
  commander: { start: 10, stop: 25, prio: 0 }, commander2: { start: 10, stop: 25, prio: 0 }, // [data: MusicAreaAuthoring; decompiled: none while it changes or talks]
  sahabar: { start: 30, stop: 50, prio: 1 }, sahabarAngry: { start: 30, stop: 50, prio: 1 },
  druidra: { start: 15, stop: 30, prio: 0 }, crydra: { start: 15, stop: 30, prio: 0 }, pyrdra: { start: 15, stop: 30, prio: 0 }, oblidra: { start: 15, stop: 30, prio: 0 },
  worm: { start: 15, stop: 40, prio: 0 }, ivy: { start: 10, stop: 25, prio: 0 }, morpha: { start: 10, stop: 25, prio: 0 }, igneous: { start: 10, stop: 25, prio: 0 },
  terminal: { start: 10, stop: 12, prio: 0 }, // [data: EventTerminalEntity]
  hive: { start: 15, stop: 20, prio: 1 }, hiveAsleep: { start: 15, stop: 20, prio: 1 },
};
export type Area = { roster: string; dist: number };
// what should be playing: the nearest boss of the highest priority, else the place you're in, else the biome
export function wanted(now: string | null, areas: Area[], places: Map<string, number>, biome: number, free: boolean): string | null {
  let best: string | null = null, prio = -1, near = Infinity;
  for (const a of areas) {
    const b = BOSS_MUSIC[a.roster];
    if (!b || a.dist >= (now === a.roster ? b.stop : b.start)) continue;
    if (b.prio > prio || (b.prio === prio && a.dist < near)) { best = a.roster; prio = b.prio; near = a.dist; }
  }
  if (best) return best;
  for (const p of PLACES) if (p.biomes.includes(biome) && (places.get(p.roster) ?? 0) > (now === p.roster ? PLACE_KEEP : PLACE_START)) return p.roster;
  return free ? BIOME_MUSIC[biome] ?? now : now;
}
export interface Deck { playing(): boolean; play(file: string, repeat: boolean): void; fade(secs: number): void; stop(): void }
export class Music {
  now: string | null = null; // the playlist that should play
  private list: string | null = null; // the one that is on
  private opening = false; private last = -1; private fadeT = -1; private changeT = 15; private gapT = -1; private was = false;
  private deck: Deck; private rnd: () => number;
  constructor(deck: Deck, rnd: () => number = Math.random) { this.deck = deck; this.rnd = rnd; }
  // quiet: no music at all (you're dead)
  update(dt: number, areas: Area[], places: Map<string, number>, biome: number, quiet = false) {
    this.changeT -= dt; this.gapT -= dt;
    const d = this.deck, kind = (r: string | null) => (r ? ROSTERS[r].kind : "none");
    const next = quiet ? null : wanted(this.now, areas, places, biome, this.changeT <= 0 || !d.playing() || kind(this.now) === "dungeon");
    if (next !== this.now) {
      this.now = next;
      this.fadeT = 0;
      if (d.playing()) d.fade(this.fadeT = kind(next) === "other" ? 0.5 : 3);
    }
    if (this.fadeT >= 0) {
      if ((this.fadeT -= dt) > 0) return;
      this.fadeT = -1;
      d.stop();
      this.list = null; this.last = -1; this.was = false;
    }
    if (!this.now) return;
    if (kind(this.now) !== "biome") {
      const intro = ROSTERS[this.now].intro;
      if (this.list !== this.now) { this.list = this.now; if ((this.opening = !!intro)) d.play(intro!, false); else this.start(true); }
      else if (this.opening && !d.playing()) { this.opening = false; this.start(true); }
      return;
    }
    if (this.list !== this.now) { this.list = this.now; this.last = -1; }
    // one tune, a pause, then another
    if (!d.playing()) {
      if (this.was && this.changeT <= 0) this.gapT = 5;
      if (this.changeT <= 0 && this.gapT <= 0) { this.start(false); this.changeT = 10; }
    }
    this.was = d.playing();
  }
  private start(repeat: boolean) {
    const t = ROSTERS[this.now!].tracks;
    let i = Math.floor(this.rnd() * (this.last < 0 || t.length < 2 ? t.length : t.length - 1));
    if (this.last >= 0 && t.length > 1 && i >= this.last) i++; // not the same one twice
    this.last = i;
    this.deck.play(t[i], repeat);
  }
}