import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  HeartHandshake,
  Home,
  Library,
  MessageSquare,
  Newspaper,
  ScrollText,
  Users,
} from "lucide-react";

export type UserNavItem = {
  to: string;
  labelKey: string;
  icon: LucideIcon;
};

/** Điều hướng user — mọi API đọc được (ĐT2 + public ĐT1). */
export const USER_NAV_ITEMS: UserNavItem[] = [
  {
    to: "/",
    labelKey: "user_header.nav.home",
    icon: Home,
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
    to: "/news",
    labelKey: "user_header.nav.news",
    icon: Newspaper,
  },
  {
    to: "/posts",
    labelKey: "user_header.nav.posts",
    icon: MessageSquare,
  },
  {
    to: "/community",
    labelKey: "user_header.nav.community",
    icon: HeartHandshake,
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
