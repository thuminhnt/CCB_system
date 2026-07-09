import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

async function fetchHistoricalEventsPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<HistoricalEvent>> {
  return fetchHistoricalEvents({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
    // Bộ lọc phụ của toolbar (roleFilter) dùng cho giai đoạn lịch sử.
    periodId: query.roleFilter === "all" ? undefined : query.roleFilter,
  });
}

export function useHistoricalEventsList() {
  return useApiAdminList<HistoricalEvent>({
    fetchPage: fetchHistoricalEventsPage,
    loadFailedKey: "historical_events.load_failed",
  });
}
