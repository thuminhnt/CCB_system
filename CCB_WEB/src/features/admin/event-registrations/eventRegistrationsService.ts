import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { EventRegistration } from "@/features/admin/event-registrations/eventRegistration.types";

export async function fetchEventRegistrations(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<EventRegistration[]>>(
    `/api/community-events/${eventId}/registrations`
  );
  return unwrapApi(data);
}

export type EventRegistrationsQuery = {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  eventId?: string;
};

export async function fetchEventRegistrationsPage(params: EventRegistrationsQuery) {
  const { data } = await apiClient.get<
    ApiResponse<PaginatedResponse<EventRegistration>>
  >("/api/event-registrations", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      search: params.search || undefined,
      status: params.status || undefined,
      eventId: params.eventId || undefined,
    },
  });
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
