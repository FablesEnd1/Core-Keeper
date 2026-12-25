// The time of year, which picks the title's logo [data: Resources/SeasonsTable.asset, Scenes/Title.unity SeasonDependentUI;
// decompiled: SeasonsTable.CalculateSeason / IsBetweenTwoDates]
export type Season = "None" | "Easter" | "Halloween" | "Christmas" | "Valentine" | "Anniversary" | "CherryBlossom" | "LunarNewYear";

import { prefs } from "./prefs";

// [start day, month, end day, month]; `years` has the dates of single years
type Dates = [number, number, number, number];
const APRIL: Dates = [5, 4, 16, 4];
const SEASONS: { season: Season; date: Dates; years?: Record<number, Dates> }[] = [
  { season: "Easter", date: APRIL, years: { 2024: [31, 3, 13, 4], 2025: APRIL, 2027: APRIL, 2028: APRIL, 2030: APRIL, 2032: APRIL, 2033: APRIL, 2035: APRIL, 2038: APRIL } },
  { season: "Halloween", date: [25, 10, 7, 11] },
  { season: "Christmas", date: [14, 12, 4, 1] },
  { season: "Valentine", date: [14, 2, 27, 2] },
  { season: "Anniversary", date: [8, 3, 21, 3] },
  { season: "CherryBlossom", date: [22, 3, 31, 3], years: { 2024: [22, 3, 30, 3] } },
  { season: "LunarNewYear", date: [31, 1, 13, 2] },
];

// A season starts at 9:00 UTC on its first day and ends with its last day where you are
export function seasonAt(now: Date): Season {
  const year = now.getUTCFullYear();
  for (const s of SEASONS) {
    const [d0, m0, d1, m1] = s.years?.[year] ?? s.date;
    const begun = now.getTime() >= Date.UTC(year, m0 - 1, d0, 9), over = now.getTime() >= new Date(year, m1 - 1, d1 + 1).getTime();
    // (one that runs over New Year is on after its start or before its end)
    if (m1 < m0 ? begun || !over : begun && !over) return s.season;
  }
  return "None";
}

// the game's own number for each [decompiled: Season]
export const SEASON_NO: Record<Season, number> = { None: 0, Easter: 1, Halloween: 2, Christmas: 3, Valentine: 4, Anniversary: 5, CherryBlossom: 6, LunarNewYear: 7 };
// the season's number now, or the one picked in the settings (while developing, ?season=Easter tries one out)
export function seasonNow(): number {
  const tried = import.meta.env?.DEV && typeof location !== "undefined" ? new URLSearchParams(location.search).get("season") : null;
  return SEASON_NO[tried as Season] ?? (prefs.season ? prefs.season - 1 : SEASON_NO[seasonAt(new Date())]);
}
export const seasonName = () => (Object.keys(SEASON_NO) as Season[])[seasonNow()];

// Each season's logo and the little picture on it: [logo, height], [picture, width, height, pivot x, y]; the logo is 165 wide.
// Without a season it is the plain logo and no picture
export const SEASON_LOGO: Partial<Record<Season, { logo: [string, number]; icon: [string, number, number, number, number] }>> = {
  Easter: { logo: ["titleTextEaster", 77], icon: ["titleEasterSprite", 32, 32, 0.109375, 0.5] },
  Halloween: { logo: ["title_text_test_halloween", 72], icon: ["title_halloween_sprite", 64, 48, 0.5, 0.5] },
  Christmas: { logo: ["title_text_test_christmas", 74], icon: ["title_christmas_sprite", 64, 48, 0.5, 0.5] },
  Valentine: { logo: ["title_text_test_valentine", 72], icon: ["title_valentine_sprite", 64, 48, 0.375, 0.5833333] },
  Anniversary: { logo: ["titleTextAnniversary", 72], icon: ["titleAnniversarySprite", 64, 48, 0.5, 0.5] },
  CherryBlossom: { logo: ["titleTextCherryBlossom", 72], icon: ["titleCherryBlossomSprite", 32, 32, 0.0625, 0.34375] },
  LunarNewYear: { logo: ["titleTextLunar", 72], icon: ["titleLunarSprite", 64, 48, 0.5, 0.5] },
};
export const SEASON_FILES = Object.values(SEASON_LOGO).flatMap((s) => [`${s.logo[0]}.png`, `${s.icon[0]}.png`]);
