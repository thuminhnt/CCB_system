import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Calendar, Eye, MapPin } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { HistoricalEventNarrative } from "@/features/public/history/HistoricalEventNarrative";
import { HistoricalEventResources } from "@/features/public/history/HistoricalEventResources";
import {
  fetchHistoricalEventBySlug,
  fetchRelatedHistoricalEvents,
  recordHistoricalEventView,
} from "@/features/admin/historical-events/historicalEventsService";
import { fetchHistoricalFiguresByEvent } from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import {
  pickHeroImageUrl,
  UserPortalDetailBody,
  UserPortalDetailEmpty,
  UserPortalDetailHero,
  UserPortalDetailHeroMetaItem,
  UserPortalDetailPanel,
  UserPortalDetailRelated,
  UserPortalDetailRoot,
} from "@/features/user/_shared/portal/UserPortalDetail";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { ShareButton } from "@/shared/social/ShareButton";
import { BookmarkButton } from "@/shared/social/BookmarkButton";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { recordViewOnce, viewSessionKey } from "@/shared/analytics/recordViewOnce";

export function HistoricalEventPublicPage() {
  const { slug = "" } = useParams();
  const { t, locale } = useI18n();
  const [event, setEvent] = useState<HistoricalEvent | null>(null);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [related, setRelated] = useState<HistoricalEvent[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.85, stagger: 0.07 }, [
    loading,
    event?.id,
    figures.length,
    related.length,
  ]);

  const relatedIds = useMemo(() => related.map((item) => item.id), [related]);
  const relatedCovers = useEntityCoverUrls("historical_event", relatedIds);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    async function loadEvent() {
      try {
        const data = await fetchHistoricalEventBySlug(slug);
        if (cancelled) return;
        if (data.status !== "published") {
          setNotFound(true);
          setEvent(null);
          return;
        }
        setEvent(data);

        void recordViewOnce(viewSessionKey("historical-event", slug), () =>
          recordHistoricalEventView(slug)
        ).then((viewCount) => {
          if (!cancelled && viewCount != null) {
            setEvent((prev) => (prev ? { ...prev, viewCount } : prev));
          }
        });

        const [figs, rel, media] = await Promise.all([
          fetchHistoricalFiguresByEvent(data.id),
          fetchRelatedHistoricalEvents(data.id),
          fetchMediaFiles({ entityType: "historical_event", entityId: data.id }),
        ]);
        if (!cancelled) {
          setFigures(figs);
          setRelated(rel.filter((r) => r.id !== data.id && r.status === "published"));
          setMediaFiles(media);
        }
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setEvent(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadEvent();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const yearLabel =
    event &&
    `${event.yearStart}${event.yearEnd && event.yearEnd !== event.yearStart ? ` — ${event.yearEnd}` : ""}`;

  const heroUrl = pickHeroImageUrl(mediaFiles);

  return (
    <>
      <PageMeta
        title={event?.title ?? t("public.history.not_found")}
        description={event?.overview ?? undefined}
        image={resolveMediaUrl(heroUrl) ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <ContentLoadingState variant="detail" />
        ) : notFound || !event ? (
          <UserPortalDetailEmpty
            title={t("public.history.not_found")}
            backTo="/history"
            backLabel={t("public.history.back_list")}
          />
        ) : (
          <>
            <UserPortalDetailHero
              backTo="/history"
              backLabel={t("public.history.back_list")}
              eyebrow={event.periodName ?? t("public.history.eyebrow")}
              title={event.title}
              lead={event.overview ?? undefined}
              coverUrl={heroUrl}
              fallbackIcon={Calendar}
              tags={event.tags}
              meta={
                <>
                  {yearLabel ? (
                    <UserPortalDetailHeroMetaItem icon={Calendar}>
                      {yearLabel}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {event.regionName ? (
                    <UserPortalDetailHeroMetaItem icon={MapPin}>
                      {event.regionName}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {event.viewCount > 0 ? (
                    <UserPortalDetailHeroMetaItem icon={Eye}>
                      {t("public.history.view_count", {
                        count: formatLocaleNumber(event.viewCount, locale),
                      })}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                </>
              }
            />

            <UserPortalDetailBody
              main={
                <>
                  <HistoricalEventNarrative
                    t={t}
                    historicalContext={event.historicalContext}
                    keyDevelopments={event.keyDevelopments}
                    galleryUrls={[]}
                    figures={figures}
                  />
                  <HistoricalEventResources
                    media={mediaFiles}
                    eventId={event.id}
                    eventTitle={event.title}
                  />
                </>
              }
              aside={
                <UserPortalDetailPanel title={t("public.history.sidebar_meta")}>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <ShareButton title={event.title} text={event.overview ?? undefined} />
                    <BookmarkButton
                      type="history"
                      id={event.slug}
                      title={event.title}
                      path={`/history/${event.slug}`}
                      meta={{
                        ...(event.periodId ? { periodId: event.periodId } : {}),
                        ...(event.regionId ? { regionId: event.regionId } : {}),
                        ...(event.tags.length > 0 ? { tags: event.tags.join(",") } : {}),
                      }}
                    />
                  </div>
                  {yearLabel ? <p className="uc-detail-panel__year">{yearLabel}</p> : null}
                  <div className="uc-detail-panel__links">
                    {event.periodName ? (
                      <div>
                        <p>{t("user_sidebar.period_label")}</p>
                        <span>{event.periodName}</span>
                      </div>
                    ) : null}
                    {event.regionName ? (
                      <div>
                        <p>{t("user_history.filter_region")}</p>
                        <span>{event.regionName}</span>
                      </div>
                    ) : null}
                  </div>
                  {event.tags.length > 0 ? (
                    <div className="uc-detail-panel__tags">
                      {event.tags.map((tag) => (
                        <span key={tag} className="uc-detail-panel__tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </UserPortalDetailPanel>
              }
            />

            <UserPortalDetailRelated
              title={t("public.history.related")}
              items={related.map((item) => ({
                id: item.id,
                to: `/history/${item.slug}`,
                title: item.title,
                meta: String(item.yearStart),
                coverUrl: relatedCovers[item.id],
                fallbackIcon: Calendar,
              }))}
            />
          </>
        )}
      </UserPortalDetailRoot>
    </>
  );
}

