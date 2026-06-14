/** Full-bleed narrative rooms on `/story` — scrollytelling spine 1890→1975. */
export type StoryRoomId = "1890" | "1911" | "1945" | "1954" | "1972" | "1975";

export type StoryMood = "sepia" | "sea" | "revolution" | "battle" | "nightwar" | "victory";

export type StoryRoomDef = {
  id: StoryRoomId;
  year: string;
  mood: StoryMood;
};

export const STORY_ROOM_DEFS: readonly StoryRoomDef[] = [
  { id: "1890", year: "1890", mood: "sepia" },
  { id: "1911", year: "1911", mood: "sea" },
  { id: "1945", year: "1945", mood: "revolution" },
  { id: "1954", year: "1954", mood: "battle" },
  { id: "1972", year: "1972", mood: "nightwar" },
  { id: "1975", year: "1975", mood: "victory" },
] as const;

/** Z positions along the Three.js corridor (one art installation per era). */
export const STORY_ROOM_Z: readonly number[] = [-14, -36, -58, -80, -102, -124];

/** Intro + 6 era beats — snap stops on the pinned journey. */
export const STORY_JOURNEY_SEGMENTS = 1 + STORY_ROOM_DEFS.length;

export const STORY_JOURNEY_SCROLL_END = `+=${STORY_JOURNEY_SEGMENTS * 100}%`;

export const STORY_TOTAL_SCENES = STORY_JOURNEY_SEGMENTS + 1;

export function storyMoodForScene(sceneIndex: number): StoryMood | "intro" {
  if (sceneIndex <= 0) return "intro";
  const def = STORY_ROOM_DEFS[sceneIndex - 1];
  return def?.mood ?? "intro";
}
