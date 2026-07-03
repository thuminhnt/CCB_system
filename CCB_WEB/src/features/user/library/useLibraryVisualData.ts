import { useEffect, useState } from "react";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchHistoricalEventsTimeline } from "@/features/user/history/historyTimelineService";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import type { I18nContextValue } from "@/i18n/context";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type UseLibraryVisualDataOptions = {
  loadFailedKey: string;
  t: I18nContextValue["t"];
};

/**
 * Loads every media file plus published events and periods so the library can
 * present each event with all of its images, videos, and documents together.
 */
export function useLibraryVisualData({
  loadFailedKey,
  t,
}: UseLibraryVisualDataOptions) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function load() {
      try {
        const [files, timelineEvents, periodRows] = await Promise.all([
          fetchMediaFiles(),
          fetchHistoricalEventsTimeline(),
          fetchHistoricalPeriods(),
        ]);
        if (cancelled) return;

        setMedia(files);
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
          setMedia([]);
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
  }, [loadFailedKey, t]);

  return { media, events, periods, loading };
}
