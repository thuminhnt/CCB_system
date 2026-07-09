import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

export const HISTORY_TIMELINE_YEAR_START = 1890;
export const HISTORY_TIMELINE_YEAR_END = 1986;

export type HistoryTimelineStage = {
  id: string;
  yearStart: number;
  yearEnd: number;
};

/**
 * Sinh mốc timeline từ chính dữ liệu sự kiện của backend — mỗi khoảng năm
 * (yearStart–yearEnd) duy nhất là một mốc, nên mọi sự kiện admin tạo đều
 * hiển thị (không bị giới hạn bởi khung năm cố định).
 */
export function buildHistoryTimelineStages(
  events: { yearStart: number; yearEnd?: number | null }[]
): HistoryTimelineStage[] {
  if (events.length === 0) return [];

  const sorted = [...events].sort(
    (a, b) =>
      a.yearStart - b.yearStart ||
      (a.yearEnd ?? a.yearStart) - (b.yearEnd ?? b.yearStart)
  );

  const seen = new Set<string>();
  const stages: HistoryTimelineStage[] = [];
  for (const event of sorted) {
    const yearEnd = event.yearEnd ?? event.yearStart;
    const id =
      yearEnd === event.yearStart
        ? String(event.yearStart)
        : `${event.yearStart}-${yearEnd}`;
    if (seen.has(id)) continue;
    seen.add(id);
    stages.push({ id, yearStart: event.yearStart, yearEnd });
  }
  return stages;
}

export type HistoryTimelineStageGroup = {
  period: HistoricalPeriod;
  stages: HistoryTimelineStage[];
};

export function formatHistoryTimelineStageLabel(stage: HistoryTimelineStage): string {
  return stage.yearStart === stage.yearEnd
    ? String(stage.yearStart)
    : `${stage.yearStart}–${stage.yearEnd}`;
}

function periodStageOverlap(period: HistoricalPeriod, stage: HistoryTimelineStage): number {
  return (
    Math.min(stage.yearEnd, period.yearEnd) - Math.max(stage.yearStart, period.yearStart)
  );
}

/** Giai đoạn khớp nhất theo độ trùng năm — không bỏ sót stage lệch biên giai đoạn. */
export function findContainingPeriod(
  stage: HistoryTimelineStage,
  periods: HistoricalPeriod[]
): HistoricalPeriod | undefined {
  let best: HistoricalPeriod | undefined;
  let bestOverlap = -1;
  for (const period of periods) {
    const overlap = periodStageOverlap(period, stage);
    if (overlap < 0) continue;
    const isBetter =
      overlap > bestOverlap ||
      (overlap === bestOverlap &&
        best != null &&
        period.yearEnd - period.yearStart < best.yearEnd - best.yearStart);
    if (isBetter) {
      best = period;
      bestOverlap = overlap;
    }
  }
  return best;
}

const OTHER_PERIOD_ID = "__history_other_period__";

export function groupHistoryTimelineStages(
  stages: HistoryTimelineStage[],
  periods: HistoricalPeriod[],
  fallbackPeriodName: string
): HistoryTimelineStageGroup[] {
  const sortedPeriods = [...periods].sort((a, b) => a.yearStart - b.yearStart);
  const groups = new Map<string, HistoryTimelineStageGroup>();
  const orphanStages: HistoryTimelineStage[] = [];

  for (const stage of stages) {
    const period = findContainingPeriod(stage, sortedPeriods);
    if (!period) {
      orphanStages.push(stage);
      continue;
    }

    const existing = groups.get(period.id);
    if (existing) {
      existing.stages.push(stage);
    } else {
      groups.set(period.id, { period, stages: [stage] });
    }
  }

  const result = sortedPeriods
    .map((period) => groups.get(period.id))
    .filter((group): group is HistoryTimelineStageGroup => group != null && group.stages.length > 0);

  if (orphanStages.length > 0) {
    result.push({
      period: {
        id: OTHER_PERIOD_ID,
        name: fallbackPeriodName,
        yearStart: orphanStages[0].yearStart,
        yearEnd: orphanStages[orphanStages.length - 1].yearEnd,
      },
      stages: orphanStages,
    });
  }

  return result.sort((a, b) => a.period.yearStart - b.period.yearStart);
}

export function eventOverlapsStage(
  event: { yearStart: number; yearEnd?: number | null },
  stage: HistoryTimelineStage
): boolean {
  const eventEnd = event.yearEnd ?? event.yearStart;
  return event.yearStart <= stage.yearEnd && eventEnd >= stage.yearStart;
}

export function collectStagesWithEvents(
  stages: HistoryTimelineStage[],
  events: { yearStart: number; yearEnd?: number | null }[]
): Set<string> {
  const set = new Set<string>();
  for (const stage of stages) {
    if (events.some((event) => eventOverlapsStage(event, stage))) {
      set.add(stage.id);
    }
  }
  return set;
}

export function firstStageWithEvents(
  stages: HistoryTimelineStage[],
  stagesWithEvents: ReadonlySet<string>
): HistoryTimelineStage | null {
  return stages.find((stage) => stagesWithEvents.has(stage.id)) ?? null;
}

export type HistoryTimelinePage = {
  stage: HistoryTimelineStage;
  event: HistoricalEvent | null;
};

export function buildHistoryTimelinePages(
  stages: HistoryTimelineStage[],
  events: HistoricalEvent[]
): HistoryTimelinePage[] {
  const pages: HistoryTimelinePage[] = [];

  for (const stage of stages) {
    const stageEvents = events
      .filter((event) => eventOverlapsStage(event, stage))
      .sort(
        (a, b) =>
          a.yearStart - b.yearStart || a.title.localeCompare(b.title, "vi")
      );

    if (stageEvents.length === 0) {
      pages.push({ stage, event: null });
    } else {
      for (const event of stageEvents) {
        pages.push({ stage, event });
      }
    }
  }

  return pages;
}

export function findPageIndexForStage(
  pages: readonly HistoryTimelinePage[],
  stageId: string
): number {
  return pages.findIndex((page) => page.stage.id === stageId);
}
