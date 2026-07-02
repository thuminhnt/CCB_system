import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Calendar, MapPin, User, Users } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import {
  cancelCommunityEventRegistration,
  fetchCommunityEventById,
  fetchCommunityEvents,
  fetchMyCommunityEventRegistration,
  registerForCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import { isVeteranOnlyEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  pickGalleryImageUrls,
  pickHeroImageUrl,
  UserPortalDetailEmpty,
  UserPortalDetailGallery,
  UserPortalDetailHero,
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
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { getAccessToken, hasRole } from "@/lib/authStorage";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

type EventDetailFactsProps = {
  event: CommunityEvent;
  eventTypeLabel: string;
  locationLine: string;
  locale: string;
  t: ReturnType<typeof useI18n>["t"];
};

function EventDetailFacts({
  event,
  eventTypeLabel,
  locationLine,
  locale,
  t,
}: EventDetailFactsProps) {
  const participantsLabel = event.maxParticipants
    ? t("user_home.events.participants_with_max", {
        current: event.currentParticipants,
        max: event.maxParticipants,
      })
    : t("user_home.events.registered", { count: event.currentParticipants });

  return (
    <dl className="uc-event-facts" data-reveal>
      <div className="uc-event-facts__item">
        <dt>
          <Calendar className="size-3.5" strokeWidth={1.75} />
          {t("community_events.fields.event_date")}
        </dt>
        <dd>{formatLocaleDateTime(event.eventDate, locale)}</dd>
      </div>
      {locationLine ? (
        <div className="uc-event-facts__item">
          <dt>
            <MapPin className="size-3.5" strokeWidth={1.75} />
            {t("community_events.fields.location")}
          </dt>
          <dd>{locationLine}</dd>
        </div>
      ) : null}
      <div className="uc-event-facts__item">
        <dt>
          <Users className="size-3.5" strokeWidth={1.75} />
          {t("public.events.capacity_label")}
        </dt>
        <dd>{participantsLabel}</dd>
      </div>
      <div className="uc-event-facts__item">
        <dt>
          <User className="size-3.5" strokeWidth={1.75} />
          {t("public.events.field_organizer")}
        </dt>
        <dd>{event.creatorName || eventTypeLabel}</dd>
      </div>
    </dl>
  );
}

type EventDetailAsideProps = {
  event: CommunityEvent;
  eventTypeLabel: string;
  capacityPercent: number | null;
  isRegistered: boolean;
  acting: boolean;
  onRegister: () => void;
  onCancel: () => void;
  t: ReturnType<typeof useI18n>["t"];
};

function EventDetailAside({
  event,
  eventTypeLabel,
  capacityPercent,
  isRegistered,
  acting,
  onRegister,
  onCancel,
  t,
}: EventDetailAsideProps) {
  const showRegistration = event.status === "upcoming";

  return (
    <aside className="uc-event-aside" data-reveal>
      <div className="uc-event-aside__status">
        <span className="uc-event-aside__type">{eventTypeLabel}</span>
        <span className="uc-event-aside__badge">
          {t(`community_events.status.${event.status}`)}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <ShareButton title={event.title} text={event.description ?? undefined} />
        <BookmarkButton
          type="event"
          id={event.id}
          title={event.title}
          path={`/events/${event.id}`}
          meta={{ status: event.status }}
        />
      </div>

      {event.maxParticipants ? (
        <div className="uc-event-aside__capacity">
          <div className="uc-event-aside__capacity-head">
            <span>{t("public.events.capacity_label")}</span>
            <span>
              {t("user_home.events.participants_with_max", {
                current: event.currentParticipants,
                max: event.maxParticipants,
              })}
            </span>
          </div>
          <div className="uc-event-aside__capacity-bar">
            <div
              className="uc-event-aside__capacity-fill"
              style={{ width: `${capacityPercent ?? 0}%` }}
            />
          </div>
        </div>
      ) : null}

      {showRegistration ? (
        <div className="uc-event-aside__actions">
          <p className="uc-event-aside__audience">
            {isVeteranOnlyEvent(event)
              ? t("public.events.audience_veteran_only")
              : t("public.events.audience_open")}
          </p>
          {isRegistered ? (
            <>
              <Badge variant="secondary" className="w-fit bg-success/15 text-success">
                {t("public.events.registered_badge")}
              </Badge>
              <Button
                type="button"
                variant="outline"
                disabled={acting}
                onClick={onCancel}
                className="w-full"
              >
                {acting && <Spinner data-icon="inline-start" />}
                {acting ? t("common.loading") : t("public.events.cancel_register")}
              </Button>
            </>
          ) : (
            <Button type="button" disabled={acting} onClick={onRegister} className="w-full">
              {acting && <Spinner data-icon="inline-start" />}
              {acting ? t("common.loading") : t("user_home.events.register")}
            </Button>
          )}
        </div>
      ) : null}
    </aside>
  );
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

        if (getAccessToken()) {
          try {
            const registered = await fetchMyCommunityEventRegistration(id);
            if (!cancelled) setIsRegistered(registered);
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
    if (isVeteranOnlyEvent(event) && !hasRole("veteran") && !hasRole("admin")) {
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

  const capacityPercent =
    event?.maxParticipants && event.maxParticipants > 0
      ? Math.min(100, Math.round((event.currentParticipants / event.maxParticipants) * 100))
      : null;

  const typeLabel = event ? eventTypeLabel(event.eventType) : "";

  return (
    <>
      <PageMeta
        title={event?.title ?? t("public.events.not_found")}
        description={event?.description ?? undefined}
        image={resolveMediaUrl(heroUrl) ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <ContentLoadingState variant="detail" />
        ) : notFound || !event ? (
          <UserPortalDetailEmpty
            title={t("public.events.not_found")}
            backTo="/events"
            backLabel={t("public.events.back_list")}
          />
        ) : (
          <>
            <UserPortalDetailHero
              size="compact"
              backTo="/events"
              backLabel={t("public.events.back_list")}
              eyebrow={typeLabel}
              title={event.title}
              coverUrl={heroUrl}
              fallbackIcon={Calendar}
            />

            <section className="uc-event-sheet" aria-label={t("public.events.detail_about")}>
              <EventDetailFacts
                event={event}
                eventTypeLabel={typeLabel}
                locationLine={locationLine}
                locale={locale}
                t={t}
              />

              <div className="uc-event-sheet__grid">
                <div className="uc-event-sheet__main">
                  <header className="uc-event-sheet__head" data-reveal>
                    <p className="uc-event-sheet__kicker">{t("public.events.eyebrow")}</p>
                    <h2 className="uc-event-sheet__title">{t("public.events.detail_about")}</h2>
                  </header>

                  {event.description?.trim() ? (
                    <article className="uc-event-prose" data-reveal>
                      {event.description}
                    </article>
                  ) : (
                    <p className="uc-event-prose uc-event-prose--empty" data-reveal>
                      {t("public.events.no_description")}
                    </p>
                  )}

                  {galleryUrls.length > 0 ? (
                    <UserPortalDetailGallery imageUrls={galleryUrls} />
                  ) : null}
                </div>

                <EventDetailAside
                  event={event}
                  eventTypeLabel={typeLabel}
                  capacityPercent={capacityPercent}
                  isRegistered={isRegistered}
                  acting={acting}
                  onRegister={() => void handleRegister()}
                  onCancel={() => void handleCancelRegistration()}
                  t={t}
                />
              </div>
            </section>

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
