import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import {
  fetchCommunityEventById,
  registerForCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getAccessToken, hasRole } from "@/lib/authStorage";
import "@/features/public/_shared/publicPages.css";

export function EventDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { t, locale } = useI18n();
  const [event, setEvent] = useState<CommunityEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    void fetchCommunityEventById(id)
      .then((data) => {
        if (!cancelled) setEvent(data);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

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
    setRegistering(true);
    try {
      await registerForCommunityEvent(event.id);
      appToast.success(t("user_home.events.register_success"));
      const refreshed = await fetchCommunityEventById(event.id);
      setEvent(refreshed);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "user_home.events.register_failed"));
    } finally {
      setRegistering(false);
    }
  };

  const eventTypeLabel = (type: string) => {
    const key = `user_home.events.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  return (
    <PublicLayout>
      <PageMeta
        title={event?.title ?? t("public.events.not_found")}
        description={event?.description ?? undefined}
      />
      <div className="public-page">
        {loading ? (
          <p className="public-empty">{t("common.loading")}</p>
        ) : notFound || !event ? (
          <div className="public-page__header">
            <h1 className="public-page__title">{t("public.events.not_found")}</h1>
            <Link to="/events" className="mt-4 inline-block text-brand-red hover:underline">
              {t("public.events.back_list")}
            </Link>
          </div>
        ) : (
          <article className="public-page__body max-w-3xl">
            <header className="public-card">
              <span className="inline-block rounded-full bg-brand-red/10 px-3 py-1 text-xs font-medium text-brand-red">
                {eventTypeLabel(event.eventType)}
              </span>
              <h1 className="font-display mt-4 text-3xl font-bold text-brand-red-dark">
                {event.title}
              </h1>
              <ul className="mt-6 space-y-3 text-sm text-brand-brown/80">
                <li className="flex items-center gap-2">
                  <Calendar className="size-4 text-brand-red" />
                  {formatLocaleDateTime(event.eventDate, locale)}
                </li>
                {event.location ? (
                  <li className="flex items-center gap-2">
                    <MapPin className="size-4 text-brand-red" />
                    {event.location}
                    {event.regionName ? ` (${event.regionName})` : ""}
                  </li>
                ) : null}
                <li className="flex items-center gap-2">
                  <Users className="size-4 text-brand-red" />
                  {t("user_home.events.registered", { count: event.currentParticipants })}
                  {event.maxParticipants
                    ? ` / ${event.maxParticipants}`
                    : ""}
                </li>
              </ul>
              {event.status === "upcoming" ? (
                <button
                  type="button"
                  disabled={registering}
                  onClick={() => void handleRegister()}
                  className="mt-6 w-full rounded-full bg-brand-red py-3 font-medium text-brand-cream hover:bg-brand-red-dark disabled:opacity-60 sm:w-auto sm:px-8"
                >
                  {t("user_home.events.register")}
                </button>
              ) : null}
            </header>
            {event.description ? (
              <div className="public-card mt-6 public-prose whitespace-pre-wrap">
                {event.description}
              </div>
            ) : null}
          </article>
        )}
      </div>
    </PublicLayout>
  );
}
