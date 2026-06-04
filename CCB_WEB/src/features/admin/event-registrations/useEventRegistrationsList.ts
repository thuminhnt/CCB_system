import { useCallback } from "react";
import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchEventRegistrations } from "@/features/admin/event-registrations/eventRegistrationsService";
import type { EventRegistration } from "@/features/admin/event-registrations/eventRegistration.types";

const SEARCH_KEYS: (keyof EventRegistration)[] = ["veteranName", "status"];

function registrationStatusFilter(
  item: EventRegistration,
  statusFilter: string
) {
  return statusFilter === "all" || item.status === statusFilter;
}

export function useEventRegistrationsList(eventId: string) {
  const fetchAll = useCallback(async () => {
    if (!eventId) return [];
    return fetchEventRegistrations(eventId);
  }, [eventId]);

  return useClientAdminList<EventRegistration>({
    fetchAll,
    searchKeys: SEARCH_KEYS,
    loadFailedKey: "event_registrations.load_failed",
    filterFn: registrationStatusFilter,
  });
}
