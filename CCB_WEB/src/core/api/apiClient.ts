import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/config";
import type { ApiResponse } from "@/core/api/api.types";
import type { StoredUser } from "@/lib/authStorage";
import {
  clearAuth,
  getAccessToken,
  getRefreshToken,
  updateAuthTokens,
  updateStoredUser,
} from "@/lib/authStorage";

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  mustChangePassword?: boolean;
  user: StoredUser;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = axios
      .post<ApiResponse<LoginResponse>>(`${API_BASE_URL}/api/auth/refresh`, {
        refreshToken,
      })
      .then(({ data }) => {
        if (!data.success || !data.data) {
          throw new Error(data.message ?? data.error?.message ?? "Refresh failed");
        }
        updateAuthTokens(data.data.accessToken, data.data.refreshToken);
        updateStoredUser({
          ...data.data.user,
          mustChangePassword:
            data.data.mustChangePassword ?? data.data.user.mustChangePassword,
        });
        return data.data.accessToken;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function redirectToLogin() {
  clearAuth();
  if (!window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
}

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isUnauthorized = error.response?.status === 401;
    const isRefreshRequest = original?.url?.includes("/api/auth/refresh");
    const hasToken = Boolean(getAccessToken());

    // Guest mode: public pages can receive 401 from protected endpoints without forcing login.
    if (isUnauthorized && !hasToken) {
      return Promise.reject(error);
    }

    if (
      isUnauthorized &&
      original &&
      !original._retry &&
      !isRefreshRequest
    ) {
      original._retry = true;
      const newToken = await tryRefreshAccessToken();
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(original);
      }
      redirectToLogin();
    } else if (isUnauthorized && isRefreshRequest) {
      redirectToLogin();
    }

    return Promise.reject(error);
  }
);
