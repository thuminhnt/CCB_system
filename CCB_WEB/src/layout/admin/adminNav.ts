import type { NavGroup } from "@/features/admin/_shared/shell/types";

/** Menu CRUD — chỉ role admin, nhóm theo ĐT1 / ĐT2 / Shared. */
export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "menu.group.shared",
    items: [
      { to: "/admin/dashboard", labelKey: "menu.dashboard" },
      { to: "/admin/announcements", labelKey: "menu.announcements" },
      { to: "/admin/moderation", labelKey: "menu.moderation" },
      { to: "/admin/media", labelKey: "menu.media" },
      { to: "/admin/audit-logs", labelKey: "menu.audit_logs" },
    ],
  },
  {
    labelKey: "menu.group.dt1",
    items: [
      { to: "/admin/users", labelKey: "menu.users" },
      { to: "/admin/veteran-verifications", labelKey: "menu.veteran_verifications" },
      { to: "/admin/units", labelKey: "menu.units" },
      { to: "/admin/regions", labelKey: "menu.regions" },
      { to: "/admin/periods", labelKey: "menu.periods" },
      { to: "/admin/community-events", labelKey: "menu.community_events" },
      { to: "/admin/community-appeals", labelKey: "menu.community_appeals" },
      { to: "/admin/event-registrations", labelKey: "menu.event_registrations" },
      { to: "/admin/connections", labelKey: "menu.connections" },
    ],
  },
  {
    labelKey: "menu.group.dt2",
    items: [
      { to: "/admin/historical-events", labelKey: "menu.historical_events" },
      { to: "/admin/historical-figures", labelKey: "menu.historical_figures" },
      { to: "/admin/articles", labelKey: "menu.articles" },
      { to: "/admin/tags", labelKey: "menu.tags" },
    ],
  },
];

export function getAdminNavGroups(isAdminUser: boolean): NavGroup[] {
  return isAdminUser ? ADMIN_NAV_GROUPS : [];
}
