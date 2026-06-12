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
    throw new Error(data.message ?? data.error?.message ?? "auth.registration_failed");
  }
}

export async function forgotPassword(email: string) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    "/api/auth/forgot-password",
    { email }
  );
  if (!data.success) {
    throw new Error(data.message ?? data.error?.message ?? "auth.forgot_password_failed");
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
    throw new Error(data.message ?? data.error?.message ?? "auth.reset_password_failed");
  }
}

export async function login(account: string, password: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/login",
    { account, password }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "auth.login_failed");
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
    throw new Error(data.message ?? data.error?.message ?? "auth.change_password_failed");
  }
}

export async function loginWithGoogle(tokenId: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/google",
    { tokenId }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "auth.google_login_failed");
  }
  return data.data;
}

export async function refreshSession(refreshToken: string) {
  const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
    "/api/auth/refresh",
    { refreshToken }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "auth.refresh_failed");
  }
  return data.data;
}
