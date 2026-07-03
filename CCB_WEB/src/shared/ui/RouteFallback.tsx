import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";

/** Full-viewport suspense fallback while a lazy route chunk loads. */
export function RouteFallback() {
  const { t } = useI18n();
  return (
    <div
      className="flex min-h-[60vh] w-full items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <Spinner className="size-6" aria-hidden />
      <span className="sr-only">{t("common.loading")}</span>
    </div>
  );
}
