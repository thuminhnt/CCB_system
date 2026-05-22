import { useI18n } from "@/i18n/I18nProvider";

export function DashboardPlaceholder() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">{t("menu.dashboard")}</h1>
      <p className="text-muted-foreground">{t("users.form_hint")}</p>
    </div>
  );
}
