import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

type PageHeaderProps = {
  title: string;
  description?: string;
  onCreate?: () => void;
  createLabel?: string;
};

export function PageHeader({
  title,
  description,
  onCreate,
  createLabel,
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
      {onCreate ? (
        <Button onClick={onCreate} className="shrink-0">
          <PlusIcon data-icon="inline-start" />
          {createLabel ?? t("common.create")}
        </Button>
      ) : null}
    </div>
  );
}
