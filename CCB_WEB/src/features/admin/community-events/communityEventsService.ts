import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";

export type CommunityEventsQuery = {
  page: number;
  pageSize: number;
  type?: string;
  status?: string;
  regionId?: string;
};

export type CreateCommunityEventPayload = {
  title: string;
  description?: string | null;
  eventType: string;
  location?: string | null;
  regionId?: string | null;
  eventDate: string;
  maxParticipants?: number | null;
  registrationAudience?: string;
};

export type UpdateCommunityEventPayload = {
  title?: string;
  description?: string | null;
  eventType?: string;
  location?: string | null;
  regionId?: string | null;
  eventDate?: string;
  maxParticipants?: number | null;
  registrationAudience?: string;
  status?: string;
};

export async function fetchCommunityEventById(id: string) {
  const { data } = await apiClient.get<ApiResponse<CommunityEvent>>(
    `/api/community-events/${id}`
  );
  return unwrapApi(data);
}

export async function fetchCommunityEvents(params: CommunityEventsQuery) {
  const { data } = await apiClient.get<
    ApiResponse<PaginatedResponse<CommunityEvent>>
  >("/api/community-events", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      type: params.type || undefined,
      status: params.status || undefined,
      regionId: params.regionId || undefined,
    },
  });
  return unwrapApi(data);
}

export async function createCommunityEvent(payload: CreateCommunityEventPayload) {
  const { data } = await apiClient.post<ApiResponse<CommunityEvent>>(
    "/api/community-events",
    payload
  );
  return unwrapApi(data);
}

export async function updateCommunityEvent(
  id: string,
  payload: UpdateCommunityEventPayload
) {
  const { data } = await apiClient.put<ApiResponse<CommunityEvent>>(
    `/api/community-events/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteCommunityEvent(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-events/${id}`
  );
  return unwrapApi(data);
}

export async function registerForCommunityEvent(eventId: string) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    `/api/community-events/${eventId}/register`
  );
  return unwrapApi(data);
}

export async function cancelCommunityEventRegistration(eventId: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-events/${eventId}/register`
  );
  return unwrapApi(data);
}

export async function fetchMyCommunityEventRegistration(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<boolean>>(
    `/api/community-events/${eventId}/my-registration`
  );
  return unwrapApi(data);
}
