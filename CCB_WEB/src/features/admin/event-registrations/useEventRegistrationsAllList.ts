import { useCallback, useRef } from "react";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import type { AdminListQuery } from "@/features/admin/_shared/crud/useAdminList";
import { fetchEventRegistrationsPage } from "@/features/admin/event-registrations/eventRegistrationsService";
import type { EventRegistration } from "@/features/admin/event-registrations/eventRegistration.types";
import { useApiAdminList } from "@/features/admin/_shared/crud/useAdminList";

async function fetchRegistrationsPage(
  query: AdminListQuery,
  debouncedSearch: string,
  eventId?: string
): Promise<PaginatedResult<EventRegistration>> {
  const result = await fetchEventRegistrationsPage({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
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

export function useEventRegistrationsAllList(
  eventId?: string,
  enabled = true
) {
  const eventIdRef = useRef(eventId);
  eventIdRef.current = eventId;

  const fetchPageStable = useCallback(
    (query: AdminListQuery, debouncedSearch: string) =>
      fetchRegistrationsPage(query, debouncedSearch, eventIdRef.current),
    []
  );

  return useApiAdminList<EventRegistration>({
    fetchPage: fetchPageStable,
    loadFailedKey: "event_registrations.load_failed",
    enabled,
  });
}
