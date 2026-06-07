import type { Tag } from "@/features/admin/tags/tag.types";

export function tagNamesToIds(names: string[], allTags: Tag[]): string[] {
  return names
    .map((name) => allTags.find((tag) => tag.name === name)?.id)
    .filter((id): id is string => Boolean(id));
}
