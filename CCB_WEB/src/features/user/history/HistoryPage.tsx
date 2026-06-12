import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar, Eye } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { HistorySearchPanel } from "@/features/user/history/HistorySearchPanel";
import { eventMatchesTag } from "@/features/user/history/historyFilters";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { useReveal } from "@/shared/motion/useReveal";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const HISTORY_PAGE_SIZE = 20;

export function HistoryPage() {
  const { t, locale } = useI18n();
  const [searchParams] = useSearchParams();
  const { featuredEvents, tags, loading: featuredLoading } = useUserSidebarData();
  const [items, setItems] = useState<HistoricalEvent[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, featuredLoading, items.length, featuredEvents.length]);

  const keyword = searchParams.get("keyword") ?? "";
  const periodId = searchParams.get("periodId") ?? undefined;
  const regionId = searchParams.get("regionId") ?? undefined;
  const tagId = searchParams.get("tagId") ?? undefined;
  const slug = searchParams.get("slug") ?? undefined;

  const eventIds = useMemo(() => items.map((event) => event.id), [items]);
  const covers = useEntityCoverUrls("historical_event", eventIds);

  const filterPage = useCallback(
    (data: HistoricalEvent[]) => {
      let filtered = data;
      if (slug) {
        filtered = filtered.filter((e) => e.slug === slug);
      }
      if (tagId) {
        filtered = filtered.filter((e) => eventMatchesTag(e, tagId, tags));
      }
      return filtered;
    },
    [slug, tagId, tags]
  );

  useEffect(() => {
    setPage(1);
  }, [keyword, periodId, regionId, tagId, slug]);

  useEffect(() => {
    let cancelled = false;
    const isFirstPage = page === 1;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    async function loadHistory() {
      try {
        const result = await fetchHistoricalEvents({
          page,
          pageSize: HISTORY_PAGE_SIZE,
          search: keyword || undefined,
          periodId,
          regionId,
          status: "published",
        });
        if (cancelled) return;
        const filtered = filterPage(result.data);
        setTotal(result.total);
        setItems((prev) => (page === 1 ? filtered : [...prev, ...filtered]));
      } catch (e: unknown) {
        if (!cancelled) {
          if (page === 1) setItems([]);
          appToast.error(formatApiError(e, t, "user_history.load_failed"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    }
    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [keyword, periodId, regionId, tagId, slug, page, filterPage, t]);

  const hasMore = page * HISTORY_PAGE_SIZE < total;

  return (
    <>
      <PageMeta title={t("user_history.title")} description={t("user_history.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("user_history.eyebrow")}
        title={t("user_history.title")}
        description={t("user_history.description")}
      >
        <section className="uc-portal__section" data-reveal>
          <HistorySearchPanel />
        </section>

        <section className="uc-portal__section" data-reveal>
          <div className="uc-portal__section-head">
            <h2 className="uc-portal__section-kicker">{t("user_sidebar.featured_section")}</h2>
          </div>
          {featuredLoading ? (
            <div className="uc-portal-empty">{t("common.loading")}</div>
          ) : featuredEvents.length === 0 ? (
            <div className="uc-portal-empty">{t("user_sidebar.no_events")}</div>
          ) : (
            <div className="uc-portal-featured">
              {featuredEvents.map((event) => (
                <Link
                  key={event.id}
                  to={`/history/${encodeURIComponent(event.slug)}`}
                  className="uc-portal-featured__card"
                >
                  <span className="uc-portal-featured__year">{event.year}</span>
                  <p className="uc-portal-featured__title">{event.title}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="uc-portal__section" data-reveal>
          <div className="uc-portal__section-head">
            <h2 className="uc-portal__section-kicker">{t("user_history.results_title")}</h2>
          </div>
          {loading ? (
            <div className="uc-portal-empty">{t("common.loading")}</div>
          ) : items.length === 0 ? (
            <div className="uc-portal-empty">{t("user_history.empty")}</div>
          ) : (
            <>
              <ul className="uc-portal-timeline">
                {items.map((event) => {
                  const yearLabel =
                    event.yearEnd && event.yearEnd !== event.yearStart
                      ? `${event.yearStart}–${event.yearEnd}`
                      : event.yearStart;

                  return (
                    <li key={event.id} className="uc-portal-timeline__item" data-reveal>
                      <div className="uc-portal-timeline__rail">
                        <span className="uc-portal-timeline__year">{yearLabel}</span>
                      </div>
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
                                  {t("public.history.view_count", {
                                    count: formatLocaleNumber(event.viewCount, locale),
                                  })}
                                </span>
                              ) : null}
                            </div>
                            <Link
                              to={`/history/${event.slug}`}
                              className="uc-portal-timeline__card-title"
                            >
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
                              coverUrl={covers[event.id]}
                              fallbackIcon={Calendar}
                              className="uc-portal-split-cover"
                              imageClassName="uc-portal-split-cover"
                            />
                          </Link>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
              {hasMore ? (
                <div className="uc-portal-load-more">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loadingMore}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    {loadingMore ? (
                      <>
                        <Spinner data-icon="inline-start" />
                        {t("common.loading")}
                      </>
                    ) : (
                      t("user_history.load_more")
                    )}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </UserPortalPageShell>
    </>
  );
}
