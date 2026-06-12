import { Link } from "react-router-dom";
import {
  getHomeFeatureRoutes,
  USER_HOME_FEATURE_KEYS,
} from "@/features/user/home/userHomeContent";

type UserHomeFeaturesSectionProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  veteranPortal: boolean;
};

export function UserHomeFeaturesSection({ t, veteranPortal }: UserHomeFeaturesSectionProps) {
  const featureRoutes = getHomeFeatureRoutes(veteranPortal);

  return (
    <section
      id="cong-dong"
      className="uc-section uc-section--crimson uc-features"
      aria-labelledby="uc-features-title"
    >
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
                <h3 className="uc-feature__title">{t(`user_home.features.items.${key}.title`)}</h3>
                <p className="uc-feature__desc">
                  {t(`user_home.features.items.${key}.description`)}
                </p>
              </span>
              <span className="uc-feature__go" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
