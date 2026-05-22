import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type { HistoricalFigure } from "@/types/historicalFigure";

export async function fetchHistoricalFiguresByEvent(eventId: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalFigure[]>>(
    `/api/historical-events/${eventId}/figures`
  );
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
