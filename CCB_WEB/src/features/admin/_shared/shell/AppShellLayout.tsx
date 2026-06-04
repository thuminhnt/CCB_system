import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppFooter } from "@/features/admin/_shared/shell/AppFooter";
import { AppHeader } from "@/features/admin/_shared/shell/AppHeader";
import { AppSidebar } from "@/features/admin/_shared/shell/AppSidebar";
import { AppSidebarDrawer } from "@/features/admin/_shared/shell/AppSidebarDrawer";
import { useI18n } from "@/i18n/I18nProvider";
import type { NavItem } from "@/features/admin/_shared/shell/types";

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
