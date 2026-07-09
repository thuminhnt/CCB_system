import { useI18n } from "@/i18n/I18nProvider";

type HistoricalEventNarrativeProps = {
  historicalContext?: string | null;
  keyDevelopments?: string | null;
};

function splitBlocks(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export function HistoricalEventNarrative({
  historicalContext,
  keyDevelopments,
}: HistoricalEventNarrativeProps) {
  const { t } = useI18n();
  const contextBlocks = historicalContext ? splitBlocks(historicalContext) : [];
  const developmentSteps = keyDevelopments ? splitBlocks(keyDevelopments) : [];

  if (contextBlocks.length === 0 && developmentSteps.length === 0) {
    return null;
  }

  return (
    <div id="he-story" className="uc-he-narrative">
      {contextBlocks.length > 0 ? (
        <section className="uc-he-section" data-reveal>
          <header className="uc-he-section__head">
            <p className="uc-he-section__kicker">{t("public.history.eyebrow")}</p>
            <h2 className="uc-he-section__title">{t("public.history.context")}</h2>
          </header>
          <div className="uc-he-prose">
            {contextBlocks.map((block, index) => (
              <p key={block} className={index === 0 ? "uc-he-prose__lead" : undefined}>
                {block}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {developmentSteps.length > 0 ? (
        <section className="uc-he-section" data-reveal>
          <header className="uc-he-section__head">
            <p className="uc-he-section__kicker">{t("public.history.developments_kicker")}</p>
            <h2 className="uc-he-section__title">{t("public.history.developments")}</h2>
          </header>
          <ol className="uc-he-timeline">
            {developmentSteps.map((step, index) => (
              <li key={step} className="uc-he-timeline__item">
                <div className="uc-he-timeline__rail" aria-hidden="true">
                  <span className="uc-he-timeline__dot" />
                  <span className="uc-he-timeline__line" />
                </div>
                <div>
                  <span className="uc-he-timeline__label">
                    {t("public.history.step_label", { step: index + 1 })}
                  </span>
                  <p className="uc-he-timeline__text">{step}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
