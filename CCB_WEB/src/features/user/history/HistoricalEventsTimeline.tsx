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
  buildHistoryTimelinePages,
  buildHistoryTimelineStages,
  collectStagesWithEvents,
  findPageIndexForStage,
  formatHistoryTimelineStageLabel,
  type HistoryTimelineStage,
} from "@/features/user/history/historyTimeline.constants";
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
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const stages = useMemo(() => buildHistoryTimelineStages(events), [events]);

  const pages = useMemo(
    () => buildHistoryTimelinePages(stages, events),
    [stages, events]
  );

  const stagesWithEvents = useMemo(
    () => collectStagesWithEvents(stages, events),
    [stages, events]
  );

  const activePage = pages[activePageIndex] ?? null;
  const selectedStage = activePage?.stage ?? null;
  const activeEvent = activePage?.event ?? null;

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
    if (initializedRef.current || pages.length === 0) return;
    if (!loading) {
      initializedRef.current = true;
      const firstWithEvent = pages.findIndex((page) => page.event != null);
      if (firstWithEvent >= 0) {
        setActivePageIndex(firstWithEvent);
      }
    }
  }, [loading, pages]);

  useEffect(() => {
    setActivePageIndex((current) => {
      if (current < pages.length) return current;
      return Math.max(0, pages.length - 1);
    });
  }, [pages.length]);

  const scrollContentToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToPageIndex = (index: number) => {
    if (index < 0 || index >= pages.length) return;
    setActivePageIndex(index);
    scrollContentToTop();
  };

  const handleStageSelect = (stage: HistoryTimelineStage) => {
    const index = findPageIndexForStage(pages, stage.id);
    if (index >= 0) goToPageIndex(index);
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

  if (!loading && events.length === 0) {
    return (
      <div className="uc-history__content flex flex-1 items-center justify-center">
        <CardEmptyState className="uc-history-empty">{emptyLabel}</CardEmptyState>
      </div>
    );
  }

  const panelKey = `${selectedStage?.id ?? "none"}-${activeEvent?.id ?? "empty"}`;

  const eventPager = (
    <PortalEventPager
      current={activePageIndex + 1}
      total={Math.max(pages.length, 1)}
      canPrev={activePageIndex > 0}
      canNext={activePageIndex < pages.length - 1}
      onPrev={() => goToPageIndex(activePageIndex - 1)}
      onNext={() => goToPageIndex(activePageIndex + 1)}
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
            ) : selectedStage ? (
              <section className="uc-history-stage-empty" aria-labelledby="history-stage-empty-title">
                <p id="history-stage-empty-title" className="uc-history-stage-empty__year">
                  {formatHistoryTimelineStageLabel(selectedStage)}
                </p>
                <CardEmptyState bordered={false} className="uc-history-empty">
                  {events.length === 0 ? emptyLabel : t("user_history.stage_empty")}
                </CardEmptyState>
              </section>
            ) : (
              <CardEmptyState className="uc-history-empty">{t("user_history.pick_stage")}</CardEmptyState>
            )}
            {eventPager}
          </div>
        </div>
      </div>

      <HistoryTimelineDrawer>
        <YearTimelineRail
          variant="drawer"
          stages={stages}
          selectedStageId={selectedStage?.id ?? null}
          stagesWithEvents={stagesWithEvents}
          periods={periods}
          events={events}
          onStageSelect={handleStageSelect}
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
