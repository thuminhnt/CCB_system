import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { UserHomeVeteranCard } from "@/features/user/home/userHomeService";

type UserHomeVoicesSectionProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  veterans: UserHomeVeteranCard[];
};

export function UserHomeVoicesSection({ t, veterans }: UserHomeVoicesSectionProps) {
  return (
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
            veterans.map((veteran) => (
              <Link
                key={veteran.id}
                to={`/veterans/${veteran.id}`}
                className={cn("uc-voice", veteran.elevated && "is-elevated")}
                data-reveal
              >
                <span className="uc-voice__mark" aria-hidden="true">
                  &ldquo;
                </span>
                <p className="uc-voice__quote">
                  {veteran.quote || t("user_home.veterans.fallback_quote")}
                </p>
                <span className="uc-voice__author">
                  <span className="uc-voice__avatar">
                    <img src={veteran.avatarUrl} alt="" />
                  </span>
                  <span className="uc-voice__info">
                    <span className="uc-voice__name">{veteran.name}</span>
                    {veteran.serviceLines.length > 0 ? (
                      <ul className="uc-voice__service-lines">
                        {veteran.serviceLines.map((line) => (
                          <li key={line.id} className="uc-voice__service-line">
                            {line.label ? (
                              <span className="uc-voice__unit">{line.label}</span>
                            ) : null}
                            {line.years ? (
                              <span className="uc-voice__years">{line.years}</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </span>
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
