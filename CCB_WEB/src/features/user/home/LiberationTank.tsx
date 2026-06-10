import { forwardRef } from "react";
import { VnWavingFlag } from "@/features/user/home/VnWavingFlag";

export const LiberationTank = forwardRef<HTMLDivElement>(function LiberationTank(_props, ref) {
  return (
    <div ref={ref} className="uc-liberation__tank-wrap" aria-hidden="true">
      <span className="uc-liberation__tank-ground-shadow" />
      <div className="uc-liberation__tank-body">
        <VnWavingFlag size="sm" className="uc-liberation__tank-flag" />
        <span className="uc-liberation__exhaust-plume" />
        <span className="uc-liberation__exhaust-plume uc-liberation__exhaust-plume--2" />
        <svg className="uc-liberation__tank-svg" viewBox="0 0 200 116" aria-hidden="true">
          <defs>
            <linearGradient id="uc-lib-track-band" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--liberation-illust-tank-top)" />
              <stop offset="100%" stopColor="var(--liberation-illust-tank-bottom)" />
            </linearGradient>
          </defs>

          <path d="M10 94 L188 88 L186 104 L8 108 Z" fill="url(#uc-lib-track-band)" />
          <path d="M14 90 L184 84" stroke="var(--liberation-illust-stroke)" strokeWidth="2.5" strokeLinecap="round" />

          <circle cx="34" cy="96" r="12" fill="var(--liberation-illust-wheel-outer)" />
          <circle cx="34" cy="96" r="7.5" fill="var(--liberation-illust-wheel-inner)" />
          <circle cx="62" cy="95" r="12" fill="var(--liberation-illust-wheel-outer)" />
          <circle cx="62" cy="95" r="7.5" fill="var(--liberation-illust-wheel-inner)" />
          <circle cx="90" cy="94" r="12" fill="var(--liberation-illust-wheel-outer)" />
          <circle cx="90" cy="94" r="7.5" fill="var(--liberation-illust-wheel-inner)" />
          <circle cx="118" cy="93" r="12" fill="var(--liberation-illust-wheel-outer)" />
          <circle cx="118" cy="93" r="7.5" fill="var(--liberation-illust-wheel-inner)" />
          <circle cx="162" cy="90" r="10" fill="var(--liberation-illust-wheel-small-outer)" />
          <circle cx="162" cy="90" r="6" fill="var(--liberation-illust-wheel-small-inner)" />

          <path d="M20 88 L176 82 L168 64 L30 70 Z" fill="var(--liberation-illust-green-dark)" />
          <path d="M30 70 L168 64 L162 56 L36 62 Z" fill="var(--liberation-illust-green-mid)" />
          <path d="M148 82 L176 82 L168 64 L154 66 Z" fill="var(--liberation-illust-green-shadow)" />
          <path d="M20 88 L30 70 L36 62 L24 78 Z" fill="var(--liberation-illust-green-deep)" />

          <path d="M42 74 L68 72 L66 80 L40 82 Z" fill="var(--liberation-illust-green-accent)" />
          <path d="M78 70 L104 68 L102 77 L76 79 Z" fill="var(--liberation-illust-green-olive)" />
          <path d="M112 67 L138 65 L136 74 L110 76 Z" fill="var(--liberation-illust-green-tan)" />
          <path d="M52 66 L72 64 L70 70 L50 72 Z" fill="var(--liberation-illust-green-base)" />

          <path d="M22 80 L150 74" stroke="var(--liberation-illust-green-shadow)" strokeWidth="2.5" strokeLinecap="round" />

          <path d="M74 62 L132 58 L130 44 L78 48 Z" fill="var(--liberation-illust-green-light)" />
          <path d="M78 48 L130 44 L126 38 L82 42 Z" fill="var(--liberation-illust-green-bright)" />
          <path d="M112 58 L132 58 L130 44 L116 46 Z" fill="var(--liberation-illust-green-muted)" />
          <rect x="94" y="34" width="20" height="11" rx="1" fill="var(--liberation-illust-green-panel)" />
          <path d="M96 34 L114 34 L112 30 L98 31 Z" fill="var(--liberation-illust-green-panel-dark)" />

          <path d="M132 50 L194 42 L196 48 L134 56 Z" fill="var(--liberation-illust-hull)" />
          <path d="M194 42 L200 41 L200 45 L196 48 Z" fill="var(--liberation-illust-hull-shadow)" />
          <rect x="186" y="41" width="6" height="5" rx="0.5" fill="var(--liberation-illust-detail)" />

          <line x1="104" y1="34" x2="104" y2="16" stroke="var(--liberation-illust-antenna)" strokeWidth="2" strokeLinecap="round" />

          <path
            fill="var(--brand-red)"
            d="M48 76 L50.2 71.5 54.8 71.5 51.2 68.5 52.8 64 48 66.8 43.2 64 44.8 68.5 41.2 71.5 45.8 71.5 Z"
          />

          <rect x="138" y="68" width="26" height="14" rx="2" fill="rgba(0,0,0,0.2)" />
          <text
            x="142"
            y="78"
            fill="var(--brand-cream)"
            fontSize="11"
            fontFamily="system-ui, sans-serif"
            fontWeight="700"
            letterSpacing="0.08em"
          >
            390
          </text>
        </svg>
      </div>
    </div>
  );
});
