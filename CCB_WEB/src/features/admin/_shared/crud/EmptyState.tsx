import { InboxIcon } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type EmptyStateProps = {
  title?: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <InboxIcon className="size-6 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title ?? t("table.empty_title")}</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          {description ?? t("table.empty_description")}
        </p>
      </div>
    </div>
  );
}
