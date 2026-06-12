import { useId } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/shared/motion/gsap";

export interface VnWavingFlagProps {
  className?: string;
  /** `hero` = eyebrow Kỷ niệm 82 năm; `sm` = xe tăng / chi tiết nhỏ */
  size?: "hero" | "sm";
}

export function VnWavingFlag({ className, size = "hero" }: VnWavingFlagProps) {
  const waveFilterId = useId().replace(/:/g, "");
  const motionEnabled = !prefersReducedMotion();

  return (
    <span
      className={cn("uc-hero__flag-wrap", size === "sm" && "uc-vn-flag--sm", className)}
      aria-hidden="true"
    >
      <span className="uc-hero__flag-pole" />
      <span className="uc-hero__flag">
        <svg viewBox="0 0 42 28" className="uc-hero__flag-svg" role="img">
          <title>Vietnam</title>
          <defs>
            {motionEnabled ? (
              <filter id={waveFilterId} x="-18%" y="-18%" width="136%" height="136%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.01 0.055"
                  numOctaves="3"
                  seed="2"
                  result="waveSlow"
                >
                  <animate
                    attributeName="baseFrequency"
                    dur="3.8s"
                    values="0.01 0.045;0.014 0.095;0.01 0.045"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.055 0.18"
                  numOctaves="1"
                  seed="9"
                  result="waveFast"
                >
                  <animate
                    attributeName="baseFrequency"
                    dur="1.6s"
                    values="0.045 0.15;0.075 0.26;0.045 0.15"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="seed"
                    dur="4.2s"
                    values="9;14;9"
                    repeatCount="indefinite"
                  />
                </feTurbulence>
                <feBlend in="waveSlow" in2="waveFast" mode="screen" result="noise" />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="noise"
                  scale="6"
                  xChannelSelector="R"
                  yChannelSelector="G"
                >
                  <animate
                    attributeName="scale"
                    dur="2.6s"
                    values="4;8;5.5;7.5;4"
                    repeatCount="indefinite"
                  />
                </feDisplacementMap>
              </filter>
            ) : null}
            <linearGradient
              id={`${waveFilterId}-sheen`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="42"
              y2="28"
            >
              <stop offset="0%" stopColor="#fff" stopOpacity="0.18" />
              <stop offset="38%" stopColor="#fff" stopOpacity="0" />
              <stop offset="72%" stopColor="#fff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.16" />
              {motionEnabled ? (
                <animate
                  attributeName="x1"
                  dur="2.4s"
                  values="0;10;2;0"
                  repeatCount="indefinite"
                />
              ) : null}
            </linearGradient>
          </defs>
          <g
            className="uc-hero__flag-cloth"
            filter={motionEnabled ? `url(#${waveFilterId})` : undefined}
          >
            <rect width="42" height="28" fill="var(--brand-red)" />
            <path
              fill="var(--brand-gold)"
              d="M21 5.8 23.6 12.6 30.9 12.6 25.1 16.9 27.3 23.8 21 19.6 14.7 23.8 16.9 16.9 11.1 12.6 18.4 12.6Z"
            />
            <rect
              width="42"
              height="28"
              fill={`url(#${waveFilterId}-sheen)`}
              style={{ mixBlendMode: "soft-light" }}
            />
          </g>
        </svg>
      </span>
    </span>
  );
}
