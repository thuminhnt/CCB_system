import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { HistoricalEventsTimeline } from "@/features/user/history/HistoricalEventsTimeline";
import { useHistoryTimeline } from "@/features/user/history/useHistoryTimeline";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";
import "@/features/user/history/historyPage.css";

const HISTORICAL_EVENT_ENTITY = "historical_event";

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

  const [mediaByEventId, setMediaByEventId] = useState<Record<string, MediaFile[]>>({});
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const files = await fetchMediaFiles();
        if (cancelled) return;
        const map: Record<string, MediaFile[]> = {};
        for (const file of files) {
          if (file.entityType === HISTORICAL_EVENT_ENTITY && file.entityId) {
            const bucket = map[file.entityId] ?? [];
            bucket.push(file);
            map[file.entityId] = bucket;
          }
        }
        setMediaByEventId(map);
      } catch {
        if (!cancelled) setMediaByEventId({});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
        revealBand={false}
        eyebrow={t("user_history.eyebrow")}
        title={t("user_history.title")}
      >
        <HistoricalEventsTimeline
          events={events}
          periods={periods}
          covers={covers}
          mediaByEventId={mediaByEventId}
          loading={loading}
          emptyLabel={t("user_history.empty")}
          loadingLabel={t("common.loading")}
          formatViewCount={formatViewCount}
        />
      </UserPortalPageShell>
    </>
  );
}
