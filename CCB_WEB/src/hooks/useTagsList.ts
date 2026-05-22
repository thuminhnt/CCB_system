import { useClientAdminList } from "@/hooks/useAdminList";
import { fetchTags } from "@/services/tagsService";
import type { Tag } from "@/types/tag";

export function useTagsList() {
  return useClientAdminList<Tag>({
    fetchAll: fetchTags,
    searchKeys: ["name", "type", "slug"],
    loadFailedKey: "tags.load_failed",
  });
}
