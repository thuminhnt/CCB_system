import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { HeroParticles } from "@/features/user/home/HeroParticles";
import { VnWavingFlag } from "@/features/user/home/VnWavingFlag";
import { USER_HOME_IMAGES } from "@/features/user/home/userHomeContent";

const HERO_LINES = ["title_line1", "title_line2", "title_line3"] as const;

type UserHomeHeroProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  heroBadgeParams: {
    years: number;
    foundedYear: number;
    currentYear: number;
  };
};

export function UserHomeHero({ t, heroBadgeParams }: UserHomeHeroProps) {
  return (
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
            <VnWavingFlag size="hero" />
            <span className="uc-hero__eyebrow-text">
              {t("user_home.hero.badge", heroBadgeParams)}
            </span>
          </p>
          <h1 className="uc-hero__title">
            {HERO_LINES.map((line) => (
              <span key={line} className="uc-hero__line-mask">
                <span
                  className={cn("uc-hero__line", line === "title_line2" && "uc-hero__line--gold")}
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
              <span className="uc-btn__arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link to="/veterans" className="uc-btn uc-btn--ghost">
              {t("user_home.hero.cta_secondary")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
