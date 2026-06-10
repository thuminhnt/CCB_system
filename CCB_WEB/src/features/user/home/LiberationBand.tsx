import { useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { VnWavingFlag } from "@/features/user/home/VnWavingFlag";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";

const DUST_COUNT = 12;
const DEBRIS_COUNT = 6;
/** Tank reaches the gate at this beat — gates fall only here, not before. */
const TANK_IMPACT_AT = 2.55;

const GATE_IMPACT_LEFT = { rotation: -102, skewX: -14, x: -42, y: -14 };
const GATE_IMPACT_RIGHT = { rotation: 94, skewX: 16, x: 46, y: -16 };

/**
 * Cinematic scene: tank 390 drives left → right and breaches the palace gate.
 * Plays automatically once when scrolled into view (no pin — avoids layout bugs).
 */
export function LiberationBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tankRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const tankWrap = tankRef.current;
      if (!section || !stage || !tankWrap) return;

      const gateL = section.querySelector<SVGGElement>(".uc-liberation__gate-left");
      const gateR = section.querySelector<SVGGElement>(".uc-liberation__gate-right");

      if (prefersReducedMotion()) {
        section.classList.add("is-active", "is-complete");
        gsap.set(tankWrap, { left: "56%" });
        if (gateL && gateR) {
          gsap.set(gateL, GATE_IMPACT_LEFT);
          gsap.set(gateR, GATE_IMPACT_RIGHT);
        }
        return;
      }

      const flash = section.querySelector<HTMLDivElement>(".uc-liberation__flash");
      const caption = section.querySelector<HTMLDivElement>(".uc-liberation__caption");
      const spotlight = section.querySelector<HTMLDivElement>(".uc-liberation__spotlight");
      const trackDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__track-dust");
      const impactDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__dust-bit");
      const debris = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__debris-bit");
      const exhaust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__exhaust-plume");
      const impactCloud = section.querySelector<HTMLDivElement>(".uc-liberation__impact-cloud");

      if (!gateL || !gateR || !flash || !caption || !spotlight || !impactCloud) return;

      gsap.set(gateL, { transformOrigin: "100% 100%", svgOrigin: "750 334" });
      gsap.set(gateR, { transformOrigin: "0% 100%", svgOrigin: "750 334" });
      gsap.set(tankWrap, { left: "-18%" });
      gsap.set(caption, { autoAlpha: 0, y: 28 });
      gsap.set(flash, { autoAlpha: 0 });
      gsap.set(impactCloud, { autoAlpha: 0, scale: 0.6 });
      gsap.set(exhaust, { autoAlpha: 0, scaleY: 0.4 });
      gsap.set([...trackDust, ...impactDust, ...debris], { autoAlpha: 0, scale: 0.4 });

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: CINEMATIC_EASE },
        onComplete: () => section.classList.add("is-complete"),
      });

      tl.to(spotlight, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0)
        .to(tankWrap, { left: "56%", duration: TANK_IMPACT_AT, ease: "power2.in" }, 0)
        .to(
          exhaust,
          { autoAlpha: 0.55, scaleY: 1, stagger: 0.08, duration: 0.4, ease: "power1.out" },
          0.35
        )
        .to(
          trackDust,
          {
            autoAlpha: 0.55,
            scale: 1,
            stagger: 0.06,
            duration: TANK_IMPACT_AT - 0.2,
            ease: "none",
          },
          0.15
        )
        .to(gateL, { ...GATE_IMPACT_LEFT, duration: 0.38, ease: "power4.out" }, TANK_IMPACT_AT)
        .to(gateR, { ...GATE_IMPACT_RIGHT, duration: 0.4, ease: "power4.out" }, TANK_IMPACT_AT)
        .to(flash, { autoAlpha: 0.95, duration: 0.06 }, TANK_IMPACT_AT)
        .to(flash, { autoAlpha: 0, duration: 0.4 }, TANK_IMPACT_AT + 0.14)
        .to(
          impactCloud,
          { autoAlpha: 0.85, scale: 1.15, duration: 0.2, ease: "power2.out" },
          TANK_IMPACT_AT
        )
        .to(
          impactCloud,
          { autoAlpha: 0, scale: 1.45, duration: 0.65, ease: "power2.in" },
          TANK_IMPACT_AT + 0.18
        )
        .to(
          stage,
          {
            keyframes: { x: [0, -10, 9, -6, 6, -2, 0] },
            duration: 0.5,
            ease: "power1.inOut",
          },
          TANK_IMPACT_AT
        )
        .to(
          impactDust,
          { autoAlpha: 1, scale: 1, stagger: 0.02, duration: 0.1 },
          TANK_IMPACT_AT + 0.02
        )
        .to(
          impactDust,
          {
            x: (i) => (i % 2 === 0 ? -48 - i * 9 : 44 + i * 8),
            y: (i) => -20 - (i % 3) * 14,
            autoAlpha: 0,
            scale: 1.65,
            stagger: 0.025,
            duration: 0.6,
            ease: "power2.out",
          },
          TANK_IMPACT_AT + 0.06
        )
        .to(
          debris,
          { autoAlpha: 1, scale: 1, rotation: (i) => (i % 2 === 0 ? -25 : 30), stagger: 0.03, duration: 0.12 },
          TANK_IMPACT_AT + 0.04
        )
        .to(
          debris,
          {
            x: (i) => (i % 2 === 0 ? -55 - i * 10 : 50 + i * 9),
            y: (i) => -28 - (i % 4) * 10,
            rotation: (i) => (i % 2 === 0 ? -90 : 110),
            autoAlpha: 0,
            scale: 1.2,
            stagger: 0.03,
            duration: 0.7,
            ease: "power3.out",
          },
          TANK_IMPACT_AT + 0.08
        )
        .to(exhaust, { autoAlpha: 0.75, scaleY: 1.2, duration: 0.15 }, TANK_IMPACT_AT)
        .to(exhaust, { autoAlpha: 0.35, scaleY: 0.9, duration: 0.5 }, TANK_IMPACT_AT + 0.2)
        .to(
          caption,
          { autoAlpha: 1, y: 0, duration: 0.7, ease: CINEMATIC_EASE_EXPO },
          TANK_IMPACT_AT + 0.38
        );

      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        once: true,
        invalidateOnRefresh: true,
        onEnter: () => {
          section.classList.add("is-active");
          tl.play();
        },
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef, dependencies: [] }
  );

  return (
    <section
      ref={sectionRef}
      className="uc-liberation"
      aria-label={t("user_home.liberation.aria")}
    >
      <div ref={stageRef} className="uc-liberation__stage">
        <div className="uc-liberation__sky" aria-hidden="true" />
        <div className="uc-liberation__road-bed" aria-hidden="true" />
        <div className="uc-liberation__spotlight" aria-hidden="true" />
        <div className="uc-liberation__flash" aria-hidden="true" />
        <div className="uc-liberation__impact-cloud" aria-hidden="true" />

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
              <stop offset="0%" stopColor="#4a4034" />
              <stop offset="100%" stopColor="#2e2820" />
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

          <path
            d="M380 298 L600 278 L820 298 L820 318 L380 318 Z"
            fill="rgba(34,48,32,0.5)"
          />

          <g className="uc-liberation__palace-trees" opacity="0.55">
            <ellipse cx="360" cy="268" rx="28" ry="22" fill="#1a2818" />
            <rect x="357" y="268" width="6" height="32" fill="#1a2014" />
            <ellipse cx="410" cy="272" rx="22" ry="18" fill="#1c2a1c" />
            <rect x="407" y="272" width="5" height="28" fill="#1a2014" />
            <ellipse cx="840" cy="268" rx="28" ry="22" fill="#1a2818" />
            <rect x="837" y="268" width="6" height="32" fill="#1a2014" />
            <ellipse cx="790" cy="272" rx="22" ry="18" fill="#1c2a1c" />
            <rect x="787" y="272" width="5" height="28" fill="#1a2014" />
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
            <path
              d="M568 168 H632 M568 174 H632"
              stroke="var(--brand-cream)"
              strokeWidth="1"
              opacity="0.5"
            />

            <line x1="600" y1="78" x2="600" y2="58" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.65" />
            <rect x="594" y="50" width="18" height="11" fill="var(--brand-red)" opacity="0.9" />
            <polygon points="594,55 600,52 600,58" fill="var(--brand-gold)" />

            <path
              d="M560 280 H640 L628 292 L572 292 Z"
              fill="rgba(90,72,48,0.55)"
              stroke="rgba(42,16,8,0.4)"
              strokeWidth="1"
            />
            <path
              d="M572 292 H628 L620 302 L580 302 Z"
              fill="rgba(74,64,52,0.65)"
            />
          </g>

          <path
            d="M0 302 L1200 302 L1200 318 L0 318 Z"
            fill="rgba(90,72,48,0.42)"
          />
          <path
            d="M0 318 L1200 318 L1200 326 L0 326 Z"
            fill="rgba(42,16,8,0.28)"
          />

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
            <path
              d="M654 198 Q750 182 846 198"
              fill="none"
              stroke="var(--brand-gold-muted)"
              strokeWidth="2.5"
              opacity="0.6"
            />
            <line x1="654" y1="334" x2="846" y2="334" stroke="var(--brand-cream)" strokeWidth="2.5" opacity="0.5" />
          </g>

          <g className="uc-liberation__gate-left">
            <rect x="676" y="210" width="72" height="122" fill="url(#uc-lib-fence-bars)" />
            <line x1="676" y1="210" x2="748" y2="210" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.75" />
            <line x1="676" y1="332" x2="748" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.55" />
            <path
              d="M682 210 Q710 198 738 210"
              fill="none"
              stroke="var(--brand-gold)"
              strokeWidth="1.5"
              opacity="0.45"
            />
            <path d="M746 332 V306" stroke="var(--brand-gold-muted)" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          </g>
          <g className="uc-liberation__gate-right">
            <rect x="752" y="210" width="72" height="122" fill="url(#uc-lib-fence-bars)" />
            <line x1="752" y1="210" x2="824" y2="210" stroke="var(--brand-gold-muted)" strokeWidth="2.5" opacity="0.75" />
            <line x1="752" y1="332" x2="824" y2="332" stroke="var(--brand-cream)" strokeWidth="2" opacity="0.55" />
            <path
              d="M758 210 Q786 198 814 210"
              fill="none"
              stroke="var(--brand-gold)"
              strokeWidth="1.5"
              opacity="0.45"
            />
            <path d="M754 332 V306" stroke="var(--brand-gold-muted)" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          </g>

          <path
            d="M0 334 L1200 338 L1200 420 L0 420 Z"
            fill="url(#uc-lib-road)"
          />
          <g className="uc-liberation__track-marks" opacity="0.5">
            <path
              d="M0 354 L1180 350 M20 360 L1200 356 M40 366 L1180 362"
              stroke="rgba(20,16,12,0.55)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M0 372 L1150 368 M60 378 L1200 374 M100 384 L1100 380"
              stroke="rgba(20,16,12,0.38)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M0 390 L1200 386"
              stroke="rgba(20,16,12,0.22)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
          <path d="M0 342 L1200 346" stroke="rgba(244,208,63,0.14)" strokeWidth="3" />
          <path
            d="M0 346 L1200 350"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
            strokeDasharray="32 24"
          />
        </svg>

        <div ref={tankRef} className="uc-liberation__tank-wrap" aria-hidden="true">
          <span className="uc-liberation__tank-ground-shadow" />
          <div className="uc-liberation__tank-body">
            <VnWavingFlag size="sm" className="uc-liberation__tank-flag" />
            <span className="uc-liberation__exhaust-plume" />
            <span className="uc-liberation__exhaust-plume uc-liberation__exhaust-plume--2" />
            <svg className="uc-liberation__tank-svg" viewBox="0 0 200 116" aria-hidden="true">
              <defs>
                <linearGradient id="uc-lib-track-band" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a4038" />
                  <stop offset="100%" stopColor="#1a1e18" />
                </linearGradient>
              </defs>

              <path
                d="M10 94 L188 88 L186 104 L8 108 Z"
                fill="url(#uc-lib-track-band)"
              />
              <path
                d="M14 90 L184 84"
                stroke="#121610"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <circle cx="34" cy="96" r="12" fill="#8a7450" />
              <circle cx="34" cy="96" r="7.5" fill="#4a4034" />
              <circle cx="62" cy="95" r="12" fill="#8a7450" />
              <circle cx="62" cy="95" r="7.5" fill="#4a4034" />
              <circle cx="90" cy="94" r="12" fill="#8a7450" />
              <circle cx="90" cy="94" r="7.5" fill="#4a4034" />
              <circle cx="118" cy="93" r="12" fill="#8a7450" />
              <circle cx="118" cy="93" r="7.5" fill="#4a4034" />
              <circle cx="162" cy="90" r="10" fill="#6a5c44" />
              <circle cx="162" cy="90" r="6" fill="#3a3428" />

              <path d="M20 88 L176 82 L168 64 L30 70 Z" fill="#4f6138" />
              <path d="M30 70 L168 64 L162 56 L36 62 Z" fill="#5f7344" />
              <path d="M148 82 L176 82 L168 64 L154 66 Z" fill="#3a4a2c" />
              <path d="M20 88 L30 70 L36 62 L24 78 Z" fill="#3d4e30" />

              <path d="M42 74 L68 72 L66 80 L40 82 Z" fill="#9a8a58" />
              <path d="M78 70 L104 68 L102 77 L76 79 Z" fill="#3f5234" />
              <path d="M112 67 L138 65 L136 74 L110 76 Z" fill="#8a7a50" />
              <path d="M52 66 L72 64 L70 70 L50 72 Z" fill="#4a5c38" />

              <path
                d="M22 80 L150 74"
                stroke="#2a3420"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <path d="M74 62 L132 58 L130 44 L78 48 Z" fill="#566842" />
              <path d="M78 48 L130 44 L126 38 L82 42 Z" fill="#6a7c50" />
              <path d="M112 58 L132 58 L130 44 L116 46 Z" fill="#3f4f32" />
              <rect x="94" y="34" width="20" height="11" rx="1" fill="#4f5f3c" />
              <path d="M96 34 L114 34 L112 30 L98 31 Z" fill="#3d4a30" />

              <path d="M132 50 L194 42 L196 48 L134 56 Z" fill="#3a4434" />
              <path d="M194 42 L200 41 L200 45 L196 48 Z" fill="#252a24" />
              <rect x="186" y="41" width="6" height="5" rx="0.5" fill="#2a3028" />

              <line x1="104" y1="34" x2="104" y2="16" stroke="#1a1814" strokeWidth="2" strokeLinecap="round" />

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

        <div className="uc-liberation__track-dusts" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={`track-${i}`}
              className="uc-liberation__track-dust"
              style={{ left: `${6 + i * 7}%`, bottom: `${14 + (i % 2)}%` }}
            />
          ))}
        </div>

        <div className="uc-liberation__dusts" aria-hidden="true">
          {Array.from({ length: DUST_COUNT }).map((_, i) => (
            <span
              key={`dust-${i}`}
              className="uc-liberation__dust-bit"
              style={{
                left: `${50 + (i % 6) * 2.2}%`,
                bottom: `${18 + (i % 4) * 2.5}%`,
              }}
            />
          ))}
        </div>

        <div className="uc-liberation__debris" aria-hidden="true">
          {Array.from({ length: DEBRIS_COUNT }).map((_, i) => (
            <span
              key={`debris-${i}`}
              className="uc-liberation__debris-bit"
              style={{
                left: `${54 + (i % 3) * 3}%`,
                bottom: `${22 + (i % 2) * 3}%`,
              }}
            />
          ))}
        </div>

        <div className="uc-liberation__caption">
          <p className="uc-liberation__date">{t("user_home.liberation.date")}</p>
          <p className="uc-liberation__title">{t("user_home.liberation.title")}</p>
          <p className="uc-liberation__subtitle">{t("user_home.liberation.subtitle")}</p>
        </div>

        <div className="uc-liberation__veil" aria-hidden="true" />
        <div className="uc-liberation__grain" aria-hidden="true" />
      </div>
    </section>
  );
}
