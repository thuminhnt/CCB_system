import type { NavItem } from "@/features/admin/_shared/shell/types";

/** Menu CRUD — chỉ role admin (profile chỉ vào dropdown user, không sidebar). */
export const ADMIN_NAV_ITEMS: NavItem[] = [
  { to: "/admin/users", labelKey: "menu.users" },
  { to: "/admin/veterans", labelKey: "menu.veterans" },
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

export function getAdminNavItems(isAdminUser: boolean): NavItem[] {
  return isAdminUser ? ADMIN_NAV_ITEMS : [];
}
