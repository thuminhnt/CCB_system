import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import "@/shared/ui/loadingStates.css";

type ContentLoadingStateProps = HTMLAttributes<HTMLDivElement> & {
  /** Wrapper preset — portal / veteran / detail reuse existing empty-state shells. */
  variant?: "plain" | "portal" | "veteran-portal" | "detail" | "card";
  /** content = fill main pane; inline = compact row; fullscreen = no shell. */
  scope?: "content" | "inline" | "fullscreen";
  label?: string;
  spinnerClassName?: string;
  minHeightClass?: string;
  bordered?: boolean;
  /** Row layout for compact inline slots (filters, map list status). */
  layout?: "stack" | "inline";
};

export function ContentLoadingState({
  variant = "plain",
  scope,
  label,
  spinnerClassName = "size-5",
  minHeightClass,
  bordered = true,
  layout = "stack",
  className,
  ...rest
}: ContentLoadingStateProps) {
  const { t } = useI18n();
  const loadingLabel = label ?? t("common.loading");

  const inner = (
    <>
      <Spinner className={spinnerClassName} aria-hidden />
      <span className="sr-only">{loadingLabel}</span>
    </>
  );

  if (variant === "card") {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground",
          bordered && "rounded-lg border border-dashed",
          minHeightClass ?? "min-h-32",
          className
        )}
        role="status"
        aria-live="polite"
        {...rest}
      >
        {inner}
      </div>
    );
  }

  const resolvedScope =
    scope ??
    (layout === "inline"
      ? "inline"
      : variant === "portal" || variant === "detail" || variant === "veteran-portal"
        ? "content"
        : "inline");

  if (resolvedScope === "fullscreen") {
    return (
      <div
        className={cn("ccb-content-loading--fullscreen", className)}
        role="status"
        aria-live="polite"
        {...rest}
      >
        {inner}
      </div>
    );
  }

  if (resolvedScope === "content") {
    return (
      <div
        className={cn("ccb-content-loading--content", className)}
        role="status"
        aria-live="polite"
        {...rest}
      >
        {inner}
      </div>
    );
  }

  const variantClass =
    variant === "portal"
      ? "uc-portal-empty"
      : variant === "veteran-portal"
        ? "uc-portal-empty"
        : variant === "detail"
          ? "uc-detail-empty"
          : cn(
              layout === "inline"
                ? "inline-flex items-center gap-2"
                : "flex flex-col items-center justify-center gap-2",
              minHeightClass
            );

  return (
    <div
      className={cn(variantClass, className)}
      role="status"
      aria-live="polite"
      {...rest}
    >
      {inner}
    </div>
  );
}
