import { apiClient } from "@/core/api/apiClient";
import type { ApiResponse } from "@/core/api/api.types";

export type Role = {
  id: string;
  name: string;
  description?: string | null;
};

export async function fetchRoles(): Promise<Role[]> {
  const { data } = await apiClient.get<ApiResponse<Role[]>>("/api/roles");
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to load roles");
  }
  return data.data;
}
