import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import { Calendar, Star } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  formatHistoryPhaseRoman,
  getStagePrimaryEvent,
} from "@/features/user/history/historyStageUtils";
import {
  formatHistoryTimelineStageLabel,
  groupHistoryTimelineStages,
  HISTORY_TIMELINE_STAGES,
  HISTORY_TIMELINE_YEAR_END,
  HISTORY_TIMELINE_YEAR_START,
  type HistoryTimelineStage,
} from "@/features/user/history/historyTimeline.constants";
import { useI18n } from "@/i18n/I18nProvider";

type YearTimelineRailProps = {
  selectedStageId: string | null;
  stagesWithEvents: ReadonlySet<string>;
  periods: HistoricalPeriod[];
  events: HistoricalEvent[];
  onStageSelect: (stage: HistoryTimelineStage) => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
};

export function YearTimelineRail({
  selectedStageId,
  stagesWithEvents,
  periods,
  events,
  onStageSelect,
  scrollContainerRef,
}: YearTimelineRailProps) {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);

  const setTrackNode = useCallback(
    (node: HTMLDivElement | null) => {
      trackRef.current = node;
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
    const track = trackRef.current;
    if (!button || !track) return;

    const trackRect = track.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const buttonCenter = buttonRect.top + buttonRect.height / 2;
    const trackCenter = trackRect.top + trackRect.height / 2;
    const nextScrollTop = track.scrollTop + (buttonCenter - trackCenter);

    track.scrollTo({
      top: Math.max(0, nextScrollTop),
      behavior: "auto",
    });
  }, [selectedStageId]);

  return (
    <aside
      className="uc-history-rail"
      aria-label={`${HISTORY_TIMELINE_YEAR_START}–${HISTORY_TIMELINE_YEAR_END}`}
      data-lenis-prevent
    >
      <div className="uc-history-rail__head">
        <Calendar className="uc-history-rail__head-icon size-4 shrink-0" strokeWidth={1.75} />
        <h2 className="uc-history-rail__head-title">{t("user_history.timeline_label")}</h2>
      </div>

      <nav className="uc-history-rail__nav">
        <div ref={setTrackNode} className="uc-history-rail__track ccb-scroll">
          <span className="uc-history-rail__spine" aria-hidden="true" />
          {stageGroups.map((group, groupIndex) => (
            <div key={group.period.id} className="uc-history-rail__era-block">
              <div
                className="uc-history-rail__phase"
                role="separator"
                aria-label={group.period.name}
              >
                <p className="uc-history-rail__phase-kicker">
                  {t("user_history.phase_label", {
                    n: formatHistoryPhaseRoman(groupIndex + 1),
                  })}
                </p>
                <p className="uc-history-rail__phase-title">{group.period.name}</p>
              </div>
              {group.stages.map((stage) => {
                const hasEvent = stagesWithEvents.has(stage.id);
                const isSelected = stage.id === selectedStageId;
                const label = formatHistoryTimelineStageLabel(stage);
                const hint = getStagePrimaryEvent(stage, events)?.title;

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
                        hasEvent && hint
                          ? `${label}, ${hint}, ${group.period.name}`
                          : `${label}, ${group.period.name}`
                      }
                      onClick={() => {
                        if (hasEvent) onStageSelect(stage);
                      }}
                    >
                      <span className="uc-history-rail__tick" aria-hidden="true">
                        {hasEvent ? (
                          isSelected ? (
                            <span className="uc-history-rail__dot" />
                          ) : (
                            <Star className="uc-history-rail__star size-3.5" strokeWidth={1.75} />
                          )
                        ) : (
                          <span className="uc-history-rail__ring" />
                        )}
                      </span>
                      <span className="uc-history-rail__year-copy">
                        <span className="uc-history-rail__year-num">{label}</span>
                        {hint ? (
                          <span className="uc-history-rail__year-hint">{hint}</span>
                        ) : null}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
