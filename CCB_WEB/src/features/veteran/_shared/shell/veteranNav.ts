import type { LucideIcon } from "lucide-react";
import { Calendar, LayoutDashboard, Users } from "lucide-react";

export type VeteranNavItem = {
  to: string;
  labelKey: string;
  icon: LucideIcon;
};

/** Điều hướng cổng CCB — khớp menu veteran trong AppShell cũ. */
export const VETERAN_NAV_ITEMS: VeteranNavItem[] = [
  {
    to: "/veteran/home",
    labelKey: "veteran_menu.home",
    icon: LayoutDashboard,
  },
  {
    to: "/veteran/registrations",
    labelKey: "veteran_menu.registrations",
    icon: Calendar,
  },
  {
    to: "/veteran/connections",
    labelKey: "veteran_menu.connections",
    icon: Users,
  },
];

export const VETERAN_SWITCH_TO_EXPLORE = {
  to: "/",
  labelKey: "veteran_menu.switch_to_explore",
} as const;
