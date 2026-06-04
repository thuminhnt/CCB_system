import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { EventRegistration } from "@/features/admin/event-registrations/eventRegistration.types";

export async function fetchEventRegistrations(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<EventRegistration[]>>(
    `/api/community-events/${eventId}/registrations`
  );
  return unwrapApi(data);
}

export async function updateEventRegistrationStatus(
  id: string,
  status: string
) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/event-registrations/${id}/status`,
    { status }
  );
  return unwrapApi(data);
}
