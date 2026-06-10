import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";
import { useUserHomeData } from "@/features/user/home/useUserHomeData";
import { HeroParticles } from "@/features/user/home/HeroParticles";
import { LiberationBand } from "@/features/user/home/LiberationBand";
import { registerForCommunityEvent } from "@/features/admin/community-events/communityEventsService";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasRole, isVeteran } from "@/lib/authStorage";
import {
  EVENT_TYPE_LABEL_KEYS,
  getHomeFeatureRoutes,
  USER_HOME_FEATURE_KEYS,
  USER_HOME_IMAGES,
  VPNA_FOUNDED_YEAR,
} from "@/features/user/home/userHomeContent";
import type {
  UserHomeEventCard,
  UserHomeStat,
  UserHomeTimelineItem,
  UserHomeVeteranCard,
} from "@/features/user/home/userHomeService";
import "@/features/user/home/userHome.css";

type Translate = (key: string, params?: Record<string, string | number>) => string;

const HERO_LINES = ["title_line1", "title_line2", "title_line3"] as const;

function formatLocaleNumber(value: number, locale: string) {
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

/** Number that counts up once it scrolls into view (GSAP, no React state churn). */
function CountUp({ value, locale }: { value: number; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        el.textContent = formatLocaleNumber(value, locale);
        return;
      }
      const counter = { v: 0 };
      gsap.to(counter, {
        v: value,
        duration: 1.9,
        ease: CINEMATIC_EASE,
        onUpdate: () => {
          el.textContent = formatLocaleNumber(Math.round(counter.v), locale);
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    },
    { scope: ref, dependencies: [value, locale] }
  );

  return <span ref={ref}>{formatLocaleNumber(0, locale)}</span>;
}

function StatCard({ stat, locale, t }: { stat: UserHomeStat; locale: string; t: Translate }) {
  const accentClass =
    stat.accent === "teal" ? "is-teal" : stat.accent === "bronze" ? "is-bronze" : "is-gold";

  return (
    <article className={cn("uc-stat", accentClass)} data-reveal>
      <span className="uc-stat__rule" aria-hidden="true" />
      <p className="uc-stat__value">
        <CountUp value={stat.value} locale={locale} />
      </p>
      <p className="uc-stat__label">
        {t(stat.labelKey, stat.id === "activities" ? { year: new Date().getFullYear() } : undefined)}
      </p>
      <p className="uc-stat__hint">{t(stat.hintKey)}</p>
    </article>
  );
}

export function UserHomePage() {
  const { t, locale } = useI18n();
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const { stats, events, veterans, timeline, isLoading, refresh } = useUserHomeData();
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [revealReady, setRevealReady] = useState(false);

  const veteranPortal = isVeteran() && location.pathname.startsWith("/veteran");
  const featureRoutes = getHomeFeatureRoutes(veteranPortal);
  const currentYear = new Date().getFullYear();
  const heroBadgeParams = {
    years: currentYear - VPNA_FOUNDED_YEAR,
    foundedYear: VPNA_FOUNDED_YEAR,
    currentYear,
  };

  // One-way latch: reveal once the first load settles (success or error).
  useEffect(() => {
    if (!isLoading) setRevealReady(true);
  }, [isLoading]);

  // Hero entrance + parallax — runs once on mount.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const tl = gsap.timeline({ defaults: { ease: CINEMATIC_EASE_EXPO } });
      tl.from(".uc-hero__eyebrow", { xPercent: -45, autoAlpha: 0, duration: 1.1 })
        .from(
          ".uc-hero__line",
          { yPercent: 118, duration: 1.2, stagger: 0.13 },
          "-=0.65"
        )
        .from(".uc-hero__lead", { y: 34, autoAlpha: 0, duration: 1 }, "-=0.7")
        .from(".uc-hero__cta", { y: 26, autoAlpha: 0, duration: 0.9 }, "-=0.72");

      gsap.to(".uc-hero__bgwrap", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: ".uc-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(".uc-hero__content", {
        yPercent: -10,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".uc-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  // Scroll reveals — set up once all content (static + async) is mounted.
  useGSAP(
    () => {
      if (!revealReady || !rootRef.current || prefersReducedMotion()) return;
      const targets = Array.from(rootRef.current.querySelectorAll<HTMLElement>("[data-reveal]"));
      if (targets.length === 0) return;

      ScrollTrigger.batch(targets, {
        start: "top 86%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: CINEMATIC_EASE,
            stagger: 0.09,
            overwrite: true,
          }),
      });
      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [revealReady] }
  );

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

  const paintingBgStyle = {
    "--uc-painting-bg": `url(${USER_HOME_IMAGES.bodoi})`,
  } as CSSProperties;

  return (
    <div className="uc-home" ref={rootRef} style={paintingBgStyle}>
      {/* ===================== HERO ===================== */}
      <section className="uc-hero" aria-label={t("user_home.hero.aria")}>
        <div className="uc-hero__media" aria-hidden="true">
          <div className="uc-hero__bgwrap">
            <div
              className="uc-hero__bg"
              style={{ backgroundImage: `url(${USER_HOME_IMAGES.hero})` }}
            />
          </div>
          <div className="uc-hero__glow" aria-hidden="true" />
          <HeroParticles className="uc-hero__particles" />
          <div className="uc-hero__scrim" />
          <div className="uc-hero__grain" />
        </div>

        <div className="uc-hero__content">
          <div className="uc-hero__inner">
            <p className="uc-hero__eyebrow">
              {t("user_home.hero.badge", heroBadgeParams)}
            </p>
            <h1 className="uc-hero__title">
              {HERO_LINES.map((line) => (
                <span key={line} className="uc-hero__line-mask">
                  <span
                    className={cn(
                      "uc-hero__line",
                      line === "title_line2" && "uc-hero__line--gold"
                    )}
                  >
                    {t(`user_home.hero.${line}`)}
                  </span>
                </span>
              ))}
            </h1>
            <p className="uc-hero__lead">{t("user_home.hero.description")}</p>
            <div className="uc-hero__cta">
              <Link to="/history" className="uc-btn uc-btn--gold">
                {t("user_home.hero.cta_primary")}
                <span className="uc-btn__arrow" aria-hidden="true">→</span>
              </Link>
              <Link to="/veterans" className="uc-btn uc-btn--ghost">
                {t("user_home.hero.cta_secondary")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== STATS ===================== */}
      <section className="uc-section uc-section--painting uc-stats" aria-labelledby="uc-stats-title">
        <div className="uc-container">
          <header className="uc-head" data-reveal>
            <p className="uc-eyebrow">{t("user_home.stats.eyebrow")}</p>
            <h2 id="uc-stats-title" className="uc-head__title">
              {t("user_home.stats.title")}
            </h2>
          </header>
          <div className="uc-stats__grid">
            {isLoading && stats.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="uc-stat uc-stat--skeleton" data-reveal />
                ))
              : stats.map((stat: UserHomeStat) => (
                  <StatCard key={stat.id} stat={stat} locale={locale} t={t} />
                ))}
          </div>
        </div>
      </section>

      {/* ===================== FEATURES ===================== */}
      <section id="cong-dong" className="uc-section uc-section--crimson uc-features" aria-labelledby="uc-features-title">
        <div className="uc-container">
          <header className="uc-head" data-reveal>
            <p className="uc-eyebrow">{t("user_home.features.eyebrow")}</p>
            <h2 id="uc-features-title" className="uc-head__title">
              {t("user_home.features.title")}
            </h2>
          </header>
          <div className="uc-features__list">
            {USER_HOME_FEATURE_KEYS.map((key, index) => (
              <Link key={key} to={featureRoutes[key]} className="uc-feature" data-reveal>
                <span className="uc-feature__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="uc-feature__body">
                  <h3 className="uc-feature__title">
                    {t(`user_home.features.items.${key}.title`)}
                  </h3>
                  <p className="uc-feature__desc">
                    {t(`user_home.features.items.${key}.description`)}
                  </p>
                </span>
                <span className="uc-feature__go" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== LIBERATION SCENE (30/4/1975) ===================== */}
      <LiberationBand />

      {/* ===================== TIMELINE + EVENTS (one painting canvas) ===================== */}
      <div className="uc-painting-flow">
      <section id="lich-su" className="uc-section uc-timeline" aria-labelledby="uc-timeline-title">
        <div className="uc-container uc-timeline__grid">
          <div className="uc-timeline__intro" data-reveal>
            <p className="uc-eyebrow">{t("user_home.timeline.eyebrow")}</p>
            <h2 id="uc-timeline-title" className="uc-head__title uc-head__title--stacked">
              <span className="uc-head__title-line">{t("user_home.timeline.title_line1")}</span>
              <span className="uc-head__title-years">{t("user_home.timeline.title_years")}</span>
            </h2>
            <p className="uc-head__desc">{t("user_home.timeline.description")}</p>
            <Link to="/history" className="uc-btn uc-btn--outline">
              {t("user_home.timeline.cta")}
              <span className="uc-btn__arrow" aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="uc-timeline__list">
            <span className="uc-timeline__spine" aria-hidden="true" />
            {timeline.length === 0 ? (
              <p className="uc-empty">{t("user_home.timeline.empty")}</p>
            ) : (
              timeline.map((item: UserHomeTimelineItem) => (
                <div key={item.id} className="uc-timeline__row" data-reveal>
                  <span className="uc-timeline__node" aria-hidden="true" />
                  <Link
                    to={`/history/${encodeURIComponent(item.slug)}`}
                    className="uc-timeline__item"
                  >
                    <p className="uc-timeline__period">{item.period}</p>
                    <h3 className="uc-timeline__title">{item.title}</h3>
                    {item.description ? (
                      <p className="uc-timeline__desc">{item.description}</p>
                    ) : null}
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section id="hoat-dong" className="uc-section uc-events" aria-labelledby="uc-events-title">
        <div className="uc-container">
          <header className="uc-head uc-head--row" data-reveal>
            <div>
              <p className="uc-eyebrow">{t("user_home.events.eyebrow")}</p>
              <h2 id="uc-events-title" className="uc-head__title">
                {t("user_home.events.title")}
              </h2>
              <p className="uc-head__desc">{t("user_home.events.description")}</p>
            </div>
            <Link to="/events" className="uc-btn uc-btn--outline">
              {t("user_home.events.view_all")}
              <span className="uc-btn__arrow" aria-hidden="true">→</span>
            </Link>
          </header>

          <div className="uc-events__grid">
            {events.length === 0 ? (
              <p className="uc-empty">{t("user_home.events.empty")}</p>
            ) : (
              events.map((event: UserHomeEventCard) => {
                const { day, monthYear, full } = formatEventParts(event.eventDate, locale);
                const typeKey =
                  EVENT_TYPE_LABEL_KEYS[event.eventType] ?? "user_home.events.types.meeting";

                return (
                  <article key={event.id} className="uc-event" data-reveal>
                    <Link to={`/events/${event.id}`} className="uc-event__link">
                      <div className="uc-event__media">
                        <img src={event.image} alt="" />
                        <span className="uc-event__tag">{t(typeKey)}</span>
                        <span className="uc-event__date">
                          <span className="uc-event__day">{day}</span>
                          <span className="uc-event__month">{monthYear}</span>
                        </span>
                      </div>
                      <div className="uc-event__body">
                        <h3 className="uc-event__title">{event.title}</h3>
                        <ul className="uc-event__meta">
                          <li>{full}</li>
                          {event.location ? <li>{event.location}</li> : null}
                          <li>
                            {t("user_home.events.registered", {
                              count: event.currentParticipants,
                            })}
                          </li>
                        </ul>
                      </div>
                    </Link>
                    <div className="uc-event__foot">
                      <button
                        type="button"
                        className="uc-event__cta"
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
      </div>

      {/* ===================== VOICES ===================== */}
      <section className="uc-section uc-section--crimson uc-voices" aria-labelledby="uc-voices-title">
        <div className="uc-container">
          <header className="uc-head uc-head--center" data-reveal>
            <p className="uc-eyebrow">{t("user_home.veterans.eyebrow")}</p>
            <h2 id="uc-voices-title" className="uc-head__title">
              {t("user_home.veterans.title")}
            </h2>
          </header>

          <div className="uc-voices__grid">
            {veterans.length === 0 ? (
              <p className="uc-empty">{t("user_home.veterans.empty")}</p>
            ) : (
              veterans.map((veteran: UserHomeVeteranCard) => (
                <Link
                  key={veteran.id}
                  to={`/veterans/${veteran.id}`}
                  className={cn("uc-voice", veteran.elevated && "is-elevated")}
                  data-reveal
                >
                  <span className="uc-voice__mark" aria-hidden="true">&ldquo;</span>
                  <p className="uc-voice__quote">
                    {veteran.quote || t("user_home.veterans.fallback_quote")}
                  </p>
                  <span className="uc-voice__author">
                    <span className="uc-voice__avatar">
                      <img src={veteran.avatarUrl} alt="" />
                    </span>
                    <span className="uc-voice__info">
                      <span className="uc-voice__name">{veteran.name}</span>
                      {veteran.unit ? (
                        <span className="uc-voice__unit">{veteran.unit}</span>
                      ) : null}
                      {veteran.years ? (
                        <span className="uc-voice__years">{veteran.years}</span>
                      ) : null}
                    </span>
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
