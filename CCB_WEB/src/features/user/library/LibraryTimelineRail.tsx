import { useCallback, useEffect, useRef } from "react";
import { Star } from "lucide-react";
import type {
  LibraryTimelineItem,
  LibraryTimelinePhase,
} from "@/features/user/library/libraryEventGrouping";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type LibraryTimelineRailProps = {
  phases: LibraryTimelinePhase[];
  activeEventId: string | null;
  onSelect: (eventId: string) => void;
};

export function LibraryTimelineRail({
  phases,
  activeEventId,
  onSelect,
}: LibraryTimelineRailProps) {
  const { t } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const setNodeRef = useCallback((eventId: string, node: HTMLButtonElement | null) => {
    if (node) nodeRefs.current.set(eventId, node);
    else nodeRefs.current.delete(eventId);
  }, []);

  useEffect(() => {
    if (!activeEventId) return;
    const node = nodeRefs.current.get(activeEventId);
    const rail = scrollRef.current;
    if (!node || !rail) return;
    const railRect = rail.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const offset =
      nodeRect.left - railRect.left - railRect.width / 2 + nodeRect.width / 2;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    rail.scrollTo({
      left: rail.scrollLeft + offset,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeEventId]);

  if (phases.every((phase) => phase.items.length === 0)) return null;

  return (
    <nav
      className="uc-lib-timeline"
      aria-label={t("user_library.timeline_label")}
      data-lenis-prevent
    >
      <div ref={scrollRef} className="uc-lib-timeline__scroll ccb-scroll">
        <div className="uc-lib-timeline__track">
          {phases.map((phase) => (
            <div
              key={phase.periodId ?? `phase-${phase.phaseIndex}`}
              className="uc-lib-timeline__phase"
            >
              <div
                className="uc-lib-timeline__sep"
                role="separator"
                aria-label={phase.periodName}
              >
                <span className="uc-lib-timeline__sep-year" aria-hidden />
                <span className="uc-lib-timeline__phase-badge">{phase.periodName}</span>
                <span className="uc-lib-timeline__sep-tail" aria-hidden />
              </div>
              {phase.items.map((item) => (
                <TimelineNode
                  key={item.event.id}
                  item={item}
                  periodName={phase.periodName}
                  active={item.event.id === activeEventId}
                  onSelect={onSelect}
                  setNodeRef={setNodeRef}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
}

function TimelineNode({
  item,
  periodName,
  active,
  onSelect,
  setNodeRef,
}: {
  item: LibraryTimelineItem;
  periodName: string;
  active: boolean;
  onSelect: (eventId: string) => void;
  setNodeRef: (eventId: string, node: HTMLButtonElement | null) => void;
}) {
  const { t } = useI18n();
  const mediaLabel = t("user_library.media_count_badge", { count: item.mediaCount });

  return (
    <button
      type="button"
      ref={(node) => setNodeRef(item.event.id, node)}
      className={cn("uc-lib-timeline__node", active && "uc-lib-timeline__node--active")}
      aria-current={active ? "true" : undefined}
      aria-label={`${item.yearLabel}, ${item.event.title}, ${periodName}, ${mediaLabel}`}
      onClick={() => onSelect(item.event.id)}
    >
      <span className="uc-lib-timeline__year">{item.yearLabel}</span>
      <span className="uc-lib-timeline__icon" aria-hidden>
        <Star
          className={cn("size-4", active && "fill-current")}
          strokeWidth={active ? 2.5 : 1.75}
        />
      </span>
      <span className="uc-lib-timeline__title">{item.event.title}</span>
      <span className="uc-lib-timeline__badge">{mediaLabel}</span>
    </button>
  );
}
