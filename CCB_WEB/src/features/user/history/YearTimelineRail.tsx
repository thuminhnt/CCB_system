import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import { Star } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  formatHistoryPhaseRoman,
  getStagePrimaryEvent,
} from "@/features/user/history/historyStageUtils";
import {
  formatHistoryTimelineStageLabel,
  groupHistoryTimelineStages,
  type HistoryTimelineStage,
} from "@/features/user/history/historyTimeline.constants";
import { useHistoryTimelineDrawerOptional } from "@/features/user/history/historyTimelineDrawerContext";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type YearTimelineRailProps = {
  stages: HistoryTimelineStage[];
  selectedStageId: string | null;
  stagesWithEvents: ReadonlySet<string>;
  periods: HistoricalPeriod[];
  events: HistoricalEvent[];
  onStageSelect: (stage: HistoryTimelineStage) => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  variant?: "drawer" | "inline";
};

export function YearTimelineRail({
  stages,
  selectedStageId,
  stagesWithEvents,
  periods,
  events,
  onStageSelect,
  scrollContainerRef,
  variant = "drawer",
}: YearTimelineRailProps) {
  const { t } = useI18n();
  const timelineDrawer = useHistoryTimelineDrawerOptional();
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
    () =>
      groupHistoryTimelineStages(stages, periods, t("user_history.phase_other")),
    [stages, periods, t]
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
  }, [selectedStageId, timelineDrawer?.open]);

  const railClassName =
    variant === "inline" ? "uc-history-rail uc-history-rail--inline" : "uc-history-rail uc-history-rail--drawer";

  const firstStage = stages[0];
  const lastStage = stages[stages.length - 1];
  const railYearLabel =
    firstStage && lastStage ? `${firstStage.yearStart}–${lastStage.yearEnd}` : "";

  return (
    <aside
      className={railClassName}
      aria-label={railYearLabel}
      data-lenis-prevent
    >
      <nav className="uc-history-rail__nav">
        <div ref={setTrackNode} className="uc-history-rail__track ccb-scroll">
          {stageGroups.map((group, groupIndex) => (
            <div key={group.period.id} className="uc-history-rail__era-block">
              <div
                className="uc-history-rail__phase"
                role="separator"
                aria-label={group.period.name}
              >
                <p className="uc-history-rail__phase-label">
                  {t("user_history.phase_label", {
                    n: formatHistoryPhaseRoman(groupIndex + 1),
                  })}
                  {" — "}
                  {group.period.name}
                </p>
              </div>
              <div className="uc-history-rail__stage-list">
                {group.stages.map((stage, stageIndex) => {
                const isLastInGroup = stageIndex === group.stages.length - 1;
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
                        hasEvent ? "uc-history-rail__year--has-event" : "uc-history-rail__year--no-event",
                        isSelected ? "uc-history-rail__year--selected" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-current={isSelected ? "true" : undefined}
                      aria-label={
                        hasEvent && hint
                          ? `${label}, ${hint}, ${group.period.name}`
                          : `${label}, ${group.period.name}`
                      }
                      onClick={() => onStageSelect(stage)}
                    >
                      <span className="uc-history-rail__tick" aria-hidden="true">
                        <span
                          className={cn(
                            "uc-history-rail__icon",
                            isSelected && "uc-history-rail__icon--active",
                            !hasEvent && "uc-history-rail__icon--disabled"
                          )}
                        >
                          <Star
                            className={cn("size-3.5", isSelected && hasEvent && "fill-current")}
                            strokeWidth={isSelected && hasEvent ? 2.5 : 1.75}
                          />
                        </span>
                        {!isLastInGroup ? (
                          <span className="uc-history-rail__stem" aria-hidden="true" />
                        ) : null}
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
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
