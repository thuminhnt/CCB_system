import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "@/types/api";
import type { StoredUser } from "@/lib/authStorage";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: StoredUser;
};

export async function login(email: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/login",
    { email, password }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Login failed");
  }
  return data.data;
}
