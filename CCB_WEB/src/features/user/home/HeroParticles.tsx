import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/shared/motion/gsap";

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  tw: number;
  c: string;
};

const EMBER_COLORS = ["194,59,38", "176,32,24", "210,48,32"] as const;

function randomColor(): string {
  return EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)] ?? "194,59,38";
}

/**
 * Lightweight 2D-canvas ember/dust field for the hero background.
 * Isolated leaf: own RAF loop, resize handling, reduced-motion guard, cleanup.
 */
export function HeroParticles({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || prefersReducedMotion()) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;

    const spawn = (initial: boolean): Particle => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + 12,
      r: 0.6 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(0.08 + Math.random() * 0.34),
      a: 0.08 + Math.random() * 0.5,
      tw: Math.random() * Math.PI * 2,
      c: randomColor(),
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(72, Math.max(26, width / 24)));
      particles = Array.from({ length: count }, () => spawn(true));
    };

    const frame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        p.tw += 0.018;
        if (p.y < -12) Object.assign(p, spawn(false));
        const flicker = 0.6 + Math.sin(p.tw) * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${(p.a * flicker).toFixed(3)})`;
        ctx.fill();
      }
      raf = window.requestAnimationFrame(frame);
    };

    resize();
    frame();
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
