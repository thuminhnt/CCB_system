export function PrologueSVG() {
  return (
    <svg
      viewBox="0 0 320 240"
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 320, margin: "0 auto", display: "block" }}
    >
      <defs>
        <radialGradient id="stp-star-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--story-gold)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--story-gold)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M160 10 C175 20 190 40 195 65 C200 90 188 110 185 135 C182 155 190 175 185 195 C178 215 165 230 160 235 C155 230 142 215 135 195 C130 175 138 155 135 135 C132 110 120 90 125 65 C130 40 145 20 160 10Z"
        fill="none"
        stroke="var(--story-gold)"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M160 10 C175 20 190 40 195 65 C200 90 188 110 185 135 C182 155 190 175 185 195 C178 215 165 230 160 235 C155 230 142 215 135 195 C130 175 138 155 135 135 C132 110 120 90 125 65 C130 40 145 20 160 10Z"
        fill="var(--story-crimson)"
        fillOpacity="0.12"
      />
      <polygon
        points="160,55 163,65 173,65 165,71 168,81 160,75 152,81 155,71 147,65 157,65"
        fill="var(--story-gold)"
        fillOpacity="0.8"
      />
      <circle cx="160" cy="68" r="22" fill="url(#stp-star-glow)" opacity="0.5" />
      <line
        x1="160"
        y1="10"
        x2="160"
        y2="235"
        stroke="var(--story-gold)"
        strokeOpacity="0.06"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <line
        x1="100"
        y1="120"
        x2="220"
        y2="120"
        stroke="var(--story-gold)"
        strokeOpacity="0.06"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
    </svg>
  );
}

export function DepartureSVG() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true">
      <defs>
        <linearGradient id="stp-ship-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--story-sea-dark)" />
          <stop offset="100%" stopColor="var(--story-sea-deep)" />
        </linearGradient>
      </defs>
      <rect x="0" y="180" width="320" height="80" fill="url(#stp-ship-sea)" />
      <path
        d="M0 180 Q40 165 80 180 Q120 195 160 180 Q200 165 240 180 Q280 195 320 180 V260 H0Z"
        fill="var(--story-sea-dark)"
        fillOpacity="0.8"
      />
      <path
        d="M0 192 Q40 178 80 192 Q120 206 160 192 Q200 178 240 192 Q280 206 320 192"
        fill="none"
        stroke="var(--story-gold)"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path d="M80 180 L80 120 L240 120 L260 180Z" fill="var(--story-ship-hull)" />
      <rect x="110" y="90" width="100" height="35" fill="var(--story-ship-hull)" />
      <rect x="140" y="60" width="10" height="35" fill="var(--story-ship-shadow)" />
      <rect x="175" y="70" width="8" height="25" fill="var(--story-ship-shadow)" />
      <rect x="135" y="42" width="7" height="12" fill="var(--story-flag-blue)" />
      <rect x="142" y="42" width="7" height="12" fill="white" />
      <rect x="149" y="42" width="7" height="12" fill="var(--story-flag-red)" />
      <path
        d="M55 80 Q60 75 65 80"
        fill="none"
        stroke="var(--story-ink)"
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <path
        d="M270 95 Q275 90 280 95"
        fill="none"
        stroke="var(--story-ink)"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M285 70 Q290 65 295 70"
        fill="none"
        stroke="var(--story-ink)"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <circle cx="60" cy="40" r="20" fill="var(--story-gold)" fillOpacity="0.15" />
      <path
        d="M50 35 Q60 48 72 40 Q68 25 55 22 Q50 30 50 35Z"
        fill="var(--story-gold)"
        fillOpacity="0.3"
      />
    </svg>
  );
}

