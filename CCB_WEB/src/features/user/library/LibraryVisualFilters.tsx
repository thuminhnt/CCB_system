import { useEffect, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { LibraryVisualFilters as LibraryVisualFiltersState } from "@/features/user/library/libraryEventGrouping";
import { useI18n } from "@/i18n/I18nProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

const ALL_VALUE = "__all__";

type PeriodOption = {
  id: string;
  name: string;
};

type LibraryVisualFiltersProps = {
  filters: LibraryVisualFiltersState;
  periodOptions: PeriodOption[];
  eventOptions: HistoricalEvent[];
  onApply: (next: LibraryVisualFiltersState) => void;
};

export function LibraryVisualFilters({
  filters,
  periodOptions,
  eventOptions,
  onApply,
}: LibraryVisualFiltersProps) {
  const { t } = useI18n();
  const [keyword, setKeyword] = useState(filters.keyword);
  const [periodId, setPeriodId] = useState(filters.periodId);
  const [eventId, setEventId] = useState(filters.eventId);

  useEffect(() => {
    setKeyword(filters.keyword);
    setPeriodId(filters.periodId);
    setEventId(filters.eventId);
  }, [filters.keyword, filters.periodId, filters.eventId]);

  const filteredEventOptions = useMemo(() => {
    if (!periodId) return eventOptions;
    return eventOptions.filter((event) => event.periodId === periodId);
  }, [eventOptions, periodId]);

  useEffect(() => {
    if (!eventId) return;
    if (!filteredEventOptions.some((event) => event.id === eventId)) {
      setEventId(null);
    }
  }, [eventId, filteredEventOptions]);

  const submit = () => {
    onApply({
      keyword: keyword.trim(),
      periodId,
      eventId,
    });
  };

  return (
    <section className="uc-portal-filter uc-library-filter">
      <h2 className="uc-portal-filter__title">{t("user_library.filters_title")}</h2>
      <form
        className="uc-library-filter__form"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="uc-portal-filter__search uc-library-filter__search">
          <Search className="uc-portal-filter__search-icon size-3.5" strokeWidth={1.75} />
          <input
            type="search"
            placeholder={t("user_library.search_placeholder")}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            aria-label={t("user_library.search_placeholder")}
          />
        </div>

        <div className="uc-library-filter__select">
          <label className="uc-library-filter__select-label" htmlFor="library-period-filter">
            {t("user_library.filter_period")}
          </label>
          <Select
            value={periodId ?? ALL_VALUE}
            onValueChange={(value) => setPeriodId(value === ALL_VALUE ? null : value)}
          >
            <SelectTrigger
              id="library-period-filter"
              className="uc-library-filter__select-trigger"
            >
              <SelectValue placeholder={t("user_library.filter_period")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("common.all")}</SelectItem>
              {periodOptions.map((period) => (
                <SelectItem key={period.id} value={period.id}>
                  {period.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="uc-library-filter__select">
          <label className="uc-library-filter__select-label" htmlFor="library-event-filter">
            {t("user_library.filter_event")}
          </label>
          <Select
            value={eventId ?? ALL_VALUE}
            onValueChange={(value) => setEventId(value === ALL_VALUE ? null : value)}
          >
            <SelectTrigger
              id="library-event-filter"
              className="uc-library-filter__select-trigger"
            >
              <SelectValue placeholder={t("user_library.filter_event")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("common.all")}</SelectItem>
              {filteredEventOptions.map((event) => (
                <SelectItem key={event.id} value={event.id}>
                  {event.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button type="submit" className="uc-portal-filter__submit uc-library-filter__submit">
          <Filter className="size-3.5" strokeWidth={1.75} />
          {t("user_library.apply_filters")}
        </button>
      </form>
    </section>
  );
}
