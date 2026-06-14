import type { Dispatch, RefObject, SetStateAction } from "react";
import {
  CINEMATIC_EASE,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";
import type { StoryJourneyCanvasApi } from "./StoryJourneyCanvas";
import {
  STORY_JOURNEY_SCROLL_END,
  STORY_JOURNEY_SEGMENTS,
  STORY_ROOM_DEFS,
  STORY_TOTAL_SCENES,
} from "./storyRoomDefs";
import type { StoryDeviceProfile } from "./storyDeviceProfile";

const SNAP_INCREMENT = 1 / (STORY_JOURNEY_SEGMENTS - 1);
const ROOM_COUNT = STORY_ROOM_DEFS.length;

type StoryScrollTimelineDevice = Pick<StoryDeviceProfile, "useSnap" | "snapDuration">;

export function useStoryScrollTimeline(
  rootRef: RefObject<HTMLDivElement | null>,
  progressRef: RefObject<HTMLDivElement | null>,
  canvasApiRef: RefObject<StoryJourneyCanvasApi | null>,
  setActiveScene: Dispatch<SetStateAction<number>>,
  enabled: boolean,
  threeActive: boolean,
  device: StoryScrollTimelineDevice
) {
  useGSAP(
    () => {
      if (!enabled || prefersReducedMotion()) return;

      const journey = rootRef.current?.querySelector<HTMLElement>(".stp-journey");
      const pin = rootRef.current?.querySelector<HTMLElement>(".stp-journey__pin");
      if (!journey || !pin) return;

      const intro = rootRef.current?.querySelector<HTMLElement>(".stp-journey__intro");
      const mediaLayers = gsap.utils.toArray<HTMLElement>(".stp-journey__media-layer");
      const captions = gsap.utils.toArray<HTMLElement>(".stp-journey__caption");

      if (threeActive) {
        gsap.set(mediaLayers, { autoAlpha: 0 });
      } else {
        gsap.set(mediaLayers, { autoAlpha: 0, scale: 1.06 });
        gsap.set(mediaLayers[0], { autoAlpha: 0.15 });
      }

      gsap.set(captions, { autoAlpha: 0, y: 40 });
      if (intro) {
        gsap.set(intro, { autoAlpha: 1, y: 0 });
      }

      const master = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: journey,
          start: "top top",
          end: STORY_JOURNEY_SCROLL_END,
          pin,
          scrub: 1,
          anticipatePin: 1,
          ...(device.useSnap
            ? {
                snap: {
                  snapTo: SNAP_INCREMENT,
                  duration: device.snapDuration,
                  delay: 0.04,
                  ease: "power1.inOut",
                },
              }
            : {}),
          onUpdate: (self) => {
            canvasApiRef.current?.setProgress(self.progress);
            const scene = Math.min(
              STORY_JOURNEY_SEGMENTS - 1,
              Math.round(self.progress * (STORY_JOURNEY_SEGMENTS - 1))
            );
            setActiveScene(scene);
          },
        },
      });

      master.addLabel("intro", 0);
      if (intro) {
        master.to(intro, { autoAlpha: 1, y: 0, duration: 0.1 }, 0);
        master.to(intro, { autoAlpha: 0, y: -64, duration: 0.35 }, 0.45);
      }

      if (!threeActive) {
        master.to(mediaLayers[0], { autoAlpha: 0.45, scale: 1.04, duration: 0.3 }, 0.38);
      }

      for (let i = 0; i < ROOM_COUNT; i += 1) {
        const slot = i + 1;
        const id = STORY_ROOM_DEFS[i].id;
        const fadeIn = slot - 0.35;
        const fadeOut = slot + 0.58;
        const captionIn = slot + 0.08;
        const captionOut = slot + 0.68;

        master.addLabel(id, slot);

        if (!threeActive) {
          master.to(mediaLayers[i], { autoAlpha: 1, scale: 1, duration: 0.28 }, fadeIn);
          if (i < ROOM_COUNT - 1) {
            master.to(mediaLayers[i], { autoAlpha: 0, scale: 1.05, duration: 0.28 }, fadeOut);
          }
        }

        master.to(captions[i], { autoAlpha: 1, y: 0, duration: 0.32 }, captionIn);

        if (id === "1954") {
          master.to(
            pin,
            { x: "+=6", duration: 0.06, yoyo: true, repeat: 5, ease: "power2.inOut" },
            captionIn + 0.05
          );
        }

        if (i < ROOM_COUNT - 1) {
          master.to(captions[i], { autoAlpha: 0, y: -32, duration: 0.22 }, captionOut);
        } else {
          master.to(captions[i], { autoAlpha: 1, y: 0, duration: 0.35 }, slot + 0.5);
        }
      }

      gsap.timeline({ defaults: { ease: CINEMATIC_EASE, duration: 1 } })
        .from(".stp-journey__intro .stp-intro__eyebrow", { y: 20, autoAlpha: 0 }, 0.12)
        .from(
          ".stp-journey__intro .stp-intro__title-line",
          { yPercent: 110, autoAlpha: 0, stagger: 0.12 },
          0.28
        )
        .from(".stp-journey__intro .stp-intro__lead", { y: 24, autoAlpha: 0 }, 0.52)
        .from(".stp-journey__intro .stp-intro__cue", { autoAlpha: 0 }, 0.78);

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

      gsap.fromTo(
        ".stp-outro__content",
        { y: 36, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".stp-outro",
            start: "top 78%",
            end: "top 42%",
            scrub: 1,
          },
        }
      );

      ScrollTrigger.create({
        trigger: ".stp-outro",
        start: "top 65%",
        onEnter: () => setActiveScene(STORY_TOTAL_SCENES - 1),
        onEnterBack: () => setActiveScene(STORY_JOURNEY_SEGMENTS - 1),
      });

      ScrollTrigger.refresh();
    },
    {
      scope: rootRef,
      dependencies: [enabled, threeActive, device.snapDuration.min, device.snapDuration.max, device.useSnap],
      revertOnUpdate: true,
    }
  );
}
