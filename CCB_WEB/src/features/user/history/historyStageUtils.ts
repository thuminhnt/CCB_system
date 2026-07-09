import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { formatPortalEventYearLabel } from "@/features/user/_shared/timeline/portalTimeline";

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
  return formatPortalEventYearLabel(event);
}
