import { apiClient } from "@/services/apiClient";
import { unwrapApi } from "@/services/unwrapApi";
import type { ApiResponse } from "@/types/api";
import type { Region } from "@/types/region";

export async function fetchRegions() {
  const { data } = await apiClient.get<ApiResponse<Region[]>>("/api/regions");
  return unwrapApi(data);
}

export type RegionPayload = {
  name: string;
  type: string;
  coordinates?: string | null;
  parentId?: string | null;
};

export async function createRegion(payload: RegionPayload) {
  const { data } = await apiClient.post<ApiResponse<Region>>(
    "/api/regions",
    payload
  );
  return unwrapApi(data);
}

export async function updateRegion(id: string, payload: RegionPayload) {
  const { data } = await apiClient.put<ApiResponse<Region>>(
    `/api/regions/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteRegion(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/regions/${id}`
  );
  return unwrapApi(data);
}
