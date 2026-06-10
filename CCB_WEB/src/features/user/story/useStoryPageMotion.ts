import type { Dispatch, RefObject, SetStateAction } from "react";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";
import type { StoryChapter } from "./useStoryContent";

export function useStoryPageMotion(
  rootRef: RefObject<HTMLDivElement | null>,
  progressRef: RefObject<HTMLDivElement | null>,
  chapters: StoryChapter[],
  setActiveChapter: Dispatch<SetStateAction<number>>
) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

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
    },
    { scope: rootRef, dependencies: [] }
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const tl = gsap.timeline({ defaults: { ease: CINEMATIC_EASE_EXPO } });
      tl.from(".stp__prologue-eyebrow", { y: -16, autoAlpha: 0, duration: 1.0 }, 0.3)
        .to(".stp__prologue-title-line", { yPercent: 0, opacity: 1, stagger: 0.18, duration: 1.1 }, 0.5)
        .to(".stp__prologue-lead", { y: 0, autoAlpha: 1, duration: 1.0 }, 1.1)
        .to(".stp__prologue-years", { autoAlpha: 1, duration: 0.8 }, 1.5);

      gsap.to(".stp__prologue-bg", {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: ".stp__prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".stp__prologue-content", {
        yPercent: -8,
        autoAlpha: 0.2,
        ease: "none",
        scrollTrigger: {
          trigger: ".stp__prologue",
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
      if (prefersReducedMotion()) return;

      chapters.forEach((chapter, idx) => {
        const sel = `.stp__chapter--${chapter.id}`;

        ScrollTrigger.create({
          trigger: sel,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveChapter(idx),
          onEnterBack: () => setActiveChapter(idx),
        });

        gsap.to(`${sel} .stp__chapter-text`, {
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: CINEMATIC_EASE,
          scrollTrigger: {
            trigger: sel,
            start: "top 72%",
            once: true,
          },
        });

        gsap.to(`${sel} .stp__chapter-visual`, {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: CINEMATIC_EASE_EXPO,
          scrollTrigger: {
            trigger: sel,
            start: "top 68%",
            once: true,
          },
        });

        ScrollTrigger.create({
          trigger: sel,
          start: "top 65%",
          once: true,
          onEnter: () => {
            const badge = document.querySelector(`${sel} .stp__year-badge`);
            badge?.classList.add("is-revealed");
          },
        });
      });

      gsap.to(".stp__ornament", {
        scaleX: 1,
        opacity: 1,
        duration: 1.0,
        stagger: 0.15,
        ease: CINEMATIC_EASE,
        scrollTrigger: {
          trigger: ".stp__ornament",
          start: "top 82%",
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: ".stp__chapter--american-war",
        start: "top 65%",
        once: true,
        onEnter: () => {
          document.querySelector(".stp__map-path")?.classList.add("is-drawn");
        },
      });

      gsap.to(".stp__epilogue-content", {
        y: 0,
        opacity: 1,
        duration: 1.3,
        ease: CINEMATIC_EASE_EXPO,
        scrollTrigger: {
          trigger: ".stp__epilogue",
          start: "top 70%",
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: ".stp__epilogue",
        start: "top 65%",
        once: true,
        onEnter: () => {
          document.querySelector(".stp__epilogue")?.classList.add("is-active");
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [chapters] }
  );
}
