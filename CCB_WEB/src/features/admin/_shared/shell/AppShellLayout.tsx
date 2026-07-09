import { useState } from "react";
import { AppFooter } from "@/features/admin/_shared/shell/AppFooter";
import { AppHeader } from "@/features/admin/_shared/shell/AppHeader";
import { AppSidebar } from "@/features/admin/_shared/shell/AppSidebar";
import { AppSidebarDrawer } from "@/features/admin/_shared/shell/AppSidebarDrawer";
import { useAdminShellScope } from "@/features/admin/_shared/shell/useAdminShellScope";
import { ShellSuspenseOutlet } from "@/shared/ui/ShellSuspenseOutlet";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/user/_shared/shell/userShellAccent.css";
import "@/features/admin/_shared/shell/adminShell.css";
import type { NavGroup, NavItem, NavSwitchLink } from "@/features/admin/_shared/shell/types";

export type AppShellLayoutProps = {
  navGroups?: NavGroup[];
  navItems?: NavItem[];
  titleKey?: string;
  showFooter?: boolean;
  switchLink?: NavSwitchLink;
  mainClassName?: string;
};

export function AppShellLayout({
  navGroups,
  navItems,
  titleKey = "app.title",
  showFooter = true,
  switchLink,
  mainClassName,
}: AppShellLayoutProps) {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  useAdminShellScope();

  return (
    <div className="admin-shell flex h-svh overflow-hidden">
      <AppSidebar
        groups={navGroups}
        items={navItems}
        titleKey={titleKey}
        switchLink={switchLink}
      />
      <AppSidebarDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        groups={navGroups}
        items={navItems}
        titleKey={titleKey}
        switchLink={switchLink}
      />
      <div className="admin-shell__column flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          mobileTitle={t(titleKey)}
          onMenuClick={() => setDrawerOpen(true)}
        />
        <main className="admin-shell__main flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className={mainClassName ?? "admin-shell__content"}>
            <ShellSuspenseOutlet />
          </div>
          {showFooter ? <AppFooter titleKey={titleKey} /> : null}
        </main>
      </div>
    </div>
  );
}
