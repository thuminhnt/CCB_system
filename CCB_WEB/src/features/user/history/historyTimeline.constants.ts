import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

export const HISTORY_TIMELINE_YEAR_START = 1890;
export const HISTORY_TIMELINE_YEAR_END = 1986;

export type HistoryTimelineStage = {
  id: string;
  yearStart: number;
  yearEnd: number;
};

export const HISTORY_TIMELINE_STAGES: HistoryTimelineStage[] = [
  { id: "1890", yearStart: 1890, yearEnd: 1890 },
  { id: "1897-1914", yearStart: 1897, yearEnd: 1914 },
  { id: "1911-1918", yearStart: 1911, yearEnd: 1918 },
  { id: "1919-1920", yearStart: 1919, yearEnd: 1920 },
  { id: "1925-1929", yearStart: 1925, yearEnd: 1929 },
  { id: "1930-1931", yearStart: 1930, yearEnd: 1931 },
  { id: "1936-1939", yearStart: 1936, yearEnd: 1939 },
  { id: "1939-1941", yearStart: 1939, yearEnd: 1941 },
  { id: "1944-1945", yearStart: 1944, yearEnd: 1945 },
  { id: "1946-1947", yearStart: 1946, yearEnd: 1947 },
  { id: "1950-1951", yearStart: 1950, yearEnd: 1951 },
  { id: "1953-1954", yearStart: 1953, yearEnd: 1954 },
  { id: "1954-1960", yearStart: 1954, yearEnd: 1960 },
  { id: "1961-1965", yearStart: 1961, yearEnd: 1965 },
  { id: "1965-1968", yearStart: 1965, yearEnd: 1968 },
  { id: "1969-1973", yearStart: 1969, yearEnd: 1973 },
  { id: "1975", yearStart: 1975, yearEnd: 1975 },
  { id: "1976-1977", yearStart: 1976, yearEnd: 1977 },
  { id: "1978-1979", yearStart: 1978, yearEnd: 1979 },
  { id: "1980-1985", yearStart: 1980, yearEnd: 1985 },
  { id: "1986", yearStart: 1986, yearEnd: 1986 },
];

export type HistoryTimelineStageGroup = {
  period: HistoricalPeriod;
  stages: HistoryTimelineStage[];
};

export function formatHistoryTimelineStageLabel(stage: HistoryTimelineStage): string {
  return stage.yearStart === stage.yearEnd
    ? String(stage.yearStart)
    : `${stage.yearStart}–${stage.yearEnd}`;
}

function periodContainsStage(period: HistoricalPeriod, stage: HistoryTimelineStage): boolean {
  return stage.yearStart >= period.yearStart && stage.yearEnd <= period.yearEnd;
}

export function findContainingPeriod(
  stage: HistoryTimelineStage,
  periods: HistoricalPeriod[]
): HistoricalPeriod | undefined {
  const matches = periods.filter((period) => periodContainsStage(period, stage));
  if (matches.length === 0) return undefined;
  return matches.reduce((best, period) => {
    const bestSpan = best.yearEnd - best.yearStart;
    const periodSpan = period.yearEnd - period.yearStart;
    return periodSpan < bestSpan ? period : best;
  });
}

export function groupHistoryTimelineStages(
  stages: HistoryTimelineStage[],
  periods: HistoricalPeriod[]
): HistoryTimelineStageGroup[] {
  const sortedPeriods = [...periods].sort((a, b) => a.yearStart - b.yearStart);
  const groups = new Map<string, HistoryTimelineStageGroup>();

  for (const stage of stages) {
    const period = findContainingPeriod(stage, sortedPeriods);
    if (!period) continue;

    const existing = groups.get(period.id);
    if (existing) {
      existing.stages.push(stage);
    } else {
      groups.set(period.id, { period, stages: [stage] });
    }
  }

  return sortedPeriods
    .map((period) => groups.get(period.id))
    .filter((group): group is HistoryTimelineStageGroup => group != null && group.stages.length > 0);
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
