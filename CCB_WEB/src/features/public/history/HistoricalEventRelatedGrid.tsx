import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Calendar } from "lucide-react";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";

export type HistoricalEventRelatedItem = {
  id: string;
  to: string;
  title: string;
  meta: string;
  coverUrl?: string | null;
  fallbackIcon?: LucideIcon;
};

type HistoricalEventRelatedGridProps = {
  items: HistoricalEventRelatedItem[];
};

export function HistoricalEventRelatedGrid({ items }: HistoricalEventRelatedGridProps) {
  const { t } = useI18n();

  if (items.length === 0) return null;

  return (
    <section id="he-related" className="uc-he-related uc-he-section" data-reveal>
      <header className="uc-he-section__head">
        <p className="uc-he-section__kicker">{t("public.history.eyebrow")}</p>
        <h2 className="uc-he-section__title">{t("public.history.related")}</h2>
      </header>

      <div className="uc-he-related__grid">
        {items.map((item) => {
          const coverUrl = item.coverUrl ? resolveMediaUrl(item.coverUrl) : null;
          const FallbackIcon = item.fallbackIcon ?? Calendar;

          return (
            <Link key={item.id} to={item.to} className="uc-he-related__card">
              <div className="uc-he-related__copy">
                <span className="uc-he-related__meta">{item.meta}</span>
                <p className="uc-he-related__title">{item.title}</p>
              </div>
              <div className="uc-he-related__media" aria-hidden="true">
                {coverUrl ? (
                  <img src={coverUrl} alt="" loading="lazy" />
                ) : (
                  <span className="uc-he-related__fallback">
                    <FallbackIcon className="size-5" strokeWidth={1.5} />
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
