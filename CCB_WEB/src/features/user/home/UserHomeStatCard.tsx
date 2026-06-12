import { cn } from "@/lib/utils";
import { UserHomeCountUp } from "@/features/user/home/UserHomeCountUp";
import type { UserHomeStat } from "@/features/user/home/userHomeService";

type Translate = (key: string, params?: Record<string, string | number>) => string;

type UserHomeStatCardProps = {
  stat: UserHomeStat;
  locale: string;
  t: Translate;
};

export function UserHomeStatCard({ stat, locale, t }: UserHomeStatCardProps) {
  const accentClass =
    stat.accent === "teal" ? "is-teal" : stat.accent === "bronze" ? "is-bronze" : "is-gold";

  return (
    <article className={cn("uc-stat", accentClass)} data-reveal>
      <span className="uc-stat__rule" aria-hidden="true" />
      <p className="uc-stat__value">
        <UserHomeCountUp value={stat.value} locale={locale} />
      </p>
      <p className="uc-stat__label">
        {t(stat.labelKey, stat.id === "activities" ? { year: new Date().getFullYear() } : undefined)}
      </p>
      <p className="uc-stat__hint">{t(stat.hintKey)}</p>
    </article>
  );
}