export function TorchSVG() {
  return (
    <svg viewBox="0 0 200 320" aria-hidden="true" style={{ maxWidth: 200 }}>
      <defs>
        <radialGradient id="stp-fire-core" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="var(--story-ink)" stopOpacity="0.95" />
          <stop offset="35%" stopColor="var(--story-flame-orange)" stopOpacity="0.8" />
          <stop offset="70%" stopColor="var(--story-crimson-bright)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--story-crimson)" stopOpacity="0" />
        </radialGradient>
        <filter id="stp-fire-blur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect x="88" y="200" width="24" height="110" rx="4" fill="var(--story-torch-wood)" />
      <rect x="91" y="205" width="18" height="100" rx="3" fill="var(--story-torch-wood-dark)" />
      <path d="M60 200 Q100 210 140 200 L130 165 Q100 175 70 165Z" fill="var(--story-torch-bowl)" />
      <ellipse
        cx="100"
        cy="120"
        rx="48"
        ry="70"
        fill="var(--story-crimson-bright)"
        fillOpacity="0.3"
        filter="url(#stp-fire-blur)"
        className="stp__torch-flame-outer"
      />
      <path
        d="M100 40 C115 65 130 90 125 130 C120 155 110 165 100 165 C90 165 80 155 75 130 C70 90 85 65 100 40Z"
        fill="var(--story-flame-orange)"
        fillOpacity="0.65"
        className="stp__torch-flame-mid"
      />
      <path
        d="M100 75 C108 95 115 115 112 140 C108 158 100 162 100 162 C100 162 92 158 88 140 C85 115 92 95 100 75Z"
        fill="url(#stp-fire-core)"
        className="stp__torch-flame-inner"
      />
      {[[-30, 20], [32, 30], [-20, 50], [25, 15], [-10, 35]].map(([x, y], i) => (
        <circle
          key={i}
          cx={100 + x}
          cy={120 - (y ?? 20)}
          r={1.5 + (i % 2)}
          fill="var(--story-flame-orange)"
          opacity="0.8"
          className="stp__torch-spark"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

export function IndependenceSVG() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true">
      <defs>
        <linearGradient id="stp-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--story-sky-dark)" />
          <stop offset="100%" stopColor="var(--story-sky-mid)" />
        </linearGradient>
      </defs>
      <rect width="360" height="280" fill="url(#stp-sky-grad)" />
      <rect x="0" y="220" width="360" height="60" fill="var(--story-field-dark)" />
      <rect x="40" y="140" width="280" height="85" fill="var(--story-field-green)" />
      <rect x="40" y="135" width="280" height="12" fill="var(--story-field-green-dark)" />
      <rect x="120" y="175" width="120" height="50" fill="var(--story-podium)" />
      <rect x="175" y="90" width="3" height="90" fill="var(--story-pole)" />
      <rect x="178" y="90" width="60" height="38" fill="var(--story-crimson-bright)" />
      <polygon points="208,109 213,106 213,112" fill="var(--story-flag-gold)" />
      {Array.from({ length: 24 }).map((_, i) => (
        <circle
          key={i}
          cx={30 + (i % 12) * 26}
          cy={230 + Math.floor(i / 12) * 14}
          r={3}
          fill="var(--story-ink)"
          fillOpacity={0.3 + (i % 3) * 0.15}
        />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1="180"
          y1="50"
          x2={180 + Math.cos((i * Math.PI) / 4) * 60}
          y2={50 + Math.sin((i * Math.PI) / 4) * 60}
          stroke="var(--story-gold)"
          strokeOpacity="0.15"
          strokeWidth="1"
        />
      ))}
      <circle cx="180" cy="50" r="22" fill="var(--story-gold)" fillOpacity="0.2" />
    </svg>
  );
}

export function VietnamMapSVG({
  hanoiLabel,
  saigonLabel,
  northLabel,
}: {
  hanoiLabel: string;
  saigonLabel: string;
  northLabel: string;
}) {
  return (
    <svg viewBox="0 0 200 380" aria-hidden="true" style={{ maxWidth: 180 }}>
      <defs>
        <linearGradient id="stp-map-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--story-crimson)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--story-crimson-dark)" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path
        d="M100 10 C118 20 138 42 145 68 C152 95 142 115 138 140 C134 162 142 182 138 205 C132 232 118 262 100 280 C82 262 68 232 62 205 C58 182 66 162 62 140 C58 115 48 95 55 68 C62 42 82 20 100 10Z"
        fill="url(#stp-map-fill)"
        stroke="var(--story-gold)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path
        id="stp-truong-son"
        className="stp__map-path"
        d="M80 80 C75 100 72 120 70 140 C68 165 72 185 68 210 C65 230 60 250 62 270"
        fill="none"
        stroke="var(--story-gold)"
        strokeWidth="2.5"
        strokeDasharray="6 4"
        strokeLinecap="round"
      />
      <circle cx="100" cy="55" r="5" fill="var(--story-crimson-bright)" fillOpacity="0.7" />
      <text
        x="100"
        y="45"
        textAnchor="middle"
        fontSize="9"
        fill="var(--story-gold)"
        fillOpacity="0.8"
        fontFamily="system-ui"
      >
        {hanoiLabel}
      </text>
      <circle cx="100" cy="255" r="5" fill="var(--story-crimson-bright)" fillOpacity="0.7" />
      <text
        x="100"
        y="275"
        textAnchor="middle"
        fontSize="9"
        fill="var(--story-gold)"
        fillOpacity="0.8"
        fontFamily="system-ui"
      >
        {saigonLabel}
      </text>
      <text
        x="185"
        y="15"
        textAnchor="middle"
        fontSize="10"
        fill="var(--story-ink)"
        fillOpacity="0.4"
        fontFamily="system-ui"
      >
        {northLabel}
      </text>
      <line
        x1="185"
        y1="20"
        x2="185"
        y2="36"
        stroke="var(--story-ink)"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
    </svg>
  );
}
