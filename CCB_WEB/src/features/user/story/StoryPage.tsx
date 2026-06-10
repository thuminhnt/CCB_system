import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CINEMATIC_EASE,
  CINEMATIC_EASE_EXPO,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/shared/motion/gsap";
import { STORY_CHAPTERS, STORY_EPILOGUE, STORY_META } from "./storyContent";
import "./story.css";

const REEL_BATTLES = [
  { year: "1946", event: "Toàn quốc kháng chiến", desc: "Lời kêu gọi của Chủ tịch Hồ Chí Minh vang vọng khắp non sông." },
  { year: "1947", event: "Chiến dịch Việt Bắc", desc: "Quân Pháp bị đánh bại ở Việt Bắc, chiến lược tốc chiến thất bại." },
  { year: "1950", event: "Biên Giới Thu Đông", desc: "Tuyến biên giới được khai thông, quân ta giành thế chủ động." },
  { year: "1951", event: "Chiến dịch Trung Du", desc: "Sức mạnh của chiến tranh nhân dân được khẳng định." },
  { year: "1953", event: "Đại thắng Điện Biên Phủ", desc: "56 ngày đêm hào hùng — 7/5/1954 cờ chiến thắng tung bay." },
];

const TRUONG_SON_MILESTONES = [
  { year: "1959", event: "Khai thông Đường Trường Sơn" },
  { year: "1961", event: "Mở rộng tuyến giao liên" },
  { year: "1965", event: "Chịu đựng bom Mỹ dữ dội nhất" },
  { year: "1968", event: "Phong trào đường dài chiến thắng" },
  { year: "1972", event: "Tổng phản công toàn miền Nam" },
];

function PrologueSVG() {
  return (
    <svg
      viewBox="0 0 320 240"
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 320, margin: "0 auto", display: "block" }}
    >
      <defs>
        <radialGradient id="stp-star-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c9933a" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#c9933a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Map silhouette of Vietnam */}
      <path
        d="M160 10 C175 20 190 40 195 65 C200 90 188 110 185 135 C182 155 190 175 185 195 C178 215 165 230 160 235 C155 230 142 215 135 195 C130 175 138 155 135 135 C132 110 120 90 125 65 C130 40 145 20 160 10Z"
        fill="none"
        stroke="rgba(201,147,58,0.3)"
        strokeWidth="1.5"
      />
      <path
        d="M160 10 C175 20 190 40 195 65 C200 90 188 110 185 135 C182 155 190 175 185 195 C178 215 165 230 160 235 C155 230 142 215 135 195 C130 175 138 155 135 135 C132 110 120 90 125 65 C130 40 145 20 160 10Z"
        fill="rgba(139,26,26,0.12)"
      />
      {/* Star of Hanoi */}
      <polygon points="160,55 163,65 173,65 165,71 168,81 160,75 152,81 155,71 147,65 157,65" fill="rgba(201,147,58,0.8)" />
      {/* Glow */}
      <circle cx="160" cy="68" r="22" fill="url(#stp-star-glow)" opacity="0.5" />
      {/* Compass lines */}
      <line x1="160" y1="10" x2="160" y2="235" stroke="rgba(201,147,58,0.06)" strokeWidth="1" strokeDasharray="4 6" />
      <line x1="100" y1="120" x2="220" y2="120" stroke="rgba(201,147,58,0.06)" strokeWidth="1" strokeDasharray="4 6" />
    </svg>
  );
}

