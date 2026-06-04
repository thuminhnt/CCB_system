import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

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
