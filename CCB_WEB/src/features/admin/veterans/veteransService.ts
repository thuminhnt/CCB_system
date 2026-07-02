import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { ProvinceDistribution, ProvinceDistributionMetric } from "@/features/admin/dashboard/dashboard.types";
import type { Veteran, VeteranMapMarker, VeteranSuggestion } from "@/features/admin/veterans/veteran.types";

export type VeteransQuery = {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  unitId?: string;
  regionId?: string;
  hometownRegionId?: string;
  periodId?: string;
  sameAsVeteranId?: string;
  sameUnit?: boolean;
  sameRegion?: boolean;
  samePeriod?: boolean;
  includeServiceSummary?: boolean;
};

export type CreateVeteranPayload = {
  fullName: string;
  birthYear?: number | null;
  deathYear?: number | null;
  hometown?: string | null;
  achievements?: string | null;
  status: string;
};

export type UpdateVeteranPayload = {
  fullName?: string;
  birthYear?: number | null;
  deathYear?: number | null;
  hometown?: string | null;
  achievements?: string | null;
  status?: string;
};

export async function fetchVeteranByUserId(userId: string) {
  const { data } = await apiClient.get<ApiResponse<Veteran>>(
    `/api/veterans/user/${userId}`
  );
  return unwrapApi(data);
}

export async function fetchVeteranById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Veteran>>(`/api/veterans/${id}`);
  return unwrapApi(data);
}

export async function fetchMyVeteranProfile() {
  const { data } = await apiClient.get<ApiResponse<Veteran>>("/api/veterans/me");
  return unwrapApi(data);
}

export async function fetchVeterans(params: VeteransQuery) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Veteran>>>(
    "/api/veterans",
    {
      params: {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search || undefined,
        status: params.status || undefined,
        unitId: params.unitId || undefined,
        regionId: params.regionId || undefined,
        hometownRegionId: params.hometownRegionId || undefined,
        periodId: params.periodId || undefined,
        sameAsVeteranId: params.sameAsVeteranId || undefined,
        sameUnit: params.sameUnit || undefined,
        sameRegion: params.sameRegion || undefined,
        samePeriod: params.samePeriod || undefined,
        includeServiceSummary: params.includeServiceSummary || undefined,
      },
    }
  );
  return unwrapApi(data);
}

export type VeteranSuggestionsQuery = {
  page: number;
  pageSize: number;
};

export async function fetchVeteranSuggestions(
  veteranId: string,
  params: VeteranSuggestionsQuery
) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<VeteranSuggestion>>>(
    `/api/veterans/${veteranId}/suggestions`,
    { params: { page: params.page, pageSize: params.pageSize } }
  );
  return unwrapApi(data);
}

export async function createVeteran(payload: CreateVeteranPayload) {
  const { data } = await apiClient.post<ApiResponse<Veteran>>(
    "/api/veterans",
    payload
  );
  return unwrapApi(data);
}

export async function updateVeteran(id: string, payload: UpdateVeteranPayload) {
  const { data } = await apiClient.put<ApiResponse<Veteran>>(
    `/api/veterans/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteVeteran(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/veterans/${id}`
  );
  return unwrapApi(data);
}

export type VeteranParticipation = {
  id: string;
  eventId: string;
  eventTitle: string;
  eventType: string;
  eventDate: string;
  location?: string | null;
  status: string;
  registeredAt: string;
};

export async function fetchVeteranParticipation(veteranId: string) {
  const { data } = await apiClient.get<ApiResponse<VeteranParticipation[]>>(
    `/api/veterans/${veteranId}/registrations`
  );
  return unwrapApi(data);
}

export async function fetchVeteransMap() {
  const { data } = await apiClient.get<ApiResponse<VeteranMapMarker[]>>(
    "/api/veterans/map"
  );
  return unwrapApi(data);
}

export async function fetchVeteransProvinceDistribution(metric: ProvinceDistributionMetric) {
  const { data } = await apiClient.get<ApiResponse<ProvinceDistribution>>(
    "/api/veterans/province-distribution",
    { params: { metric } }
  );
  return unwrapApi(data);
}

export type VeteransByHometownRegionQuery = {
  regionId: string;
  page: number;
  pageSize: number;
  search?: string;
};

export async function fetchVeteransByHometownRegion(params: VeteransByHometownRegionQuery) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Veteran>>>(
    "/api/veterans/by-hometown-region",
    {
      params: {
        regionId: params.regionId,
        page: params.page,
        pageSize: params.pageSize,
        search: params.search || undefined,
      },
    }
  );
  return unwrapApi(data);
}
