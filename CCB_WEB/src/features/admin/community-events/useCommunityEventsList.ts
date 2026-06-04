import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";

async function fetchCommunityEventsPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<CommunityEvent>> {
  const result = await fetchCommunityEvents({
    page: query.page,
    pageSize: query.pageSize,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  });

  const q = debouncedSearch.trim().toLowerCase();
  if (!q) return result;

  const filtered = result.data.filter(
    (e) =>
      e.title.toLowerCase().includes(q) ||
      (e.location ?? "").toLowerCase().includes(q) ||
      (e.regionName ?? "").toLowerCase().includes(q)
  );

  return {
    ...result,
    data: filtered,
    total: filtered.length,
    totalPages: Math.max(1, Math.ceil(filtered.length / result.pageSize)),
  };
}

export function useCommunityEventsList() {
  return useApiAdminList<CommunityEvent>({
    fetchPage: fetchCommunityEventsPage,
    loadFailedKey: "community_events.load_failed",
  });
}
