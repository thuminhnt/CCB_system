import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  Home,
  Library,
  Newspaper,
  ScrollText,
  Search,
  Users,
} from "lucide-react";

export type UserNavItem = {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  showChevronWhenActive?: boolean;
};

/** Điều hướng user — mọi API đọc được (ĐT2 + public ĐT1). */
export const USER_NAV_ITEMS: UserNavItem[] = [
  {
    to: "/",
    labelKey: "user_header.nav.home",
    icon: Home,
    showChevronWhenActive: true,
  },
  {
    to: "/history",
    labelKey: "user_header.nav.history",
    icon: ScrollText,
  },
  {
    to: "/library",
    labelKey: "user_header.nav.library",
    icon: Library,
  },
  {
    to: "/search",
    labelKey: "user_header.nav.search",
    icon: Search,
  },
  {
    to: "/news",
    labelKey: "user_header.nav.news",
    icon: Newspaper,
  },
  {
    to: "/events",
    labelKey: "user_header.nav.events",
    icon: Calendar,
  },
  {
    to: "/veterans",
    labelKey: "user_header.nav.lookup",
    icon: Users,
  },
];
