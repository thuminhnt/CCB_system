import type { PaginatedResult } from "@/components/shared/admin-crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/hooks/useAdminList";
import { fetchVeterans, type VeteransQuery } from "@/services/veteransService";
import type { Veteran } from "@/types/veteran";

async function fetchVeteransPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<Veteran>> {
  const apiQuery: VeteransQuery = {
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    status: query.statusFilter === "all" ? undefined : query.statusFilter,
  };
  return fetchVeterans(apiQuery);
}

export function useVeteransList() {
  return useApiAdminList<Veteran>({
    fetchPage: fetchVeteransPage,
    loadFailedKey: "veterans.load_failed",
  });
}
