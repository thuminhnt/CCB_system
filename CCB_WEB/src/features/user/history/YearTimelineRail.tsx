import { useCallback, useEffect, useRef, type RefObject } from "react";
import { Star } from "lucide-react";
import { formatHistoryPhaseRoman } from "@/features/user/history/historyStageUtils";
import type { PortalTimelinePhase } from "@/features/user/_shared/timeline/portalTimeline";
import { useHistoryTimelineDrawerOptional } from "@/features/user/history/historyTimelineDrawerContext";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type YearTimelineRailProps = {
  phases: PortalTimelinePhase[];
  activeEventId: string | null;
  onEventSelect: (eventId: string) => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  variant?: "drawer" | "inline";
};

export function YearTimelineRail({
  phases,
  activeEventId,
  onEventSelect,
  scrollContainerRef,
  variant = "drawer",
}: YearTimelineRailProps) {
  const { t } = useI18n();
  const timelineDrawer = useHistoryTimelineDrawerOptional();
  const trackRef = useRef<HTMLDivElement>(null);
  const eventButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const setTrackNode = useCallback(
    (node: HTMLDivElement | null) => {
      trackRef.current = node;
      if (scrollContainerRef) {
        scrollContainerRef.current = node;
      }
    },
    [scrollContainerRef]
  );

  useEffect(() => {
    if (activeEventId == null) return;
    const button = eventButtonRefs.current.get(activeEventId);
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
  }, [activeEventId, timelineDrawer?.open]);

  const railClassName =
    variant === "inline" ? "uc-history-rail uc-history-rail--inline" : "uc-history-rail uc-history-rail--drawer";

  const flatItems = phases.flatMap((phase) => phase.items);
  const firstYear = flatItems[0]?.event.yearStart;
  const lastEvent = flatItems[flatItems.length - 1]?.event;
  const lastYear = lastEvent ? (lastEvent.yearEnd ?? lastEvent.yearStart) : undefined;
  const railYearLabel = firstYear != null && lastYear != null ? `${firstYear}–${lastYear}` : "";

  return (
    <aside className={railClassName} aria-label={railYearLabel} data-lenis-prevent>
      <nav className="uc-history-rail__nav">
        <div ref={setTrackNode} className="uc-history-rail__track ccb-scroll">
          {phases.map((phase) => (
            <div key={phase.periodId ?? `phase-${phase.phaseIndex}`} className="uc-history-rail__era-block">
              <div
                className="uc-history-rail__phase"
                role="separator"
                aria-label={phase.periodName}
              >
                <p className="uc-history-rail__phase-label">
                  {t("user_history.phase_label", {
                    n: formatHistoryPhaseRoman(phase.phaseIndex),
                  })}
                  {" — "}
                  {phase.periodName}
                </p>
              </div>
              <div className="uc-history-rail__stage-list">
                {phase.items.map((item, itemIndex) => {
                  const isLastInGroup = itemIndex === phase.items.length - 1;
                  const isSelected = item.event.id === activeEventId;

                  return (
                    <div key={item.event.id} className="uc-history-rail__row">
                      <button
                        type="button"
                        ref={(node) => {
                          if (node) eventButtonRefs.current.set(item.event.id, node);
                          else eventButtonRefs.current.delete(item.event.id);
                        }}
                        className={[
                          "uc-history-rail__year",
                          "uc-history-rail__year--has-event",
                          isSelected ? "uc-history-rail__year--selected" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-current={isSelected ? "true" : undefined}
                        aria-label={`${item.yearLabel}, ${item.event.title}, ${phase.periodName}`}
                        onClick={() => onEventSelect(item.event.id)}
                      >
                        <span className="uc-history-rail__tick" aria-hidden="true">
                          <span
                            className={cn(
                              "uc-history-rail__icon",
                              isSelected && "uc-history-rail__icon--active"
                            )}
                          >
                            <Star
                              className={cn("size-3.5", isSelected && "fill-current")}
                              strokeWidth={isSelected ? 2.5 : 1.75}
                            />
                          </span>
                          {!isLastInGroup ? (
                            <span className="uc-history-rail__stem" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="uc-history-rail__year-copy">
                          <span className="uc-history-rail__year-num">{item.yearLabel}</span>
                          <span className="uc-history-rail__year-hint">{item.event.title}</span>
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
