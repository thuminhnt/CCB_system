import type { StoryReelBattle } from "@/features/user/story/useStoryContent";

type StoryBattleReelProps = {
  battles: StoryReelBattle[];
  reelAria: string;
};

export function StoryBattleReel({ battles, reelAria }: StoryBattleReelProps) {
  return (
    <div className="stp__reel" aria-label={reelAria} style={{ marginTop: 40 }}>
      <div className="stp__reel-track">
        {battles.map((b) => (
          <div key={b.year} className="stp__reel-card">
            <p className="stp__reel-year">{b.year}</p>
            <p className="stp__reel-event">{b.event}</p>
            <p className="stp__reel-desc">{b.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
