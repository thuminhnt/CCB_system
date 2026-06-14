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
    <section className="stp-outro" data-scene-index={5} aria-labelledby="stp-outro-title">
      <div className="stp-outro__content">
        <p className="stp-outro__date">{epilogue.date}</p>
        <h2 id="stp-outro-title" className="stp-outro__title">
          {epilogue.titlePeace}
          <span className="stp-outro__dot">.</span> {epilogue.titleUnity}
          <span className="stp-outro__dot">.</span> {epilogue.titleFreedom}
          <span className="stp-outro__dot">.</span>
        </h2>
        <p className="stp-outro__quote">{epilogue.quote}</p>

        <div className="stp-outro__actions">
          <Link to={epilogue.ctaTo} className="stp-outro__btn stp-outro__btn--primary">
            {epilogue.cta}
            <span aria-hidden="true">→</span>
          </Link>
          <Link to={epilogue.ctaSecondaryTo} className="stp-outro__btn stp-outro__btn--ghost">
            {epilogue.ctaSecondary}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
