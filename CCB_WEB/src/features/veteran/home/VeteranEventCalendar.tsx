import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { VeteranParticipation } from "@/features/admin/veterans/veteransService";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import {
  buildMonthGrid,
  groupParticipationByDay,
  toDateKey,
  WEEKDAY_KEYS,
} from "@/features/veteran/home/veteranEventCalendar.utils";
import "@/features/veteran/home/veteranEventCalendar.css";

type VeteranEventCalendarProps = {
  items: VeteranParticipation[];
  /** Ẩn tiêu đề trang khi nhúng trong dashboard. */
  embedded?: boolean;
};

export function VeteranEventCalendar({ items, embedded = false }: VeteranEventCalendarProps) {
  const { t, locale } = useI18n();
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedKey, setSelectedKey] = useState(() => toDateKey(today));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const byDay = useMemo(() => groupParticipationByDay(items), [items]);
  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const monthLabel = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "long",
    year: "numeric",
  }).format(viewDate);

  const selectedEvents = byDay.get(selectedKey) ?? [];

  const shiftMonth = (delta: number) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const statusLabel = (status: string) => {
    const key = `event_registrations.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  return (
    <div className="veteran-event-calendar" data-embedded={embedded || undefined}>
      {embedded ? null : (
        <header className="veteran-event-calendar__header">
          <div>
            <h1 className="veteran-event-calendar__title">{t("veteran_home.title")}</h1>
            <p className="veteran-event-calendar__desc">{t("veteran_home.description")}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/veteran/registrations">{t("veteran_home.view_all_registrations")}</Link>
          </Button>
        </header>
      )}

      <div className="veteran-event-calendar__body">
      <div className="veteran-event-calendar__panel">
        <div className="veteran-event-calendar__nav">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("veteran_home.prev_month")}
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <p className="veteran-event-calendar__month">{monthLabel}</p>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t("veteran_home.next_month")}
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="veteran-event-calendar__weekdays">
          {WEEKDAY_KEYS.map((key) => (
            <span key={key} className="veteran-event-calendar__weekday">
              {t(key)}
            </span>
          ))}
        </div>

        <div className="veteran-event-calendar__grid">
          {grid.map((date, index) => {
            if (!date) {
              return <div key={`empty-${index}`} className="veteran-event-calendar__cell is-empty" />;
            }
            const key = toDateKey(date);
            const dayEvents = byDay.get(key) ?? [];
            const isToday = key === toDateKey(today);
            const isSelected = key === selectedKey;
            const inMonth = date.getMonth() === month;

            return (
              <button
                key={key}
                type="button"
                className="veteran-event-calendar__cell"
                data-today={isToday}
                data-selected={isSelected}
                data-dimmed={!inMonth}
                onClick={() => setSelectedKey(key)}
              >
                <span className="veteran-event-calendar__day">{date.getDate()}</span>
                {dayEvents.length > 0 ? (
                  <span className="veteran-event-calendar__dots" aria-hidden="true">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span key={ev.id} className="veteran-event-calendar__dot" />
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <section className="veteran-event-calendar__day-panel">
        <h2 className="veteran-event-calendar__day-title shrink-0">
          {t("veteran_home.day_events", {
            date: new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(new Date(selectedKey)),
          })}
        </h2>
        {selectedEvents.length === 0 ? (
          <CardEmptyState bordered={false} minHeightClass="min-h-24" className="flex-1">
            {t("veteran_home.no_events_day")}
          </CardEmptyState>
        ) : (
          <CardListScroll fill={embedded} maxHeightClass={embedded ? undefined : "max-h-72"}>
            <ul className="veteran-event-calendar__event-list">
              {selectedEvents.map((row) => (
                <li key={row.id} className="veteran-event-calendar__event-item">
                  <div className="min-w-0">
                    <Link to={`/events/${row.eventId}`} className="text-sm font-medium hover:underline">
                      {row.eventTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatLocaleDateTime(row.eventDate, locale)}
                      {row.location ? ` · ${row.location}` : ""}
                    </p>
                  </div>
                  <Badge variant="secondary">{statusLabel(row.status)}</Badge>
                </li>
              ))}
            </ul>
          </CardListScroll>
        )}
      </section>
      </div>
    </div>
  );
}
