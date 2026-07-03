import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type LibraryEventPagerProps = {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
};

export function LibraryEventPager({
  current,
  total,
  onPrev,
  onNext,
  canPrev,
  canNext,
}: LibraryEventPagerProps) {
  const { t } = useI18n();

  return (
    <footer className="uc-lib-pager" data-reveal>
      <button
        type="button"
        className="uc-lib-pager__btn uc-lib-pager__btn--ghost"
        disabled={!canPrev}
        onClick={onPrev}
      >
        <ChevronLeft className="size-4" strokeWidth={1.75} />
        {t("user_library.prev_event")}
      </button>
      <span className="uc-lib-pager__status">
        {t("user_library.page_of", { current, total })}
      </span>
      <button
        type="button"
        className="uc-lib-pager__btn uc-lib-pager__btn--primary"
        disabled={!canNext}
        onClick={onNext}
      >
        {t("user_library.next_event")}
        <ChevronRight className="size-4" strokeWidth={1.75} />
      </button>
    </footer>
  );
}
