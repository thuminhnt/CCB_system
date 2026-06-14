import { useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { HistoricalEventsTimeline } from "@/features/user/history/HistoricalEventsTimeline";
import { useHistoricalEventsList } from "@/features/user/history/useHistoricalEventsList";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { useReveal } from "@/shared/motion/useReveal";
import { ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";

export function HistoryPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { featuredEvents, tags, loading: featuredLoading } = useUserSidebarData();
  const rootRef = useRef<HTMLDivElement>(null);

  const slug = searchParams.get("slug") ?? undefined;
  const legacyKeyword = searchParams.get("keyword");
  const legacyPeriodId = searchParams.get("periodId");
  const legacyRegionId = searchParams.get("regionId");
  const legacyTagId = searchParams.get("tagId");

  useEffect(() => {
    if (!legacyKeyword && !legacyPeriodId && !legacyRegionId && !legacyTagId) return;
    const params = new URLSearchParams();
    if (legacyKeyword) params.set("q", legacyKeyword);
    if (legacyPeriodId) params.set("periodId", legacyPeriodId);
    if (legacyRegionId) params.set("regionId", legacyRegionId);
    if (legacyTagId) params.set("tagId", legacyTagId);
    navigate(`/search?${params.toString()}`, { replace: true });
  }, [legacyKeyword, legacyPeriodId, legacyRegionId, legacyTagId, navigate]);

  const historyList = useHistoricalEventsList({
    slug,
    tags,
    enabled: true,
    loadFailedKey: "user_history.load_failed",
    t,
  });

  const eventIds = useMemo(() => historyList.items.map((event) => event.id), [historyList.items]);
  const covers = useEntityCoverUrls("historical_event", eventIds);

  useReveal(rootRef, {}, [historyList.loading, featuredLoading, historyList.items.length, featuredEvents.length]);

  const formatViewCount = (count: number) =>
    t("public.history.view_count", {
      count: formatLocaleNumber(count, locale),
    });

  return (
    <>
      <PageMeta title={t("user_history.title")} description={t("user_history.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("user_history.eyebrow")}
        title={t("user_history.title")}
        description={t("user_history.description")}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/search">{t("public.search.open_filters")}</Link>
          </Button>
        }
      >
        <section className="uc-portal__section" data-reveal>
          <div className="uc-portal__section-head">
            <h2 className="uc-portal__section-kicker">{t("user_sidebar.featured_section")}</h2>
          </div>
          {featuredLoading ? (
            <ContentLoadingState variant="portal" />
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
          <HistoricalEventsTimeline
            items={historyList.items}
            covers={covers}
            loading={historyList.loading}
            loadingMore={historyList.loadingMore}
            hasMore={historyList.hasMore}
            emptyLabel={t("user_history.empty")}
            loadingLabel={t("common.loading")}
            loadMoreLabel={t("user_history.load_more")}
            formatViewCount={formatViewCount}
            onLoadMore={historyList.loadMore}
          />
        </section>
      </UserPortalPageShell>
    </>
  );
}
