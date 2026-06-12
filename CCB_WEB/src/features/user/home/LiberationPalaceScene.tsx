export function LiberationPalaceScene() {
  return (
    <svg
      className="uc-liberation__svg"
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="uc-lib-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-cream)" />
          <stop offset="48%" stopColor="var(--brand-warm)" />
          <stop offset="100%" stopColor="var(--brand-bronze)" />
        </linearGradient>
        <linearGradient id="uc-lib-wall-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
          <stop offset="100%" stopColor="rgba(42,16,8,0.28)" />
        </linearGradient>
        <linearGradient id="uc-lib-column" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(42,16,8,0.18)" />
          <stop offset="35%" stopColor="rgba(255,248,235,0.22)" />
          <stop offset="100%" stopColor="rgba(42,16,8,0.24)" />
        </linearGradient>
        <linearGradient id="uc-lib-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--brand-brown)" />
          <stop offset="100%" stopColor="var(--brand-maroon)" />
        </linearGradient>
        <linearGradient id="uc-lib-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--liberation-illust-wheel-inner)" />
          <stop offset="100%" stopColor="var(--liberation-road-deep)" />
        </linearGradient>
        <pattern id="uc-lib-facade" width="32" height="18" patternUnits="userSpaceOnUse">
          <rect width="32" height="18" fill="transparent" />
          <path d="M0 9 H32 M16 0 V18" stroke="rgba(42,16,8,0.07)" strokeWidth="0.75" />
        </pattern>
        <pattern id="uc-lib-fence-bars" width="11" height="1" patternUnits="userSpaceOnUse">
          <line
            x1="5.5"
            y1="0"
            x2="5.5"
            y2="124"
            stroke="var(--brand-cream)"
            strokeWidth="2"
            opacity="0.78"
          />
        </pattern>
        <pattern id="uc-lib-window" width="22" height="16" patternUnits="userSpaceOnUse">
          <rect
            x="2"
            y="2"
            width="18"
            height="12"
            fill="rgba(8,6,4,0.35)"
            stroke="rgba(42,16,8,0.45)"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <path d="M0 268 Q280 248 520 258 T1200 262 V340 H0 Z" fill="rgba(26,36,28,0.55)" />
      <path d="M380 298 L600 278 L820 298 L820 318 L380 318 Z" fill="rgba(34,48,32,0.5)" />

      <g className="uc-liberation__palace-trees" opacity="0.55">
        <ellipse cx="360" cy="268" rx="28" ry="22" fill="var(--liberation-illust-foliage-dark)" />
        <rect x="357" y="268" width="6" height="32" fill="var(--liberation-illust-trunk)" />
        <ellipse cx="410" cy="272" rx="22" ry="18" fill="var(--liberation-illust-foliage-mid)" />
        <rect x="407" y="272" width="5" height="28" fill="var(--liberation-illust-trunk)" />
        <ellipse cx="840" cy="268" rx="28" ry="22" fill="var(--liberation-illust-foliage-dark)" />
        <rect x="837" y="268" width="6" height="32" fill="var(--liberation-illust-trunk)" />
        <ellipse cx="790" cy="272" rx="22" ry="18" fill="var(--liberation-illust-foliage-mid)" />
        <rect x="787" y="272" width="5" height="28" fill="var(--liberation-illust-trunk)" />
      </g>

      <g className="uc-liberation__palace">
        <rect x="428" y="112" width="118" height="168" fill="url(#uc-lib-wall)" />
        <rect x="428" y="112" width="118" height="168" fill="url(#uc-lib-wall-depth)" />
        <rect x="654" y="112" width="118" height="168" fill="url(#uc-lib-wall)" />
        <rect x="654" y="112" width="118" height="168" fill="url(#uc-lib-wall-depth)" />
        <rect x="546" y="86" width="108" height="194" fill="url(#uc-lib-wall)" />
        <rect x="546" y="86" width="108" height="194" fill="url(#uc-lib-wall-depth)" />

        <rect x="420" y="104" width="342" height="10" fill="var(--brand-gold-muted)" opacity="0.45" />
        <rect x="538" y="78" width="124" height="12" fill="var(--brand-maroon)" opacity="0.85" />

        <rect x="440" y="128" width="94" height="52" fill="url(#uc-lib-window)" />
        <rect x="440" y="188" width="94" height="52" fill="url(#uc-lib-window)" />
        <rect x="666" y="128" width="94" height="52" fill="url(#uc-lib-window)" />
        <rect x="666" y="188" width="94" height="52" fill="url(#uc-lib-window)" />
        <rect x="558" y="102" width="84" height="44" fill="url(#uc-lib-window)" />
        <rect x="558" y="152" width="84" height="40" fill="url(#uc-lib-window)" />
        <rect x="558" y="200" width="84" height="40" fill="url(#uc-lib-window)" />

        <rect x="568" y="158" width="64" height="22" fill="rgba(255,248,235,0.12)" stroke="var(--brand-cream)" strokeWidth="1.5" opacity="0.7" />
        <path d="M568 168 H632 M568 174 H632" stroke="var(--brand-cream)" strokeWidth="1" opacity="0.5" />

        <line x1="600" y1="78" x2="600" y2="58" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.65" />
        <rect x="594" y="50" width="18" height="11" fill="var(--brand-red)" opacity="0.9" />
        <polygon points="594,55 600,52 600,58" fill="var(--brand-gold)" />

        <path d="M560 280 H640 L628 292 L572 292 Z" fill="rgba(90,72,48,0.55)" stroke="rgba(42,16,8,0.4)" strokeWidth="1" />
        <path d="M572 292 H628 L620 302 L580 302 Z" fill="rgba(74,64,52,0.65)" />
      </g>

      <path d="M0 302 L1200 302 L1200 318 L0 318 Z" fill="rgba(90,72,48,0.42)" />
      <path d="M0 318 L1200 318 L1200 326 L0 326 Z" fill="rgba(42,16,8,0.28)" />

      <g className="uc-liberation__fence-side uc-liberation__fence-side--left">
        <rect x="468" y="208" width="186" height="124" fill="url(#uc-lib-fence-bars)" />
        <line x1="468" y1="208" x2="654" y2="208" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.65" />
        <line x1="468" y1="332" x2="654" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.45" />
      </g>
      <g className="uc-liberation__fence-side uc-liberation__fence-side--right">
        <rect x="846" y="208" width="186" height="124" fill="url(#uc-lib-fence-bars)" />
        <line x1="846" y1="208" x2="1032" y2="208" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.65" />
        <line x1="846" y1="332" x2="1032" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.45" />
      </g>

      <g className="uc-liberation__gate-frame">
        <rect x="654" y="198" width="20" height="136" rx="2" fill="rgba(200,180,150,0.22)" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.75" />
        <rect x="826" y="198" width="20" height="136" rx="2" fill="rgba(200,180,150,0.22)" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.75" />
        <path d="M654 198 Q750 182 846 198" fill="none" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.6" />
        <line x1="654" y1="334" x2="846" y2="334" stroke="var(--brand-cream)" strokeWidth="2.5" opacity="0.5" />
      </g>

      <g className="uc-liberation__gate-left">
        <rect x="676" y="210" width="72" height="122" fill="url(#uc-lib-fence-bars)" />
        <line x1="676" y1="210" x2="748" y2="210" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.75" />
        <line x1="676" y1="332" x2="748" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.55" />
        <path d="M682 210 Q710 198 738 210" fill="none" stroke="var(--brand-gold)" strokeWidth="1.5" opacity="0.45" />
        <path d="M746 332 V306" stroke="var(--brand-gold-muted)" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      </g>
      <g className="uc-liberation__gate-right">
        <rect x="752" y="210" width="72" height="122" fill="url(#uc-lib-fence-bars)" />
        <line x1="752" y1="210" x2="824" y2="210" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.75" />
        <line x1="752" y1="332" x2="824" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.55" />
        <path d="M758 210 Q786 198 814 210" fill="none" stroke="var(--brand-gold)" strokeWidth="1.5" opacity="0.45" />
        <path d="M754 332 V306" stroke="var(--brand-gold-muted)" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      </g>

      <path d="M0 334 L1200 338 L1200 420 L0 420 Z" fill="url(#uc-lib-road)" />
      <g className="uc-liberation__track-marks" opacity="0.5">
        <path d="M0 354 L1180 350 M20 360 L1200 356 M40 366 L1180 362" stroke="rgba(20,16,12,0.55)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M0 372 L1150 368 M60 378 L1200 374 M100 384 L1100 380" stroke="rgba(20,16,12,0.38)" strokeWidth="2" strokeLinecap="round" />
        <path d="M0 390 L1200 386" stroke="rgba(20,16,12,0.22)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <path d="M0 342 L1200 346" stroke="rgba(244,208,63,0.14)" strokeWidth="3" />
      <path d="M0 346 L1200 350" stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="32 24" />
    </svg>
  );
}
