import { Calendar, Star } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { useI18n } from "@/i18n/I18nProvider";

type LibraryEventHeroProps = {
  event: HistoricalEvent;
  yearLabel: string;
  coverUrl: string | null;
};

export function LibraryEventHero({ event, yearLabel, coverUrl }: LibraryEventHeroProps) {
  const { t } = useI18n();

  return (
    <section
      className="uc-lib-hero"
      style={
        coverUrl
          ? { backgroundImage: `url(${coverUrl})` }
          : undefined
      }
    >
      <div className="uc-lib-hero__overlay" aria-hidden />
      <div className="uc-lib-hero__content" data-reveal>
        <div className="uc-lib-hero__badges">
          <span className="uc-lib-hero__badge">
            <Calendar className="size-3" strokeWidth={1.75} />
            {yearLabel}
          </span>
          <span className="uc-lib-hero__badge">
            <Star className="size-3" strokeWidth={1.75} />
            {t("user_library.landmark_badge")}
          </span>
        </div>
        <h2 className="uc-lib-hero__title">{event.title}</h2>
        {event.overview ? (
          <p className="uc-lib-hero__lead">{event.overview}</p>
        ) : null}
      </div>
    </section>
  );
}
