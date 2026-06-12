/** Structural metadata for the Interactive History Story page (1890–1975). Copy via i18n `story.*`. */

export type StoryChapterAccent = "crimson" | "gold" | "ink" | "dusk";

export type StoryChapterDef = {
  id: "birth" | "departure" | "party" | "revolution" | "french-war" | "american-war";
  year: string;
  yearNum: number;
  accentColor: StoryChapterAccent;
};

export const STORY_CHAPTER_DEFS: readonly StoryChapterDef[] = [
  { id: "birth", year: "1890", yearNum: 1890, accentColor: "gold" },
  { id: "departure", year: "1911", yearNum: 1911, accentColor: "crimson" },
  { id: "party", year: "1930", yearNum: 1930, accentColor: "crimson" },
  { id: "revolution", year: "1945", yearNum: 1945, accentColor: "gold" },
  { id: "french-war", year: "1946–1954", yearNum: 1946, accentColor: "ink" },
  { id: "american-war", year: "1954–1975", yearNum: 1954, accentColor: "dusk" },
] as const;

export const REEL_BATTLE_YEARS = ["1946", "1947", "1950", "1951", "1953"] as const;

export const TRUONG_SON_YEARS = ["1959", "1961", "1965", "1968", "1972"] as const;

export const STORY_EPILOGUE_LINKS = {
  ctaTo: "/veterans",
  ctaSecondaryTo: "/history",
} as const;

/** @deprecated Use `useStoryContent()` — kept for scroll class selectors only. */
export const STORY_CHAPTER_IDS = STORY_CHAPTER_DEFS.map((c) => c.id);
