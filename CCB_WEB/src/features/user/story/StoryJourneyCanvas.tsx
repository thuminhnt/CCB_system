import { useEffect, useRef, type RefObject } from "react";
import type { StoryRoomId } from "./storyRoomDefs";
import type { StoryCanvasOptions, StoryJourneyCanvasApi } from "./storyJourneyThree";

type StoryJourneyCanvasProps = {
  roomIds: readonly StoryRoomId[];
  enabled: boolean;
  canvasOptions?: StoryCanvasOptions;
  apiRef: RefObject<StoryJourneyCanvasApi | null>;
  onReady: (ready: boolean) => void;
};

export function StoryJourneyCanvas({
  roomIds,
  enabled,
  canvasOptions,
  apiRef,
  onReady,
}: StoryJourneyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) {
      onReady(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;

    import("./storyJourneyThree").then(({ createStoryJourneyCanvas }) => {
      if (cancelled) return;
      const api = createStoryJourneyCanvas(canvas, roomIds, canvasOptions);
      if (cancelled) {
        api?.dispose();
        return;
      }
      apiRef.current = api;
      onReady(api !== null);
    });

    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
      onReady(false);
    };
  }, [canvasOptions, enabled, roomIds, apiRef, onReady]);

  if (!enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="stp-journey__canvas"
      aria-hidden="true"
    />
  );
}

export type { StoryJourneyCanvasApi };
