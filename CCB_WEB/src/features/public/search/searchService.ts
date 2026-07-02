import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { GlobalSearchResult, SearchSuggestResult } from "@/features/public/search/search.types";

export async function globalSearch(query: string, limit = 10) {
  const { data } = await apiClient.get<ApiResponse<GlobalSearchResult>>(
    "/api/search",
    { params: { q: query.trim() || undefined, limit } }
  );
  return unwrapApi(data);
}

export async function searchSuggest(query: string, limit = 8) {
  const { data } = await apiClient.get<ApiResponse<SearchSuggestResult>>(
    "/api/search/suggest",
    { params: { q: query.trim() || undefined, limit } }
  );
  return unwrapApi(data);
}
