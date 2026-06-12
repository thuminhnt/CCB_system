import { useRef, useState } from "react";
import { StoryChapters } from "@/features/user/story/StoryChapters";
import { StoryEpilogueSection } from "@/features/user/story/StoryEpilogueSection";
import { StoryOrnamentDivider } from "@/features/user/story/StoryOrnamentDivider";
import { StoryPageChrome } from "@/features/user/story/StoryPageChrome";
import { StoryPrologueSection } from "@/features/user/story/StoryPrologueSection";
import { useStoryContent } from "@/features/user/story/useStoryContent";
import { useStoryPageMotion } from "@/features/user/story/useStoryPageMotion";
import "./story.css";

export { StoryCtaButton } from "./StoryCtaButton";

export function StoryPage() {
  const { chapters, reelBattles, truongSonMilestones, epilogue, meta, ui } =
    useStoryContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);

  useStoryPageMotion(rootRef, progressRef, chapters, setActiveChapter);

  return (
    <div className="stp" ref={rootRef}>
      <title>{meta.title}</title>

      <StoryPageChrome
        progressRef={progressRef}
        chapters={chapters}
        activeChapter={activeChapter}
        chapterNavAria={ui.chapterNavAria}
      />

      <StoryPrologueSection ui={ui} />

      <StoryChapters
        chapters={chapters}
        reelBattles={reelBattles}
        truongSonMilestones={truongSonMilestones}
        reelAria={ui.reelAria}
        mapHanoi={ui.mapHanoi}
        mapSaigon={ui.mapSaigon}
        mapNorth={ui.mapNorth}
      />

      <StoryOrnamentDivider />

      <StoryEpilogueSection epilogue={epilogue} />
    </div>
  );
}
