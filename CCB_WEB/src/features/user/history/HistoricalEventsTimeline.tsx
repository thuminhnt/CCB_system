import { useEffect, useMemo, useRef, useState } from "react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { splitEventMedia } from "@/features/user/library/libraryEventGrouping";
import { LibraryEventPager } from "@/features/user/library/LibraryEventPager";
import { LibraryMediaLightbox } from "@/features/user/library/LibraryMediaLightbox";
import { HistoryMediaShowcase } from "@/features/user/history/HistoryMediaShowcase";
import { HistoryStageHero } from "@/features/user/history/HistoryStageHero";
import { formatHistoryEventYearLabel } from "@/features/user/history/historyStageUtils";
import { YearTimelineRail } from "@/features/user/history/YearTimelineRail";
import {
  collectStagesWithEvents,
  eventOverlapsStage,
  firstStageWithEvents,
  HISTORY_TIMELINE_STAGES,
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
  const [selectedStage, setSelectedStage] = useState<HistoryTimelineStage | null>(null);
  const [activeEventIndex, setActiveEventIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const stagesWithEvents = useMemo(
    () => collectStagesWithEvents(HISTORY_TIMELINE_STAGES, events),
    [events]
  );

  const filteredEvents = useMemo(() => {
    if (selectedStage == null) return [];
    return events.filter((event) => eventOverlapsStage(event, selectedStage));
  }, [events, selectedStage]);

  const activeEvent =
    filteredEvents.length > 0
      ? filteredEvents[Math.min(activeEventIndex, filteredEvents.length - 1)]
      : null;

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
    if (events.length === 0) {
      setSelectedStage(null);
      return;
    }
    setSelectedStage((current) => {
      if (current != null && stagesWithEvents.has(current.id)) return current;
      return firstStageWithEvents(HISTORY_TIMELINE_STAGES, stagesWithEvents);
    });
  }, [events, stagesWithEvents]);

  useEffect(() => {
    setActiveEventIndex(0);
  }, [selectedStage?.id]);

  const handleStageSelect = (stage: HistoryTimelineStage) => {
    setSelectedStage(stage);
    mainRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  const openLightbox = (items: MediaFile[], index: number, title: string) => {
    setLightbox({ items, index, title });
  };

  if (loading && events.length === 0) {
    return (
      <div className="uc-history__drawer">
        <div className="uc-history__main flex flex-1 items-center justify-center">
          <ContentLoadingState variant="portal" label={loadingLabel} />
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="uc-history__drawer">
        <div className="uc-history__main flex flex-1 items-center justify-center p-6">
          <CardEmptyState bordered={false} className="uc-history-empty">
            {emptyLabel}
          </CardEmptyState>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="uc-history__drawer" data-lenis-prevent>
        <YearTimelineRail
          selectedStageId={selectedStage?.id ?? null}
          stagesWithEvents={stagesWithEvents}
          periods={periods}
          events={events}
          onStageSelect={handleStageSelect}
          scrollContainerRef={railScrollRef}
        />

        <div ref={mainRef} className="uc-history__main ccb-scroll" data-lenis-prevent>
          <div
            key={`${selectedStage?.id ?? "none"}-${activeEvent?.id ?? "none"}`}
            className={
              loading ? "uc-history-panel uc-history-panel--loading" : "uc-history-panel"
            }
          >
            {activeEvent ? (
              <>
                <HistoryStageHero
                  event={activeEvent}
                  coverUrl={heroCoverUrl}
                  mediaCount={activeMedia.length}
                  formatViewCount={formatViewCount}
                />
                <div className="uc-history-panel__body">
                  <HistoryMediaShowcase
                    eventTitle={activeEvent.title}
                    yearLabel={formatHistoryEventYearLabel(activeEvent)}
                    split={activeSplit}
                    onOpenLightbox={openLightbox}
                  />
                  {filteredEvents.length > 1 ? (
                    <LibraryEventPager
                      current={activeEventIndex + 1}
                      total={filteredEvents.length}
                      canPrev={activeEventIndex > 0}
                      canNext={activeEventIndex < filteredEvents.length - 1}
                      onPrev={() => setActiveEventIndex((i) => Math.max(0, i - 1))}
                      onNext={() =>
                        setActiveEventIndex((i) =>
                          Math.min(filteredEvents.length - 1, i + 1)
                        )
                      }
                    />
                  ) : null}
                </div>
              </>
            ) : (
              <CardEmptyState className="uc-history-empty">
                {t("user_history.pick_stage")}
              </CardEmptyState>
            )}
          </div>
        </div>
      </div>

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
