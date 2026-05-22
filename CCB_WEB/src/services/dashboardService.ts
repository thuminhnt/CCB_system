import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type { Dt1DashboardStats, Dt2DashboardStats } from "@/types/dashboard";

export async function fetchDt1Dashboard() {
  const { data } = await apiClient.get<ApiResponse<Dt1DashboardStats>>(
    "/api/dashboard/dt1"
  );
  return unwrapApi(data);
}

export async function fetchDt2Dashboard() {
  const { data } = await apiClient.get<ApiResponse<Dt2DashboardStats>>(
    "/api/dashboard/dt2"
  );
  return unwrapApi(data);
}
