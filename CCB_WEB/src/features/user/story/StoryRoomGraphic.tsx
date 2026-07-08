import type { StoryRoomId } from "./storyRoomDefs";

type StoryRoomGraphicProps = {
  roomId: StoryRoomId;
};

/** CSS animated fallback when Three.js is off. */
export function StoryRoomGraphic({ roomId }: StoryRoomGraphicProps) {
  return (
    <div className={`stp-graphic stp-graphic--${roomId}`} aria-hidden="true">
      <div className="stp-graphic__glow" />
      {roomId === "1890" ? (
        <>
          <div className="stp-graphic__moon" />
          <div className="stp-graphic__hills" />
          <div className="stp-graphic__hut stp-graphic__hut--1" />
          <div className="stp-graphic__hut stp-graphic__hut--2" />
          <div className="stp-graphic__hut stp-graphic__hut--3" />
          <div className="stp-graphic__pond" />
          <div className="stp-graphic__bamboo stp-graphic__bamboo--left" />
          <div className="stp-graphic__bamboo stp-graphic__bamboo--right" />
          <div className="stp-graphic__fireflies" />
        </>
      ) : null}
      {roomId === "1911" ? (
        <>
          <div className="stp-graphic__wave stp-graphic__wave--1" />
          <div className="stp-graphic__wave stp-graphic__wave--2" />
          <div className="stp-graphic__ship" />
        </>
      ) : null}
      {roomId === "1945" ? (
        <>
          <div className="stp-graphic__rays" />
          <div className="stp-graphic__star" />
        </>
      ) : null}
      {roomId === "1954" ? (
        <>
          <div className="stp-graphic__peak stp-graphic__peak--1" />
          <div className="stp-graphic__peak stp-graphic__peak--2" />
          <div className="stp-graphic__peak stp-graphic__peak--3" />
          <div className="stp-graphic__ripple" />
        </>
      ) : null}
      {roomId === "1972" ? (
        <>
          <div className="stp-graphic__sky-night" />
          <div className="stp-graphic__searchlight stp-graphic__searchlight--1" />
          <div className="stp-graphic__searchlight stp-graphic__searchlight--2" />
          <div className="stp-graphic__tracer" />
        </>
      ) : null}
      {roomId === "1975" ? (
        <>
          <div className="stp-graphic__arc stp-graphic__arc--left" />
          <div className="stp-graphic__arc stp-graphic__arc--right" />
          <div className="stp-graphic__tank" />
          <div className="stp-graphic__sunburst" />
          <div className="stp-graphic__flag" />
        </>
      ) : null}
    </div>
  );
}
