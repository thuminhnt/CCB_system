import type { RefObject } from "react";

type StoryPageChromeProps = {
  progressRef: RefObject<HTMLDivElement | null>;
  activeScene: number;
  totalScenes: number;
  chapterNavAria: string;
};

export function StoryPageChrome({
  progressRef,
  activeScene,
  totalScenes,
  chapterNavAria,
}: StoryPageChromeProps) {
  const current = String(activeScene + 1).padStart(2, "0");
  const total = String(totalScenes).padStart(2, "0");

  return (
    <>
      <div className="stp-chrome__progress" aria-hidden="true">
        <div ref={progressRef} className="stp-chrome__progress-bar" />
      </div>

      <div className="stp-chrome__index" aria-label={chapterNavAria}>
        <span className="stp-chrome__index-current">{current}</span>
        <span className="stp-chrome__index-sep">/</span>
        <span className="stp-chrome__index-total">{total}</span>
      </div>
    </>
  );
}
