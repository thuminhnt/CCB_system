import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Archive,
  ArrowRight,
  Calendar,
  CalendarDays,
  Fingerprint,
  History,
  Map,
  MapPin,
  Network,
  Quote,
  Search,
  Star,
  Users,
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useUserHomeData } from "@/features/user/home/useUserHomeData";
import { registerForCommunityEvent } from "@/features/admin/community-events/communityEventsService";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getAccessToken, hasRole, isVeteran } from "@/lib/authStorage";
import {
  EVENT_TYPE_LABEL_KEYS,
  getHomeFeatureRoutes,
  USER_HOME_FEATURE_KEYS,
  USER_HOME_IMAGES,
  type UserHomeFeatureKey,
} from "@/features/user/home/userHomeContent";
import type {
  UserHomeEventCard,
  UserHomeStat,
  UserHomeTimelineItem,
  UserHomeVeteranCard,
} from "@/features/user/home/userHomeService";
import "@/features/user/home/userHome.css";

const STAT_ICONS = {
  users: Users,
  calendar: CalendarDays,
  map: Map,
  archive: Archive,
} as const;

const FEATURE_ICONS: Record<UserHomeFeatureKey, typeof Fingerprint> = {
  profile: Fingerprint,
  lookup: Search,
  events: Calendar,
  community: Network,
  map: Map,
  history: History,
};

function formatStatValue(value: number, locale: string) {
  return value.toLocaleString(locale === "vi" ? "vi-VN" : "en-US");
}

function formatEventParts(isoDate: string, locale: string) {
  const date = new Date(isoDate);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const monthYear = `${month}/${year}`;
  const full = date.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB");
  return { day, monthYear, full };
}

type CloudScrollDividerProps = {
  label: string;
};

