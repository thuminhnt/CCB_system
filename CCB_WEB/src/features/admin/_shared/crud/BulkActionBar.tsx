import type { ReactNode } from "react";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

export type BulkAction = {
  id: string;
  label: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
  disabled?: boolean;
  onClick: () => void | Promise<void>;
};

type BulkActionBarProps = {
  selectedCount: number;
  actions: BulkAction[];
  onClear: () => void;
  extra?: ReactNode;
};

export function BulkActionBar({
  selectedCount,
  actions,
  onClear,
  extra,
}: BulkActionBarProps) {
  const { t } = useI18n();

  if (selectedCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-3 py-2">
      <span className="text-sm text-muted-foreground">
        {t("admin.bulk.selected", { count: selectedCount })}
      </span>
      {actions.map((action) => (
        <Button
          key={action.id}
          type="button"
          size="sm"
          variant={action.variant ?? "outline"}
          disabled={action.disabled}
          onClick={() => void action.onClick()}
        >
          {action.label}
        </Button>
      ))}
      {extra}
      <Button type="button" size="sm" variant="ghost" onClick={onClear}>
        {t("admin.bulk.clear")}
      </Button>
    </div>
  );
}
