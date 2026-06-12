import type { RefObject } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/shared/motion/gsap";

interface AuthDrumMotionRefs {
  scopeRef: RefObject<HTMLDivElement | null>;
  unitRef: RefObject<HTMLDivElement | null>;
  ledRef: RefObject<HTMLDivElement | null>;
}

export function useAuthDrumMotion({ scopeRef, unitRef, ledRef }: AuthDrumMotionRefs) {
  useGSAP(
    () => {
      const unit = unitRef.current;
      const led = ledRef.current;
      if (!unit || !led) return;

      gsap.set(unit, { transformOrigin: "50% 50%" });

      if (prefersReducedMotion()) {
        gsap.set(unit, { rotation: 0 });
        gsap.set(led, { autoAlpha: 0.7 });
        return;
      }

      gsap.to(unit, {
        rotation: 360,
        duration: 96,
        ease: "none",
        repeat: -1,
      });

      gsap.to(led, {
        autoAlpha: 1,
        duration: 2.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    },
    { scope: scopeRef },
  );
}
