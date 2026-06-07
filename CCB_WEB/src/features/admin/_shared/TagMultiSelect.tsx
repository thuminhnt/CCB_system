import type { Tag } from "@/features/admin/tags/tag.types";
import { Label } from "@/ui/label";
import { useI18n } from "@/i18n/I18nProvider";

type TagMultiSelectProps = {
  idPrefix: string;
  tags: Tag[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
};

export function TagMultiSelect({
  idPrefix,
  tags,
  selectedIds,
  onChange,
}: TagMultiSelectProps) {
  const { t } = useI18n();

  if (tags.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{t("tags.empty_for_select")}</p>
    );
  }

  const toggle = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...selectedIds, id]);
    } else {
      onChange(selectedIds.filter((x) => x !== id));
    }
  };

  return (
    <div className="flex max-h-40 flex-col gap-2 overflow-y-auto rounded-md border p-3">
      {tags.map((tag) => {
        const inputId = `${idPrefix}-tag-${tag.id}`;
        const checked = selectedIds.includes(tag.id);
        return (
          <div key={tag.id} className="flex items-center gap-2">
            <input
              id={inputId}
              type="checkbox"
              checked={checked}
              onChange={(e) => toggle(tag.id, e.target.checked)}
              className="size-4 rounded border border-input accent-primary"
            />
            <Label htmlFor={inputId} className="cursor-pointer font-normal">
              {tag.name}
            </Label>
          </div>
        );
      })}
    </div>
  );
}
