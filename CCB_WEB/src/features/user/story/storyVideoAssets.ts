import type { StoryRoomId } from "./storyRoomDefs";

/** Cinemagraph / loop video slots — drop files under `public/story/video/`. */
export type StoryVideoAsset = {
  src: string;
  webm?: string;
  poster?: string;
};

/**
 * Expected files (MP4 H.264, muted loop, ≤15s recommended):
 * - 1890-lang-sen.mp4       — đồng quê, sen lay
 * - 1911-nha-rong.mp4       — sóng + khói tàu
 * - 1945-ba-dinh.mp4        — cờ tung bay
 * - 1954-dien-bien-phu.mp4  — khói chiến trường
 * - 1972-hanoi-sky.mp4      — đèn pha / vệt sáng
 * - 1975-reunification.mp4  — xe tăng + flare
 * Optional WebM sibling: same basename `.webm`
 */
export const STORY_VIDEO_ASSETS: Partial<Record<StoryRoomId, StoryVideoAsset>> = {
  "1890": {
    src: "/story/video/1890-lang-sen.mp4",
    webm: "/story/video/1890-lang-sen.webm",
  },
  "1911": {
    src: "/story/video/1911-nha-rong.mp4",
    webm: "/story/video/1911-nha-rong.webm",
    poster: "/story/nha-rong-wharf.png",
  },
  "1945": {
    src: "/story/video/1945-ba-dinh.mp4",
    webm: "/story/video/1945-ba-dinh.webm",
    poster: "/story/ba-dinh-1945.png",
  },
  "1954": {
    src: "/story/video/1954-dien-bien-phu.mp4",
    webm: "/story/video/1954-dien-bien-phu.webm",
    poster: "/story/dien-bien-phu.png",
  },
  "1972": {
    src: "/story/video/1972-hanoi-sky.mp4",
    webm: "/story/video/1972-hanoi-sky.webm",
  },
  "1975": {
    src: "/story/video/1975-reunification.mp4",
    webm: "/story/video/1975-reunification.webm",
    poster: "/story/reunification-1975.png",
  },
};

export type StoryRoomVideoSlot = StoryVideoAsset & { roomId: StoryRoomId };

export function listStoryVideoSlots(): StoryRoomVideoSlot[] {
  return (Object.entries(STORY_VIDEO_ASSETS) as [StoryRoomId, StoryVideoAsset][]).map(
    ([roomId, asset]) => ({ roomId, ...asset })
  );
}
