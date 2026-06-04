import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";

export async function fetchServiceHistoryByVeteran(veteranId: string) {
  const { data } = await apiClient.get<ApiResponse<ServiceHistory[]>>(
    `/api/service-history/${veteranId}`
  );
  return unwrapApi(data);
}

export type CreateServiceHistoryPayload = {
  veteranId: string;
  unitId?: string | null;
  regionId?: string | null;
  periodId?: string | null;
  startYear: number;
  endYear?: number | null;
  roleTitle?: string | null;
  note?: string | null;
};

export type UpdateServiceHistoryPayload = {
  unitId?: string | null;
  regionId?: string | null;
  periodId?: string | null;
  startYear?: number;
  endYear?: number | null;
  roleTitle?: string | null;
  note?: string | null;
};

export async function createServiceHistory(payload: CreateServiceHistoryPayload) {
  const { data } = await apiClient.post<ApiResponse<ServiceHistory>>(
    "/api/service-history",
    payload
  );
  return unwrapApi(data);
}

export async function updateServiceHistory(
  id: string,
  payload: UpdateServiceHistoryPayload
) {
  const { data } = await apiClient.put<ApiResponse<ServiceHistory>>(
    `/api/service-history/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteServiceHistory(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/service-history/${id}`
  );
  return unwrapApi(data);
}
