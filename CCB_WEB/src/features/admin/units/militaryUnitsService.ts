import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";

export async function fetchMilitaryUnits() {
  const { data } = await apiClient.get<ApiResponse<MilitaryUnit[]>>(
    "/api/military-units"
  );
  return unwrapApi(data);
}

export type MilitaryUnitPayload = {
  name: string;
  code?: string | null;
  description?: string | null;
  parentId?: string | null;
};

export async function createMilitaryUnit(payload: MilitaryUnitPayload) {
  const { data } = await apiClient.post<ApiResponse<MilitaryUnit>>(
    "/api/military-units",
    payload
  );
  return unwrapApi(data);
}

export async function updateMilitaryUnit(id: string, payload: MilitaryUnitPayload) {
  const { data } = await apiClient.put<ApiResponse<MilitaryUnit>>(
    `/api/military-units/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteMilitaryUnit(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/military-units/${id}`
  );
  return unwrapApi(data);
}
