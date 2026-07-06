import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoryTimelineStage } from "@/features/user/history/historyTimeline.constants";
import { eventOverlapsStage } from "@/features/user/history/historyTimeline.constants";

const ROMAN_NUMERALS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
] as const;

export function formatHistoryPhaseRoman(index: number): string {
  return ROMAN_NUMERALS[index - 1] ?? String(index);
}

export function formatHistoryEventYearLabel(event: HistoricalEvent): string {
  if (event.yearEnd != null && event.yearEnd !== event.yearStart) {
    return `${event.yearStart}–${event.yearEnd}`;
  }
  return String(event.yearStart);
}

export function getStagePrimaryEvent(
  stage: HistoryTimelineStage,
  events: HistoricalEvent[]
): HistoricalEvent | null {
  return events.find((event) => eventOverlapsStage(event, stage)) ?? null;
}
