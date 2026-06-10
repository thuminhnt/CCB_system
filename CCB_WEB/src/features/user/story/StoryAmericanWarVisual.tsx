import { VietnamMapSVG } from "@/features/user/story/StoryIllustrations";
import type { StoryTruongSonMilestone } from "@/features/user/story/useStoryContent";

type StoryAmericanWarVisualProps = {
  mapHanoi: string;
  mapSaigon: string;
  mapNorth: string;
  milestones: StoryTruongSonMilestone[];
};

export function StoryAmericanWarVisual({
  mapHanoi,
  mapSaigon,
  mapNorth,
  milestones,
}: StoryAmericanWarVisualProps) {
  return (
    <div className="stp__map-wrap">
      <VietnamMapSVG
        hanoiLabel={mapHanoi}
        saigonLabel={mapSaigon}
        northLabel={mapNorth}
      />
      <div
        style={{
          marginTop: 20,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {milestones.map((m) => (
          <div key={m.year} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <span
              style={{
                fontFamily: "var(--stp-serif, serif)",
                fontSize: 13,
                fontWeight: 700,
                color: "var(--stp-gold)",
                minWidth: 38,
                flexShrink: 0,
              }}
            >
              {m.year}
            </span>
            <span
              style={{
                fontSize: 12,
                color: "var(--stp-ink-muted)",
                lineHeight: 1.4,
                fontFamily: "system-ui",
              }}
            >
              {m.event}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
