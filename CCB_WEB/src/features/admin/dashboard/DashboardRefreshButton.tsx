import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";

type DashboardRefreshButtonProps = {
  isRefreshing: boolean;
  onRefresh: () => void;
};

export function DashboardRefreshButton({
  isRefreshing,
  onRefresh,
}: DashboardRefreshButtonProps) {
  const { t } = useI18n();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onRefresh}
      disabled={isRefreshing}
      className="shrink-0"
      aria-label={t("common.refresh")}
    >
      {isRefreshing ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <RefreshCwIcon data-icon="inline-start" />
      )}
      {t("common.refresh")}
    </Button>
  );
}
