import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { GlobalSearchResult } from "@/features/public/search/search.types";

export async function globalSearch(query: string, limit = 10) {
  const { data } = await apiClient.get<ApiResponse<GlobalSearchResult>>(
    "/api/search",
    { params: { q: query.trim() || undefined, limit } }
  );
  return unwrapApi(data);
}
