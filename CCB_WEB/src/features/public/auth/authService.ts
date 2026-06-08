import { apiClient } from "@/core/api/apiClient";
import type { ApiResponse } from "@/core/api/api.types";
import type { StoredUser } from "@/lib/authStorage";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  mustChangePassword: boolean;
  user: StoredUser;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  nationalId: string;
  password: string;
  confirmPassword: string;
};

export type ChangePasswordPayload = {
  currentPassword?: string;
  newPassword: string;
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

export type ResetPasswordPayload = {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
};

export async function resetPassword(payload: ResetPasswordPayload) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    "/api/auth/reset-password",
    payload
  );
  if (!data.success) {
    throw new Error(data.message ?? data.error?.message ?? "Reset password failed");
  }
}

export async function login(account: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/login",
    { account, password }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Login failed");
  }
  const result = data.data;
  return {
    ...result,
    user: {
      ...result.user,
      mustChangePassword: result.mustChangePassword ?? result.user.mustChangePassword,
    },
  };
}

export async function changePassword(payload: ChangePasswordPayload) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    "/api/auth/change-password",
    payload
  );
  if (!data.success) {
    throw new Error(data.message ?? data.error?.message ?? "Change password failed");
  }
}

export async function loginWithGoogle(tokenId: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/google",
    { tokenId }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Google Login failed");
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
