import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

type PageHeaderProps = {
  title: string;
  /** Mô tả ngắn dưới tiêu đề — giúp người mới hiểu trang quản lý gì. */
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
  const hasActions = Boolean(headerActions || onCreate);

  return (
    <header className="admin-page-header">
      <div className="admin-page-header__copy">
        <h1 className="admin-page-header__title">{title}</h1>
        {description ? (
          <p className="admin-page-header__desc">{description}</p>
        ) : null}
      </div>
      {hasActions ? (
        <div className="admin-page-header__actions">
          {headerActions}
          {onCreate ? (
            <Button onClick={onCreate}>
              <PlusIcon data-icon="inline-start" />
              {createLabel ?? t("common.create")}
            </Button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
