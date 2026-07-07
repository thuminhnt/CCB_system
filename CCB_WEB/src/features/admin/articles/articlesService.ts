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
  excerpt?: string | null;
  imageUrl?: string | null;
  isFeatured?: boolean;
  featuredOrder?: number;
  historicalEventId?: string | null;
  communityEventId?: string | null;
  tagIds?: string[] | null;
  status?: string;
};

export type ArticlePortalFeed = {
  featured: Article | null;
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
};

export async function fetchArticleBySlug(slug: string) {
  const { data } = await apiClient.get<ApiResponse<Article>>(
    `/api/articles/slug/${encodeURIComponent(slug)}`
  );
  return unwrapApi(data);
}

export async function recordArticleView(slug: string) {
  const { data } = await apiClient.post<ApiResponse<number>>(
    `/api/articles/slug/${encodeURIComponent(slug)}/view`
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

export async function publishArticle(id: string, publishAt?: string | null) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/articles/${id}/publish`,
    publishAt ? { publishAt } : {}
  );
  return unwrapApi(data);
}

export async function fetchRelatedArticles(articleId: string) {
  const { data } = await apiClient.get<ApiResponse<Article[]>>(
    `/api/articles/${articleId}/related`
  );
  return unwrapApi(data);
}

export type ArticlePortalQuery = {
  page?: number;
  pageSize?: number;
  year?: number;
  month?: number;
};

export async function fetchArticlePortal(params?: ArticlePortalQuery) {
  const { data } = await apiClient.get<ApiResponse<ArticlePortalFeed>>(
    "/api/articles/portal",
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 10,
        year: params?.year || undefined,
        month: params?.month || undefined,
      },
    }
  );
  return unwrapApi(data);
}
