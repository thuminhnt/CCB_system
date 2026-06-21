export const HISTORY_TIMELINE_YEAR_START = 1890;
export const HISTORY_TIMELINE_YEAR_END = 1975;

export function buildHistoryTimelineYears(): number[] {
  const years: number[] = [];
  for (let year = HISTORY_TIMELINE_YEAR_START; year <= HISTORY_TIMELINE_YEAR_END; year += 1) {
    years.push(year);
  }
  return years;
}