function DepartureSVG() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true">
      <defs>
        <linearGradient id="stp-ship-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a3040" />
          <stop offset="100%" stopColor="#0d1820" />
        </linearGradient>
      </defs>
      {/* Sea waves */}
      <rect x="0" y="180" width="320" height="80" fill="url(#stp-ship-sea)" />
      <path d="M0 180 Q40 165 80 180 Q120 195 160 180 Q200 165 240 180 Q280 195 320 180 V260 H0Z" fill="rgba(26,48,64,0.8)" />
      <path d="M0 192 Q40 178 80 192 Q120 206 160 192 Q200 178 240 192 Q280 206 320 192" fill="none" stroke="rgba(201,147,58,0.2)" strokeWidth="1.5" />
      {/* Ship silhouette */}
      <path d="M80 180 L80 120 L240 120 L260 180Z" fill="#1a1410" />
      <rect x="110" y="90" width="100" height="35" fill="#1a1410" />
      <rect x="140" y="60" width="10" height="35" fill="#0d0a08" />
      <rect x="175" y="70" width="8" height="25" fill="#0d0a08" />
      {/* French flag */}
      <rect x="135" y="42" width="7" height="12" fill="#0055a4" />
      <rect x="142" y="42" width="7" height="12" fill="white" />
      <rect x="149" y="42" width="7" height="12" fill="#ef4135" />
      {/* Seagulls */}
      <path d="M55 80 Q60 75 65 80" fill="none" stroke="rgba(240,232,216,0.4)" strokeWidth="1.5" />
      <path d="M270 95 Q275 90 280 95" fill="none" stroke="rgba(240,232,216,0.3)" strokeWidth="1.5" />
      <path d="M285 70 Q290 65 295 70" fill="none" stroke="rgba(240,232,216,0.3)" strokeWidth="1.5" />
      {/* Moon */}
      <circle cx="60" cy="40" r="20" fill="rgba(201,147,58,0.15)" />
      <path d="M50 35 Q60 48 72 40 Q68 25 55 22 Q50 30 50 35Z" fill="rgba(201,147,58,0.3)" />
    </svg>
  );
}

function TorchSVG() {
  return (
    <svg viewBox="0 0 200 320" aria-hidden="true" style={{ maxWidth: 200 }}>
      <defs>
        <radialGradient id="stp-fire-core" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#f5a623" stopOpacity="0.8" />
          <stop offset="70%" stopColor="#c23b26" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#8b1a1a" stopOpacity="0" />
        </radialGradient>
        <filter id="stp-fire-blur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {/* Handle */}
      <rect x="88" y="200" width="24" height="110" rx="4" fill="#3a2810" />
      <rect x="91" y="205" width="18" height="100" rx="3" fill="#2a1c0c" />
      {/* Torch bowl */}
      <path d="M60 200 Q100 210 140 200 L130 165 Q100 175 70 165Z" fill="#4a3820" />
      {/* Flame outer */}
      <ellipse cx="100" cy="120" rx="48" ry="70" fill="rgba(194,59,38,0.3)" filter="url(#stp-fire-blur)" className="stp__torch-flame-outer" />
      {/* Flame mid */}
      <path d="M100 40 C115 65 130 90 125 130 C120 155 110 165 100 165 C90 165 80 155 75 130 C70 90 85 65 100 40Z" fill="rgba(245,166,35,0.65)" className="stp__torch-flame-mid" />
      {/* Flame inner / core */}
      <path d="M100 75 C108 95 115 115 112 140 C108 158 100 162 100 162 C100 162 92 158 88 140 C85 115 92 95 100 75Z" fill="url(#stp-fire-core)" className="stp__torch-flame-inner" />
      {/* Sparks */}
      {[[-30, 20], [32, 30], [-20, 50], [25, 15], [-10, 35]].map(([x, y], i) => (
        <circle
          key={i}
          cx={100 + x}
          cy={120 - (y ?? 20)}
          r={1.5 + (i % 2)}
          fill="#f5a623"
          opacity="0.8"
          className="stp__torch-spark"
          style={{ animationDelay: `${i * 0.3}s` }}
        />
      ))}
    </svg>
  );
}

function IndependenceSVG() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true">
      <defs>
        <linearGradient id="stp-sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a1428" />
          <stop offset="100%" stopColor="#1a2038" />
        </linearGradient>
      </defs>
      <rect width="360" height="280" fill="url(#stp-sky-grad)" />
      {/* Ba Dinh square stylized */}
      <rect x="0" y="220" width="360" height="60" fill="#0d1808" />
      <rect x="40" y="140" width="280" height="85" fill="#1a2c14" />
      <rect x="40" y="135" width="280" height="12" fill="#142210" />
      {/* Podium */}
      <rect x="120" y="175" width="120" height="50" fill="#12200e" />
      {/* Flag on podium */}
      <rect x="175" y="90" width="3" height="90" fill="#1a1208" />
      <rect x="178" y="90" width="60" height="38" fill="#c23b26" />
      <polygon points="208,109 213,106 213,112" fill="#f5d040" />
      {/* Crowd dots */}
      {Array.from({ length: 24 }).map((_, i) => (
        <circle
          key={i}
          cx={30 + (i % 12) * 26}
          cy={230 + Math.floor(i / 12) * 14}
          r={3}
          fill={`rgba(240,232,216,${0.3 + (i % 3) * 0.15})`}
        />
      ))}
      {/* Sunrays */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1="180"
          y1="50"
          x2={180 + Math.cos((i * Math.PI) / 4) * 60}
          y2={50 + Math.sin((i * Math.PI) / 4) * 60}
          stroke="rgba(201,147,58,0.15)"
          strokeWidth="1"
        />
      ))}
      <circle cx="180" cy="50" r="22" fill="rgba(201,147,58,0.2)" />
    </svg>
  );
}

