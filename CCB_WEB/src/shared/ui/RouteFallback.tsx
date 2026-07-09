import { cn } from "@/lib/utils";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import "@/shared/ui/loadingStates.css";

type RouteFallbackProps = {
  /** content = inside shell main; fullscreen = no chrome (e.g. immersive story). */
  scope?: "content" | "fullscreen";
};

/** Suspense fallback while a lazy route chunk loads. */
export function RouteFallback({ scope = "content" }: RouteFallbackProps) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        scope === "fullscreen"
          ? "ccb-route-fallback--fullscreen"
          : "ccb-route-fallback--content"
      )}
      role="status"
      aria-live="polite"
    >
      <Spinner className="size-6" aria-hidden />
      <span className="sr-only">{t("common.loading")}</span>
    </div>
  );
}
