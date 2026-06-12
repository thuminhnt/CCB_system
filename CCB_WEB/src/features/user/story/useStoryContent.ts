import { useMemo } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import {
  REEL_BATTLE_YEARS,
  STORY_CHAPTER_DEFS,
  STORY_EPILOGUE_LINKS,
  TRUONG_SON_YEARS,
  type StoryChapterAccent,
  type StoryChapterDef,
} from "./storyContent";

export interface StoryChapter {
  id: StoryChapterDef["id"];
  year: string;
  yearNum: number;
  title: string;
  subtitle: string;
  quote: string;
  quoteAuthor: string;
  body: string;
  accentColor: StoryChapterAccent;
  eyebrow: string;
}

export interface StoryReelBattle {
  year: string;
  event: string;
  desc: string;
}

export interface StoryTruongSonMilestone {
  year: string;
  event: string;
}

export function useStoryContent() {
  const { t } = useI18n();

  return useMemo(() => {
    const chapters: StoryChapter[] = STORY_CHAPTER_DEFS.map((def) => ({
      ...def,
      title: t(`story.chapters.${def.id}.title`),
      subtitle: t(`story.chapters.${def.id}.subtitle`),
      quote: t(`story.chapters.${def.id}.quote`),
      quoteAuthor: t(`story.chapters.${def.id}.quote_author`),
      body: t(`story.chapters.${def.id}.body`),
      eyebrow: t(`story.chapters_ui.${def.id}.eyebrow`),
    }));

    const reelBattles: StoryReelBattle[] = REEL_BATTLE_YEARS.map((year) => ({
      year,
      event: t(`story.reel_battles.${year}.event`),
      desc: t(`story.reel_battles.${year}.desc`),
    }));

    const truongSonMilestones: StoryTruongSonMilestone[] = TRUONG_SON_YEARS.map(
      (year) => ({
        year,
        event: t(`story.truong_son.${year}.event`),
      })
    );

    const epilogue = {
      date: t("story.epilogue.date"),
      titlePeace: t("story.epilogue.title_peace"),
      titleUnity: t("story.epilogue.title_unity"),
      titleFreedom: t("story.epilogue.title_freedom"),
      quote: t("story.epilogue.quote"),
      cta: t("story.epilogue.cta"),
      ctaSecondary: t("story.epilogue.cta_secondary"),
      ctaTo: STORY_EPILOGUE_LINKS.ctaTo,
      ctaSecondaryTo: STORY_EPILOGUE_LINKS.ctaSecondaryTo,
    };

    const meta = {
      title: t("story.meta.title"),
      description: t("story.meta.description"),
      mobileWarning: t("story.meta.mobile_warning"),
    };

    const ui = {
      chapterNavAria: t("story.nav.chapter_nav"),
      prologueAria: t("story.nav.prologue"),
      reelAria: t("story.map.reel_aria"),
      mapHanoi: t("story.map.hanoi"),
      mapSaigon: t("story.map.saigon"),
      mapNorth: t("story.map.north"),
      modalTitle: t("story.modal.title"),
      modalConfirm: t("story.modal.confirm"),
      modalCancel: t("story.modal.cancel"),
      prologueEyebrow: t("story.prologue.eyebrow"),
      prologueTitleLine1: t("story.prologue.title_line1"),
      prologueTitleLine2: t("story.prologue.title_line2"),
      prologueTitleLine3: t("story.prologue.title_line3"),
      prologueLead: t("story.prologue.lead"),
      scrollCue: t("story.prologue.scroll_cue"),
    };

    return {
      chapters,
      reelBattles,
      truongSonMilestones,
      epilogue,
      meta,
      ui,
    };
  }, [t]);
}
