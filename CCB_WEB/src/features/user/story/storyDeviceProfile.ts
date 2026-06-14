import { prefersReducedMotion } from "@/shared/motion/gsap";

export const STORY_MOBILE_MAX_WIDTH = 1023;
export const STORY_MOBILE_ACK_KEY = "story-mobile-ack";

export type StoryDeviceProfile = {
  isMobile: boolean;
  useThree: boolean;
  threeQuality: "high" | "low";
  useSnap: boolean;
  snapDuration: { min: number; max: number };
  maxDpr: number;
};

export function readStoryDeviceProfile(): StoryDeviceProfile {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      useThree: false,
      threeQuality: "high",
      useSnap: true,
      snapDuration: { min: 0.15, max: 0.45 },
      maxDpr: 2,
    };
  }

  const isMobile = window.matchMedia(`(max-width: ${STORY_MOBILE_MAX_WIDTH}px)`).matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = prefersReducedMotion();

  return {
    isMobile,
    useThree: !reducedMotion && !(isMobile && coarsePointer),
    threeQuality: isMobile ? "low" : "high",
    useSnap: true,
    snapDuration: isMobile ? { min: 0.1, max: 0.32 } : { min: 0.15, max: 0.45 },
    maxDpr: isMobile ? 1.25 : 2,
  };
}

export function hasStoryMobileAck(): boolean {
  if (typeof window === "undefined") return true;
  return window.sessionStorage.getItem(STORY_MOBILE_ACK_KEY) === "1";
}

export function markStoryMobileAck(): void {
  window.sessionStorage.setItem(STORY_MOBILE_ACK_KEY, "1");
}
