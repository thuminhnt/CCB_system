import { useI18n } from "@/i18n/I18nProvider";

export function LibraryPage() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-[calc(100svh-7rem)] items-center justify-center bg-muted/30 p-6">
      <div className="max-w-md text-center">
        <h1 className="font-[family-name:var(--font-playfair,'Playfair_Display',serif)] text-2xl font-semibold tracking-tight text-brand-brown">
          {t("user_library.title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("user_library.description")}</p>
      </div>
    </div>
  );
}
