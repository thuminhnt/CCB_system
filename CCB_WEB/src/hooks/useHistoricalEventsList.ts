import type { PaginatedResult } from "@/components/shared/admin-crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/hooks/useAdminList";
import { fetchHistoricalEvents } from "@/services/historicalEventsService";
import type { HistoricalEvent } from "@/types/historicalEvent";

async function fetchHistoricalEventsPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<HistoricalEvent>> {
  return fetchHistoricalEvents({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  });
}

export function useHistoricalEventsList() {
  return useApiAdminList<HistoricalEvent>({
    fetchPage: fetchHistoricalEventsPage,
    loadFailedKey: "historical_events.load_failed",
  });
}
