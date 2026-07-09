import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

export type PortalTimelineEventItem = {
  event: HistoricalEvent;
  periodId: string | null;
  periodName: string;
  phaseIndex: number;
  yearLabel: string;
};

export type PortalTimelinePhase = {
  phaseIndex: number;
  periodId: string | null;
  periodName: string;
  yearStart: number;
  items: PortalTimelineEventItem[];
};

export function comparePortalTimelineEvents(
  a: Pick<HistoricalEvent, "yearStart" | "yearEnd" | "title">,
  b: Pick<HistoricalEvent, "yearStart" | "yearEnd" | "title">
): number {
  return (
    a.yearStart - b.yearStart ||
    (a.yearEnd ?? a.yearStart) - (b.yearEnd ?? b.yearStart) ||
    a.title.localeCompare(b.title, "vi")
  );
}

export function sortPortalTimelineEvents(events: HistoricalEvent[]): HistoricalEvent[] {
  return [...events].sort(comparePortalTimelineEvents);
}

export function formatPortalEventYearLabel(
  event: Pick<HistoricalEvent, "yearStart" | "yearEnd">
): string {
  if (event.yearEnd != null && event.yearEnd !== event.yearStart) {
    return `${event.yearStart}–${event.yearEnd}`;
  }
  return String(event.yearStart);
}

function resolvePeriodMeta(
  periodId: string | null,
  periodById: Map<string, HistoricalPeriod>,
  uncategorizedLabel: string
): { name: string; yearStart: number } {
  if (!periodId) {
    return { name: uncategorizedLabel, yearStart: Number.MAX_SAFE_INTEGER };
  }
  const period = periodById.get(periodId);
  return {
    name: period?.name ?? uncategorizedLabel,
    yearStart: period?.yearStart ?? Number.MAX_SAFE_INTEGER,
  };
}

/**
 * Gom sự kiện theo `periodId` admin gán — nguồn timeline chung cho cổng lịch sử và thư viện số.
 */
export function buildPortalTimelinePhases(
  events: HistoricalEvent[],
  periods: HistoricalPeriod[],
  uncategorizedPeriodLabel: string
): PortalTimelinePhase[] {
  const periodById = new Map(periods.map((period) => [period.id, period]));
  const periodBuckets = new Map<string | null, PortalTimelinePhase>();
  const sortedEvents = sortPortalTimelineEvents(events);

  for (const event of sortedEvents) {
    if (event.id === "__unlinked__") continue;

    const periodId = event.periodId ?? null;
    const periodMeta = resolvePeriodMeta(periodId, periodById, uncategorizedPeriodLabel);
    const period = periodId ? periodById.get(periodId) : undefined;

    if (!periodBuckets.has(periodId)) {
      periodBuckets.set(periodId, {
        phaseIndex: 0,
        periodId,
        periodName: period?.name ?? event.periodName ?? periodMeta.name,
        yearStart: periodMeta.yearStart,
        items: [],
      });
    }

    periodBuckets.get(periodId)!.items.push({
      event,
      periodId,
      periodName: period?.name ?? event.periodName ?? periodMeta.name,
      phaseIndex: 0,
      yearLabel: formatPortalEventYearLabel(event),
    });
  }

  const phases = [...periodBuckets.values()]
    .map((group) => ({
      ...group,
      items: [...group.items].sort((a, b) => comparePortalTimelineEvents(a.event, b.event)),
    }))
    .sort(
      (a, b) => a.yearStart - b.yearStart || a.periodName.localeCompare(b.periodName, "vi")
    );

  let phaseIndex = 0;
  for (const phase of phases) {
    phaseIndex += 1;
    phase.phaseIndex = phaseIndex;
    for (const item of phase.items) {
      item.phaseIndex = phaseIndex;
    }
  }

  return phases;
}

export function flattenPortalTimelinePhases(
  phases: PortalTimelinePhase[]
): PortalTimelineEventItem[] {
  return phases.flatMap((phase) => phase.items);
}

export function groupPortalTimelinePhasesFromItems(
  items: PortalTimelineEventItem[]
): PortalTimelinePhase[] {
  const phases: PortalTimelinePhase[] = [];

  for (const item of items) {
    const last = phases[phases.length - 1];
    if (!last || last.periodId !== item.periodId) {
      phases.push({
        phaseIndex: item.phaseIndex,
        periodId: item.periodId,
        periodName: item.periodName,
        yearStart: item.event.yearStart,
        items: [item],
      });
    } else {
      last.items.push(item);
    }
  }

  return phases;
}
