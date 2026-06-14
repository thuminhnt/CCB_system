import { useMemo } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { STORY_EPILOGUE_LINKS } from "./storyContent";
import { STORY_ROOM_DEFS, type StoryMood, type StoryRoomId } from "./storyRoomDefs";
import { STORY_VIDEO_ASSETS, type StoryVideoAsset } from "./storyVideoAssets";

export interface StoryRoom {
  id: StoryRoomId;
  year: string;
  mood: StoryMood;
  title: string;
  hook: string;
  body: string;
  quote: string;
  video: StoryVideoAsset | null;
}

export function useStoryContent() {
  const { t } = useI18n();

  return useMemo(() => {
    const rooms: StoryRoom[] = STORY_ROOM_DEFS.map((def) => ({
      id: def.id,
      year: def.year,
      mood: def.mood,
      title: t(`story.rooms.${def.id}.title`),
      hook: t(`story.rooms.${def.id}.hook`),
      body: t(`story.rooms.${def.id}.body`),
      quote: t(`story.rooms.${def.id}.quote`),
      video: STORY_VIDEO_ASSETS[def.id] ?? null,
    }));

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
      modalTitle: t("story.modal.title"),
      modalConfirm: t("story.modal.confirm"),
      modalCancel: t("story.modal.cancel"),
      prologueEyebrow: t("story.prologue.eyebrow"),
      prologueTitleLine1: t("story.prologue.title_line1"),
      prologueTitleLine2: t("story.prologue.title_line2"),
      prologueLead: t("story.prologue.lead"),
      scrollCue: t("story.prologue.scroll_cue"),
    };

    return { rooms, epilogue, meta, ui };
  }, [t]);
}
