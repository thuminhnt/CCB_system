import { useEffect, type RefObject } from "react";
import { ScrollTrigger } from "@/shared/motion/gsap";
import type { StoryJourneyCanvasApi } from "./StoryJourneyCanvas";

/** Ensures WebGL + progress bar state is released when leaving `/story`. */
export function useStoryPageExitCleanup(
  progressRef: RefObject<HTMLDivElement | null>,
  canvasApiRef: RefObject<StoryJourneyCanvasApi | null>
) {
  useEffect(() => {
    return () => {
      canvasApiRef.current?.dispose();
      canvasApiRef.current = null;

      if (progressRef.current) {
        progressRef.current.style.removeProperty("transform");
      }

      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };
  }, [canvasApiRef, progressRef]);
}
