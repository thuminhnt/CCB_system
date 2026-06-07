import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, MapPin, ChevronRight } from "lucide-react";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchHistoricalEventBySlug } from "@/features/admin/historical-events/historicalEventsService";
import { fetchHistoricalFiguresByEvent } from "@/features/admin/historical-figures/historicalFiguresService";
import { fetchRelatedHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/_shared/publicPages.css";

export function HistoricalEventPublicPage() {
  const { slug = "" } = useParams();
  const { t } = useI18n();
  const [event, setEvent] = useState<HistoricalEvent | null>(null);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [related, setRelated] = useState<HistoricalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    void fetchHistoricalEventBySlug(slug)
      .then(async (data) => {
        if (cancelled) return;
        if (data.status !== "published") {
          setNotFound(true);
          setEvent(null);
          return;
        }
        setEvent(data);
        const [figs, rel] = await Promise.all([
          fetchHistoricalFiguresByEvent(data.id),
          fetchRelatedHistoricalEvents(data.id),
        ]);
        if (!cancelled) {
          setFigures(figs);
          setRelated(rel.filter((r) => r.id !== data.id && r.status === "published"));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true);
          setEvent(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const yearLabel =
    event &&
    `${event.yearStart}${event.yearEnd && event.yearEnd !== event.yearStart ? ` — ${event.yearEnd}` : ""}`;

  return (
    <PublicLayout>
      <PageMeta
        title={event?.title ?? t("public.history.not_found")}
        description={event?.overview ?? undefined}
      />
      <div className="public-page">
        {loading ? (
          <p className="public-empty">{t("common.loading")}</p>
        ) : notFound || !event ? (
          <div className="public-page__header">
            <h1 className="public-page__title">{t("public.history.not_found")}</h1>
            <Link to="/" className="mt-4 inline-block text-brand-red hover:underline">
              {t("public.back_home")}
            </Link>
          </div>
        ) : (
          <>
            <section className="relative overflow-hidden bg-gradient-to-r from-brand-maroon/95 via-brand-maroon/80 to-brand-maroon/40">
              <div className="container-ccb relative px-6 py-16 lg:py-20">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/20 px-4 py-1.5 text-sm text-brand-gold">
                  {event.periodName ?? t("public.history.eyebrow")}
                </span>
                <h1 className="font-display mt-6 max-w-3xl text-4xl font-bold leading-tight text-brand-cream sm:text-5xl">
                  {event.title}
                </h1>
                {event.overview ? (
                  <p className="mt-4 max-w-2xl text-brand-cream/85">{event.overview}</p>
                ) : null}
                <div className="mt-6 flex flex-wrap gap-6 text-sm text-brand-cream">
                  {yearLabel ? (
                    <span className="flex items-center gap-2">
                      <Calendar className="size-4 text-brand-gold" />
                      {yearLabel}
                    </span>
                  ) : null}
                  {event.regionName ? (
                    <span className="flex items-center gap-2">
                      <MapPin className="size-4 text-brand-gold" />
                      {event.regionName}
                    </span>
                  ) : null}
                </div>
                {event.tags.length > 0 ? (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-brand-gold/30 bg-brand-cream/10 px-3 py-1 text-xs text-brand-cream"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </section>

            <div className="public-page__body max-w-4xl space-y-10">
              {event.historicalContext ? (
                <section className="public-card">
                  <h2 className="font-display text-2xl font-bold text-brand-red-dark">
                    {t("public.history.context")}
                  </h2>
                  <div className="public-prose mt-4 whitespace-pre-wrap">
                    {event.historicalContext}
                  </div>
                </section>
              ) : null}

              {event.keyDevelopments ? (
                <section className="public-card">
                  <h2 className="font-display text-2xl font-bold text-brand-red-dark">
                    {t("public.history.developments")}
                  </h2>
                  <div className="public-prose mt-4 whitespace-pre-wrap">
                    {event.keyDevelopments}
                  </div>
                </section>
              ) : null}

              {figures.length > 0 ? (
                <section>
                  <h2 className="font-display text-2xl font-bold text-brand-red-dark">
                    {t("public.history.figures")}
                  </h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {figures.map((fig) => (
                      <div key={fig.id} className="public-card">
                        <p className="public-card__title">{fig.name}</p>
                        {fig.roleInEvent ? (
                          <p className="public-card__meta">{fig.roleInEvent}</p>
                        ) : null}
                        {fig.biography ? (
                          <p className="public-card__excerpt">{fig.biography}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {related.length > 0 ? (
                <section>
                  <h2 className="font-display text-2xl font-bold text-brand-red-dark">
                    {t("public.history.related")}
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/history/${item.slug}`}
                          className="public-card flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="public-card__title">{item.title}</p>
                            <p className="public-card__meta">{item.yearStart}</p>
                          </div>
                          <ChevronRight className="size-5 shrink-0 text-brand-red" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}
