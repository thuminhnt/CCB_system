import { useEffect, useMemo, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { HistoricalEventsTimeline } from "@/features/user/history/HistoricalEventsTimeline";
import { useHistoryTimeline } from "@/features/user/history/useHistoryTimeline";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { useReveal } from "@/shared/motion/useReveal";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";
import "@/features/user/history/historyPage.css";

export function HistoryPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);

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

  const { events, periods, loading } = useHistoryTimeline({
    loadFailedKey: "user_history.load_failed",
    t,
  });

  const eventIds = useMemo(() => events.map((event) => event.id), [events]);
  const covers = useEntityCoverUrls("historical_event", eventIds);

  useReveal(rootRef, {}, [loading, events.length]);

  const formatViewCount = (count: number) =>
    t("public.history.view_count", {
      count: formatLocaleNumber(count, locale),
    });

  return (
    <>
      <PageMeta title={t("user_history.title")} description={t("user_history.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        className="uc-portal--history"
        fullBleedBody
        eyebrow={t("user_history.eyebrow")}
        title={t("user_history.title")}
        description={t("user_history.description")}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/search">{t("public.search.open_filters")}</Link>
          </Button>
        }
      >
        <HistoricalEventsTimeline
          events={events}
          periods={periods}
          covers={covers}
          loading={loading}
          emptyLabel={t("user_history.empty")}
          loadingLabel={t("common.loading")}
          formatViewCount={formatViewCount}
        />
      </UserPortalPageShell>
    </>
  );
}
