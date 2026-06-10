import { Link } from "react-router-dom";

type StoryEpilogue = {
  date: string;
  titlePeace: string;
  titleUnity: string;
  titleFreedom: string;
  quote: string;
  cta: string;
  ctaSecondary: string;
  ctaTo: string;
  ctaSecondaryTo: string;
};

type StoryEpilogueSectionProps = {
  epilogue: StoryEpilogue;
};

export function StoryEpilogueSection({ epilogue }: StoryEpilogueSectionProps) {
  return (
    <section className="stp__epilogue" aria-labelledby="stp-epilogue-title">
      <div className="stp__epilogue-bg" aria-hidden="true" />

      <div className="stp__epilogue-content">
        <p className="stp__epilogue-date">{epilogue.date}</p>
        <h2 id="stp-epilogue-title" className="stp__epilogue-title">
          {epilogue.titlePeace}
          <span className="stp__epilogue-title-dot">.</span> {epilogue.titleUnity}
          <span className="stp__epilogue-title-dot">.</span> {epilogue.titleFreedom}
          <span className="stp__epilogue-title-dot">.</span>
        </h2>
        <p className="stp__epilogue-quote">{epilogue.quote}</p>

        <div className="stp__epilogue-ctas">
          <Link to={epilogue.ctaTo} id="stp-cta-veterans" className="stp-btn stp-btn--primary">
            {epilogue.cta}
            <span className="stp-btn__arrow" aria-hidden="true">
              →
            </span>
          </Link>
          <Link
            to={epilogue.ctaSecondaryTo}
            id="stp-cta-history"
            className="stp-btn stp-btn--ghost"
          >
            {epilogue.ctaSecondary}
            <span className="stp-btn__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
