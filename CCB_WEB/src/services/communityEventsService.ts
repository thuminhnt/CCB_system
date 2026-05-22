import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { CommunityEvent } from "@/types/communityEvent";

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
};

export type UpdateCommunityEventPayload = {
  title?: string;
  description?: string | null;
  eventType?: string;
  location?: string | null;
  regionId?: string | null;
  eventDate?: string;
  maxParticipants?: number | null;
  status?: string;
};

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
