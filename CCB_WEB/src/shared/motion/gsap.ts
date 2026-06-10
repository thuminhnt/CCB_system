import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/** Register GSAP plugins once for the whole app. Safe to import anywhere. */
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Slow, weighted cinematic easings used across the portal. */
export const CINEMATIC_EASE = "power3.out";
export const CINEMATIC_EASE_EXPO = "expo.out";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger, useGSAP };
