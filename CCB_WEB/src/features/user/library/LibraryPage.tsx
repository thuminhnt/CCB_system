import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import type { MediaFile } from "@/shared/media/media.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { LibraryEventHero } from "@/features/user/library/LibraryEventHero";
import { PortalEventPager } from "@/shared/ui";
import { LibraryMediaGrid } from "@/features/user/library/LibraryMediaGrid";
import {
  LibraryMediaTypeBar,
  type LibraryMediaTypeFilter,
} from "@/features/user/library/LibraryMediaTypeBar";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import { LibraryTimelineRail } from "@/features/user/library/LibraryTimelineRail";
import {
  buildLibraryTimelineItems,
  groupLibraryMediaByPeriod,
  groupLibraryTimelinePhases,
} from "@/features/user/library/libraryEventGrouping";
import { useLibraryVisualData } from "@/features/user/library/useLibraryVisualData";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import "@/features/user/library/libraryPage.css";

const MEDIA_TYPE_FILTERS = ["all", "images", "videos", "documents"] as const;

type LightboxState = {
  items: MediaFile[];
  index: number;
  title: string;
};

function resolveMediaTypeFilter(raw: string | null): LibraryMediaTypeFilter {
  if (raw && MEDIA_TYPE_FILTERS.includes(raw as LibraryMediaTypeFilter)) {
    return raw as LibraryMediaTypeFilter;
  }
  return "all";
}

export function LibraryPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const mediaType = resolveMediaTypeFilter(searchParams.get("type"));
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const { media, events, periods, loading } = useLibraryVisualData({
    loadFailedKey: "user_library.load_failed",
    t,
  });

  const groupedMedia = useMemo(
    () =>
      groupLibraryMediaByPeriod(
        media,
        events,
        periods,
        t("user_library.uncategorized_period")
      ),
    [media, events, periods, t]
  );

  const timelineItems = useMemo(
    () => buildLibraryTimelineItems(groupedMedia),
    [groupedMedia]
  );

  const timelinePhases = useMemo(
    () => groupLibraryTimelinePhases(timelineItems),
    [timelineItems]
  );

  const eventIdParam = searchParams.get("eventId");
  const activeIndex = useMemo(() => {
    if (timelineItems.length === 0) return -1;
    const fromUrl = eventIdParam
      ? timelineItems.findIndex((item) => item.event.id === eventIdParam)
      : -1;
    return fromUrl >= 0 ? fromUrl : 0;
  }, [timelineItems, eventIdParam]);

  const activeItem = activeIndex >= 0 ? timelineItems[activeIndex] : null;

  const coverUrls = useEntityCoverUrls(
    "historical_event",
    timelineItems.map((item) => item.event.id)
  );

  const mediaCounts = useMemo(() => {
    if (!activeItem) {
      return { all: 0, images: 0, videos: 0, documents: 0 };
    }
    const { split } = activeItem;
    return {
      all: activeItem.mediaCount,
      images: split.images.length,
      videos: split.videos.length,
      documents: split.documents.length,
    };
  }, [activeItem]);

  const visibleCount = useMemo(() => {
    if (!activeItem) return 0;
    if (mediaType === "all") return activeItem.mediaCount;
    return mediaCounts[mediaType];
  }, [activeItem, mediaType, mediaCounts]);

  const heroCoverUrl = useMemo(() => {
    if (!activeItem) return null;
    const firstImage = activeItem.split.images[0];
    if (firstImage) return resolveMediaUrl(firstImage.fileUrl);
    return coverUrls[activeItem.event.id] ?? null;
  }, [activeItem, coverUrls]);

  useEffect(() => {
    if (timelineItems.length === 0 || activeIndex < 0) return;
    const item = timelineItems[activeIndex];
    if (eventIdParam === item.event.id) return;
    const params = new URLSearchParams(searchParams);
    params.set("eventId", item.event.id);
    setSearchParams(params, { replace: true });
  }, [timelineItems, activeIndex, eventIdParam, searchParams, setSearchParams]);

  useReveal(rootRef, {}, [loading, mediaType, activeIndex, visibleCount]);

  const setMediaType = (next: LibraryMediaTypeFilter) => {
    const params = new URLSearchParams(searchParams);
    if (next === "all") params.delete("type");
    else params.set("type", next);
    setSearchParams(params, { replace: true });
  };

  const selectEvent = (eventId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("eventId", eventId);
    setSearchParams(params, { replace: true });
  };

  const goToIndex = (index: number) => {
    const item = timelineItems[index];
    if (!item) return;
    selectEvent(item.event.id);
  };

  const openLightbox = (items: MediaFile[], index: number, title: string) => {
    setLightbox({ items, index, title });
  };

  return (
    <>
      <PageMeta title={t("user_library.title")} description={t("user_library.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        className="uc-portal--library"
        eyebrow={t("user_library.eyebrow")}
        title={t("user_library.title")}
        fullBleedBody
        revealBand={false}
      >
        {loading ? (
          <ContentLoadingState variant="portal" />
        ) : timelineItems.length === 0 ? (
          <div className="uc-lib-empty">{t("user_library.empty")}</div>
        ) : activeItem ? (
          <div className="uc-lib">
            <LibraryTimelineRail
              phases={timelinePhases}
              activeEventId={activeItem.event.id}
              onSelect={selectEvent}
            />

            <LibraryEventHero
              event={activeItem.event}
              yearLabel={activeItem.yearLabel}
              coverUrl={heroCoverUrl}
            />

            <div className="uc-lib__body">
              <LibraryMediaTypeBar
                value={mediaType}
                onChange={setMediaType}
                counts={mediaCounts}
                visibleCount={visibleCount}
              />

              {visibleCount === 0 ? (
                <div className="uc-lib-empty uc-lib-empty--inline">
                  {activeItem.mediaCount === 0
                    ? t("user_library.empty_event_media")
                    : t("user_library.empty_filtered")}
                </div>
              ) : (
                <LibraryMediaGrid
                  title={activeItem.event.title}
                  split={activeItem.split}
                  mediaType={mediaType}
                  onOpenLightbox={openLightbox}
                />
              )}

              <PortalEventPager
                reveal
                current={activeIndex + 1}
                total={timelineItems.length}
                canPrev={activeIndex > 0}
                canNext={activeIndex < timelineItems.length - 1}
                onPrev={() => goToIndex(activeIndex - 1)}
                onNext={() => goToIndex(activeIndex + 1)}
              />
            </div>
          </div>
        ) : null}
      </UserPortalPageShell>

      <LibraryMediaLightbox
        open={lightbox != null}
        onOpenChange={(open) => {
          if (!open) setLightbox(null);
        }}
        items={lightbox?.items ?? []}
        activeIndex={lightbox?.index ?? 0}
        onActiveIndexChange={(index) =>
          setLightbox((prev) => (prev ? { ...prev, index } : prev))
        }
        eventTitle={lightbox?.title ?? ""}
      />
    </>
  );
}
