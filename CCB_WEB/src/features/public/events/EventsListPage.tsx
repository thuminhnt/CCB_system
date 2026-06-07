import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

export function EventsListPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<CommunityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchCommunityEvents({ page: 1, pageSize: 30, status: "upcoming" })
      .then((page) => {
        if (!cancelled) setItems(page.data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "public.events.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const eventTypeLabel = (type: string) => {
    const key = `user_home.events.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  return (
    <PublicLayout>
      <PageMeta title={t("public.events.title")} description={t("public.events.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <p className="public-page__eyebrow">{t("public.events.eyebrow")}</p>
          <h1 className="public-page__title">{t("public.events.title")}</h1>
          <p className="public-page__desc">{t("public.events.description")}</p>
        </div>
        <div className="public-page__body">
          {loading ? (
            <p className="public-empty">{t("common.loading")}</p>
          ) : items.length === 0 ? (
            <p className="public-empty">{t("public.events.empty")}</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((event) => (
                <Link key={event.id} to={`/events/${event.id}`} className="public-card block">
                  <span className="inline-block rounded-full bg-brand-red/10 px-2 py-0.5 text-xs text-brand-red">
                    {eventTypeLabel(event.eventType)}
                  </span>
                  <h2 className="public-card__title mt-3">{event.title}</h2>
                  <ul className="mt-4 space-y-2 text-sm text-brand-brown/70">
                    <li className="flex items-center gap-2">
                      <Calendar className="size-4 shrink-0 text-brand-red" />
                      {formatLocaleDateTime(event.eventDate, locale)}
                    </li>
                    {event.location ? (
                      <li className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0 text-brand-red" />
                        {event.location}
                      </li>
                    ) : null}
                    <li className="flex items-center gap-2">
                      <Users className="size-4 shrink-0 text-brand-red" />
                      {t("user_home.events.registered", { count: event.currentParticipants })}
                    </li>
                  </ul>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
