import { useEffect, useMemo, useRef, useState } from "react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { HistoryEventCard } from "@/features/user/history/HistoryEventCard";
import { YearTimelineRail } from "@/features/user/history/YearTimelineRail";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";

type HistoricalEventsTimelineProps = {
  events: HistoricalEvent[];
  periods: HistoricalPeriod[];
  covers: Record<string, string | null | undefined>;
  loading: boolean;
  emptyLabel: string;
  loadingLabel: string;
  formatViewCount: (count: number) => string;
};

function findPeriodForYear(periods: HistoricalPeriod[], year: number): HistoricalPeriod | undefined {
  return periods.find((period) => year >= period.yearStart && year <= period.yearEnd);
}

function eventMatchesYear(event: HistoricalEvent, year: number): boolean {
  const end = event.yearEnd ?? event.yearStart;
  return year >= event.yearStart && year <= end;
}

function collectYearsWithEvents(events: HistoricalEvent[]): Set<number> {
  const set = new Set<number>();
  for (const event of events) {
    const end = event.yearEnd ?? event.yearStart;
    for (let year = event.yearStart; year <= end; year += 1) {
      set.add(year);
    }
  }
  return set;
}

function firstYearWithEvents(events: HistoricalEvent[]): number | null {
  if (events.length === 0) return null;
  return events.reduce((min, event) => Math.min(min, event.yearStart), events[0].yearStart);
}

export function HistoricalEventsTimeline({
  events,
  periods,
  covers,
  loading,
  emptyLabel,
  loadingLabel,
  formatViewCount,
}: HistoricalEventsTimelineProps) {
  const { t } = useI18n();
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const yearsWithEvents = useMemo(() => collectYearsWithEvents(events), [events]);

  const filteredEvents = useMemo(() => {
    if (selectedYear == null) return [];
    return events.filter((event) => eventMatchesYear(event, selectedYear));
  }, [events, selectedYear]);

  const activePeriod = useMemo(
    () => (selectedYear != null ? findPeriodForYear(periods, selectedYear) : undefined),
    [periods, selectedYear]
  );

  useEffect(() => {
    if (events.length === 0) {
      setSelectedYear(null);
      return;
    }
    setSelectedYear((current) => {
      if (current != null && yearsWithEvents.has(current)) return current;
      return firstYearWithEvents(events);
    });
  }, [events, yearsWithEvents]);

  const handleYearSelect = (year: number) => {
    setSelectedYear(year);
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
    <div className="uc-history__split">
      <YearTimelineRail
        selectedYear={selectedYear}
        yearsWithEvents={yearsWithEvents}
        periods={periods}
        onYearSelect={handleYearSelect}
      />

      <div ref={contentRef} className="uc-history-content" data-lenis-prevent>
        <div
          key={selectedYear ?? "none"}
          className={
            loading
              ? "uc-history-panel uc-portal-panel uc-portal-panel--loading"
              : "uc-history-panel uc-portal-panel"
          }
        >
          {selectedYear != null ? (
            <section className="uc-portal__section">
              <div className="uc-portal__section-head">
                <div>
                  <h2 className="uc-portal__section-kicker">{t("user_history.focus_label")}</h2>
                  <p className="uc-history-panel__year">{selectedYear}</p>
                  {activePeriod ? (
                    <p className="uc-history-panel__period">{activePeriod.name}</p>
                  ) : null}
                </div>
                <p className="uc-history-panel__count">
                  {t("user_history.events_in_year", { count: filteredEvents.length })}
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
                      formatViewCount={formatViewCount}
                    />
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <CardEmptyState className="uc-history-empty">{t("user_history.pick_year")}</CardEmptyState>
          )}
        </div>
      </div>
    </div>
  );
}
