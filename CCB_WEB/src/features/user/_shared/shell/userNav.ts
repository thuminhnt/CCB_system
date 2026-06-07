import type { LucideIcon } from "lucide-react";
import { Home, Library, ScrollText, Users } from "lucide-react";

export type UserNavItem = {
  to: string;
  labelKey:
    | "user_header.nav.home"
    | "user_header.nav.history"
    | "user_header.nav.library"
    | "user_header.nav.connections";
  icon: LucideIcon;
  showChevronWhenActive?: boolean;
};

export const USER_NAV_ITEMS: UserNavItem[] = [
  {
    to: "/user/explore",
    labelKey: "user_header.nav.home",
    icon: Home,
    showChevronWhenActive: true,
  },
  {
    to: "/user/history",
    labelKey: "user_header.nav.history",
    icon: ScrollText,
  },
  {
    to: "/user/library",
    labelKey: "user_header.nav.library",
    icon: Library,
  },
  {
    to: "/user/connections",
    labelKey: "user_header.nav.connections",
    icon: Users,
  },
];
