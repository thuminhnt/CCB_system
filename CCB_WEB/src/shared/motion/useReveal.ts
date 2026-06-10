import { type RefObject } from "react";
import { CINEMATIC_EASE, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "./gsap";

type RevealOptions = {
  duration?: number;
  stagger?: number;
  start?: string;
};

/**
 * Fade + slide-up every `[data-reveal]` descendant of `scope` as it scrolls
 * into view. Elements start hidden via CSS (only under no-preference), so
 * reduced-motion users always see content. Pass a unique `deps` value to
 * re-run after async data renders new nodes.
 */
export function useReveal(
  scope: RefObject<HTMLElement | null>,
  options: RevealOptions = {},
  deps: unknown[] = []
) {
  const { duration = 1, stagger = 0.09, start = "top 86%" } = options;

  useGSAP(
    () => {
      const root = scope.current;
      if (!root || prefersReducedMotion()) return;

      const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
      if (targets.length === 0) return;

      ScrollTrigger.batch(targets, {
        start,
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration,
            ease: CINEMATIC_EASE,
            stagger,
            overwrite: true,
          }),
      });

      ScrollTrigger.refresh();
    },
    { scope, dependencies: deps, revertOnUpdate: true }
  );
}
