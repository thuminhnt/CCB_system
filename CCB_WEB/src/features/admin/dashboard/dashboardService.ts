import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  ActivityTimelineItem,
  Dt1DashboardStats,
  Dt2DashboardStats,
  ProvinceDetail,
  ProvinceDetailQuery,
  ProvinceDistribution,
  ProvinceDistributionMetric,
} from "@/features/admin/dashboard/dashboard.types";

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

export async function fetchProvinceDetail(query: ProvinceDetailQuery) {
  const { data } = await apiClient.get<ApiResponse<ProvinceDetail>>(
    "/api/dashboard/province-detail",
    { params: query }
  );
  return unwrapApi(data);
}
