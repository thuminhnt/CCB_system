import { Link } from "react-router-dom";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { UserPortalDetailGallery } from "@/features/user/_shared/portal/UserPortalDetail";

type HistoricalEventNarrativeProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  historicalContext?: string | null;
  keyDevelopments?: string | null;
  galleryUrls: string[];
  figures: HistoricalFigure[];
};

function splitBlocks(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export function HistoricalEventNarrative({
  t,
  historicalContext,
  keyDevelopments,
  galleryUrls,
  figures,
}: HistoricalEventNarrativeProps) {
  const contextBlocks = historicalContext ? splitBlocks(historicalContext) : [];
  const developmentSteps = keyDevelopments ? splitBlocks(keyDevelopments) : [];
  const hasNarrative = contextBlocks.length > 0 || developmentSteps.length > 0;

  if (!hasNarrative && galleryUrls.length === 0 && figures.length === 0) {
    return null;
  }

  let chapterIndex = 0;

  return (
    <div className="uc-history-narrative">
      {contextBlocks.length > 0 ? (
        <article className="uc-history-chapter" data-reveal>
          <div className="uc-history-chapter__rail" aria-hidden="true">
            <span className="uc-history-chapter__index">
              {String(++chapterIndex).padStart(2, "0")}
            </span>
            <span className="uc-history-chapter__spine" />
          </div>
          <div className="uc-history-chapter__content">
            <p className="uc-history-chapter__kicker">{t("public.history.eyebrow")}</p>
            <h2 className="uc-history-chapter__title">{t("public.history.context")}</h2>
            <div className="uc-history-chapter__prose">
              {contextBlocks.map((block, index) => (
                <p
                  key={block}
                  className={
                    index === 0
                      ? "uc-history-chapter__lead"
                      : "uc-history-chapter__paragraph"
                  }
                >
                  {block}
                </p>
              ))}
            </div>
          </div>
        </article>
      ) : null}

      {developmentSteps.length > 0 ? (
        <article className="uc-history-chapter uc-history-chapter--steps" data-reveal>
          <div className="uc-history-chapter__rail" aria-hidden="true">
            <span className="uc-history-chapter__index">
              {String(++chapterIndex).padStart(2, "0")}
            </span>
            <span className="uc-history-chapter__spine" />
          </div>
          <div className="uc-history-chapter__content">
            <p className="uc-history-chapter__kicker">{t("public.history.developments_kicker")}</p>
            <h2 className="uc-history-chapter__title">{t("public.history.developments")}</h2>
            <ol className="uc-history-steps">
              {developmentSteps.map((step, index) => (
                <li key={step} className="uc-history-step" data-reveal>
                  <span className="uc-history-step__dot" aria-hidden="true" />
                  <div className="uc-history-step__body">
                    <span className="uc-history-step__label">
                      {t("public.history.step_label", { step: index + 1 })}
                    </span>
                    <p className="uc-history-step__text">{step}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </article>
      ) : null}

      {galleryUrls.length > 0 ? (
        <section className="uc-history-gallery-block" data-reveal>
          <p className="uc-history-gallery-block__kicker">
            {t("public.history.gallery_kicker")}
          </p>
          <UserPortalDetailGallery imageUrls={galleryUrls} />
        </section>
      ) : null}

      {figures.length > 0 ? (
        <section className="uc-history-figures-block" data-reveal>
          <header className="uc-history-figures-block__head">
            <p className="uc-history-figures-block__kicker">{t("public.history.figures_kicker")}</p>
            <h2 className="uc-history-figures-block__title">{t("public.history.figures")}</h2>
          </header>
          <ul className="uc-history-figures">
            {figures.map((fig, index) => (
              <li key={fig.id} className="uc-history-figure-card" data-reveal>
                <span className="uc-history-figure-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="uc-history-figure-card__mark" aria-hidden="true">
                  &ldquo;
                </span>
                <div className="uc-history-figure-card__body">
                  <p className="uc-history-figure-card__name">{fig.name}</p>
                  {fig.roleInEvent ? (
                    <p className="uc-history-figure-card__role">{fig.roleInEvent}</p>
                  ) : null}
                  {fig.biography ? (
                    <p className="uc-history-figure-card__bio">{fig.biography}</p>
                  ) : null}
                  {fig.veteranId ? (
                    <Link
                      to={`/veterans/${fig.veteranId}`}
                      className="uc-history-figure-card__link"
                    >
                      {fig.veteranName ?? t("public.history.view_veteran_profile")}
                      <span aria-hidden="true"> →</span>
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
