import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";

export async function fetchVeteranConnections(params?: {
  veteranId?: string;
  status?: string;
}) {
  const { data } = await apiClient.get<ApiResponse<VeteranConnection[]>>(
    "/api/veteran-connections",
    {
      params: {
        veteranId: params?.veteranId,
        status:
          params?.status && params.status !== "all" ? params.status : undefined,
      },
    }
  );
  return unwrapApi(data);
}

export async function createConnection(payload: {
  veteranId1: string;
  veteranId2: string;
  connectionType: string;
}) {
  const { data } = await apiClient.post<ApiResponse<VeteranConnection>>(
    "/api/veteran-connections",
    {
      veteranId1: payload.veteranId1,
      veteranId2: payload.veteranId2,
      connectionType: payload.connectionType,
    }
  );
  return unwrapApi(data);
}

export async function updateConnectionStatus(id: string, status: string) {
  const { data } = await apiClient.put<ApiResponse<VeteranConnection>>(
    `/api/veteran-connections/${id}/status`,
    { status }
  );
  return unwrapApi(data);
}

export async function deleteConnection(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/veteran-connections/${id}`
  );
  return unwrapApi(data);
}
