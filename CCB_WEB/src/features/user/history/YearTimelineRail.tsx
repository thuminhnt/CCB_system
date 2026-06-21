import { useEffect, useMemo, useRef } from "react";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  buildHistoryTimelineYears,
  HISTORY_TIMELINE_YEAR_END,
  HISTORY_TIMELINE_YEAR_START,
} from "@/features/user/history/historyTimeline.constants";

type YearTimelineRailProps = {
  selectedYear: number | null;
  yearsWithEvents: ReadonlySet<number>;
  periods: HistoricalPeriod[];
  onYearSelect: (year: number) => void;
};

function findPeriodForYear(periods: HistoricalPeriod[], year: number): HistoricalPeriod | undefined {
  return periods.find((period) => year >= period.yearStart && year <= period.yearEnd);
}

export function YearTimelineRail({
  selectedYear,
  yearsWithEvents,
  periods,
  onYearSelect,
}: YearTimelineRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const yearButtonRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const timelineYears = useMemo(() => buildHistoryTimelineYears(), []);

  const eraStarts = useMemo(() => {
    const map = new Map<number, HistoricalPeriod>();
    for (const period of periods) {
      const start = Math.max(HISTORY_TIMELINE_YEAR_START, period.yearStart);
      if (start <= HISTORY_TIMELINE_YEAR_END && !map.has(start)) {
        map.set(start, period);
      }
    }
    return map;
  }, [periods]);

  useEffect(() => {
    if (selectedYear == null) return;
    const button = yearButtonRefs.current.get(selectedYear);
    const rail = railRef.current;
    if (!button || !rail) return;

    const railRect = rail.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const buttonCenter = buttonRect.top + buttonRect.height / 2;
    const railCenter = railRect.top + railRect.height / 2;
    const nextScrollTop = rail.scrollTop + (buttonCenter - railCenter);

    rail.scrollTo({
      top: Math.max(0, nextScrollTop),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [selectedYear]);

  return (
    <nav
      ref={railRef}
      className="uc-history-rail"
      aria-label={`${HISTORY_TIMELINE_YEAR_START}–${HISTORY_TIMELINE_YEAR_END}`}
      data-lenis-prevent
    >
      <div className="uc-history-rail__track">
        <span className="uc-history-rail__spine" aria-hidden="true" />
        {timelineYears.map((year) => {
          const hasEvent = yearsWithEvents.has(year);
          const era = eraStarts.get(year);
          const period = findPeriodForYear(periods, year);
          const isSelected = year === selectedYear;

          return (
            <div key={year} className="uc-history-rail__row">
              {era ? (
                <div className="uc-history-rail__era">
                  <span className="uc-history-rail__era-line" aria-hidden="true" />
                  <span className="uc-history-rail__era-label">{era.name}</span>
                </div>
              ) : null}
              <button
                type="button"
                ref={(node) => {
                  if (node) yearButtonRefs.current.set(year, node);
                  else yearButtonRefs.current.delete(year);
                }}
                className={[
                  "uc-history-rail__year",
                  hasEvent ? "uc-history-rail__year--has-event" : "",
                  isSelected ? "uc-history-rail__year--selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                disabled={!hasEvent}
                aria-current={isSelected ? "true" : undefined}
                aria-label={
                  period && hasEvent ? `${year}, ${period.name}` : String(year)
                }
                onClick={() => {
                  if (hasEvent) onYearSelect(year);
                }}
              >
                <span className="uc-history-rail__tick" aria-hidden="true">
                  {hasEvent ? <span className="uc-history-rail__dot" /> : null}
                </span>
                <span className="uc-history-rail__year-num">{year}</span>
              </button>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
