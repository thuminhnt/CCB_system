import { useCallback, useMemo, useRef, useState } from "react";
import { StoryEpilogueSection } from "@/features/user/story/StoryEpilogueSection";
import { StoryJourneySection } from "@/features/user/story/StoryJourneySection";
import type { StoryJourneyCanvasApi } from "@/features/user/story/StoryJourneyCanvas";
import { StoryLoader } from "@/features/user/story/StoryLoader";
import { StoryMobileEntryGate } from "@/features/user/story/StoryMobileEntryGate";
import { StoryPageChrome } from "@/features/user/story/StoryPageChrome";
import { STORY_TOTAL_SCENES } from "@/features/user/story/storyRoomDefs";
import { useStoryContent } from "@/features/user/story/useStoryContent";
import { useStoryDeviceProfile } from "@/features/user/story/useStoryDeviceProfile";
import { useStoryPageExitCleanup } from "@/features/user/story/useStoryPageExitCleanup";
import { useStoryPhase1Motion } from "@/features/user/story/useStoryPhase1Motion";
import { useStoryScrollTimeline } from "@/features/user/story/useStoryScrollTimeline";
import { prefersReducedMotion } from "@/shared/motion/gsap";
import "./story.css";

export { StoryCtaButton } from "./StoryCtaButton";

export function StoryPage() {
  const { rooms, epilogue, meta, ui } = useStoryContent();
  const device = useStoryDeviceProfile();
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const canvasApiRef = useRef<StoryJourneyCanvasApi | null>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [loaderDone, setLoaderDone] = useState(() => prefersReducedMotion());
  const [threeReady, setThreeReady] = useState(false);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const threeEnabled = loaderDone && device.useThree;
  const threeActive = threeEnabled && threeReady;

  const canvasOptions = useMemo(
    () => ({
      maxDpr: device.maxDpr,
      quality: device.threeQuality,
    }),
    [device.maxDpr, device.threeQuality]
  );

  const handleThreeReady = useCallback((ready: boolean) => {
    setThreeReady(ready);
  }, []);

  useStoryPageExitCleanup(progressRef, canvasApiRef);

  useStoryScrollTimeline(
    rootRef,
    progressRef,
    canvasApiRef,
    setActiveScene,
    loaderDone && !reducedMotion,
    threeActive,
    device
  );

  useStoryPhase1Motion(
    rootRef,
    progressRef,
    STORY_TOTAL_SCENES,
    setActiveScene,
    loaderDone && reducedMotion
  );

  const totalScenes = useMemo(() => STORY_TOTAL_SCENES, []);

  const pageClassName = [
    "stp",
    loaderDone ? "" : " stp--locked",
    reducedMotion ? " stp--static" : "",
    device.isMobile ? " stp--mobile" : "",
  ]
    .join("")
    .trim();

  return (
    <StoryMobileEntryGate isMobile={device.isMobile}>
      {!loaderDone ? (
        <StoryLoader scrollCue={ui.scrollCue} onComplete={() => setLoaderDone(true)} />
      ) : null}

      <div className={pageClassName} ref={rootRef} data-story-immersive="true">
        <title>{meta.title}</title>

        <StoryPageChrome
          progressRef={progressRef}
          activeScene={activeScene}
          totalScenes={totalScenes}
          chapterNavAria={ui.chapterNavAria}
        />

        <StoryJourneySection
          rooms={rooms}
          ui={ui}
          activeScene={activeScene}
          threeEnabled={threeEnabled}
          threeActive={threeActive}
          canvasOptions={canvasOptions}
          canvasApiRef={canvasApiRef}
          onThreeReady={handleThreeReady}
        />

        <StoryEpilogueSection epilogue={epilogue} />
      </div>
    </StoryMobileEntryGate>
  );
}
