import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import {
  ALL_MONTHS_FILTER,
  formatMonthFilterLabel,
  formatMonthShort,
  getMonthFilterBounds,
  isMonthInFilterRange,
  parseMonthFilter,
  toMonthFilterValue,
  type MonthFilterValue,
} from "@/features/public/news/newsPortalGrouping";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

type NewsPortalFiltersProps = {
  value: MonthFilterValue;
  onChange: (value: MonthFilterValue) => void;
  disabled?: boolean;
};

export function NewsPortalFilters({ value, onChange, disabled }: NewsPortalFiltersProps) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const bounds = useMemo(() => getMonthFilterBounds(), []);
  const [viewYear, setViewYear] = useState(() => {
    const parsed = parseMonthFilter(value);
    return parsed.year ?? bounds.maxYear;
  });

  useEffect(() => {
    if (value !== ALL_MONTHS_FILTER) {
      const parsed = parseMonthFilter(value);
      if (parsed.year) setViewYear(parsed.year);
    }
  }, [value]);

  const triggerLabel =
    value === ALL_MONTHS_FILTER
      ? t("public.news.filter_all")
      : formatMonthFilterLabel(value, locale);

  const canGoPrev = viewYear > bounds.minYear;
  const canGoNext = viewYear < bounds.maxYear;

  const selectMonth = (month: number) => {
    onChange(toMonthFilterValue(viewYear, month));
    setOpen(false);
  };

  const selectAll = () => {
    onChange(ALL_MONTHS_FILTER);
    setOpen(false);
  };

  return (
    <div className="uc-news-portal__filters">
      <label className="uc-news-portal__filters-label" htmlFor="news-month-filter">
        <CalendarDays className="size-3.5" aria-hidden />
        {t("public.news.filter_month_label")}
      </label>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            id="news-month-filter"
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            className="uc-news-portal__filters-trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
          >
            <span className="truncate">{triggerLabel}</span>
            <ChevronDown data-icon="inline-end" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="uc-news-month-calendar"
          onCloseAutoFocus={(event) => event.preventDefault()}
        >
          <div className="uc-news-month-calendar__header">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={!canGoPrev}
              aria-label={t("public.news.filter_prev_year")}
              onClick={() => setViewYear((year) => year - 1)}
            >
              <ChevronLeft />
            </Button>
            <span className="uc-news-month-calendar__year" aria-live="polite">
              {viewYear}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={!canGoNext}
              aria-label={t("public.news.filter_next_year")}
              onClick={() => setViewYear((year) => year + 1)}
            >
              <ChevronRight />
            </Button>
          </div>
          <div
            className="uc-news-month-calendar__grid"
            role="group"
            aria-label={t("public.news.filter_month_label")}
          >
            {MONTHS.map((month) => {
              const monthValue = toMonthFilterValue(viewYear, month);
              const inRange = isMonthInFilterRange(viewYear, month);
              const isActive = value === monthValue;
              return (
                <button
                  key={month}
                  type="button"
                  className={cn(
                    "uc-news-month-calendar__month",
                    isActive && "uc-news-month-calendar__month--active"
                  )}
                  disabled={!inRange}
                  aria-pressed={isActive}
                  aria-label={formatMonthFilterLabel(monthValue, locale)}
                  onClick={() => selectMonth(month)}
                >
                  {formatMonthShort(month, locale)}
                </button>
              );
            })}
          </div>
          <div className="uc-news-month-calendar__footer">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "uc-news-month-calendar__all",
                value === ALL_MONTHS_FILTER && "uc-news-month-calendar__all--active"
              )}
              aria-pressed={value === ALL_MONTHS_FILTER}
              onClick={selectAll}
            >
              {t("public.news.filter_all")}
            </Button>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
