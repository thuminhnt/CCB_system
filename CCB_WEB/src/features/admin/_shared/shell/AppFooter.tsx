import { useI18n } from "@/i18n/I18nProvider";

type AppFooterProps = {
  titleKey?: string;
};

export function AppFooter({ titleKey = "app.title" }: AppFooterProps) {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="admin-footer">
      {t("layout.footer", { year, app: t(titleKey) })}
    </footer>
  );
}
