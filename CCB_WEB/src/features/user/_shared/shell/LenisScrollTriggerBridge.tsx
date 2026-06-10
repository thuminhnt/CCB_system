import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "@/shared/motion/gsap";

/**
 * Wires Lenis smooth scroll to GSAP ScrollTrigger (scrollerProxy + refresh).
 * Required for pin/scrub/onEnter triggers inside the user shell.
 */
export function LenisScrollTriggerBridge() {
  const lenis = useLenis();
  const wiredRef = useRef(false);

  useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    if (!lenis || wiredRef.current) return;
    wiredRef.current = true;

    const root = document.documentElement;

    ScrollTrigger.scrollerProxy(root, {
      scrollTop(value) {
        if (value !== undefined) {
          lenis.scrollTo(value, { immediate: true });
        }
        return lenis.scroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
      pinType: root.style.transform ? "transform" : "fixed",
    });

    const onRefresh = () => {
      lenis.resize();
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      ScrollTrigger.scrollerProxy(root, {});
      wiredRef.current = false;
    };
  }, [lenis]);

  return null;
}
