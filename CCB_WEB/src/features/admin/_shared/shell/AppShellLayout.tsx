import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppFooter } from "@/features/admin/_shared/shell/AppFooter";
import { AppHeader } from "@/features/admin/_shared/shell/AppHeader";
import { AppSidebar } from "@/features/admin/_shared/shell/AppSidebar";
import { AppSidebarDrawer } from "@/features/admin/_shared/shell/AppSidebarDrawer";
import { useI18n } from "@/i18n/I18nProvider";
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

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader
          mobileTitle={t(titleKey)}
          onMenuClick={() => setDrawerOpen(true)}
        />
        <main
          className={
            mainClassName ?? "min-h-0 flex-1 overflow-y-auto p-4 md:p-6"
          }
        >
          <Outlet />
        </main>
        {showFooter && <AppFooter titleKey={titleKey} />}
      </div>
    </div>
  );
}
