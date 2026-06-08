import {
  NOTIFICATIONS_PATH,
  canAccessPath,
  getDefaultHomePath,
} from "@/shared/auth/authRouting";

export { NOTIFICATIONS_PATH };

export function getNotificationsBackPath(roles: string[]): string {
  if (roles.includes("admin")) return "/admin/dashboard";
  if (roles.includes("veteran")) return "/veteran/home";
  if (canAccessPath(roles, "/user/explore")) return "/user/explore";
  return getDefaultHomePath(roles);
}
