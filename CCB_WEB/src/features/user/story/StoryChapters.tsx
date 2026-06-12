import {
  DepartureSVG,
  IndependenceSVG,
  PrologueSVG,
  TorchSVG,
} from "@/features/user/story/StoryIllustrations";
import { StoryAmericanWarVisual } from "@/features/user/story/StoryAmericanWarVisual";
import { StoryBattleReel } from "@/features/user/story/StoryBattleReel";
import { StoryChapterSection } from "@/features/user/story/StoryChapterSection";
import type {
  StoryChapter,
  StoryReelBattle,
  StoryTruongSonMilestone,
} from "@/features/user/story/useStoryContent";

type StoryChaptersProps = {
  chapters: StoryChapter[];
  reelBattles: StoryReelBattle[];
  truongSonMilestones: StoryTruongSonMilestone[];
  reelAria: string;
  mapHanoi: string;
  mapSaigon: string;
  mapNorth: string;
};

export function StoryChapters({
  chapters,
  reelBattles,
  truongSonMilestones,
  reelAria,
  mapHanoi,
  mapSaigon,
  mapNorth,
}: StoryChaptersProps) {
  return (
    <>
      <StoryChapterSection
        chapter={chapters[0]}
        titleId="ch-birth-title"
        sectionClassName="stp__chapter stp__chapter--gold stp__chapter--birth"
        visual={<PrologueSVG />}
      />

      <StoryChapterSection
        chapter={chapters[1]}
        titleId="ch-departure-title"
        sectionClassName="stp__chapter stp__chapter--crimson stp__chapter--departure"
        innerClassName="stp__chapter-inner--reverse"
        visual={<DepartureSVG />}
      />

      <StoryChapterSection
        chapter={chapters[2]}
        titleId="ch-party-title"
        sectionClassName="stp__chapter stp__chapter--gold stp__chapter--party"
        visual={<TorchSVG />}
      />

      <StoryChapterSection
        chapter={chapters[3]}
        titleId="ch-revolution-title"
        sectionClassName="stp__chapter stp__chapter--gold stp__chapter--revolution"
        innerClassName="stp__chapter-inner--full"
        visual={<IndependenceSVG />}
        quoteAlign="left"
      />

      <StoryChapterSection
        chapter={chapters[4]}
        titleId="ch-french-war-title"
        sectionClassName="stp__chapter stp__chapter--ink stp__chapter--french-war"
        innerClassName="stp__chapter-inner--full"
        quoteAlign="left"
      >
        <StoryBattleReel battles={reelBattles} reelAria={reelAria} />
      </StoryChapterSection>

      <StoryChapterSection
        chapter={chapters[5]}
        titleId="ch-american-war-title"
        sectionClassName="stp__chapter stp__chapter--dusk stp__chapter--american-war"
        visual={
          <StoryAmericanWarVisual
            mapHanoi={mapHanoi}
            mapSaigon={mapSaigon}
            mapNorth={mapNorth}
            milestones={truongSonMilestones}
          />
        }
      />
    </>
  );
}
