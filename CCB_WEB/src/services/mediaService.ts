import { apiClient } from "./apiClient";
import { unwrapApi } from "./unwrapApi";
import type { ApiResponse } from "@/types/api";

type MediaUploadResponse = {
  id: string;
  fileUrl: string;
  originalName: string;
};

export async function uploadMedia(file: File, entityType?: string, entityId?: string) {
  const formData = new FormData();
  formData.append("file", file);
  if (entityType) formData.append("entityType", entityType);
  if (entityId) formData.append("entityId", entityId);

  const { data } = await apiClient.post<ApiResponse<MediaUploadResponse>>("/api/media/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return unwrapApi(data);
}
