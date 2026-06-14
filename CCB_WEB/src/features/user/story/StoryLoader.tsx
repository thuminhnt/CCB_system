import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/shared/motion/gsap";

type StoryLoaderProps = {
  scrollCue: string;
  onComplete: () => void;
};

const LOADER_MS = 1200;

export function StoryLoader({ scrollCue, onComplete }: StoryLoaderProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => setExiting(true), LOADER_MS - 280);
    const doneTimer = window.setTimeout(onComplete, LOADER_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (prefersReducedMotion()) {
    return null;
  }

  return (
    <div
      className={`stp-loader${exiting ? " stp-loader--exit" : ""}`}
      aria-hidden="true"
    >
      <div className="stp-loader__inner">
        <span className="stp-loader__pulse" />
        <p className="stp-loader__cue">{scrollCue}</p>
      </div>
    </div>
  );
}
