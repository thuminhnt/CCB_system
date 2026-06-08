import { useState } from "react";
import { Outlet } from "react-router-dom";
import { UserHeader } from "@/features/user/_shared/shell/UserHeader";
import { UserSidebar } from "@/features/user/_shared/shell/UserSidebar";
import { UserSidebarDrawer } from "@/features/user/_shared/shell/UserSidebarDrawer";
import { UserFooter } from "@/features/user/_shared/shell/UserFooter";
import { useUserShellScope } from "@/features/user/_shared/shell/useUserShellScope";
import "@/features/user/_shared/shell/userShellAccent.css";

export function UserShellLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  useUserShellScope();

  return (
    <div className="user-shell flex h-svh overflow-hidden bg-background text-foreground">
      <div className="hidden h-svh shrink-0 md:block">
        <UserSidebar className="h-full" />
      </div>
      <UserSidebarDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <UserHeader onMenuClick={() => setDrawerOpen(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
          <UserFooter />
        </main>
      </div>
    </div>
  );
}
