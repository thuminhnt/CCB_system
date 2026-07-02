import { useEffect, useMemo, useRef, useState } from "react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { HistoryEventCard } from "@/features/user/history/HistoryEventCard";
import { YearTimelineRail } from "@/features/user/history/YearTimelineRail";
import {
  collectStagesWithEvents,
  eventOverlapsStage,
  findContainingPeriod,
  firstStageWithEvents,
  formatHistoryTimelineStageLabel,
  HISTORY_TIMELINE_STAGES,
  type HistoryTimelineStage,
} from "@/features/user/history/historyTimeline.constants";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";

type HistoricalEventsTimelineProps = {
  events: HistoricalEvent[];
  periods: HistoricalPeriod[];
  covers: Record<string, string | null | undefined>;
  mediaCounts?: Record<string, number>;
  loading: boolean;
  emptyLabel: string;
  loadingLabel: string;
  formatViewCount: (count: number) => string;
};

export function HistoricalEventsTimeline({
  events,
  periods,
  covers,
  mediaCounts,
  loading,
  emptyLabel,
  loadingLabel,
  formatViewCount,
}: HistoricalEventsTimelineProps) {
  const { t } = useI18n();
  const contentRef = useRef<HTMLDivElement>(null);
  const railScrollRef = useRef<HTMLDivElement>(null);
  const [selectedStage, setSelectedStage] = useState<HistoryTimelineStage | null>(null);

  const stagesWithEvents = useMemo(
    () => collectStagesWithEvents(HISTORY_TIMELINE_STAGES, events),
    [events]
  );

  const filteredEvents = useMemo(() => {
    if (selectedStage == null) return [];
    return events.filter((event) => eventOverlapsStage(event, selectedStage));
  }, [events, selectedStage]);

  const activePeriod = useMemo(
    () => (selectedStage != null ? findContainingPeriod(selectedStage, periods) : undefined),
    [periods, selectedStage]
  );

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

  const handleStageSelect = (stage: HistoryTimelineStage) => {
    setSelectedStage(stage);
    contentRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  if (loading && events.length === 0) {
    return (
      <div className="uc-history__split">
        <div className="uc-history-content flex flex-1 items-center justify-center">
          <ContentLoadingState variant="portal" label={loadingLabel} />
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="uc-history__split">
        <div className="uc-history-content flex flex-1 items-center justify-center p-6">
          <CardEmptyState bordered={false} className="uc-history-empty">
            {emptyLabel}
          </CardEmptyState>
        </div>
      </div>
    );
  }

  return (
    <div className="uc-history__split" data-lenis-prevent>
      <YearTimelineRail
        selectedStageId={selectedStage?.id ?? null}
        stagesWithEvents={stagesWithEvents}
        periods={periods}
        onStageSelect={handleStageSelect}
        scrollContainerRef={railScrollRef}
      />

      <div ref={contentRef} className="uc-history-content" data-lenis-prevent>
        <div
          key={selectedStage?.id ?? "none"}
          className={
            loading
              ? "uc-history-panel uc-portal-panel uc-portal-panel--loading"
              : "uc-history-panel uc-portal-panel"
          }
        >
          {selectedStage != null ? (
            <section className="uc-portal__section">
              <div className="uc-portal__section-head">
                <div>
                  <h2 className="uc-portal__section-kicker">{t("user_history.focus_label")}</h2>
                  <p className="uc-history-panel__year">
                    {formatHistoryTimelineStageLabel(selectedStage)}
                  </p>
                  {activePeriod ? (
                    <p className="uc-history-panel__period">{activePeriod.name}</p>
                  ) : null}
                </div>
                <p className="uc-history-panel__count">
                  {t("user_history.events_in_stage", { count: filteredEvents.length })}
                </p>
              </div>

              {filteredEvents.length === 0 ? (
                <CardEmptyState className="uc-history-empty">{emptyLabel}</CardEmptyState>
              ) : (
                <ul className="uc-portal-timeline uc-portal-timeline--card-only">
                  {filteredEvents.map((event) => (
                    <HistoryEventCard
                      key={event.id}
                      event={event}
                      coverUrl={covers[event.id]}
                      mediaCount={mediaCounts?.[event.id] ?? 0}
                      formatViewCount={formatViewCount}
                    />
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <CardEmptyState className="uc-history-empty">{t("user_history.pick_stage")}</CardEmptyState>
          )}
        </div>
      </div>
    </div>
  );
}
