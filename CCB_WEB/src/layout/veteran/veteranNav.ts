import type { NavGroup } from "@/features/admin/_shared/shell/types";

/** Menu cổng CCB — veteran self-service (ĐT1). */
export const VETERAN_NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "veteran_menu.group.portal",
    items: [
      { to: "/veteran/home", labelKey: "veteran_menu.home" },
      { to: "/profile", labelKey: "veteran_menu.profile" },
      { to: "/veteran/history", labelKey: "veteran_menu.history" },
      { to: "/veteran/library", labelKey: "veteran_menu.library" },
      { to: "/veteran/connections", labelKey: "veteran_menu.connections" },
      { to: "/notifications", labelKey: "veteran_menu.notifications" },
    ],
  },
  {
    labelKey: "veteran_menu.group.community",
    items: [
      { to: "/events", labelKey: "veteran_menu.events" },
      { to: "/veterans", labelKey: "veteran_menu.lookup" },
      { to: "/veterans/map", labelKey: "veteran_menu.map" },
    ],
  },
];

export function getVeteranNavGroups(): NavGroup[] {
  return VETERAN_NAV_GROUPS;
}
