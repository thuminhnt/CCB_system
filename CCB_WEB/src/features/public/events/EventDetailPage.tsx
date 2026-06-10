import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import {
  cancelCommunityEventRegistration,
  fetchCommunityEventById,
  registerForCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  fetchMyVeteranProfile,
  fetchVeteranParticipation,
} from "@/features/admin/veterans/veteransService";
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
  const [acting, setActing] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    const load = async () => {
      try {
        const data = await fetchCommunityEventById(id);
        if (cancelled) return;
        setEvent(data);

        if (getAccessToken() && hasRole("veteran")) {
          try {
            const profile = await fetchMyVeteranProfile();
            const participation = await fetchVeteranParticipation(profile.id);
            if (!cancelled) {
              setIsRegistered(
                participation.some(
                  (row) =>
                    row.eventId === id &&
                    row.status !== "cancelled"
                )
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

  const canManageRegistration =
    event?.status === "upcoming" &&
    getAccessToken() &&
    (hasRole("veteran") || hasRole("admin"));

  return (
    <>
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
              {canManageRegistration ? (
                <div className="mt-6 flex flex-wrap gap-3">
                  {isRegistered ? (
                    <>
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
                        {t("public.events.registered_badge")}
                      </span>
                      <button
                        type="button"
                        disabled={acting}
                        onClick={() => void handleCancelRegistration()}
                        className="rounded-full border border-brand-red/30 px-6 py-3 text-sm font-medium text-brand-red hover:bg-brand-red/5 disabled:opacity-60"
                      >
                        {t("public.events.cancel_register")}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => void handleRegister()}
                      className="rounded-full bg-brand-red px-8 py-3 font-medium text-brand-cream transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      {t("user_home.events.register")}
                    </button>
                  )}
                </div>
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
    </>
  );
}
