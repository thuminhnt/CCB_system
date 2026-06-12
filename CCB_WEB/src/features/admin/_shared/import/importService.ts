import { API_BASE_URL } from "@/config";
import type { ApiResponse } from "@/core/api/api.types";
import { apiClient } from "@/core/api/apiClient";
import type { CatalogImportResult, ImportEntityKey } from "@/features/admin/_shared/import/import.types";
import { getAccessToken } from "@/lib/authStorage";

async function fetchImportBlob(path: string) {
  const token = getAccessToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Failed to download import file");
  return response.blob();
}

export async function downloadImportTemplate(entityKey: ImportEntityKey) {
  return fetchImportBlob(`/api/admin/import/${entityKey}/template`);
}

export async function importCatalogExcel(entityKey: ImportEntityKey, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post<ApiResponse<CatalogImportResult>>(
    `/api/admin/import/${entityKey}`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  if (!data.success || !data.data) {
    throw new Error(data.message ?? data.error?.message ?? "Import failed");
  }
  return data.data;
}

export async function downloadImportResult(entityKey: ImportEntityKey, batchId: string) {
  return fetchImportBlob(`/api/admin/import/${entityKey}/${batchId}/result`);
}
