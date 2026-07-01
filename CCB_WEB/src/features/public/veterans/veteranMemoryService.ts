import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  VeteranMemoryAlbum,
  VeteranMemoryPhoto,
} from "@/features/public/veterans/veteranMemory.types";

export async function fetchVeteranMemories(veteranId: string) {
  const { data } = await apiClient.get<ApiResponse<VeteranMemoryAlbum[]>>(
    `/api/veteran-memories/${veteranId}`
  );
  return unwrapApi(data);
}

export type CreateVeteranMemoryAlbumPayload = {
  veteranId: string;
  title: string;
  sortOrder?: number;
};

export async function createVeteranMemoryAlbum(payload: CreateVeteranMemoryAlbumPayload) {
  const { data } = await apiClient.post<ApiResponse<VeteranMemoryAlbum>>(
    "/api/veteran-memories/albums",
    { sortOrder: 0, ...payload }
  );
  return unwrapApi(data);
}

export type UpdateVeteranMemoryAlbumPayload = {
  title?: string;
  sortOrder?: number;
};

export async function updateVeteranMemoryAlbum(
  id: string,
  payload: UpdateVeteranMemoryAlbumPayload
) {
  const { data } = await apiClient.put<ApiResponse<VeteranMemoryAlbum>>(
    `/api/veteran-memories/albums/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteVeteranMemoryAlbum(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/veteran-memories/albums/${id}`
  );
  return unwrapApi(data);
}

export type CreateVeteranMemoryPhotoPayload = {
  albumId: string;
  mediaFileId: string;
  reflection?: string | null;
  sortOrder?: number;
};

export async function createVeteranMemoryPhoto(payload: CreateVeteranMemoryPhotoPayload) {
  const { data } = await apiClient.post<ApiResponse<VeteranMemoryPhoto>>(
    "/api/veteran-memories/photos",
    { sortOrder: 0, ...payload }
  );
  return unwrapApi(data);
}

export type UpdateVeteranMemoryPhotoPayload = {
  reflection?: string | null;
  sortOrder?: number;
};

export async function updateVeteranMemoryPhoto(
  id: string,
  payload: UpdateVeteranMemoryPhotoPayload
) {
  const { data } = await apiClient.put<ApiResponse<VeteranMemoryPhoto>>(
    `/api/veteran-memories/photos/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteVeteranMemoryPhoto(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/veteran-memories/photos/${id}`
  );
  return unwrapApi(data);
}
