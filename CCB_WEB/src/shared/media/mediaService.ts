import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { MediaFile } from "@/shared/media/media.types";

export async function fetchMediaFiles(params?: {
  entityType?: string;
  entityId?: string;
}) {
  const { data } = await apiClient.get<ApiResponse<MediaFile[]>>("/api/media", {
    params: {
      entityType:
        params?.entityType && params.entityType !== "all"
          ? params.entityType
          : undefined,
      entityId: params?.entityId,
    },
  });
  return unwrapApi(data);
}

export async function uploadMediaFile(
  file: File,
  entityType?: string,
  entityId?: string
) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<ApiResponse<MediaFile>>(
    "/api/media/upload",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      params: {
        entityType: entityType || undefined,
        entityId: entityId || undefined,
      },
    }
  );
  return unwrapApi(data);
}

export type LinkExternalMediaPayload = {
  originalName: string;
  fileUrl: string;
  fileType: "image" | "video" | "document";
  entityType?: string | null;
  entityId?: string | null;
};

export async function linkExternalMedia(payload: LinkExternalMediaPayload) {
  const { data } = await apiClient.post<ApiResponse<MediaFile>>(
    "/api/media/link",
    payload
  );
  return unwrapApi(data);
}

/** Avatar / profile uploads — same API as media library. */
export const uploadMedia = uploadMediaFile;

export async function deleteMediaFile(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/media/${id}`
  );
  return unwrapApi(data);
}
