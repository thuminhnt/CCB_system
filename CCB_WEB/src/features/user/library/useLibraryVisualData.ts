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

export type LibraryMediaCategory = "images" | "videos" | "documents";

const MEDIA_TYPE_BY_CATEGORY: Record<LibraryMediaCategory, string[]> = {
  images: ["image"],
  videos: ["video"],
  documents: ["document", "pdf", "file"],
};

type UseLibraryVisualDataOptions = {
  category: LibraryMediaCategory;
  loadEvents: boolean;
  loadFailedKey: string;
  t: I18nContextValue["t"];
};

export function useLibraryVisualData({
  category,
  loadEvents,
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
        const filesPromise = fetchMediaFiles();
        const timelinePromise = loadEvents
          ? fetchHistoricalEventsTimeline()
          : Promise.resolve([]);
        const periodsPromise = loadEvents
          ? fetchHistoricalPeriods()
          : Promise.resolve([]);

        const [files, timelineEvents, periodRows] = await Promise.all([
          filesPromise,
          timelinePromise,
          periodsPromise,
        ]);
        if (cancelled) return;

        const allowed = MEDIA_TYPE_BY_CATEGORY[category];
        setMedia(
          files.filter((file) =>
            allowed.some((type) => file.fileType.toLowerCase().includes(type))
          )
        );
        setEvents(
          loadEvents
            ? timelineEvents
                .filter((event) => event.status === "published")
                .sort(
                  (a, b) =>
                    a.yearStart - b.yearStart ||
                    (a.yearEnd ?? a.yearStart) - (b.yearEnd ?? b.yearStart)
                )
            : []
        );
        setPeriods(
          loadEvents
            ? [...periodRows].sort((a, b) => a.yearStart - b.yearStart)
            : []
        );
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
  }, [category, loadEvents, loadFailedKey, t]);

  return { media, events, periods, loading };
}
