export function StoryOrnamentDivider() {
  return (
    <div
      style={{
        background: "var(--stp-bg)",
        padding: "40px 0",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div className="stp__ornament">
        <span className="stp__ornament-line" aria-hidden="true" />
        <span className="stp__ornament-star" aria-hidden="true" />
        <span className="stp__ornament-line" aria-hidden="true" />
      </div>
    </div>
  );
}
