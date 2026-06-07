import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";

async function fetchVeteransPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<Veteran>> {
  const result = await fetchVeterans({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  });
  return {
    data: result.data,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  };
}

export function useVeteransAdminList() {
  return useApiAdminList<Veteran>({
    fetchPage: fetchVeteransPage,
    loadFailedKey: "veterans.load_failed",
  });
}
