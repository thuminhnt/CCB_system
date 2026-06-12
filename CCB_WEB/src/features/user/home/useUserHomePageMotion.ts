import { useEffect, useState, type RefObject } from "react";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";

export function useUserHomeRevealReady(isLoading: boolean) {
  const [revealReady, setRevealReady] = useState(false);

  useEffect(() => {
    if (!isLoading) setRevealReady(true);
  }, [isLoading]);

  return revealReady;
}

export function useUserHomePageMotion(
  rootRef: RefObject<HTMLDivElement | null>,
  revealReady: boolean
) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const lineMasks = gsap.utils.toArray<HTMLElement>(".uc-hero__line-mask");
      const revealHeroLines = () => {
        lineMasks.forEach((mask) => mask.classList.add("is-revealed"));
      };

      const tl = gsap.timeline({
        defaults: { ease: CINEMATIC_EASE_EXPO },
        onComplete: revealHeroLines,
      });
      tl.from(".uc-hero__eyebrow", { xPercent: -45, autoAlpha: 0, duration: 1.1 })
        .from(".uc-hero__line", { yPercent: 110, duration: 1.2, stagger: 0.13 }, "-=0.65")
        .from(".uc-hero__lead", { y: 34, autoAlpha: 0, duration: 1 }, "-=0.7")
        .from(".uc-hero__cta", { y: 26, autoAlpha: 0, duration: 0.9 }, "-=0.72");

      gsap.to(".uc-hero__bgwrap", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: ".uc-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(".uc-hero__content", {
        yPercent: -10,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".uc-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  useGSAP(
    () => {
      if (!revealReady || !rootRef.current || prefersReducedMotion()) return;
      const targets = Array.from(rootRef.current.querySelectorAll<HTMLElement>("[data-reveal]"));
      if (targets.length === 0) return;

      ScrollTrigger.batch(targets, {
        start: "top 86%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: CINEMATIC_EASE,
            stagger: 0.09,
            overwrite: true,
          }),
      });
      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [revealReady] }
  );
}
