import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, type Variants } from "motion/react";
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

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -32 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const viewportOnce = { once: true, amount: 0.2 } as const;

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
    <motion.div
      className="user-home__divider"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={viewportOnce}
      transition={{ duration: 0.8 }}
    >
      <div className="user-home__divider-row">
        <div className="user-home__scroll-divider" aria-hidden="true">
          <img src={drum} alt="" />
          <img src={drum} alt="" className="is-flipped" />
          <img src={drum} alt="" />
        </div>
        <motion.span
          className="user-home__scroll-label"
          initial={{ scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={viewportOnce}
          transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.15 }}
        >
          {label}
        </motion.span>
        <div className="user-home__scroll-divider" aria-hidden="true">
          <img src={drum} alt="" />
          <img src={drum} alt="" className="is-flipped" />
          <img src={drum} alt="" />
        </div>
      </div>
    </motion.div>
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
    <motion.article
      className="user-home__stat-card"
      variants={staggerItem}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
    >
      <motion.div
        className={iconClass}
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        <Icon className={`size-[1.25rem] ${iconColorClass}`} />
      </motion.div>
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
    </motion.article>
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
        <motion.div
          className="user-home__hero-bg"
          style={{ backgroundImage: `url(${USER_HOME_IMAGES.hero})` }}
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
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

              <motion.p
                className="user-home__hero-badge"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <motion.span
                  className="user-home__hero-badge-dot"
                  aria-hidden="true"
                  animate={{ opacity: [1, 0.4, 1], scale: [1, 1.25, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                >
                  •
                </motion.span>
                {t("user_home.hero.badge")}
              </motion.p>

              <h1 id="user-home-hero-title" className="user-home__hero-title">
                <motion.span
                  className="user-home__hero-title-line user-home__hero-title-line--light"
                  variants={slideInLeft}
                  initial="hidden"
                  animate="show"
                  transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t("user_home.hero.title_line1")}
                </motion.span>
                <motion.span
                  className="user-home__hero-title-line user-home__hero-title-line--gold"
                  variants={slideInLeft}
                  initial="hidden"
                  animate="show"
                  transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t("user_home.hero.title_line2")}
                </motion.span>
                <motion.span
                  className="user-home__hero-title-line user-home__hero-title-line--light"
                  variants={slideInLeft}
                  initial="hidden"
                  animate="show"
                  transition={{ duration: 0.7, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  {t("user_home.hero.title_line3")}
                </motion.span>
              </h1>

              <motion.div
                className="user-home__hero-star"
                aria-hidden="true"
                initial={{ scale: 0, rotate: -180, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 160, damping: 12, delay: 0.9 }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Star className="size-4 fill-brand-gold text-brand-gold" strokeWidth={0} />
                </motion.div>
              </motion.div>

              <motion.p
                className="user-home__hero-desc"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 1 }}
              >
                {t("user_home.hero.description")}
              </motion.p>
            </div>
          </div>
        </div>
      </section>

      <section className="user-home__stats" aria-labelledby="user-home-stats-title">
        <div className="user-home__container">
          <motion.header
            className="user-home__stats-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
            <p className="user-home__stats-eyebrow">{t("user_home.stats.eyebrow")}</p>
            <h2 id="user-home-stats-title" className="user-home__stats-title">
              {t("user_home.stats.title")}
            </h2>
          </motion.header>
          <motion.div
            className="user-home__stats-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
            {stats.map((stat: UserHomeStat) => (
              <StatCard key={stat.id} stat={stat} locale={locale} t={t} />
            ))}
          </motion.div>
        </div>
      </section>

      <CloudScrollDivider label={t("user_home.dividers.mission")} />

      <section
        id="cong-dong"
        className="user-home__features"
        aria-labelledby="user-home-features-title"
      >
        <div className="user-home__container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce}>
            <p className="user-home__section-eyebrow">{t("user_home.features.eyebrow")}</p>
            <h2 id="user-home-features-title" className="user-home__section-title">
              {t("user_home.features.title")}
            </h2>
            <p className="user-home__section-desc">{t("user_home.features.description")}</p>
          </motion.div>
          <motion.div
            className="user-home__features-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
            {USER_HOME_FEATURE_KEYS.map((key) => {
              const Icon = FEATURE_ICONS[key];
              return (
                <motion.div key={key} variants={staggerItem} whileHover={{ y: -8, transition: { duration: 0.25 } }}>
                  <Link
                    to={featureRoutes[key]}
                    className="user-home__feature-card user-home__feature-card--link"
                  >
                    <motion.div
                      className="user-home__feature-icon"
                      whileHover={{ rotate: [0, -10, 10, -6, 0] }}
                      transition={{ duration: 0.6 }}
                    >
                      <Icon className="size-6 text-brand-gold" />
                    </motion.div>
                    <h3 className="user-home__feature-title">
                      {t(`user_home.features.items.${key}.title`)}
                    </h3>
                    <p className="user-home__feature-desc">
                      {t(`user_home.features.items.${key}.description`)}
                    </p>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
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

      <motion.div
        className="user-home__illustration"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={viewportOnce}
        transition={{ duration: 1 }}
      >
        <img src={USER_HOME_IMAGES.militaryPanels} alt="" />
      </motion.div>

      <section
        id="lich-su"
        className="user-home__timeline"
        aria-labelledby="user-home-timeline-title"
      >
        <div className="user-home__container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewportOnce}>
            <p className="user-home__section-eyebrow">{t("user_home.timeline.eyebrow")}</p>
            <h2 id="user-home-timeline-title" className="user-home__section-title">
              {t("user_home.timeline.title")}
            </h2>
            <p className="user-home__section-desc">{t("user_home.timeline.description")}</p>
          </motion.div>
          <div className="user-home__timeline-grid">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={viewportOnce}
            >
              <Link to={timelineCtaPath} className="user-home__events-link">
                {t("user_home.timeline.cta")}
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
            <motion.div
              className="user-home__timeline-list"
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={viewportOnce}
            >
              {timeline.length === 0 ? (
                <p className="user-home__empty">{t("user_home.timeline.empty")}</p>
              ) : (
                timeline.map((item: UserHomeTimelineItem) => (
                  <motion.div
                    key={item.id}
                    variants={staggerItem}
                    whileHover={{ x: 8, transition: { duration: 0.25 } }}
                  >
                    <Link
                      to={`/history/${encodeURIComponent(item.slug)}`}
                      className="user-home__timeline-item user-home__timeline-item--link"
                    >
                      <p className="user-home__timeline-period">{item.period}</p>
                      <h3 className="user-home__timeline-title">{item.title}</h3>
                      {item.description ? (
                        <p className="user-home__timeline-desc">{item.description}</p>
                      ) : null}
                    </Link>
                  </motion.div>
                ))
              )}
            </motion.div>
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
          <motion.header
            className="user-home__events-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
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
          </motion.header>
          <motion.div
            className="user-home__events-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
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
                  <motion.article
                    key={event.id}
                    className="user-home__event-card"
                    variants={staggerItem}
                    whileHover={{ y: -8, transition: { duration: 0.25 } }}
                  >
                    <Link
                      to={`/events/${event.id}`}
                      className="user-home__event-card-link"
                    >
                      <div className="user-home__event-media">
                        <motion.img
                          src={event.image}
                          alt=""
                          whileHover={{ scale: 1.08 }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                        />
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
                      <motion.button
                        type="button"
                        className="user-home__event-cta"
                        disabled={registeringId === event.id}
                        onClick={() => void handleRegister(event.id)}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        {registeringId === event.id
                          ? t("common.loading")
                          : t("user_home.events.register")}
                      </motion.button>
                    </div>
                  </motion.article>
                );
              })
            )}
          </motion.div>
        </div>
      </section>

      <section className="user-home__veterans" aria-labelledby="user-home-veterans-title">
        <span className="user-home__veterans-quote-bg" aria-hidden="true">
          &ldquo;
        </span>
        <div className="user-home__container">
          <motion.header
            className="user-home__veterans-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
            <p className="user-home__veterans-eyebrow">{t("user_home.veterans.eyebrow")}</p>
            <h2 id="user-home-veterans-title" className="user-home__veterans-title">
              {t("user_home.veterans.title")}
            </h2>
          </motion.header>
          <motion.div
            className="user-home__veterans-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
          >
            {veterans.length === 0 ? (
              <p className="user-home__empty">{t("user_home.veterans.empty")}</p>
            ) : (
              veterans.map((veteran: UserHomeVeteranCard) => (
                <motion.div
                  key={veteran.id}
                  variants={staggerItem}
                  whileHover={{ y: -8, transition: { duration: 0.25 } }}
                >
                  <Link
                    to={`/veterans/${veteran.id}`}
                    className={
                      veteran.elevated
                        ? "user-home__veteran-card user-home__veteran-card--link is-elevated"
                        : "user-home__veteran-card user-home__veteran-card--link"
                    }
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -45 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={viewportOnce}
                      transition={{ type: "spring", stiffness: 180, damping: 12 }}
                    >
                      <Quote className="user-home__veteran-quote-icon size-8" />
                    </motion.div>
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
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
