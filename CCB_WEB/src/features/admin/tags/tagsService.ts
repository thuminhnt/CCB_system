import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { Tag } from "@/features/admin/tags/tag.types";

export async function fetchTags() {
  const { data } = await apiClient.get<ApiResponse<Tag[]>>("/api/tags");
  return unwrapApi(data);
}

export type CreateTagPayload = { name: string; type: string };
export type UpdateTagPayload = { name?: string; type?: string };

export async function createTag(payload: CreateTagPayload) {
  const { data } = await apiClient.post<ApiResponse<Tag>>("/api/tags", payload);
  return unwrapApi(data);
}

export async function updateTag(id: string, payload: UpdateTagPayload) {
  const { data } = await apiClient.put<ApiResponse<Tag>>(
    `/api/tags/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteTag(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/tags/${id}`
  );
  return unwrapApi(data);
}
