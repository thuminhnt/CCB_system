import { useEffect, useRef, useState } from "react";
import type { StoryRoomId } from "./storyRoomDefs";
import type { StoryVideoAsset } from "./storyVideoAssets";
import { syncStoryVideoPlayback } from "./storyVideoLoader";

type StoryRoomVideoProps = {
  roomId: StoryRoomId;
  video: StoryVideoAsset;
  isActive: boolean;
  /** Hidden when Three.js canvas owns the beat (VideoTexture). */
  hiddenByThree?: boolean;
};

/**
 * DOM cinemagraph slot — renders only after the file loads.
 * Procedural graphic underneath stays visible until then (and if file missing).
 */
export function StoryRoomVideo({
  roomId,
  video,
  isActive,
  hiddenByThree = false,
}: StoryRoomVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || failed) return;
    syncStoryVideoPlayback(el, isActive && !hiddenByThree);
  }, [failed, hiddenByThree, isActive]);

  if (failed) {
    return null;
  }

  return (
    <video
      ref={ref}
      className={`stp-journey__media-video${ready ? " stp-journey__media-video--ready" : ""}`}
      data-room={roomId}
      muted
      loop
      playsInline
      preload="metadata"
      poster={video.poster}
      aria-hidden="true"
      hidden={hiddenByThree}
      onLoadedData={() => setReady(true)}
      onError={() => setFailed(true)}
    >
      {video.webm ? <source src={video.webm} type="video/webm" /> : null}
      <source src={video.src} type="video/mp4" />
    </video>
  );
}