function VietnamMapSVG() {
  return (
    <svg viewBox="0 0 200 380" aria-hidden="true" style={{ maxWidth: 180 }}>
      <defs>
        <linearGradient id="stp-map-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(139,26,26,0.25)" />
          <stop offset="100%" stopColor="rgba(90,16,16,0.1)" />
        </linearGradient>
      </defs>
      {/* Vietnam outline (simplified) */}
      <path
        d="M100 10 C118 20 138 42 145 68 C152 95 142 115 138 140 C134 162 142 182 138 205 C132 232 118 262 100 280 C82 262 68 232 62 205 C58 182 66 162 62 140 C58 115 48 95 55 68 C62 42 82 20 100 10Z"
        fill="url(#stp-map-fill)"
        stroke="rgba(201,147,58,0.35)"
        strokeWidth="1.5"
      />
      {/* Truong Son path */}
      <path
        id="stp-truong-son"
        className="stp__map-path"
        d="M80 80 C75 100 72 120 70 140 C68 165 72 185 68 210 C65 230 60 250 62 270"
        fill="none"
        stroke="#c9933a"
        strokeWidth="2.5"
        strokeDasharray="6 4"
        strokeLinecap="round"
      />
      {/* North marker */}
      <circle cx="100" cy="55" r="5" fill="rgba(194,59,38,0.7)" />
      <text x="100" y="45" textAnchor="middle" fontSize="9" fill="rgba(201,147,58,0.8)" fontFamily="system-ui">HÀ NỘI</text>
      {/* South marker */}
      <circle cx="100" cy="255" r="5" fill="rgba(194,59,38,0.7)" />
      <text x="100" y="275" textAnchor="middle" fontSize="9" fill="rgba(201,147,58,0.8)" fontFamily="system-ui">SÀI GÒN</text>
      {/* Compass */}
      <text x="185" y="15" textAnchor="middle" fontSize="10" fill="rgba(240,232,216,0.4)" fontFamily="system-ui">N</text>
      <line x1="185" y1="20" x2="185" y2="36" stroke="rgba(240,232,216,0.3)" strokeWidth="1" />
    </svg>
  );
}

