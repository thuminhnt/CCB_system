import type { RefObject } from "react";
import type { StoryChapter } from "@/features/user/story/useStoryContent";

type StoryPageChromeProps = {
  progressRef: RefObject<HTMLDivElement | null>;
  chapters: StoryChapter[];
  activeChapter: number;
  chapterNavAria: string;
};

export function StoryPageChrome({
  progressRef,
  chapters,
  activeChapter,
  chapterNavAria,
}: StoryPageChromeProps) {
  return (
    <>
      <div className="stp__progress" aria-hidden="true">
        <div ref={progressRef} className="stp__progress-bar" />
      </div>

      <nav className="stp__chapter-nav" aria-label={chapterNavAria} aria-hidden="true">
        {chapters.map((ch, i) => (
          <div
            key={ch.id}
            className={`stp__chapter-dot ${i === activeChapter ? "is-active" : ""}`}
            title={ch.year}
          />
        ))}
      </nav>
    </>
  );
}
