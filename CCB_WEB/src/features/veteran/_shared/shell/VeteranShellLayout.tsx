import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { UserHeader } from "@/features/user/_shared/shell/UserHeader";
import { UserFooter } from "@/features/user/_shared/shell/UserFooter";
import { VeteranSidebar } from "@/features/veteran/_shared/shell/VeteranSidebar";
import { VeteranSidebarDrawer } from "@/features/veteran/_shared/shell/VeteranSidebarDrawer";
import { ShellSuspenseOutlet } from "@/shared/ui/ShellSuspenseOutlet";
import { useUserShellScope } from "@/features/user/_shared/shell/useUserShellScope";
import { useUserSidebarCollapsed } from "@/features/user/_shared/shell/useUserSidebarCollapsed";
import { LenisScrollTriggerBridge } from "@/features/user/_shared/shell/LenisScrollTriggerBridge";
import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import "@/features/user/_shared/shell/userShellAccent.css";
import "@/features/user/_shared/shell/userCinematic.css";
import "@/features/public/_shared/publicPages.css";
import { HelpChatWidget } from "@/features/shared/assistant/HelpChatWidget";

function ShellScrollSync({
  progressRef,
}: {
  progressRef: React.RefObject<HTMLDivElement | null>;
}) {
  useLenis((lenis) => {
    ScrollTrigger.update();
    const bar = progressRef.current;
    if (bar) bar.style.transform = `scaleX(${lenis.progress || 0})`;
  });
  return null;
}

/** Shell cổng CCB — cùng chrome đỏ đô + canvas kem với portal user. */
export function VeteranShellLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { collapsed, setCollapsed } = useUserSidebarCollapsed();
  const lenisRef = useRef<LenisRef>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useUserShellScope();

  // Drive Lenis from GSAP's ticker so both engines share one RAF loop.
  useEffect(() => {
    function raf(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
    };
  }, []);

  // Reset scroll + recalc triggers when navigating between portal pages
  // (khớp UserShellLayout — tránh sticky/scroll bị tính sai sau khi đổi trang).
  useEffect(() => {
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true });
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.1, duration: 1.15, smoothWheel: true }}
    >
      <ShellScrollSync progressRef={progressRef} />
      <LenisScrollTriggerBridge />
      <div className="uc-progress" aria-hidden="true">
        <div ref={progressRef} className="uc-progress__bar" />
      </div>

      <div className="user-shell flex min-h-svh">
        <div className="user-shell__aside hidden shrink-0 md:block">
          <VeteranSidebar
            className="user-shell__sidebar"
            collapsible
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
          />
        </div>
        <VeteranSidebarDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
        <div className="flex min-w-0 flex-1 flex-col">
          <UserHeader onMenuClick={() => setDrawerOpen(true)} />
          <main className="user-shell__main flex-1">
            <ShellSuspenseOutlet />
            <UserFooter />
          </main>
        </div>
      </div>
      <HelpChatWidget />
    </ReactLenis>
  );
}