/** Mobile detection warning modal. */
function MobileWarningModal({
  onContinue,
  onClose,
}: {
  onContinue: () => void;
  onClose: () => void;
}) {
  return (
    <div className="stp-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="stp-modal-title">
      <div className="stp-modal-card">
        <span className="stp-modal-icon" aria-hidden="true">🖥️</span>
        <h2 id="stp-modal-title" className="stp-modal-title">
          Trải nghiệm tốt nhất trên máy tính
        </h2>
        <p className="stp-modal-body">
          {STORY_META.mobileWarning}
        </p>
        <div className="stp-modal-actions">
          <button
            type="button"
            id="stp-modal-confirm"
            className="stp-modal-btn stp-modal-btn--primary"
            onClick={onContinue}
          >
            Đã hiểu, tiếp tục →
          </button>
          <button
            type="button"
            id="stp-modal-cancel"
            className="stp-modal-btn stp-modal-btn--ghost"
            onClick={onClose}
          >
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
}

export function StoryPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);

  // Scroll progress bar
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  // Prologue animations
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const tl = gsap.timeline({ defaults: { ease: CINEMATIC_EASE_EXPO } });
      tl.from(".stp__prologue-eyebrow", { y: -16, autoAlpha: 0, duration: 1.0 }, 0.3)
        .to(".stp__prologue-title-line", { yPercent: 0, opacity: 1, stagger: 0.18, duration: 1.1 }, 0.5)
        .to(".stp__prologue-lead", { y: 0, autoAlpha: 1, duration: 1.0 }, 1.1)
        .to(".stp__prologue-years", { autoAlpha: 1, duration: 0.8 }, 1.5);

      // Parallax on hero background
      gsap.to(".stp__prologue-bg", {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: ".stp__prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".stp__prologue-content", {
        yPercent: -8,
        autoAlpha: 0.2,
        ease: "none",
        scrollTrigger: {
          trigger: ".stp__prologue",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: rootRef, dependencies: [] }
  );

  // Chapter scroll reveals
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      STORY_CHAPTERS.forEach((chapter, idx) => {
        const sel = `.stp__chapter--${chapter.id}`;

        // Chapter nav indicator
        ScrollTrigger.create({
          trigger: sel,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setActiveChapter(idx),
          onEnterBack: () => setActiveChapter(idx),
        });

        // Text reveal
        gsap.to(`${sel} .stp__chapter-text`, {
          y: 0,
          opacity: 1,
          duration: 1.1,
          ease: CINEMATIC_EASE,
          scrollTrigger: {
            trigger: sel,
            start: "top 72%",
            once: true,
          },
        });

        // Visual reveal
        gsap.to(`${sel} .stp__chapter-visual`, {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: CINEMATIC_EASE_EXPO,
          scrollTrigger: {
            trigger: sel,
            start: "top 68%",
            once: true,
          },
        });

        // Year badge wipe
        ScrollTrigger.create({
          trigger: sel,
          start: "top 65%",
          once: true,
          onEnter: () => {
            const badge = document.querySelector(`${sel} .stp__year-badge`);
            badge?.classList.add("is-revealed");
          },
        });
      });

      // Ornaments
      gsap.to(".stp__ornament", {
        scaleX: 1,
        opacity: 1,
        duration: 1.0,
        stagger: 0.15,
        ease: CINEMATIC_EASE,
        scrollTrigger: {
          trigger: ".stp__ornament",
          start: "top 82%",
          once: true,
        },
      });

      // Truong Son path draw
      ScrollTrigger.create({
        trigger: ".stp__chapter--american-war",
        start: "top 65%",
        once: true,
        onEnter: () => {
          document.querySelector(".stp__map-path")?.classList.add("is-drawn");
        },
      });

      // Epilogue
      gsap.to(".stp__epilogue-content", {
        y: 0,
        opacity: 1,
        duration: 1.3,
        ease: CINEMATIC_EASE_EXPO,
        scrollTrigger: {
          trigger: ".stp__epilogue",
          start: "top 70%",
          once: true,
        },
      });

      ScrollTrigger.create({
        trigger: ".stp__epilogue",
        start: "top 65%",
        once: true,
        onEnter: () => {
          document.querySelector(".stp__epilogue")?.classList.add("is-active");
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [] }
  );

  return (
    <div className="stp" ref={rootRef}>
      <title>{STORY_META.title}</title>

      {/* Progress bar */}
      <div className="stp__progress" aria-hidden="true">
        <div ref={progressRef} className="stp__progress-bar" />
      </div>

      {/* Chapter navigator */}
      <nav className="stp__chapter-nav" aria-label="Điều hướng chương" aria-hidden="true">
        {STORY_CHAPTERS.map((ch, i) => (
          <div
            key={ch.id}
            className={`stp__chapter-dot ${i === activeChapter ? "is-active" : ""}`}
            title={ch.year}
          />
        ))}
      </nav>

      {/* ═══════════════ PROLOGUE ═══════════════ */}
      <section className="stp__prologue" aria-label="Mở đầu">
        <div className="stp__prologue-bg" aria-hidden="true" />
        <div className="stp__prologue-stars" aria-hidden="true" />
        <div className="stp__prologue-scrim" aria-hidden="true" />

        <div className="stp__prologue-content">
          <p className="stp__prologue-eyebrow">— CÂU CHUYỆN LỊCH SỬ VIỆT NAM —</p>
          <h1 className="stp__prologue-title">
            <span className="stp__prologue-title-line">Hành trình</span>
            <span className="stp__prologue-title-line stp__prologue-title-line--gold">85 năm</span>
            <span className="stp__prologue-title-line">phi thường</span>
          </h1>
          <p className="stp__prologue-lead">
            Có những con người, sinh ra để làm nên lịch sử. Có những thế hệ, sẵn sàng hi sinh tất cả để
            con cháu được sống trong hoà bình.
          </p>
          <div className="stp__prologue-years">
            <span className="stp__prologue-years-line" aria-hidden="true" />
            <span>1890</span>
            <span style={{ color: "rgba(201,147,58,0.4)" }}>—</span>
            <span>1975</span>
            <span className="stp__prologue-years-line" aria-hidden="true" />
          </div>
        </div>

        <div className="stp__scroll-cue" aria-hidden="true">
          <div className="stp__scroll-cue-line" />
          <span>Cuộn xuống</span>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 1: 1890 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--gold stp__chapter--birth"
        aria-labelledby="ch-birth-title"
      >
        <div className="stp__chapter-inner">
          <div className="stp__chapter-visual">
            <PrologueSVG />
          </div>
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương I</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[0]?.year}>
              {STORY_CHAPTERS[0]?.year}
            </div>
            <h2 id="ch-birth-title" className="stp__chapter-title">
              {STORY_CHAPTERS[0]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[0]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[0]?.body}</p>
            <blockquote className="stp__quote">
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[0]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[0]?.quoteAuthor}</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 2: 1911 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--crimson stp__chapter--departure"
        aria-labelledby="ch-departure-title"
      >
        <div className="stp__chapter-inner stp__chapter-inner--reverse">
          <div className="stp__chapter-visual">
            <DepartureSVG />
          </div>
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương II</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[1]?.year}>
              {STORY_CHAPTERS[1]?.year}
            </div>
            <h2 id="ch-departure-title" className="stp__chapter-title">
              {STORY_CHAPTERS[1]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[1]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[1]?.body}</p>
            <blockquote className="stp__quote">
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[1]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[1]?.quoteAuthor}</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 3: 1930 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--gold stp__chapter--party"
        aria-labelledby="ch-party-title"
      >
        <div className="stp__chapter-inner">
          <div className="stp__chapter-visual">
            <TorchSVG />
          </div>
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương III</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[2]?.year}>
              {STORY_CHAPTERS[2]?.year}
            </div>
            <h2 id="ch-party-title" className="stp__chapter-title">
              {STORY_CHAPTERS[2]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[2]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[2]?.body}</p>
            <blockquote className="stp__quote">
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[2]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[2]?.quoteAuthor}</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 4: 1945 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--gold stp__chapter--revolution"
        aria-labelledby="ch-revolution-title"
      >
        <div className="stp__chapter-inner stp__chapter-inner--full">
          <div className="stp__chapter-visual">
            <IndependenceSVG />
          </div>
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương IV · Đỉnh cao</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[3]?.year}>
              {STORY_CHAPTERS[3]?.year}
            </div>
            <h2 id="ch-revolution-title" className="stp__chapter-title">
              {STORY_CHAPTERS[3]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[3]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[3]?.body}</p>
            <blockquote className="stp__quote" style={{ textAlign: "left" }}>
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[3]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[3]?.quoteAuthor}</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 5: 1946–1954 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--ink stp__chapter--french-war"
        aria-labelledby="ch-french-war-title"
      >
        <div className="stp__chapter-inner stp__chapter-inner--full">
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương V · Kháng chiến</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[4]?.year}>
              {STORY_CHAPTERS[4]?.year}
            </div>
            <h2 id="ch-french-war-title" className="stp__chapter-title">
              {STORY_CHAPTERS[4]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[4]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[4]?.body}</p>
            <blockquote className="stp__quote" style={{ textAlign: "left" }}>
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[4]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[4]?.quoteAuthor}</p>
            </blockquote>
          </div>

          {/* Battle reel */}
          <div className="stp__reel" aria-label="Các chiến dịch tiêu biểu" style={{ marginTop: 40 }}>
            <div className="stp__reel-track">
              {REEL_BATTLES.map((b) => (
                <div key={b.year} className="stp__reel-card">
                  <p className="stp__reel-year">{b.year}</p>
                  <p className="stp__reel-event">{b.event}</p>
                  <p className="stp__reel-desc">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CHAPTER 6: 1954–1975 ═══════════════ */}
      <section
        className="stp__chapter stp__chapter--dusk stp__chapter--american-war"
        aria-labelledby="ch-american-war-title"
      >
        <div className="stp__chapter-inner">
          <div className="stp__chapter-visual">
            <div className="stp__map-wrap">
              <VietnamMapSVG />
              <div
                style={{
                  marginTop: 20,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {TRUONG_SON_MILESTONES.map((m) => (
                  <div key={m.year} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span
                      style={{
                        fontFamily: "var(--stp-serif, serif)",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#c9933a",
                        minWidth: 38,
                        flexShrink: 0,
                      }}
                    >
                      {m.year}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "rgba(240,232,216,0.65)",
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
          </div>
          <div className="stp__chapter-text">
            <p className="stp__chapter-eyebrow">Chương VI · Trường chinh</p>
            <div className="stp__year-badge" data-year={STORY_CHAPTERS[5]?.year}>
              {STORY_CHAPTERS[5]?.year}
            </div>
            <h2 id="ch-american-war-title" className="stp__chapter-title">
              {STORY_CHAPTERS[5]?.title}
            </h2>
            <p className="stp__chapter-subtitle">{STORY_CHAPTERS[5]?.subtitle}</p>
            <p className="stp__chapter-body">{STORY_CHAPTERS[5]?.body}</p>
            <blockquote className="stp__quote">
              <span className="stp__quote-mark" aria-hidden="true">&ldquo;</span>
              <p className="stp__quote-text">{STORY_CHAPTERS[5]?.quote}</p>
              <p className="stp__quote-author">{STORY_CHAPTERS[5]?.quoteAuthor}</p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Ornament divider */}
      <div style={{ background: "var(--stp-bg)", padding: "40px 0", display: "flex", justifyContent: "center" }}>
        <div className="stp__ornament">
          <span className="stp__ornament-line" aria-hidden="true" />
          <span className="stp__ornament-star" aria-hidden="true" />
          <span className="stp__ornament-line" aria-hidden="true" />
        </div>
      </div>

      {/* ═══════════════ EPILOGUE: 30/4/1975 ═══════════════ */}
      <section className="stp__epilogue" aria-labelledby="stp-epilogue-title">
        <div className="stp__epilogue-bg" aria-hidden="true" />

        <div className="stp__epilogue-content">
          <p className="stp__epilogue-date">{STORY_EPILOGUE.date}</p>
          <h2 id="stp-epilogue-title" className="stp__epilogue-title">
            Hòa bình
            <span className="stp__epilogue-title-dot">.</span>
            {" "}Thống nhất
            <span className="stp__epilogue-title-dot">.</span>
            {" "}Tự do
            <span className="stp__epilogue-title-dot">.</span>
          </h2>
          <p className="stp__epilogue-quote">{STORY_EPILOGUE.quote}</p>

          <div className="stp__epilogue-ctas">
            <Link to={STORY_EPILOGUE.ctaTo} id="stp-cta-veterans" className="stp-btn stp-btn--primary">
              {STORY_EPILOGUE.cta}
              <span className="stp-btn__arrow" aria-hidden="true">→</span>
            </Link>
            <Link to={STORY_EPILOGUE.ctaSecondaryTo} id="stp-cta-history" className="stp-btn stp-btn--ghost">
              {STORY_EPILOGUE.ctaSecondary}
              <span className="stp-btn__arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Sidebar story button with mobile warning modal.
 * Renders a glowing CTA button at the bottom of the user sidebar.
 */
export function StorySidebarButton({
  isCollapsed,
  onNavigate,
}: {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}) {
  const [showModal, setShowModal] = useState(false);

  const handleClick = () => {
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setShowModal(true);
    } else {
      onNavigate?.();
      window.location.href = "/story";
    }
  };

  const handleContinue = () => {
    setShowModal(false);
    onNavigate?.();
    window.location.href = "/story";
  };

  return (
    <>
      {showModal && (
        <MobileWarningModal onContinue={handleContinue} onClose={() => setShowModal(false)} />
      )}
      <div className="user-sidebar__story-zone">
        <button
          type="button"
          id="sidebar-story-btn"
          className="user-sidebar__story-btn"
          onClick={handleClick}
          title={isCollapsed ? "Hành Trình Lịch Sử" : undefined}
          aria-label="Mở trang kể chuyện lịch sử tương tác"
        >
          <span className="user-sidebar__story-btn-icon" aria-hidden="true">📜</span>
          {!isCollapsed && (
            <span className="user-sidebar__story-btn-text">
              <span className="user-sidebar__story-btn-label">Hành Trình Lịch Sử</span>
              <span className="user-sidebar__story-btn-sublabel">1890 – 1975 · Interactive</span>
            </span>
          )}
          {!isCollapsed && (
            <span className="user-sidebar__story-btn-badge" aria-label="Tính năng mới">MỚI</span>
          )}
        </button>
      </div>
    </>
  );
}
