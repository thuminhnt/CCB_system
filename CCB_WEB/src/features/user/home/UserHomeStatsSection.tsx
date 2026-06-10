import { UserHomeStatCard } from "@/features/user/home/UserHomeStatCard";
import type { UserHomeStat } from "@/features/user/home/userHomeService";

type UserHomeStatsSectionProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
  stats: UserHomeStat[];
  isLoading: boolean;
};

export function UserHomeStatsSection({ t, locale, stats, isLoading }: UserHomeStatsSectionProps) {
  return (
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
            : stats.map((stat) => (
                <UserHomeStatCard key={stat.id} stat={stat} locale={locale} t={t} />
              ))}
        </div>
      </div>
    </section>
  );
}
