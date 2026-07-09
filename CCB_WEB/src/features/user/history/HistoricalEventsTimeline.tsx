import { useEffect, useMemo, useRef, useState } from "react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { splitEventMedia } from "@/features/user/library/libraryEventGrouping";
import { PortalEventPager } from "@/shared/ui";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import { HistoryMediaShowcase } from "@/features/user/history/HistoryMediaShowcase";
import { HistoryStageHero } from "@/features/user/history/HistoryStageHero";
import { formatHistoryEventYearLabel } from "@/features/user/history/historyStageUtils";
import { YearTimelineRail } from "@/features/user/history/YearTimelineRail";
import { HistoryTimelineDrawer } from "@/features/user/history/HistoryTimelineDrawer";
import {
  buildPortalTimelinePhases,
  flattenPortalTimelinePhases,
} from "@/features/user/_shared/timeline/portalTimeline";
import type { MediaFile } from "@/shared/media/media.types";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type LightboxState = {
  items: MediaFile[];
  index: number;
  title: string;
};

type HistoricalEventsTimelineProps = {
  events: HistoricalEvent[];
  periods: HistoricalPeriod[];
  covers: Record<string, string | null | undefined>;
  mediaByEventId: Record<string, MediaFile[]>;
  loading: boolean;
  emptyLabel: string;
  loadingLabel: string;
  formatViewCount: (count: number) => string;
};

export function HistoricalEventsTimeline({
  events,
  periods,
  covers,
  mediaByEventId,
  loading,
  emptyLabel,
  loadingLabel,
  formatViewCount,
}: HistoricalEventsTimelineProps) {
  const { t } = useI18n();
  const mainRef = useRef<HTMLDivElement>(null);
  const railScrollRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const timelinePhases = useMemo(
    () => buildPortalTimelinePhases(events, periods, t("user_library.uncategorized_period")),
    [events, periods, t]
  );

  const timelineItems = useMemo(
    () => flattenPortalTimelinePhases(timelinePhases),
    [timelinePhases]
  );

  const activeItem = timelineItems[activeIndex] ?? null;
  const activeEvent = activeItem?.event ?? null;

  const activeMedia = useMemo(
    () => (activeEvent ? mediaByEventId[activeEvent.id] ?? [] : []),
    [activeEvent, mediaByEventId]
  );

  const activeSplit = useMemo(() => splitEventMedia(activeMedia), [activeMedia]);

  const heroCoverUrl = useMemo(() => {
    if (!activeEvent) return null;
    const firstImage = activeSplit.images[0];
    if (firstImage) return resolveMediaUrl(firstImage.fileUrl);
    return covers[activeEvent.id] ?? null;
  }, [activeEvent, activeSplit.images, covers]);

  useEffect(() => {
    if (initializedRef.current || timelineItems.length === 0) return;
    if (!loading) {
      initializedRef.current = true;
    }
  }, [loading, timelineItems.length]);

  useEffect(() => {
    setActiveIndex((current) => {
      if (current < timelineItems.length) return current;
      return Math.max(0, timelineItems.length - 1);
    });
  }, [timelineItems.length]);

  const scrollContentToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToIndex = (index: number) => {
    if (index < 0 || index >= timelineItems.length) return;
    setActiveIndex(index);
    scrollContentToTop();
  };

  const handleEventSelect = (eventId: string) => {
    const index = timelineItems.findIndex((item) => item.event.id === eventId);
    if (index >= 0) goToIndex(index);
  };

  const openLightbox = (items: MediaFile[], index: number, title: string) => {
    setLightbox({ items, index, title });
  };

  if (loading && periods.length === 0) {
    return (
      <div className="uc-history__content flex flex-1 items-center justify-center">
        <ContentLoadingState variant="portal" label={loadingLabel} />
      </div>
    );
  }

  if (!loading && timelineItems.length === 0) {
    return (
      <div className="uc-history__content flex flex-1 items-center justify-center">
        <CardEmptyState className="uc-history-empty">{emptyLabel}</CardEmptyState>
      </div>
    );
  }

  const panelKey = activeEvent?.id ?? "empty";

  const eventPager = (
    <PortalEventPager
      current={activeIndex + 1}
      total={Math.max(timelineItems.length, 1)}
      canPrev={activeIndex > 0}
      canNext={activeIndex < timelineItems.length - 1}
      onPrev={() => goToIndex(activeIndex - 1)}
      onNext={() => goToIndex(activeIndex + 1)}
    />
  );

  return (
    <>
      <div ref={mainRef} className="uc-history__content" data-lenis-prevent>
        <div
          key={panelKey}
          className={
            loading ? "uc-history-panel uc-history-panel--loading" : "uc-history-panel"
          }
        >
          {activeEvent ? (
            <HistoryStageHero
              event={activeEvent}
              coverUrl={heroCoverUrl}
              mediaCount={activeMedia.length}
              formatViewCount={formatViewCount}
            />
          ) : null}

          <div className="uc-history-panel__body">
            {activeEvent ? (
              <HistoryMediaShowcase
                eventId={activeEvent.id}
                eventTitle={activeEvent.title}
                yearLabel={formatHistoryEventYearLabel(activeEvent)}
                split={activeSplit}
                onOpenLightbox={openLightbox}
              />
            ) : (
              <CardEmptyState className="uc-history-empty">{emptyLabel}</CardEmptyState>
            )}
            {eventPager}
          </div>
        </div>
      </div>

      <HistoryTimelineDrawer>
        <YearTimelineRail
          variant="drawer"
          phases={timelinePhases}
          activeEventId={activeEvent?.id ?? null}
          onEventSelect={handleEventSelect}
          scrollContainerRef={railScrollRef}
        />
      </HistoryTimelineDrawer>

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
