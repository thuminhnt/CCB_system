import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchCommunityAppeals } from "@/features/admin/community-appeals/communityAppealsService";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";

async function fetchCommunityAppealsPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<CommunityAppeal>> {
  return fetchCommunityAppeals({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  });
}

export function useCommunityAppealsList() {
  return useApiAdminList<CommunityAppeal>({
    fetchPage: fetchCommunityAppealsPage,
    loadFailedKey: "community_appeals.load_failed",
  });
}
