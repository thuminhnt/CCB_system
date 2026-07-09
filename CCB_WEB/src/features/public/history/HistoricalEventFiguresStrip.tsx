import { Link } from "react-router-dom";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";

type HistoricalEventFiguresStripProps = {
  figures: HistoricalFigure[];
};

export function HistoricalEventFiguresStrip({ figures }: HistoricalEventFiguresStripProps) {
  const { t } = useI18n();

  if (figures.length === 0) return null;

  return (
    <section id="he-figures" className="uc-he-figures uc-he-section" data-reveal>
      <header className="uc-he-section__head">
        <p className="uc-he-section__kicker">{t("public.history.figures_kicker")}</p>
        <h2 className="uc-he-section__title">{t("public.history.figures")}</h2>
      </header>

      <div className="uc-he-figures__scroll">
        {figures.map((figure) => {
          const portraitUrl = figure.imageUrl ? resolveMediaUrl(figure.imageUrl) : null;
          const content = (
            <>
              <div className="uc-he-figure-card__head">
                {portraitUrl ? (
                  <img
                    src={portraitUrl}
                    alt=""
                    loading="lazy"
                    className="uc-he-figure-card__portrait"
                  />
                ) : null}
                <div>
                  <p className="uc-he-figure-card__name">{figure.name}</p>
                  {figure.roleInEvent ? (
                    <p className="uc-he-figure-card__role">{figure.roleInEvent}</p>
                  ) : null}
                </div>
              </div>
              {figure.biography ? (
                <p className="uc-he-figure-card__bio">{figure.biography}</p>
              ) : null}
              {figure.veteranId ? (
                <span className="uc-he-figure-card__link">
                  {figure.veteranName ?? t("public.history.view_veteran_profile")}
                  <span aria-hidden="true"> →</span>
                </span>
              ) : null}
            </>
          );

          if (figure.veteranId) {
            return (
              <Link
                key={figure.id}
                to={`/veterans/${figure.veteranId}`}
                className="uc-he-figure-card"
              >
                {content}
              </Link>
            );
          }

          return (
            <article key={figure.id} className="uc-he-figure-card">
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
