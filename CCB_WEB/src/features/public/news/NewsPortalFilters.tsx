import { CalendarDays } from "lucide-react";
import {
  ALL_MONTHS_FILTER,
  buildRecentMonthOptions,
  formatMonthFilterLabel,
  type MonthFilterValue,
} from "@/features/public/news/newsPortalGrouping";
import { useI18n } from "@/i18n/I18nProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

type NewsPortalFiltersProps = {
  value: MonthFilterValue;
  onChange: (value: MonthFilterValue) => void;
  disabled?: boolean;
};

export function NewsPortalFilters({ value, onChange, disabled }: NewsPortalFiltersProps) {
  const { t, locale } = useI18n();
  const monthOptions = buildRecentMonthOptions(locale);

  return (
    <div className="uc-news-portal__filters">
      <label className="uc-news-portal__filters-label" htmlFor="news-month-filter">
        <CalendarDays className="size-3.5" aria-hidden />
        {t("public.news.filter_month_label")}
      </label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as MonthFilterValue)}
        disabled={disabled}
      >
        <SelectTrigger id="news-month-filter" className="uc-news-portal__filters-select">
          <SelectValue placeholder={t("public.news.filter_all")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_MONTHS_FILTER}>{t("public.news.filter_all")}</SelectItem>
          {monthOptions.map((option) => (
            <SelectItem key={option} value={option}>
              {formatMonthFilterLabel(option, locale)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
