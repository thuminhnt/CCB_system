import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Calendar, MapPin, User, Users } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import {
  cancelCommunityEventRegistration,
  fetchCommunityEventById,
  fetchCommunityEvents,
  registerForCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  pickGalleryImageUrls,
  pickHeroImageUrl,
  UserPortalDetailBody,
  UserPortalDetailEmpty,
  UserPortalDetailGallery,
  UserPortalDetailHero,
  UserPortalDetailHeroMetaItem,
  UserPortalDetailPanel,
  UserPortalDetailProse,
  UserPortalDetailRelated,
  UserPortalDetailRoot,
  UserPortalDetailSection,
} from "@/features/user/_shared/portal/UserPortalDetail";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { useReveal } from "@/shared/motion/useReveal";
import {
  fetchMyVeteranProfile,
  fetchVeteranParticipation,
} from "@/features/admin/veterans/veteransService";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getAccessToken, hasRole } from "@/lib/authStorage";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

function excerptText(text: string | null | undefined, maxLength = 220): string | undefined {
  if (!text?.trim()) return undefined;
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trimEnd()}…`;
}

export function EventDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { t, locale } = useI18n();
  const [event, setEvent] = useState<CommunityEvent | null>(null);
  const [related, setRelated] = useState<CommunityEvent[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.85, stagger: 0.07 }, [loading, event?.id, related.length]);

  const relatedIds = useMemo(() => related.map((item) => item.id), [related]);
  const relatedCovers = useEntityCoverUrls("community_event", relatedIds);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    const load = async () => {
      try {
        const [data, media] = await Promise.all([
          fetchCommunityEventById(id),
          fetchMediaFiles({ entityType: "community_event", entityId: id }),
        ]);
        if (cancelled) return;
        setEvent(data);
        setMediaFiles(media);

        const relatedPage = await fetchCommunityEvents({
          page: 1,
          pageSize: 8,
          status: data.status === "cancelled" ? undefined : data.status,
        });
        if (!cancelled) {
          setRelated(relatedPage.data.filter((row) => row.id !== data.id && row.status !== "cancelled"));
        }

        if (getAccessToken() && hasRole("veteran")) {
          try {
            const profile = await fetchMyVeteranProfile();
            const participation = await fetchVeteranParticipation(profile.id);
            if (!cancelled) {
              setIsRegistered(
                participation.some((row) => row.eventId === id && row.status !== "cancelled")
              );
            }
          } catch {
            if (!cancelled) setIsRegistered(false);
          }
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRegister = async () => {
    if (!event) return;
    if (!getAccessToken()) {
      navigate("/login", { state: { from: `/events/${event.id}` } });
      return;
    }
    if (!hasRole("veteran") && !hasRole("admin")) {
      appToast.error(t("user_home.events.register_requires_veteran"));
      return;
    }
    setActing(true);
    try {
      await registerForCommunityEvent(event.id);
      appToast.success(t("user_home.events.register_success"));
      const refreshed = await fetchCommunityEventById(event.id);
      setEvent(refreshed);
      setIsRegistered(true);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "user_home.events.register_failed"));
    } finally {
      setActing(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!event) return;
    setActing(true);
    try {
      await cancelCommunityEventRegistration(event.id);
      appToast.success(t("public.events.cancel_success"));
      const refreshed = await fetchCommunityEventById(event.id);
      setEvent(refreshed);
      setIsRegistered(false);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.events.cancel_failed"));
    } finally {
      setActing(false);
    }
  };

  const eventTypeLabel = (type: string) => {
    const key = `user_home.events.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const heroUrl = pickHeroImageUrl(mediaFiles);
  const galleryUrls = pickGalleryImageUrls(mediaFiles);
  const locationLine = event
    ? [event.location, event.regionName].filter(Boolean).join(" · ")
    : "";

  const canManageRegistration =
    event?.status === "upcoming" &&
    getAccessToken() &&
    (hasRole("veteran") || hasRole("admin"));

  const capacityPercent =
    event?.maxParticipants && event.maxParticipants > 0
      ? Math.min(100, Math.round((event.currentParticipants / event.maxParticipants) * 100))
      : null;

  return (
    <>
      <PageMeta
        title={event?.title ?? t("public.events.not_found")}
        description={event?.description ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <div className="uc-detail-empty">
            <p>{t("common.loading")}</p>
          </div>
        ) : notFound || !event ? (
          <UserPortalDetailEmpty
            title={t("public.events.not_found")}
            backTo="/events"
            backLabel={t("public.events.back_list")}
          />
        ) : (
          <>
            <UserPortalDetailHero
              backTo="/events"
              backLabel={t("public.events.back_list")}
              eyebrow={eventTypeLabel(event.eventType)}
              title={event.title}
              lead={excerptText(event.description)}
              coverUrl={heroUrl}
              fallbackIcon={Calendar}
              tags={[t(`community_events.status.${event.status}`)]}
              meta={
                <>
                  <UserPortalDetailHeroMetaItem icon={Calendar}>
                    {formatLocaleDateTime(event.eventDate, locale)}
                  </UserPortalDetailHeroMetaItem>
                  {locationLine ? (
                    <UserPortalDetailHeroMetaItem icon={MapPin}>
                      {locationLine}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  <UserPortalDetailHeroMetaItem icon={Users}>
                    {event.maxParticipants
                      ? t("user_home.events.participants_with_max", {
                          current: event.currentParticipants,
                          max: event.maxParticipants,
                        })
                      : t("user_home.events.registered", {
                          count: event.currentParticipants,
                        })}
                  </UserPortalDetailHeroMetaItem>
                  {event.creatorName ? (
                    <UserPortalDetailHeroMetaItem icon={User}>
                      {t("public.events.organizer", { name: event.creatorName })}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                </>
              }
            />

            <UserPortalDetailBody
              main={
                event.description ? (
                  <UserPortalDetailSection
                    kicker={t("public.events.eyebrow")}
                    title={t("public.events.detail_about")}
                  >
                    <UserPortalDetailProse>{event.description}</UserPortalDetailProse>
                    <UserPortalDetailGallery imageUrls={galleryUrls} />
                  </UserPortalDetailSection>
                ) : (
                  <UserPortalDetailGallery imageUrls={galleryUrls} />
                )
              }
              aside={
                <div className="uc-detail-aside-stack">
                  <UserPortalDetailPanel title={t("public.events.sidebar_meta")}>
                    <div className="uc-detail-panel__links">
                      <div>
                        <p>{t("community_events.fields.event_type")}</p>
                        <span>{eventTypeLabel(event.eventType)}</span>
                      </div>
                      <div>
                        <p>{t("community_events.fields.status")}</p>
                        <span>{t(`community_events.status.${event.status}`)}</span>
                      </div>
                      <div>
                        <p>{t("community_events.fields.event_date")}</p>
                        <span>{formatLocaleDateTime(event.eventDate, locale)}</span>
                      </div>
                      {locationLine ? (
                        <div>
                          <p>{t("community_events.fields.location")}</p>
                          <span>{locationLine}</span>
                        </div>
                      ) : null}
                      {event.creatorName ? (
                        <div>
                          <p>{t("public.events.field_organizer")}</p>
                          <span>{event.creatorName}</span>
                        </div>
                      ) : null}
                    </div>

                    {event.maxParticipants ? (
                      <div className="uc-detail-event-capacity">
                        <div className="uc-detail-event-capacity__label">
                          <span>{t("public.events.capacity_label")}</span>
                          <span>
                            {t("user_home.events.participants_with_max", {
                              current: event.currentParticipants,
                              max: event.maxParticipants,
                            })}
                          </span>
                        </div>
                        <div className="uc-detail-event-capacity__bar">
                          <div
                            className="uc-detail-event-capacity__fill"
                            style={{ width: `${capacityPercent ?? 0}%` }}
                          />
                        </div>
                      </div>
                    ) : null}
                  </UserPortalDetailPanel>

                  {canManageRegistration ? (
                    <UserPortalDetailPanel title={t("public.events.sidebar_register")}>
                      <div className="uc-detail-event-actions">
                        {isRegistered ? (
                          <>
                            <Badge variant="secondary" className="w-fit bg-success/15 text-success">
                              {t("public.events.registered_badge")}
                            </Badge>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={acting}
                              onClick={() => void handleCancelRegistration()}
                              className="w-full"
                            >
                              {acting && <Spinner data-icon="inline-start" />}
                              {acting ? t("common.loading") : t("public.events.cancel_register")}
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            disabled={acting}
                            onClick={() => void handleRegister()}
                            className="w-full"
                          >
                            {acting && <Spinner data-icon="inline-start" />}
                            {acting ? t("common.loading") : t("user_home.events.register")}
                          </Button>
                        )}
                      </div>
                    </UserPortalDetailPanel>
                  ) : null}
                </div>
              }
            />

            <UserPortalDetailRelated
              title={t("public.events.related")}
              items={related.map((item) => ({
                id: item.id,
                to: `/events/${item.id}`,
                title: item.title,
                meta: formatLocaleDateTime(item.eventDate, locale),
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
