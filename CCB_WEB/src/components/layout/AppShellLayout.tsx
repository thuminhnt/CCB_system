import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppSidebarDrawer } from "@/components/layout/AppSidebarDrawer";
import { useI18n } from "@/i18n/I18nProvider";
import type { NavItem } from "@/components/layout/types";

export type AppShellLayoutProps = {
  navItems: NavItem[];
  titleKey?: string;
  showFooter?: boolean;
};

export function AppShellLayout({
  navItems,
  titleKey = "app.title",
  showFooter = true,
}: AppShellLayoutProps) {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <AppSidebar items={navItems} titleKey={titleKey} />
      <AppSidebarDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        items={navItems}
        titleKey={titleKey}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          mobileTitle={t(titleKey)}
          onMenuClick={() => setDrawerOpen(true)}
        />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
        {showFooter && <AppFooter titleKey={titleKey} />}
      </div>
    </div>
  );
}
