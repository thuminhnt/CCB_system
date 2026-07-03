import { Link } from "react-router-dom";
import { Calendar, Eye, Images } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { useI18n } from "@/i18n/I18nProvider";

type HistoryEventCardProps = {
  event: HistoricalEvent;
  coverUrl: string | null | undefined;
  mediaCount?: number;
  formatViewCount: (count: number) => string;
};

/** Single event row — reuses uc-portal-timeline card chrome (Thư viện / tra cứu). */
export function HistoryEventCard({
  event,
  coverUrl,
  mediaCount = 0,
  formatViewCount,
}: HistoryEventCardProps) {
  const { t } = useI18n();
  return (
    <li className="uc-portal-timeline__item uc-portal-timeline__item--card-only">
      <article className="uc-portal-timeline__card">
        <div className="uc-portal-timeline__split">
          <div className="uc-portal-timeline__content">
            <div className="uc-portal-timeline__meta">
              {event.periodName || event.regionName ? (
                <span>
                  {[event.periodName, event.regionName].filter(Boolean).join(" · ")}
                </span>
              ) : null}
              {event.viewCount > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <Eye className="size-3 shrink-0" />
                  {formatViewCount(event.viewCount)}
                </span>
              ) : null}
              {mediaCount > 0 ? (
                <span className="inline-flex items-center gap-1">
                  <Images className="size-3 shrink-0" />
                  {t("public.history.media_count", { count: mediaCount })}
                </span>
              ) : null}
            </div>
            <Link to={`/history/${event.slug}`} className="uc-portal-timeline__card-title">
              {event.title}
            </Link>
            {event.tags.length > 0 ? (
              <div className="uc-portal-timeline__tags">
                {event.tags.map((tag) => (
                  <span key={tag} className="uc-portal-timeline__tag">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            {event.overview ? (
              <p className="uc-portal-timeline__excerpt">{event.overview}</p>
            ) : null}
          </div>
          <Link
            to={`/history/${event.slug}`}
            className="uc-portal-timeline__cover"
            aria-label={event.title}
          >
            <EntityListCover
              coverUrl={coverUrl}
              fallbackIcon={Calendar}
              className="uc-portal-split-cover"
              imageClassName="uc-portal-split-cover"
            />
          </Link>
        </div>
      </article>
    </li>
  );
}
