import type { Dispatch, RefObject, SetStateAction } from "react";
import {
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";

/** Static-scroll fallback when pinned timeline is disabled (`prefers-reduced-motion`). */
export function useStoryPhase1Motion(
  rootRef: RefObject<HTMLDivElement | null>,
  progressRef: RefObject<HTMLDivElement | null>,
  sceneCount: number,
  setActiveScene: Dispatch<SetStateAction<number>>,
  enabled: boolean
) {
  useGSAP(
    () => {
      if (!enabled || !prefersReducedMotion()) return;

      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });

      ScrollTrigger.create({
        trigger: ".stp-journey__intro",
        start: "top 60%",
        end: "bottom 40%",
        onEnter: () => setActiveScene(0),
        onEnterBack: () => setActiveScene(0),
      });

      const captions = gsap.utils.toArray<HTMLElement>(".stp-journey__caption");
      captions.forEach((caption) => {
        const sceneIndex = Number(caption.dataset.sceneIndex ?? "0");
        ScrollTrigger.create({
          trigger: caption,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveScene(sceneIndex),
          onEnterBack: () => setActiveScene(sceneIndex),
        });
      });

      ScrollTrigger.create({
        trigger: ".stp-outro",
        start: "top 65%",
        onEnter: () => setActiveScene(sceneCount - 1),
        onEnterBack: () => setActiveScene(sceneCount - 1),
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [enabled, sceneCount] }
  );
}
