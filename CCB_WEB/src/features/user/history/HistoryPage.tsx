import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { HistorySearchPanel } from "@/features/user/history/HistorySearchPanel";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

export function HistoryPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const { featuredEvents, loading: featuredLoading } = useUserSidebarData();
  const [items, setItems] = useState<HistoricalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, featuredLoading, items.length, featuredEvents.length]);

  const keyword = searchParams.get("keyword") ?? "";
  const periodId = searchParams.get("periodId") ?? undefined;
  const tagId = searchParams.get("tagId") ?? undefined;
  const slug = searchParams.get("slug") ?? undefined;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadHistory() {
      try {
        const page = await fetchHistoricalEvents({
          page: 1,
          pageSize: 50,
          search: keyword || undefined,
          periodId,
          status: "published",
        });
        if (cancelled) return;
        let filtered = page.data;
        if (slug) {
          filtered = filtered.filter((e) => e.slug === slug);
        }
        if (tagId) {
          filtered = filtered.filter((e) =>
            e.tags.some((tag) => tag.toLowerCase().includes(tagId.toLowerCase()))
          );
        }
        setItems(filtered);
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "user_history.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [keyword, periodId, tagId, slug, t]);

  return (
    <>
      <PageMeta title={t("user_history.title")} description={t("user_history.description")} />
      <div className="public-page" ref={rootRef}>
        <div className="public-page__header" data-reveal>
          <p className="public-page__eyebrow">{t("user_history.eyebrow")}</p>
          <h1 className="public-page__title">{t("user_history.title")}</h1>
          <p className="public-page__desc">{t("user_history.description")}</p>
        </div>

        <div className="public-page__body max-w-3xl space-y-8">
          <div data-reveal>
            <HistorySearchPanel />
          </div>

          <section data-reveal>
            <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">
              {t("user_sidebar.featured_section")}
            </h2>
            <div className="mt-3 space-y-2">
              {featuredLoading ? (
                <p className="public-empty">{t("common.loading")}</p>
              ) : featuredEvents.length === 0 ? (
                <p className="public-empty">{t("user_sidebar.no_events")}</p>
              ) : (
                featuredEvents.map((event) => (
                  <Link
                    key={event.id}
                    to={`/history/${encodeURIComponent(event.slug)}`}
                    className="public-card flex items-start gap-3 !py-3"
                  >
                    <Calendar className="mt-0.5 size-4 shrink-0 text-brand-gold" strokeWidth={1.75} />
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-wide text-brand-gold">
                        {event.year}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-brand-red-dark">{event.title}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>

          <section data-reveal>
            <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">
              {t("user_history.results_title")}
            </h2>
            {loading ? (
              <p className="mt-4 public-empty">{t("common.loading")}</p>
            ) : items.length === 0 ? (
              <p className="mt-4 public-empty">{t("user_history.empty")}</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {items.map((event) => (
                  <li key={event.id} className="public-card" data-reveal>
                    <p className="text-xs font-medium uppercase tracking-wide text-brand-teal">
                      {event.yearStart}
                      {event.yearEnd && event.yearEnd !== event.yearStart
                        ? ` — ${event.yearEnd}`
                        : ""}
                    </p>
                    <Link
                      to={`/history/${event.slug}`}
                      className="mt-1 block font-display text-lg font-bold text-brand-red-dark hover:text-brand-teal"
                    >
                      {event.title}
                    </Link>
                    {event.overview ? (
                      <p className="public-card__excerpt">{event.overview}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
