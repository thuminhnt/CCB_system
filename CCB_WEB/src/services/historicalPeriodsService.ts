import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type { HistoricalPeriod } from "@/types/historicalPeriod";

export async function fetchHistoricalPeriods() {
  const { data } = await apiClient.get<ApiResponse<HistoricalPeriod[]>>(
    "/api/historical-periods"
  );
  return unwrapApi(data);
}

export type PeriodPayload = {
  name: string;
  yearStart: number;
  yearEnd: number;
  description?: string | null;
};

export async function createHistoricalPeriod(payload: PeriodPayload) {
  const { data } = await apiClient.post<ApiResponse<HistoricalPeriod>>(
    "/api/historical-periods",
    payload
  );
  return unwrapApi(data);
}

export async function updateHistoricalPeriod(id: string, payload: PeriodPayload) {
  const { data } = await apiClient.put<ApiResponse<HistoricalPeriod>>(
    `/api/historical-periods/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteHistoricalPeriod(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/historical-periods/${id}`
  );
  return unwrapApi(data);
}
