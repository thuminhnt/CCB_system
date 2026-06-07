import { apiClient } from "@/core/api/apiClient";
import type { ApiResponse } from "@/core/api/api.types";
import type { StoredUser } from "@/lib/authStorage";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: StoredUser;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

/** Public register — admin stays logged in; new user gets role `user`. */
export async function registerUser(payload: RegisterPayload) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/register",
    payload
  );
  if (!data.success) {
    throw new Error(data.message ?? data.error?.message ?? "Registration failed");
  }
}

export async function forgotPassword(email: string) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    "/api/auth/forgot-password",
    { email }
  );
  if (!data.success) {
    throw new Error(data.message ?? data.error?.message ?? "Forgot password failed");
  }
}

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

export async function refreshSession(refreshToken: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/refresh",
    { refreshToken }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Refresh failed");
  }
  return data.data;
}
