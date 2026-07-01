import { Link } from "react-router-dom";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { VeteranDashboard } from "@/features/veteran/home/VeteranDashboard";
import { useVeteranDashboardData } from "@/features/veteran/home/useVeteranDashboardData";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";

export function VeteranHomePage() {
  const { t } = useI18n();
  const { loadState, data } = useVeteranDashboardData();

  if (loadState === "loading") {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <Spinner className="size-4 text-muted-foreground" />
      </div>
    );
  }

  if (loadState === "missing" || !data) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold">{t("veteran_home.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("profile.veteran_not_linked")}</p>
        <Link
          to="/profile"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          {t("user_connections.go_profile")}
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageMeta title={t("veteran_home.title")} description={t("veteran_home.description")} />
      <VeteranDashboard data={data} />
    </>
  );
}
