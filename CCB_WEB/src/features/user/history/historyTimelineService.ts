import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

export async function fetchHistoricalEventsTimeline(periodId?: string) {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent[]>>(
    "/api/historical-events/timeline",
    { params: { periodId: periodId || undefined } }
  );
  return unwrapApi(data);
}
