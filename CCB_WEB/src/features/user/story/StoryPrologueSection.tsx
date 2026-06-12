type StoryPrologueUi = {
  prologueAria: string;
  prologueEyebrow: string;
  prologueTitleLine1: string;
  prologueTitleLine2: string;
  prologueTitleLine3: string;
  prologueLead: string;
  scrollCue: string;
};

type StoryPrologueSectionProps = {
  ui: StoryPrologueUi;
};

export function StoryPrologueSection({ ui }: StoryPrologueSectionProps) {
  return (
    <section className="stp__prologue" aria-label={ui.prologueAria}>
      <div className="stp__prologue-bg" aria-hidden="true" />
      <div className="stp__prologue-stars" aria-hidden="true" />
      <div className="stp__prologue-scrim" aria-hidden="true" />

      <div className="stp__prologue-content">
        <p className="stp__prologue-eyebrow">{ui.prologueEyebrow}</p>
        <h1 className="stp__prologue-title">
          <span className="stp__prologue-title-line">{ui.prologueTitleLine1}</span>
          <span className="stp__prologue-title-line stp__prologue-title-line--gold">
            {ui.prologueTitleLine2}
          </span>
          <span className="stp__prologue-title-line">{ui.prologueTitleLine3}</span>
        </h1>
        <p className="stp__prologue-lead">{ui.prologueLead}</p>
        <div className="stp__prologue-years">
          <span className="stp__prologue-years-line" aria-hidden="true" />
          <span>1890</span>
          <span className="stp__prologue-years-sep">—</span>
          <span>1975</span>
          <span className="stp__prologue-years-line" aria-hidden="true" />
        </div>
      </div>

      <div className="stp__scroll-cue" aria-hidden="true">
        <div className="stp__scroll-cue-line" />
        <span>{ui.scrollCue}</span>
      </div>
    </section>
  );
}
