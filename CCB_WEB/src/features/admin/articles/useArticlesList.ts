import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";

async function fetchArticlesPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<Article>> {
  return fetchArticles({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  });
}

export function useArticlesList() {
  return useApiAdminList<Article>({
    fetchPage: fetchArticlesPage,
    loadFailedKey: "articles.load_failed",
  });
}
