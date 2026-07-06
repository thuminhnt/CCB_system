import { Link } from "react-router-dom";
import { Calendar, ChevronRight, Eye, Images, Star } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { formatHistoryEventYearLabel } from "@/features/user/history/historyStageUtils";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

type HistoryStageHeroProps = {
  event: HistoricalEvent;
  coverUrl: string | null;
  mediaCount: number;
  formatViewCount: (count: number) => string;
};

export function HistoryStageHero({
  event,
  coverUrl,
  mediaCount,
  formatViewCount,
}: HistoryStageHeroProps) {
  const { t } = useI18n();
  const yearLabel = formatHistoryEventYearLabel(event);

  return (
    <section
      className="uc-history-hero"
      style={coverUrl ? { backgroundImage: `url(${coverUrl})` } : undefined}
    >
      <div className="uc-history-hero__overlay" aria-hidden />
      <div className="uc-history-hero__content">
        <div className="uc-history-hero__badges">
          <span className="uc-history-hero__badge">
            <Calendar className="size-3" strokeWidth={1.75} />
            {yearLabel}
          </span>
          {event.periodName ? (
            <span className="uc-history-hero__badge">
              <Star className="size-3" strokeWidth={1.75} />
              {event.periodName}
            </span>
          ) : null}
        </div>
        <h2 className="uc-history-hero__title">{event.title}</h2>
        {event.overview ? (
          <p className="uc-history-hero__lead">{event.overview}</p>
        ) : null}
        <div className="uc-history-hero__actions">
          <Button asChild size="sm" className="uc-history-hero__cta">
            <Link to={`/history/${event.slug}`}>
              {t("user_history.explore_cta")}
              <ChevronRight className="size-4" data-icon="inline-end" />
            </Link>
          </Button>
          <div className="uc-history-hero__stats">
            {event.viewCount > 0 ? (
              <span className="uc-history-hero__stat">
                <Eye className="size-3 shrink-0" />
                {formatViewCount(event.viewCount)}
              </span>
            ) : null}
            {mediaCount > 0 ? (
              <span className="uc-history-hero__stat">
                <Images className="size-3 shrink-0" />
                {t("public.history.media_count", { count: mediaCount })}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}