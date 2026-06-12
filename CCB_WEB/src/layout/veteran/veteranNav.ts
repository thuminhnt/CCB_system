import type { NavGroup, NavSwitchLink } from "@/features/admin/_shared/shell/types";

export const VETERAN_SWITCH_TO_EXPLORE: NavSwitchLink = {
  to: "/",
  labelKey: "veteran_menu.switch_to_explore",
};

/** Menu cổng CCB — khám phá dùng shell user (`UserSidebar`) + nút quay lại. */
export const VETERAN_NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "veteran_menu.group.portal",
    items: [
      { to: "/veteran/home", labelKey: "veteran_menu.home" },
      { to: "/veteran/registrations", labelKey: "veteran_menu.registrations" },
      { to: "/veteran/connections", labelKey: "veteran_menu.connections" },
    ],
  },
];

export function getVeteranNavGroups(): NavGroup[] {
  return VETERAN_NAV_GROUPS;
}
