import { useI18n } from "@/i18n/I18nProvider";

type AppFooterProps = {
  titleKey?: string;
};

export function AppFooter({ titleKey = "app.title" }: AppFooterProps) {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="shrink-0 border-t px-4 py-3 text-center text-xs text-muted-foreground md:px-6">
      {t("layout.footer", { year, app: t(titleKey) })}
    </footer>
  );
}
