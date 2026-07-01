import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  formatHistoryTimelineStageLabel,
  groupHistoryTimelineStages,
  HISTORY_TIMELINE_STAGES,
  HISTORY_TIMELINE_YEAR_END,
  HISTORY_TIMELINE_YEAR_START,
  type HistoryTimelineStage,
} from "@/features/user/history/historyTimeline.constants";

type YearTimelineRailProps = {
  selectedStageId: string | null;
  stagesWithEvents: ReadonlySet<string>;
  periods: HistoricalPeriod[];
  onStageSelect: (stage: HistoryTimelineStage) => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
};

export function YearTimelineRail({
  selectedStageId,
  stagesWithEvents,
  periods,
  onStageSelect,
  scrollContainerRef,
}: YearTimelineRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  const setRailNode = useCallback(
    (node: HTMLDivElement | null) => {
      railRef.current = node;
      if (scrollContainerRef) {
        scrollContainerRef.current = node;
      }
    },
    [scrollContainerRef]
  );
  const stageButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const stageGroups = useMemo(
    () => groupHistoryTimelineStages(HISTORY_TIMELINE_STAGES, periods),
    [periods]
  );

  useEffect(() => {
    if (selectedStageId == null) return;
    const button = stageButtonRefs.current.get(selectedStageId);
    const rail = railRef.current;
    if (!button || !rail) return;

    const railRect = rail.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const buttonCenter = buttonRect.top + buttonRect.height / 2;
    const railCenter = railRect.top + railRect.height / 2;
    const nextScrollTop = rail.scrollTop + (buttonCenter - railCenter);

    rail.scrollTo({
      top: Math.max(0, nextScrollTop),
      behavior: "auto",
    });
  }, [selectedStageId]);

  return (
    <nav
      ref={setRailNode}
      className="uc-history-rail"
      aria-label={`${HISTORY_TIMELINE_YEAR_START}–${HISTORY_TIMELINE_YEAR_END}`}
      data-lenis-prevent
    >
      <div className="uc-history-rail__track">
        <span className="uc-history-rail__spine" aria-hidden="true" />
        {stageGroups.map((group) => (
          <div key={group.period.id} className="uc-history-rail__era-block">
            <div className="uc-history-rail__era">
              <span className="uc-history-rail__era-line" aria-hidden="true" />
              <span className="uc-history-rail__era-label">{group.period.name}</span>
            </div>
            {group.stages.map((stage) => {
              const hasEvent = stagesWithEvents.has(stage.id);
              const isSelected = stage.id === selectedStageId;
              const label = formatHistoryTimelineStageLabel(stage);

              return (
                <div key={stage.id} className="uc-history-rail__row">
                  <button
                    type="button"
                    ref={(node) => {
                      if (node) stageButtonRefs.current.set(stage.id, node);
                      else stageButtonRefs.current.delete(stage.id);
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
                      hasEvent ? `${label}, ${group.period.name}` : label
                    }
                    onClick={() => {
                      if (hasEvent) onStageSelect(stage);
                    }}
                  >
                    <span className="uc-history-rail__tick" aria-hidden="true">
                      {hasEvent ? <span className="uc-history-rail__dot" /> : null}
                    </span>
                    <span className="uc-history-rail__year-num">{label}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </nav>
  );
}
