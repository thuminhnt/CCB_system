import { Link } from "react-router-dom";
import { formatEventCardParts } from "@/lib/formatLocaleDate";
import { TimelineAutoScrollList } from "@/features/user/home/TimelineAutoScrollList";
import { StoryCtaButton } from "@/features/user/story/StoryPage";
import { EVENT_TYPE_LABEL_KEYS } from "@/features/user/home/userHomeContent";
import type { UserHomeEventCard } from "@/features/user/home/userHomeService";
import { Spinner } from "@/ui/spinner";

type UserHomePaintingFlowProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
  events: UserHomeEventCard[];
  registeringId: string | null;
  onRegister: (event: UserHomeEventCard) => void;
};

export function UserHomePaintingFlow({
  t,
  locale,
  events,
  registeringId,
  onRegister,
}: UserHomePaintingFlowProps) {
  return (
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
            <div className="uc-timeline__actions">
              <Link to="/history" className="uc-btn uc-btn--outline">
                {t("user_home.timeline.cta")}
                <span className="uc-btn__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <StoryCtaButton />
            </div>
          </div>

          <TimelineAutoScrollList t={t} />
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
              <span className="uc-btn__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </header>

          <div className="uc-events__grid">
            {events.length === 0 ? (
              <p className="uc-empty">{t("user_home.events.empty")}</p>
            ) : (
              events.map((event) => {
                const { day, monthYear, full } = formatEventCardParts(event.eventDate, locale);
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
                          {event.creatorName ? (
                            <li>
                              {t("user_home.events.organizer", { name: event.creatorName })}
                            </li>
                          ) : null}
                          <li>
                            {event.maxParticipants
                              ? t("user_home.events.participants_with_max", {
                                  current: event.currentParticipants,
                                  max: event.maxParticipants,
                                })
                              : t("user_home.events.registered", {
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
                        onClick={() => onRegister(event)}
                      >
                        {registeringId === event.id ? (
                          <>
                            <Spinner className="size-4" aria-hidden />
                            {t("common.loading")}
                          </>
                        ) : (
                          t("user_home.events.register")
                        )}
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
  );
}
