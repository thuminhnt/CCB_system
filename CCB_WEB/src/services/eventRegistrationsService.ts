import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type { EventRegistration } from "@/types/eventRegistration";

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
