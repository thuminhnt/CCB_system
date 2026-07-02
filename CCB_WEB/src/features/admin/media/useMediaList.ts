import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchMediaAdminPage } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";

async function fetchMediaPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<MediaFile>> {
  return fetchMediaAdminPage({
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    entityType: query.statusFilter === "all" ? undefined : query.statusFilter,
  });
}

export function useMediaList() {
  return useApiAdminList<MediaFile>({
    fetchPage: fetchMediaPage,
    loadFailedKey: "media_library.load_failed",
    initialPageSize: 20,
  });
}
