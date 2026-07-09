import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { RouteFallback } from "@/shared/ui/RouteFallback";

type ShellSuspenseOutletProps = {
  /** Use fullscreen fallback when the route has no sidebar/header (e.g. /story). */
  fullscreen?: boolean;
};

/** Suspense boundary scoped to shell outlet — keeps chrome visible while lazy chunks load. */
export function ShellSuspenseOutlet({ fullscreen = false }: ShellSuspenseOutletProps) {
  return (
    <Suspense fallback={<RouteFallback scope={fullscreen ? "fullscreen" : "content"} />}>
      <Outlet />
    </Suspense>
  );
}
