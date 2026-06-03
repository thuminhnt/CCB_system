import { NavLink, Outlet } from "react-router-dom";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/admin/users", labelKey: "menu.users" },
  { to: "/admin/tags", labelKey: "menu.tags" },
  { to: "/admin/periods", labelKey: "menu.periods" },
  { to: "/admin/units", labelKey: "menu.units" },
  { to: "/admin/regions", labelKey: "menu.regions" },
  { to: "/admin/community-events", labelKey: "menu.community_events" },
  { to: "/admin/event-registrations", labelKey: "menu.event_registrations" },
  { to: "/admin/historical-events", labelKey: "menu.historical_events" },
  { to: "/admin/historical-figures", labelKey: "menu.historical_figures" },
  { to: "/admin/articles", labelKey: "menu.articles" },
  { to: "/admin/dashboard", labelKey: "menu.dashboard" },
];

export function AdminLayout() {
  return <AppShellLayout navItems={ADMIN_NAV_ITEMS} />;
}
