import { useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";

const DUST_COUNT = 10;

/**
 * Cinematic scene: tank drives left → right and breaches the palace gate.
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

      if (prefersReducedMotion()) {
        section.classList.add("is-active", "is-complete");
        gsap.set(tankWrap, { left: "56%" });
        return;
      }

      const gateL = section.querySelector<SVGGElement>(".uc-liberation__gate-left");
      const gateR = section.querySelector<SVGGElement>(".uc-liberation__gate-right");
      const flash = section.querySelector<HTMLDivElement>(".uc-liberation__flash");
      const caption = section.querySelector<HTMLDivElement>(".uc-liberation__caption");
      const spotlight = section.querySelector<HTMLDivElement>(".uc-liberation__spotlight");
      const trackDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__track-dust");
      const impactDust = section.querySelectorAll<HTMLSpanElement>(".uc-liberation__dust-bit");

      if (!gateL || !gateR || !flash || !caption || !spotlight) return;

      gsap.set(gateL, { transformOrigin: "100% 100%", svgOrigin: "750 330" });
      gsap.set(gateR, { transformOrigin: "0% 100%", svgOrigin: "750 330" });
      gsap.set(tankWrap, { left: "-18%" });
      gsap.set(caption, { autoAlpha: 0, y: 28 });
      gsap.set(flash, { autoAlpha: 0 });
      gsap.set([...trackDust, ...impactDust], { autoAlpha: 0, scale: 0.4 });

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: CINEMATIC_EASE },
        onComplete: () => section.classList.add("is-complete"),
      });

      tl.to(spotlight, { autoAlpha: 1, duration: 0.5, ease: "power2.out" }, 0)
        .to(
          tankWrap,
          { left: "56%", duration: 2.6, ease: "power2.in" },
          0
        )
        .to(
          trackDust,
          {
            autoAlpha: 0.5,
            scale: 1,
            stagger: 0.06,
            duration: 1.8,
            ease: "none",
          },
          0.15
        )
        .to(
          gateL,
          { rotation: -86, x: -28, duration: 0.45, ease: CINEMATIC_EASE_EXPO },
          2.15
        )
        .to(
          gateR,
          { rotation: 82, x: 32, duration: 0.45, ease: CINEMATIC_EASE_EXPO },
          2.15
        )
        .to(flash, { autoAlpha: 0.9, duration: 0.06 }, 2.15)
        .to(flash, { autoAlpha: 0, duration: 0.35 }, 2.28)
        .to(
          stage,
          {
            keyframes: { x: [0, -7, 7, -5, 5, -2, 0] },
            duration: 0.45,
            ease: "power1.inOut",
          },
          2.15
        )
        .to(
          impactDust,
          { autoAlpha: 1, scale: 1, stagger: 0.025, duration: 0.12 },
          2.18
        )
        .to(
          impactDust,
          {
            x: (i) => (i % 2 === 0 ? -40 - i * 8 : 36 + i * 7),
            y: (i) => -16 - (i % 3) * 12,
            autoAlpha: 0,
            scale: 1.5,
            stagger: 0.03,
            duration: 0.55,
            ease: "power2.out",
          },
          2.22
        )
        .to(caption, { autoAlpha: 1, y: 0, duration: 0.7, ease: CINEMATIC_EASE_EXPO }, 2.55);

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
        <div className="uc-liberation__spotlight" aria-hidden="true" />
        <div className="uc-liberation__flash" aria-hidden="true" />

        <svg
          className="uc-liberation__svg"
          viewBox="0 0 1200 420"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="uc-lib-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8d4a0" />
              <stop offset="100%" stopColor="#c9a86a" />
            </linearGradient>
            <linearGradient id="uc-lib-road" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3a3028" />
              <stop offset="100%" stopColor="#524838" />
            </linearGradient>
          </defs>

          <g className="uc-liberation__palms" opacity="0.55">
            <path d="M180 310 Q200 250 210 200 Q215 260 230 310 Z" fill="#1a2818" />
            <path d="M1020 305 Q1040 245 1055 195 Q1060 255 1075 305 Z" fill="#1a2818" />
          </g>

          <rect x="520" y="120" width="360" height="200" fill="url(#uc-lib-wall)" />
          <rect x="520" y="120" width="360" height="18" fill="#8a7048" />
          <rect x="540" y="155" width="28" height="130" fill="#b89868" opacity="0.7" />
          <rect x="832" y="155" width="28" height="130" fill="#b89868" opacity="0.7" />
          <rect x="620" y="155" width="24" height="130" fill="#b89868" opacity="0.5" />
          <rect x="720" y="155" width="24" height="130" fill="#b89868" opacity="0.5" />
          <polygon points="500,120 900,120 880,88 520,88" fill="#2a2018" />
          <rect x="500" y="300" width="400" height="14" fill="#6a5840" />

          <rect x="668" y="175" width="164" height="165" fill="#1a1410" rx="2" />

          <g className="uc-liberation__gate-left">
            <rect x="678" y="185" width="72" height="145" fill="#14100c" stroke="#2a2420" strokeWidth="2" />
            <path
              d="M686 200 H742 M686 225 H742 M686 250 H742 M686 275 H742 M686 300 H742"
              stroke="#3a3430"
              strokeWidth="2"
            />
            <circle cx="714" cy="215" r="8" fill="none" stroke="#4a4038" strokeWidth="1.5" />
            <circle cx="714" cy="290" r="8" fill="none" stroke="#4a4038" strokeWidth="1.5" />
          </g>
          <g className="uc-liberation__gate-right">
            <rect x="750" y="185" width="72" height="145" fill="#14100c" stroke="#2a2420" strokeWidth="2" />
            <path
              d="M758 200 H814 M758 225 H814 M758 250 H814 M758 275 H814 M758 300 H814"
              stroke="#3a3430"
              strokeWidth="2"
            />
            <circle cx="786" cy="215" r="8" fill="none" stroke="#4a4038" strokeWidth="1.5" />
            <circle cx="786" cy="290" r="8" fill="none" stroke="#4a4038" strokeWidth="1.5" />
          </g>

          <path d="M0 340 H1200 L1200 420 H0 Z" fill="url(#uc-lib-road)" />
          <path
            d="M0 348 H1200"
            stroke="rgba(201,147,58,0.15)"
            strokeWidth="2"
            strokeDasharray="24 18"
          />
        </svg>

        {/* Tank on HTML layer — reliable GSAP left% animation */}
        <div ref={tankRef} className="uc-liberation__tank-wrap" aria-hidden="true">
          <span className="uc-liberation__tank-shadow" />
          <svg className="uc-liberation__tank-svg" viewBox="0 0 110 90" aria-hidden="true">
            <defs>
              <linearGradient id="uc-lib-tank" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5a6848" />
                <stop offset="100%" stopColor="#3a4430" />
              </linearGradient>
            </defs>
            <rect x="2" y="62" width="102" height="18" rx="4" fill="#2a3028" />
            <rect x="8" y="68" width="12" height="8" rx="2" fill="#1a2018" />
            <rect x="28" y="68" width="12" height="8" rx="2" fill="#1a2018" />
            <rect x="48" y="68" width="12" height="8" rx="2" fill="#1a2018" />
            <rect x="68" y="68" width="12" height="8" rx="2" fill="#1a2018" />
            <rect x="88" y="68" width="12" height="8" rx="2" fill="#1a2018" />
            <path d="M10 62 L16 34 L94 34 L100 62 Z" fill="url(#uc-lib-tank)" />
            <rect x="38" y="20" width="40" height="20" rx="3" fill="#4a5840" />
            <rect x="70" y="26" width="34" height="8" rx="2" fill="#3a4832" />
            <rect x="76" y="16" width="26" height="6" rx="1" fill="#3a4832" />
            <line x1="56" y1="20" x2="56" y2="4" stroke="#2a2820" strokeWidth="2" />
            <rect x="56" y="2" width="20" height="12" fill="#b82e24" />
            <polygon points="56,8 62,5 62,11" fill="#e0b56a" />
            <text
              x="48"
              y="54"
              fill="rgba(224,181,106,0.9)"
              fontSize="10"
              fontFamily="system-ui, sans-serif"
              fontWeight="700"
            >
              843
            </text>
          </svg>
        </div>

        <div className="uc-liberation__track-dusts" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={`track-${i}`}
              className="uc-liberation__track-dust"
              style={{ left: `${8 + i * 5}%`, bottom: `${16 + (i % 2)}%` }}
            />
          ))}
        </div>

        <div className="uc-liberation__dusts" aria-hidden="true">
          {Array.from({ length: DUST_COUNT }).map((_, i) => (
            <span
              key={`dust-${i}`}
              className="uc-liberation__dust-bit"
              style={{
                left: `${52 + (i % 5) * 2.5}%`,
                bottom: `${20 + (i % 3) * 2}%`,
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
