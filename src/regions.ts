// The regions' names, shown large as a character first comes into one, and on the map
// [data: Global Objects (Main Manager) RegionTitleHandler.regionTitles, I2Languages BiomeNames; decompiled: RegionTitleHandler].
// The start (the Undergrounds) has none. icon: which 10 x 10 of biome_title_icons.png.
export type Region = { name: string; sets: number[]; color: number; icon: number };
export const REGIONS: Record<number, Region> = {
  2: { name: "The Clay Caves", sets: [11, 6], color: 0xc8826a, icon: 5 },
  3: { name: "The Forgotten Ruins", sets: [1], color: 0x898989, icon: 2 },
  5: { name: "Azeos' Wilderness", sets: [8], color: 0x02a620, icon: 3 },
  7: { name: "The Sunken Sea", sets: [10], color: 0x308fd1, icon: 4 },
  8: { name: "The Desert of Beginnings", sets: [26], color: 0xe5a428, icon: 7 },
  9: { name: "The Shimmering Frontier", sets: [55], color: 0x75ffe8, icon: 8 },
  10: { name: "The Passage", sets: [60], color: 0xf180da, icon: 9 },
  11: { name: "Breaker's Reach", sets: [71], color: 0xe95727, icon: 10 },
};
export const REGION_NEAR = 10, REGION_NEED = 100; // more than so many of its tiles that near
export const REGION_TIME = 6; // seconds until it fades
// how strongly it shows t seconds after it came: a second in, a second out
export const regionAlpha = (t: number) => {
  const ease = (v: number) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
  return t < REGION_TIME ? ease(t) : 1 - ease(t - REGION_TIME);
};
