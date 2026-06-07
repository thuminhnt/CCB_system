import { useCallback, useRef } from "react";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import type { AdminListQuery } from "@/features/admin/_shared/crud/useAdminList";
import { fetchHistoricalFiguresPage } from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { useApiAdminList } from "@/features/admin/_shared/crud/useAdminList";

async function fetchFiguresPage(
  query: AdminListQuery,
  debouncedSearch: string,
  eventId?: string
): Promise<PaginatedResult<HistoricalFigure>> {
  const result = await fetchHistoricalFiguresPage({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    eventId,
  });
  return {
    data: result.data,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: Math.ceil(result.total / result.pageSize) || 0,
  };
}

export function useHistoricalFiguresAllList(eventId?: string, enabled = true) {
  const eventIdRef = useRef(eventId);
  eventIdRef.current = eventId;

  const fetchPageStable = useCallback(
    (query: AdminListQuery, debouncedSearch: string) =>
      fetchFiguresPage(query, debouncedSearch, eventIdRef.current),
    []
  );

  return useApiAdminList<HistoricalFigure>({
    fetchPage: fetchPageStable,
    loadFailedKey: "historical_figures.load_failed",
    enabled,
  });
}
