import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

export type HistoricalEventsQuery = {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  periodId?: string;
  regionId?: string;
};

export type HistoricalEventPayload = {
  periodId?: string | null;
  regionId?: string | null;
  title: string;
  overview?: string | null;
  historicalContext?: string | null;
  keyDevelopments?: string | null;
  imageUrl?: string | null;
  yearStart: number;
  yearEnd?: number | null;
  tagIds?: string[] | null;
};

export async function fetchHistoricalEventBySlug(slug: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent>>(
    `/api/historical-events/slug/${encodeURIComponent(slug)}`
  );
  return unwrapApi(data);
}

export async function recordHistoricalEventView(slug: string) {
  const { data } = await apiClient.post<ApiResponse<number>>(
    `/api/historical-events/slug/${encodeURIComponent(slug)}/view`
  );
  return unwrapApi(data);
}

export async function fetchHistoricalEventById(id: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent>>(
    `/api/historical-events/${id}`
  );
  return unwrapApi(data);
}

export async function fetchHistoricalEvents(params: HistoricalEventsQuery) {
  const { data } = await apiClient.get<
    ApiResponse<PaginatedResponse<HistoricalEvent>>
  >("/api/historical-events", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      search: params.search || undefined,
      status: params.status || undefined,
      periodId: params.periodId || undefined,
      regionId: params.regionId || undefined,
    },
  });
  return unwrapApi(data);
}

export async function createHistoricalEvent(payload: HistoricalEventPayload) {
  const { data } = await apiClient.post<ApiResponse<HistoricalEvent>>(
    "/api/historical-events",
    payload
  );
  return unwrapApi(data);
}

export async function updateHistoricalEvent(
  id: string,
  payload: Partial<HistoricalEventPayload>
) {
  const { data } = await apiClient.put<ApiResponse<HistoricalEvent>>(
    `/api/historical-events/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteHistoricalEvent(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/historical-events/${id}`
  );
  return unwrapApi(data);
}

export async function publishHistoricalEvent(id: string) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/historical-events/${id}/publish`
  );
  return unwrapApi(data);
}

export async function unpublishHistoricalEvent(id: string) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/historical-events/${id}/unpublish`
  );
  return unwrapApi(data);
}

export async function fetchRelatedHistoricalEvents(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent[]>>(
    `/api/historical-events/${eventId}/related`
  );
  return unwrapApi(data);
}