function CloudScrollDivider({ label }: CloudScrollDividerProps) {
  const drum = USER_HOME_IMAGES.drumPattern;

  return (
    <div className="user-home__divider">
      <div className="user-home__divider-row">
        <div className="user-home__scroll-divider" aria-hidden="true">
          <img src={drum} alt="" />
          <img src={drum} alt="" className="is-flipped" />
          <img src={drum} alt="" />
        </div>
        <span className="user-home__scroll-label">{label}</span>
        <div className="user-home__scroll-divider" aria-hidden="true">
          <img src={drum} alt="" />
          <img src={drum} alt="" className="is-flipped" />
          <img src={drum} alt="" />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  stat,
  locale,
  t,
}: {
  stat: UserHomeStat;
  locale: string;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  const Icon = STAT_ICONS[stat.icon];
  const iconClass =
    stat.accent === "teal"
      ? "user-home__stat-icon user-home__stat-icon--teal"
      : stat.accent === "bronze"
        ? "user-home__stat-icon user-home__stat-icon--bronze"
        : "user-home__stat-icon";
  const hintClass =
    stat.accent === "teal"
      ? "user-home__stat-hint user-home__stat-hint--teal"
      : stat.accent === "bronze"
        ? "user-home__stat-hint user-home__stat-hint--bronze"
        : "user-home__stat-hint";

  const iconColorClass =
    stat.accent === "teal"
      ? "text-brand-teal"
      : stat.accent === "bronze"
        ? "text-brand-bronze"
        : "text-brand-gold";

  return (
    <article className="user-home__stat-card">
      <div className={iconClass}>
        <Icon className={`size-[1.25rem] ${iconColorClass}`} />
      </div>
      <p className="user-home__stat-value">
        {formatStatValue(stat.value, locale)}
      </p>
      <p className="user-home__stat-label">
        {t(
          stat.labelKey,
          stat.id === "activities"
            ? { year: new Date().getFullYear() }
            : undefined
        )}
      </p>
      <p className={hintClass}>{t(stat.hintKey)}</p>
    </article>
  );
}

export function UserHomePage() {
  const { t, locale } = useI18n();
  const location = useLocation();
  const { stats, events, veterans, timeline, isLoading, isError, refresh } =
    useUserHomeData();
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const isLoggedIn = Boolean(getAccessToken());
  const onPortalHome =
    location.pathname === "/" || location.pathname === "/user/explore";
  const inUserArea = onPortalHome || location.pathname.startsWith("/user");
  const inVeteranShell = location.pathname.startsWith("/veteran");
  const veteranPortal = isVeteran() && inVeteranShell;
  const featureRoutes = getHomeFeatureRoutes(veteranPortal);
  const timelineCtaPath = "/history";
  const eventsBrowsePath = "/events";

  const handleRegister = async (eventId: string) => {
    if (!hasRole("veteran")) {
      appToast.error(t("user_home.events.register_requires_veteran"));
      return;
    }
    setRegisteringId(eventId);
    try {
      await registerForCommunityEvent(eventId);
      appToast.success(t("user_home.events.register_success"));
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "user_home.events.register_failed"));
    } finally {
      setRegisteringId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="user-home">
        <p className="user-home__loading">{t("user_home.loading")}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="user-home">
        <p className="user-home__empty">{t("user_home.error")}</p>
      </div>
    );
  }

  return (
    <div className="user-home">
      <section className="user-home__hero" aria-label={t("user_home.hero.aria")}>
        <div
          className="user-home__hero-bg"
          style={{ backgroundImage: `url(${USER_HOME_IMAGES.hero})` }}
        />
        <div className="user-home__hero-overlay" />
        <div className="user-home__hero-accent" aria-hidden="true" />
        <div className="user-home__hero-content">
          <div className="user-home__hero-inner user-home__container">
            <div className="user-home__hero-copy">
              <span
                className="user-home__hero-corner user-home__hero-corner--tl"
                aria-hidden="true"
              />
              <span
                className="user-home__hero-corner user-home__hero-corner--br"
                aria-hidden="true"
              />

              <p className="user-home__hero-badge">
                <span className="user-home__hero-badge-dot" aria-hidden="true">
                  •
                </span>
                {t("user_home.hero.badge")}
              </p>

              <h1 id="user-home-hero-title" className="user-home__hero-title">
                <span className="user-home__hero-title-line user-home__hero-title-line--light">
                  {t("user_home.hero.title_line1")}
                </span>
                <span className="user-home__hero-title-line user-home__hero-title-line--gold">
                  {t("user_home.hero.title_line2")}
                </span>
                <span className="user-home__hero-title-line user-home__hero-title-line--light">
                  {t("user_home.hero.title_line3")}
                </span>
              </h1>

              <div className="user-home__hero-star" aria-hidden="true">
                <Star className="size-4 fill-brand-gold text-brand-gold" strokeWidth={0} />
              </div>

              <p className="user-home__hero-desc">{t("user_home.hero.description")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="user-home__stats" aria-labelledby="user-home-stats-title">
        <div className="user-home__container">
          <header className="user-home__stats-header">
            <p className="user-home__stats-eyebrow">{t("user_home.stats.eyebrow")}</p>
            <h2 id="user-home-stats-title" className="user-home__stats-title">
              {t("user_home.stats.title")}
            </h2>
          </header>
          <div className="user-home__stats-grid">
            {stats.map((stat: UserHomeStat) => (
              <StatCard key={stat.id} stat={stat} locale={locale} t={t} />
            ))}
          </div>
        </div>
      </section>

      <CloudScrollDivider label={t("user_home.dividers.mission")} />

      <section
        id="cong-dong"
        className="user-home__features"
        aria-labelledby="user-home-features-title"
      >
        <div className="user-home__container">
          <p className="user-home__section-eyebrow">{t("user_home.features.eyebrow")}</p>
          <h2 id="user-home-features-title" className="user-home__section-title">
            {t("user_home.features.title")}
          </h2>
          <p className="user-home__section-desc">{t("user_home.features.description")}</p>
          <div className="user-home__features-grid">
            {USER_HOME_FEATURE_KEYS.map((key) => {
              const Icon = FEATURE_ICONS[key];
              return (
                <Link
                  key={key}
                  to={featureRoutes[key]}
                  className="user-home__feature-card user-home__feature-card--link"
                >
                  <div className="user-home__feature-icon">
                    <Icon className="size-6 text-brand-gold" />
                  </div>
                  <h3 className="user-home__feature-title">
                    {t(`user_home.features.items.${key}.title`)}
                  </h3>
                  <p className="user-home__feature-desc">
                    {t(`user_home.features.items.${key}.description`)}
                  </p>
                </Link>
              );
            })}
          </div>
          {isLoggedIn && inUserArea && !veteranPortal ? (
            <p className="user-home__section-desc mt-4">
              <Link to="/user/hub" className="user-home__events-link">
                {t("user_hub.view_all")}
                <ArrowRight className="size-4" />
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <div className="user-home__illustration" aria-hidden="true">
        <img src={USER_HOME_IMAGES.militaryPanels} alt="" />
      </div>

      <section
        id="lich-su"
        className="user-home__timeline"
        aria-labelledby="user-home-timeline-title"
      >
        <div className="user-home__container">
          <p className="user-home__section-eyebrow">{t("user_home.timeline.eyebrow")}</p>
          <h2 id="user-home-timeline-title" className="user-home__section-title">
            {t("user_home.timeline.title")}
          </h2>
          <p className="user-home__section-desc">{t("user_home.timeline.description")}</p>
          <div className="user-home__timeline-grid">
            <div>
              <Link
                to={timelineCtaPath}
                className="user-home__events-link"
              >
                {t("user_home.timeline.cta")}
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="user-home__timeline-list">
              {timeline.length === 0 ? (
                <p className="user-home__empty">{t("user_home.timeline.empty")}</p>
              ) : (
                timeline.map((item: UserHomeTimelineItem) => (
                  <Link
                    key={item.id}
                    to={`/history/${encodeURIComponent(item.slug)}`}
                    className="user-home__timeline-item user-home__timeline-item--link"
                  >
                    <p className="user-home__timeline-period">{item.period}</p>
                    <h3 className="user-home__timeline-title">{item.title}</h3>
                    {item.description ? (
                      <p className="user-home__timeline-desc">{item.description}</p>
                    ) : null}
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <CloudScrollDivider label={t("user_home.dividers.events")} />

      <section
        id="hoat-dong"
        className="user-home__events"
        aria-labelledby="user-home-events-title"
      >
        <img
          className="user-home__events-drum"
          src={USER_HOME_IMAGES.drumPattern}
          alt=""
          aria-hidden="true"
        />
        <div className="user-home__container">
          <header className="user-home__events-header">
            <div>
              <p className="user-home__events-eyebrow">{t("user_home.events.eyebrow")}</p>
              <h2 id="user-home-events-title" className="user-home__events-title">
                {t("user_home.events.title")}
              </h2>
              <p className="user-home__events-desc">{t("user_home.events.description")}</p>
            </div>
            <Link to={eventsBrowsePath} className="user-home__events-link">
              {t("user_home.events.view_all")}
              <ArrowRight className="size-4" />
            </Link>
          </header>
          <div className="user-home__events-grid">
            {events.length === 0 ? (
              <p className="user-home__empty">{t("user_home.events.empty")}</p>
            ) : (
              events.map((event: UserHomeEventCard) => {
                const { day, monthYear, full } = formatEventParts(
                  event.eventDate,
                  locale
                );
                const typeKey =
                  EVENT_TYPE_LABEL_KEYS[event.eventType] ??
                  "user_home.events.types.meeting";

                return (
                  <article key={event.id} className="user-home__event-card">
                    <Link
                      to={`/events/${event.id}`}
                      className="user-home__event-card-link"
                    >
                      <div className="user-home__event-media">
                        <img src={event.image} alt="" />
                        <span className="user-home__event-tag">{t(typeKey)}</span>
                        <div className="user-home__event-date-badge">
                          <p className="user-home__event-date-month">{monthYear}</p>
                          <p className="user-home__event-date-day">{day}</p>
                        </div>
                      </div>
                      <div className="user-home__event-body user-home__event-body--linked">
                        <h3 className="user-home__event-title">{event.title}</h3>
                      <div className="user-home__event-meta">
                        <p className="user-home__event-meta-row">
                          <Calendar className="size-3.5" />
                          {full}
                        </p>
                        {event.location ? (
                          <p className="user-home__event-meta-row">
                            <MapPin className="size-3.5" />
                            {event.location}
                          </p>
                        ) : null}
                        <p className="user-home__event-meta-row">
                          <Users className="size-3.5" />
                          {t("user_home.events.registered", {
                            count: event.currentParticipants,
                          })}
                        </p>
                      </div>
                      </div>
                    </Link>
                    <div className="user-home__event-actions">
                      <button
                        type="button"
                        className="user-home__event-cta"
                        disabled={registeringId === event.id}
                        onClick={() => void handleRegister(event.id)}
                      >
                        {registeringId === event.id
                          ? t("common.loading")
                          : t("user_home.events.register")}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </section>

      <section className="user-home__veterans" aria-labelledby="user-home-veterans-title">
        <span className="user-home__veterans-quote-bg" aria-hidden="true">
          &ldquo;
        </span>
        <div className="user-home__container">
          <header className="user-home__veterans-header">
            <p className="user-home__veterans-eyebrow">{t("user_home.veterans.eyebrow")}</p>
            <h2 id="user-home-veterans-title" className="user-home__veterans-title">
              {t("user_home.veterans.title")}
            </h2>
          </header>
          <div className="user-home__veterans-grid">
            {veterans.length === 0 ? (
              <p className="user-home__empty">{t("user_home.veterans.empty")}</p>
            ) : (
              veterans.map((veteran: UserHomeVeteranCard) => (
                <Link
                  key={veteran.id}
                  to={`/veterans/${veteran.id}`}
                  className={
                    veteran.elevated
                      ? "user-home__veteran-card user-home__veteran-card--link is-elevated"
                      : "user-home__veteran-card user-home__veteran-card--link"
                  }
                >
                  <Quote className="user-home__veteran-quote-icon size-8" />
                  <p className="user-home__veteran-quote">
                    &ldquo;{veteran.quote || t("user_home.veterans.fallback_quote")}&rdquo;
                  </p>
                  <div className="user-home__veteran-author">
                    <div className="user-home__veteran-avatar">
                      <img src={veteran.avatarUrl} alt="" />
                    </div>
                    <div>
                      <p className="user-home__veteran-name">{veteran.name}</p>
                      {veteran.unit ? (
                        <p className="user-home__veteran-unit">{veteran.unit}</p>
                      ) : null}
                      {veteran.years ? (
                        <p className="user-home__veteran-years">{veteran.years}</p>
                      ) : null}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
