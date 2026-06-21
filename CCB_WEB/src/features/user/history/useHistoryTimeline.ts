import { useEffect, useState } from "react";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchHistoricalEventsTimeline } from "@/features/user/history/historyTimelineService";
import type { I18nContextValue } from "@/i18n/context";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type UseHistoryTimelineOptions = {
  periodId?: string;
  loadFailedKey: string;
  t: I18nContextValue["t"];
};

export function useHistoryTimeline({ periodId, loadFailedKey, t }: UseHistoryTimelineOptions) {
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [timelineEvents, periodRows] = await Promise.all([
          fetchHistoricalEventsTimeline(periodId),
          fetchHistoricalPeriods(),
        ]);
        if (cancelled) return;

        setEvents(
          timelineEvents
            .filter((event) => event.status === "published")
            .sort(
              (a, b) =>
                a.yearStart - b.yearStart ||
                (a.yearEnd ?? a.yearStart) - (b.yearEnd ?? b.yearStart)
            )
        );
        setPeriods([...periodRows].sort((a, b) => a.yearStart - b.yearStart));
      } catch (e: unknown) {
        if (!cancelled) {
          setEvents([]);
          setPeriods([]);
          appToast.error(formatApiError(e, t, loadFailedKey));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [periodId, loadFailedKey, t]);

  return { events, periods, loading };
}
