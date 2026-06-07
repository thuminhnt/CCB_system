import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";

const SEARCH_KEYS: (keyof MediaFile)[] = [
  "originalName",
  "fileType",
  "entityType",
  "uploaderName",
];

function entityTypeFilter(item: MediaFile, statusFilter: string) {
  if (statusFilter === "all") return true;
  if (statusFilter === "unassigned") return !item.entityType;
  return item.entityType === statusFilter;
}

export function useMediaList() {
  return useClientAdminList<MediaFile>({
    fetchAll: fetchMediaFiles,
    searchKeys: SEARCH_KEYS,
    loadFailedKey: "media_library.load_failed",
    filterFn: entityTypeFilter,
  });
}
