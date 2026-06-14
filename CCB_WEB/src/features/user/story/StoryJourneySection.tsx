import { useCallback, useMemo, type MouseEvent, type RefObject } from "react";
import {
  StoryJourneyCanvas,
  type StoryJourneyCanvasApi,
} from "@/features/user/story/StoryJourneyCanvas";
import { StoryRoomGraphic } from "@/features/user/story/StoryRoomGraphic";
import { StoryRoomVideo } from "@/features/user/story/StoryRoomVideo";
import type { StoryCanvasOptions } from "@/features/user/story/storyJourneyThree";
import { storyMoodForScene, type StoryRoomId } from "@/features/user/story/storyRoomDefs";
import type { StoryVideoAsset } from "@/features/user/story/storyVideoAssets";
import type { StoryRoom } from "@/features/user/story/useStoryContent";

type StoryJourneyUi = {
  prologueAria: string;
  prologueEyebrow: string;
  prologueTitleLine1: string;
  prologueTitleLine2: string;
  prologueLead: string;
  scrollCue: string;
};

type StoryJourneySectionProps = {
  rooms: StoryRoom[];
  ui: StoryJourneyUi;
  activeScene: number;
  threeEnabled: boolean;
  threeActive: boolean;
  canvasOptions?: StoryCanvasOptions;
  canvasApiRef: RefObject<StoryJourneyCanvasApi | null>;
  onThreeReady: (ready: boolean) => void;
};

export function StoryJourneySection({
  rooms,
  ui,
  activeScene,
  threeEnabled,
  threeActive,
  canvasOptions,
  canvasApiRef,
  onThreeReady,
}: StoryJourneySectionProps) {
  const roomIds = useMemo(() => rooms.map((room) => room.id), [rooms]);
  const mood = storyMoodForScene(activeScene);

  const videoAssets = useMemo(() => {
    const map: Partial<Record<StoryRoomId, StoryVideoAsset>> = {};
    rooms.forEach((room) => {
      if (room.video) map[room.id] = room.video;
    });
    return map;
  }, [rooms]);

  const mergedCanvasOptions = useMemo(
    (): StoryCanvasOptions => ({
      ...canvasOptions,
      videoAssets,
    }),
    [canvasOptions, videoAssets]
  );

  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!threeActive) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      canvasApiRef.current?.setMouse(
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height
      );
    },
    [canvasApiRef, threeActive]
  );

  const handleMouseLeave = useCallback(() => {
    canvasApiRef.current?.setMouse(0.5, 0.5);
  }, [canvasApiRef]);

  return (
    <section
      className={`stp-journey${threeActive ? " stp-journey--three" : ""}`}
      aria-label={ui.prologueAria}
    >
      <div
        className="stp-journey__pin"
        data-mood={mood}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="stp-journey__stage">
          <StoryJourneyCanvas
            roomIds={roomIds}
            enabled={threeEnabled}
            canvasOptions={mergedCanvasOptions}
            apiRef={canvasApiRef}
            onReady={onThreeReady}
          />

          <div className="stp-journey__intro" data-scene-index={0}>
            <div className="stp-intro__inner">
              <p className="stp-intro__eyebrow">{ui.prologueEyebrow}</p>
              <h1 className="stp-intro__title">
                <span className="stp-intro__title-line">{ui.prologueTitleLine1}</span>
                <span className="stp-intro__title-line stp-intro__title-line--accent">
                  {ui.prologueTitleLine2}
                </span>
              </h1>
              <p className="stp-intro__lead">{ui.prologueLead}</p>
            </div>
            <div className="stp-intro__cue" aria-hidden="true">
              <span className="stp-intro__cue-label">{ui.scrollCue}</span>
              <span className="stp-intro__cue-line" />
            </div>
          </div>

          {rooms.map((room, index) => {
            const sceneIndex = index + 1;
            const indexLabel = String(sceneIndex).padStart(2, "0");
            const totalLabel = String(rooms.length).padStart(2, "0");
            const titleId = `stp-room-${room.id}-title`;

            return (
              <div
                key={room.id}
                className={`stp-journey__beat stp-journey__beat--${room.id}`}
                data-room={room.id}
                data-mood={room.mood}
              >
                <div className="stp-journey__media-layer" aria-hidden="true">
                  <StoryRoomGraphic roomId={room.id} />
                  {room.video ? (
                    <StoryRoomVideo
                      roomId={room.id}
                      video={room.video}
                      isActive={activeScene === sceneIndex}
                      hiddenByThree={threeActive}
                    />
                  ) : null}
                  <div className="stp-journey__scrim" />
                </div>

                <div
                  className="stp-journey__caption"
                  data-scene-index={sceneIndex}
                  aria-labelledby={titleId}
                >
                  <p className="stp-room__index" aria-hidden="true">
                    {indexLabel}
                    <span className="stp-room__index-sep">/</span>
                    {totalLabel}
                  </p>
                  <p className="stp-room__hook">{room.hook}</p>
                  <h2 id={titleId} className="stp-room__title">
                    {room.title}
                  </h2>
                  <p className="stp-room__body">{room.body}</p>
                  {room.quote ? (
                    <blockquote className="stp-room__quote">
                      <p className="stp-room__quote-text">{room.quote}</p>
                    </blockquote>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
