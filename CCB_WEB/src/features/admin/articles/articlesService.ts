import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { Article } from "@/features/admin/articles/article.types";

export type ArticlesQuery = {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  historicalEventId?: string;
};

export type ArticlePayload = {
  title: string;
  content?: string | null;
  historicalEventId?: string | null;
  communityEventId?: string | null;
  tagIds?: string[] | null;
  status?: string;
};

export async function fetchArticleBySlug(slug: string) {
  const { data } = await apiClient.get<ApiResponse<Article>>(
    `/api/articles/slug/${encodeURIComponent(slug)}`
  );
  return unwrapApi(data);
}

export async function fetchArticles(params: ArticlesQuery) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Article>>>(
    "/api/articles",
    {
      params: {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search || undefined,
        status: params.status || undefined,
        historicalEventId: params.historicalEventId || undefined,
      },
    }
  );
  return unwrapApi(data);
}

export async function createArticle(payload: ArticlePayload) {
  const { data } = await apiClient.post<ApiResponse<Article>>(
    "/api/articles",
    payload
  );
  return unwrapApi(data);
}

export async function updateArticle(id: string, payload: ArticlePayload) {
  const { data } = await apiClient.put<ApiResponse<Article>>(
    `/api/articles/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteArticle(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/articles/${id}`
  );
  return unwrapApi(data);
}

export async function publishArticle(id: string) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/articles/${id}/publish`
  );
  return unwrapApi(data);
}

export async function fetchRelatedArticles(articleId: string) {
  const { data } = await apiClient.get<ApiResponse<Article[]>>(
    `/api/articles/${articleId}/related`
  );
  return unwrapApi(data);
}
