import type { NavGroup } from "@/features/admin/_shared/shell/types";

/** Menu cổng CCB — nhóm riêng veteran vs dùng chung với user. */
export const VETERAN_NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "veteran_menu.group.portal",
    items: [
      { to: "/veteran/home", labelKey: "veteran_menu.home" },
      { to: "/veteran/registrations", labelKey: "veteran_menu.registrations" },
      { to: "/veteran/connections", labelKey: "veteran_menu.connections" },
    ],
  },
  {
    labelKey: "veteran_menu.group.discover",
    items: [
      { to: "/history", labelKey: "veteran_menu.history" },
      { to: "/library", labelKey: "veteran_menu.library" },
      { to: "/search", labelKey: "veteran_menu.search" },
      { to: "/news", labelKey: "veteran_menu.news" },
      { to: "/events", labelKey: "veteran_menu.events" },
      { to: "/veterans", labelKey: "veteran_menu.lookup" },
    ],
  },
];

export function getVeteranNavGroups(): NavGroup[] {
  return VETERAN_NAV_GROUPS;
}
