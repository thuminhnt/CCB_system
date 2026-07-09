import { useCallback, useEffect, useMemo, useState } from "react";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import type { AdminListQuery } from "@/features/admin/_shared/crud/useAdminList";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { fetchHistoricalFiguresPage } from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { filterAdminMediaFiles } from "@/features/admin/media/adminMediaGrouping";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const defaultQuery: AdminListQuery = {
  search: "",
  page: 1,
  pageSize: 1,
  statusFilter: "all",
  roleFilter: "all",
};

/**
 * Loads all media plus historical events and periods so the admin library
 * can group files by media type and historical period like the public library.
 */
export function useMediaLibraryPage() {
  const [query, setQuery] = useState<AdminListQuery>(defaultQuery);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(query.search);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query.search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [files, eventPage, figurePage, periodRows] = await Promise.all([
        fetchMediaFiles(),
        fetchHistoricalEvents({ page: 1, pageSize: 500 }),
        fetchHistoricalFiguresPage({ page: 1, pageSize: 500 }),
        fetchHistoricalPeriods(),
      ]);

      setMedia(files);
      setEvents(eventPage.data);
      setFigures(figurePage.data);
      setPeriods([...periodRows].sort((a, b) => a.yearStart - b.yearStart));
    } catch (e: unknown) {
      setMedia([]);
      setEvents([]);
      setFigures([]);
      setPeriods([]);
      appToast.error(formatApiError(e, "media_library.load_failed"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredMedia = useMemo(
    () => filterAdminMediaFiles(media, debouncedSearch, query.statusFilter),
    [media, debouncedSearch, query.statusFilter]
  );

  const data = useMemo<PaginatedResult<MediaFile>>(
    () => ({
      data: filteredMedia,
      total: filteredMedia.length,
      page: 1,
      pageSize: Math.max(filteredMedia.length, 1),
      totalPages: 1,
    }),
    [filteredMedia]
  );

  const setSearch = (search: string) => setQuery((q) => ({ ...q, search }));
  const setPage = (page: number) => setQuery((q) => ({ ...q, page }));
  const setPageSize = (pageSize: number) =>
    setQuery((q) => ({ ...q, pageSize, page: 1 }));
  const setStatusFilter = (statusFilter: string) =>
    setQuery((q) => ({ ...q, statusFilter }));

  return {
    query,
    data,
    loading,
    events,
    figures,
    periods,
    setSearch,
    setPage,
    setPageSize,
    setStatusFilter,
    refresh: load,
  };
}
