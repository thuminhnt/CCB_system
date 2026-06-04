import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchTags } from "@/features/admin/tags/tagsService";
import type { Tag } from "@/features/admin/tags/tag.types";

export function useTagsList() {
  return useClientAdminList<Tag>({
    fetchAll: fetchTags,
    searchKeys: ["name", "type", "slug"],
    loadFailedKey: "tags.load_failed",
  });
}
