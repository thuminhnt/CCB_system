import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, User, Users } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import {
  EVENT_STATUSES,
  type CommunityEvent,
} from "@/features/admin/community-events/communityEvent.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { CardEmptyState, ContentLoadingState, PortalFullWidthTabFilter } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";
import "@/features/public/events/eventsList.css";

type EventStatusFilter = (typeof EVENT_STATUSES)[number];

const PUBLIC_EVENT_STATUSES = EVENT_STATUSES.filter(
  (status) => status !== "cancelled"
) as EventStatusFilter[];

function excerptText(text: string | null | undefined, maxLength = 120): string {
  if (!text?.trim()) return "";
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength).trimEnd()}…`;
}

export function EventsListPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<CommunityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<EventStatusFilter>("upcoming");
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, statusFilter, items.length]);

  const statusOptions = useMemo(
    () =>
      PUBLIC_EVENT_STATUSES.map((status) => ({
        value: status,
        label: t(`community_events.status.${status}`),
      })),
    [t]
  );

  const eventIds = useMemo(() => items.map((event) => event.id), [items]);
  const covers = useEntityCoverUrls("community_event", eventIds);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadEvents() {
      try {
        const page = await fetchCommunityEvents({
          page: 1,
          pageSize: 30,
          status: statusFilter,
        });
        if (!cancelled) setItems(page.data);
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "public.events.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadEvents();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, t]);

  const eventTypeLabel = (type: string) => {
    const key = `user_home.events.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  return (
    <>
      <PageMeta title={t("public.events.title")} description={t("public.events.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        className="uc-portal--events"
        hideBand
        fullBleedBody
        title={t("public.events.title")}
        description={t("public.events.description")}
      >
        <div className="uc-events-page">
          <PortalFullWidthTabFilter
            value={statusFilter}
            onChange={setStatusFilter}
            options={statusOptions}
            ariaLabel={t("public.events.status_filter_label")}
          />

          <div className="uc-events-page__body" data-reveal>
            {loading ? (
              <ContentLoadingState variant="portal" />
            ) : items.length === 0 ? (
              <CardEmptyState bordered={false} minHeightClass="min-h-48" className="uc-events-empty">
                <span className="uc-events-empty__icon" aria-hidden>
                  <Calendar className="size-6" />
                </span>
                <p className="uc-events-empty__hint">{t("public.events.empty")}</p>
              </CardEmptyState>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((event) => {
                  const descriptionExcerpt = excerptText(event.description);
                  const coverUrl = covers[event.id];
                  return (
                    <Link key={event.id} to={`/events/${event.id}`} className="public-card block" data-reveal>
                      {coverUrl ? (
                        <img
                          src={coverUrl}
                          alt=""
                          loading="lazy"
                          className="mb-3 aspect-video w-full rounded-lg object-cover ring-1 ring-border"
                        />
                      ) : null}
                      <span className="public-card__badge">
                        {eventTypeLabel(event.eventType)}
                      </span>
                      <h2 className="public-card__title mt-3">{event.title}</h2>
                      {descriptionExcerpt ? (
                        <p className="public-card__excerpt">{descriptionExcerpt}</p>
                      ) : null}
                      <ul className="public-card__facts">
                        <li>
                          <Calendar className="size-4" />
                          {formatLocaleDateTime(event.eventDate, locale)}
                        </li>
                        {event.location || event.regionName ? (
                          <li>
                            <MapPin className="size-4" />
                            {[event.location, event.regionName].filter(Boolean).join(" · ")}
                          </li>
                        ) : null}
                        {event.creatorName ? (
                          <li>
                            <User className="size-4" />
                            {event.creatorName}
                          </li>
                        ) : null}
                        <li>
                          <Users className="size-4" />
                          {t("user_home.events.registered", { count: event.currentParticipants })}
                          {event.maxParticipants ? ` / ${event.maxParticipants}` : ""}
                        </li>
                      </ul>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </UserPortalPageShell>
    </>
  );
}
