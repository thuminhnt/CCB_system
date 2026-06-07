/** Route khi đã login nhưng thiếu quyền (vd. vào CRUD admin). */
export const FORBIDDEN_PATH = "/forbidden";

/** `/admin/*` mọi role đã login đều vào được — không cần admin. */
const ADMIN_OPEN_PATHS = ["/admin/profile", "/admin/notifications"];

export function getDefaultHomePath(roles: string[]): string {
  if (roles.includes("admin")) return "/admin/dashboard";
  return "/login";
}

export function isAdminOnlyPath(path: string): boolean {
  if (path === "/admin" || path === "/admin/") return true;
  if (!path.startsWith("/admin/")) return false;
  return !ADMIN_OPEN_PATHS.some(
    (open) => path === open || path.startsWith(`${open}/`)
  );
}

export function canAccessPath(roles: string[], path: string): boolean {
  if (!path || path === "/login") return false;
  if (path === FORBIDDEN_PATH) return true;
  if (path.startsWith("/user/")) return true;
  if (path.startsWith("/admin/")) {
    return isAdminOnlyPath(path) ? roles.includes("admin") : true;
  }
  return false;
}

export function resolvePostLoginPath(
  roles: string[],
  from?: string | null
): string {
  if (from && canAccessPath(roles, from)) return from;
  return getDefaultHomePath(roles);
}
