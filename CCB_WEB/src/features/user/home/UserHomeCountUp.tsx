import { useRef } from "react";
import {
  CINEMATIC_EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from "@/shared/motion/gsap";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";

export function UserHomeCountUp({ value, locale }: { value: number; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        el.textContent = formatLocaleNumber(value, locale);
        return;
      }
      const counter = { v: 0 };
      gsap.to(counter, {
        v: value,
        duration: 1.9,
        ease: CINEMATIC_EASE,
        onUpdate: () => {
          el.textContent = formatLocaleNumber(Math.round(counter.v), locale);
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    },
    { scope: ref, dependencies: [value, locale] }
  );

  return <span ref={ref}>{formatLocaleNumber(0, locale)}</span>;
}
