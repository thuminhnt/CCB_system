import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

type PageHeaderProps = {
  title: string;
  description?: string;
  onCreate?: () => void;
  createLabel?: string;
  headerActions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  onCreate,
  createLabel,
  headerActions,
}: PageHeaderProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {(headerActions || onCreate) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {headerActions}
          {onCreate ? (
            <Button onClick={onCreate}>
              <PlusIcon data-icon="inline-start" />
              {createLabel ?? t("common.create")}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
