import type { PaginatedResult } from "@/components/shared/admin-crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/hooks/useAdminList";
import { fetchArticles } from "@/services/articlesService";
import type { Article } from "@/types/article";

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
