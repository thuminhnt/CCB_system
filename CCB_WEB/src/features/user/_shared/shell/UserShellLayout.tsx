import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { UserHeader } from "@/features/user/_shared/shell/UserHeader";
import { UserSidebar } from "@/features/user/_shared/shell/UserSidebar";
import { UserSidebarDrawer } from "@/features/user/_shared/shell/UserSidebarDrawer";
import { UserFooter } from "@/features/user/_shared/shell/UserFooter";
import { ShellSuspenseOutlet } from "@/shared/ui/ShellSuspenseOutlet";
import { useUserShellScope } from "@/features/user/_shared/shell/useUserShellScope";
import { useUserSidebarCollapsed } from "@/features/user/_shared/shell/useUserSidebarCollapsed";
import { gsap, ScrollTrigger } from "@/shared/motion/gsap";
import { LenisScrollTriggerBridge } from "@/features/user/_shared/shell/LenisScrollTriggerBridge";
import "@/features/user/_shared/shell/userShellAccent.css";
import "@/features/user/_shared/shell/userCinematic.css";
import "@/features/public/_shared/publicPages.css";
import { HelpChatWidget } from "@/features/shared/assistant/HelpChatWidget";
import { HistoryTimelineDrawerProvider, useHistoryTimelineDrawer } from "@/features/user/history/historyTimelineDrawerContext";

/** Closes the history timeline overlay when leaving `/history`. */
function HistoryTimelineDrawerRouteReset() {
  const { pathname } = useLocation();
  const { setOpen } = useHistoryTimelineDrawer();

  useEffect(() => {
    if (pathname !== "/history") {
      setOpen(false);
    }
  }, [pathname, setOpen]);

  return null;
}

/** Stops Lenis on fixed-viewport portal pages that manage their own scroll panes. */
function LenisRouteControl({ disabled }: { disabled: boolean }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    if (disabled) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true });
    } else {
      lenis.start();
    }
  }, [disabled, lenis]);

  return null;
}

/** Keeps GSAP ScrollTrigger and the top progress bar in sync with Lenis. */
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

export function UserShellLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { collapsed, setCollapsed } = useUserSidebarCollapsed();
  const lenisRef = useRef<LenisRef>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useUserShellScope();
  const immersiveStory = pathname === "/story";
  const fixedViewportPortal = pathname === "/history";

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

  // Reset scroll + recalc triggers when navigating between portal pages.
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
      {!immersiveStory ? <ShellScrollSync progressRef={progressRef} /> : null}
      <LenisRouteControl disabled={fixedViewportPortal} />
      <LenisScrollTriggerBridge />
      {!immersiveStory ? (
        <div className="uc-progress" aria-hidden="true">
          <div ref={progressRef} className="uc-progress__bar" />
        </div>
      ) : null}

      {immersiveStory ? (
        <ShellSuspenseOutlet fullscreen />
      ) : (
        <HistoryTimelineDrawerProvider>
          <HistoryTimelineDrawerRouteReset />
          <div className="user-shell flex min-h-svh">
            <div className="user-shell__aside hidden shrink-0 md:block">
              <UserSidebar
                className="user-shell__sidebar"
                collapsible
                collapsed={collapsed}
                onCollapsedChange={setCollapsed}
              />
            </div>
            <UserSidebarDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
            <div className="flex min-w-0 flex-1 flex-col">
              <UserHeader onMenuClick={() => setDrawerOpen(true)} />
              <main className="user-shell__main flex-1">
                <ShellSuspenseOutlet />
                <UserFooter />
              </main>
            </div>
          </div>
        </HistoryTimelineDrawerProvider>
      )}
      {!immersiveStory ? <HelpChatWidget /> : null}
    </ReactLenis>
  );
}
