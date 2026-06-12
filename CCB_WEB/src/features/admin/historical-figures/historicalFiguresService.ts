import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";

export async function fetchHistoricalFiguresByEvent(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalFigure[]>>(
    `/api/historical-events/${eventId}/figures`
  );
  return unwrapApi(data);
}

export async function fetchHistoricalFiguresByVeteran(veteranId: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalFigure[]>>(
    `/api/veterans/${veteranId}/historical-figures`
  );
  return unwrapApi(data);
}

export type HistoricalFiguresQuery = {
  page: number;
  pageSize: number;
  search?: string;
  eventId?: string;
};

export async function fetchHistoricalFiguresPage(params: HistoricalFiguresQuery) {
  const { data } = await apiClient.get<
    ApiResponse<PaginatedResponse<HistoricalFigure>>
  >("/api/historical-figures", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      search: params.search || undefined,
      eventId: params.eventId || undefined,
    },
  });
  return unwrapApi(data);
}

export type CreateHistoricalFigurePayload = {
  historicalEventId: string;
  veteranId?: string | null;
  name: string;
  biography?: string | null;
  roleInEvent?: string | null;
};

export type UpdateHistoricalFigurePayload = {
  veteranId?: string | null;
  name?: string;
  biography?: string | null;
  roleInEvent?: string | null;
};

export async function createHistoricalFigure(
  payload: CreateHistoricalFigurePayload
) {
  const { data } = await apiClient.post<ApiResponse<HistoricalFigure>>(
    "/api/historical-figures",
    payload
  );
  return unwrapApi(data);
}

export async function updateHistoricalFigure(
  id: string,
  payload: UpdateHistoricalFigurePayload
) {
  const { data } = await apiClient.put<ApiResponse<HistoricalFigure>>(
    `/api/historical-figures/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteHistoricalFigure(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/historical-figures/${id}`
  );
  return unwrapApi(data);
}
