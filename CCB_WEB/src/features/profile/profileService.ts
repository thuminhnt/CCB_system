import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  ProfileUser,
  UpdateProfilePayload,
} from "@/features/profile/profile.types";

export async function fetchProfile() {
  const { data } = await apiClient.get<ApiResponse<ProfileUser>>("/api/auth/me");
  return unwrapApi(data);
}

export async function updateProfile(payload: UpdateProfilePayload) {
  const { data } = await apiClient.put<ApiResponse<ProfileUser>>(
    "/api/auth/me",
    payload
  );
  return unwrapApi(data);
}
