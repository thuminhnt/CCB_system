import type { RefObject } from "react";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";
import {
  GATE_IMPACT_LEFT,
  GATE_IMPACT_RIGHT,
  TANK_IMPACT_AT,
} from "./liberationBand.constants";

export function useLiberationBandMotion(
  sectionRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  tankRef: RefObject<HTMLDivElement | null>
) {
  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const tankWrap = tankRef.current;
      if (!section || !stage || !tankWrap) return;

      const gateL = section.querySelector<SVGGElement>(".uc-liberation__gate-left");
      const gateR = section.querySelector<SVGGElement>(".uc-liberation__gate-right");

      if (prefersReducedMotion()) {
        section.classList.add("is-active", "is-complete");
        gsap.set(tankWrap, { left: "56%" });
        if (gateL && gateR) {
          gsap.set(gateL, GATE_IMPACT_LEFT);
          gsap.set(gateR, GATE_IMPACT_RIGHT);
        }
        return;
      }

      const flash = section.querySelector<HTMLDivElement>(".uc-liberation__flash");
      const caption = section.querySelector<HTMLDivElement>(".uc-liberation__caption");
      const spotlight = section.querySelector<HTMLDivElement>(".uc-liberation__spotlight");
      const trackDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__track-dust");
      const impactDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__dust-bit");
      const debris = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__debris-bit");
      const exhaust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__exhaust-plume");
      const impactCloud = section.querySelector<HTMLDivElement>(".uc-liberation__impact-cloud");

      if (!gateL || !gateR || !flash || !caption || !spotlight || !impactCloud) return;

      gsap.set(gateL, { transformOrigin: "100% 100%", svgOrigin: "750 334" });
      gsap.set(gateR, { transformOrigin: "0% 100%", svgOrigin: "750 334" });
      gsap.set(tankWrap, { left: "-18%" });
      gsap.set(caption, { autoAlpha: 0, y: 28 });
      gsap.set(flash, { autoAlpha: 0 });
      gsap.set(impactCloud, { autoAlpha: 0, scale: 0.6 });
      gsap.set(exhaust, { autoAlpha: 0, scaleY: 0.4 });
      gsap.set([...trackDust, ...impactDust, ...debris], { autoAlpha: 0, scale: 0.4 });

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: CINEMATIC_EASE },
        onComplete: () => section.classList.add("is-complete"),
      });

      tl.to(spotlight, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0)
        .to(tankWrap, { left: "56%", duration: TANK_IMPACT_AT, ease: "power2.in" }, 0)
        .to(
          exhaust,
          { autoAlpha: 0.55, scaleY: 1, stagger: 0.08, duration: 0.4, ease: "power1.out" },
          0.35
        )
        .to(
          trackDust,
          {
            autoAlpha: 0.55,
            scale: 1,
            stagger: 0.06,
            duration: TANK_IMPACT_AT - 0.2,
            ease: "none",
          },
          0.15
        )
        .to(gateL, { ...GATE_IMPACT_LEFT, duration: 0.38, ease: "power4.out" }, TANK_IMPACT_AT)
        .to(gateR, { ...GATE_IMPACT_RIGHT, duration: 0.4, ease: "power4.out" }, TANK_IMPACT_AT)
        .to(flash, { autoAlpha: 0.95, duration: 0.06 }, TANK_IMPACT_AT)
        .to(flash, { autoAlpha: 0, duration: 0.4 }, TANK_IMPACT_AT + 0.14)
        .to(
          impactCloud,
          { autoAlpha: 0.85, scale: 1.15, duration: 0.2, ease: "power2.out" },
          TANK_IMPACT_AT
        )
        .to(
          impactCloud,
          { autoAlpha: 0, scale: 1.45, duration: 0.65, ease: "power2.in" },
          TANK_IMPACT_AT + 0.18
        )
        .to(
          stage,
          {
            keyframes: { x: [0, -10, 9, -6, 6, -2, 0] },
            duration: 0.5,
            ease: "power1.inOut",
          },
          TANK_IMPACT_AT
        )
        .to(
          impactDust,
          { autoAlpha: 1, scale: 1, stagger: 0.02, duration: 0.1 },
          TANK_IMPACT_AT + 0.02
        )
        .to(
          impactDust,
          {
            x: (i) => (i % 2 === 0 ? -48 - i * 9 : 44 + i * 8),
            y: (i) => -20 - (i % 3) * 14,
            autoAlpha: 0,
            scale: 1.65,
            stagger: 0.025,
            duration: 0.6,
            ease: "power2.out",
          },
          TANK_IMPACT_AT + 0.06
        )
        .to(
          debris,
          { autoAlpha: 1, scale: 1, rotation: (i) => (i % 2 === 0 ? -25 : 30), stagger: 0.03, duration: 0.12 },
          TANK_IMPACT_AT + 0.04
        )
        .to(
          debris,
          {
            x: (i) => (i % 2 === 0 ? -55 - i * 10 : 50 + i * 9),
            y: (i) => -28 - (i % 4) * 10,
            rotation: (i) => (i % 2 === 0 ? -90 : 110),
            autoAlpha: 0,
            scale: 1.2,
            stagger: 0.03,
            duration: 0.7,
            ease: "power3.out",
          },
          TANK_IMPACT_AT + 0.08
        )
        .to(exhaust, { autoAlpha: 0.75, scaleY: 1.2, duration: 0.15 }, TANK_IMPACT_AT)
        .to(exhaust, { autoAlpha: 0.35, scaleY: 0.9, duration: 0.5 }, TANK_IMPACT_AT + 0.2)
        .to(
          caption,
          { autoAlpha: 1, y: 0, duration: 0.7, ease: CINEMATIC_EASE_EXPO },
          TANK_IMPACT_AT + 0.38
        );

      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        once: true,
        invalidateOnRefresh: true,
        onEnter: () => {
          section.classList.add("is-active");
          tl.play();
        },
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef, dependencies: [] }
  );
}
