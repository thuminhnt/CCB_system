import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export type PortalEventPagerProps = {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  className?: string;
  /** Scroll-reveal animation (library page). History portal keeps false. */
  reveal?: boolean;
};

export function PortalEventPager({
  current,
  total,
  onPrev,
  onNext,
  canPrev,
  canNext,
  className,
  reveal = false,
}: PortalEventPagerProps) {
  const { t } = useI18n();

  return (
    <footer
      className={["uc-portal-pager", className].filter(Boolean).join(" ")}
      {...(reveal ? { "data-reveal": true } : {})}
    >
      <button
        type="button"
        className="uc-portal-pager__btn uc-portal-pager__btn--ghost"
        disabled={!canPrev}
        onClick={onPrev}
      >
        <ChevronLeft className="size-4" strokeWidth={1.75} />
        {t("user_library.prev_event")}
      </button>
      <span className="uc-portal-pager__status">
        {t("user_library.page_of", { current, total })}
      </span>
      <button
        type="button"
        className="uc-portal-pager__btn uc-portal-pager__btn--primary"
        disabled={!canNext}
        onClick={onNext}
      >
        {t("user_library.next_event")}
        <ChevronRight className="size-4" strokeWidth={1.75} />
      </button>
    </footer>
  );
}
