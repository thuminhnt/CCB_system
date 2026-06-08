import { apiClient } from "@/core/api/apiClient";
import { API_BASE_URL } from "@/config";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { User, VeteranImportResult } from "@/features/admin/users/user.types";
import { getAccessToken } from "@/lib/authStorage";

export type UsersQuery = {
  page: number;
  pageSize: number;
  search?: string;
  isActive?: boolean;
  role?: string;
};

export type CreateUserPayload = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
};

export async function createUser(payload: CreateUserPayload) {
  const { data } = await apiClient.post<ApiResponse<User>>("/api/users", {
    fullName: payload.fullName,
    email: payload.email,
    password: payload.password,
    confirmPassword: payload.confirmPassword,
    role: payload.role,
  });
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to create user");
  }
  return data.data;
}

export async function fetchUsers(params: UsersQuery) {
  const { data } = await apiClient.get<
    ApiResponse<PaginatedResponse<User>>
  >("/api/users", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      search: params.search || undefined,
      isActive: params.isActive,
      role: params.role || undefined,
    },
  });

  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to load users");
  }
  return data.data;
}

export async function updateUserRoles(id: string, roles: string[]) {
  const { data } = await apiClient.put<ApiResponse<User>>(
    `/api/users/${id}/roles`,
    { roles }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to update roles");
  }
  return data.data;
}

export async function updateUserStatus(id: string, isActive: boolean) {
  const { data } = await apiClient.put<ApiResponse<User>>(
    `/api/users/${id}/status`,
    { isActive }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to update status");
  }
  return data.data;
}

export async function updateUser(
  id: string,
  payload: { fullName: string; avatarUrl?: string | null; isActive: boolean }
) {
  const { data } = await apiClient.put<ApiResponse<User>>(
    `/api/users/${id}`,
    payload
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Failed to update user");
  }
  return data.data;
}

export async function downloadVeteranImportTemplate() {
  const token = getAccessToken();
  const response = await fetch(`${API_BASE_URL}/api/users/import-veterans/template`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Failed to download template");
  return response.blob();
}

export async function importVeterans(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<ApiResponse<VeteranImportResult>>(
    "/api/users/import-veterans",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Import failed");
  }
  return data.data;
}

export async function downloadVeteranImportResult(batchId: string) {
  const token = getAccessToken();
  const response = await fetch(
    `${API_BASE_URL}/api/users/import-veterans/${batchId}/result`,
    { headers: token ? { Authorization: `Bearer ${token}` } : {} }
  );
  if (!response.ok) throw new Error("Failed to download result file");
  return response.blob();
}
