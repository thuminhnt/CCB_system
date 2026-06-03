import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type {
  ActivityTimelineItem,
  Dt1DashboardStats,
  Dt2DashboardStats,
  ProvinceDistribution,
  ProvinceDistributionMetric,
} from "@/types/dashboard";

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

export async function fetchProvinceDistribution(metric: ProvinceDistributionMetric) {
  const { data } = await apiClient.get<ApiResponse<ProvinceDistribution>>(
    "/api/dashboard/province-distribution",
    { params: { metric } }
  );
  return unwrapApi(data);
}

export async function fetchActivityTimeline(limit = 30) {
  const { data } = await apiClient.get<ApiResponse<ActivityTimelineItem[]>>(
    "/api/dashboard/activity-timeline",
    { params: { limit } }
  );
  return unwrapApi(data);
}
