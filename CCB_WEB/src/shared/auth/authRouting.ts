/** Route notifications — mọi role đã login. */
export const NOTIFICATIONS_PATH = "/notifications";

/** Route profile — mọi role đã login. */
export const PROFILE_PATH = "/profile";

/** Route khi đã login nhưng thiếu quyền (vd. vào CRUD admin). */
export const FORBIDDEN_PATH = "/forbidden";

/** Bắt buộc đổi mật khẩu lần đầu (tài khoản import). */
export const CHANGE_PASSWORD_PATH = "/change-password";

/** `/admin/*` mọi role đã login đều vào được — không cần admin. */
const ADMIN_OPEN_PATHS = ["/admin/profile", PROFILE_PATH];

const PASSWORD_CHANGE_ALLOWED_PATHS = [CHANGE_PASSWORD_PATH, "/login"];

export function getDefaultHomePath(roles: string[]): string {
  if (roles.includes("admin")) return "/admin/dashboard";
  if (roles.includes("veteran")) return "/veteran/home";
  if (roles.includes("user")) return "/";
  return "/";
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
  if (path === CHANGE_PASSWORD_PATH) return true;
  if (path === FORBIDDEN_PATH) return true;
  if (path === NOTIFICATIONS_PATH) return true;
  if (path === PROFILE_PATH || path.startsWith(`${PROFILE_PATH}/`)) return true;
  if (path === "/" || path === "/user/explore") {
    return roles.includes("user") || roles.includes("admin");
  }
  if (
    path === "/history" ||
    path === "/library" ||
    path.startsWith("/history/") ||
    path.startsWith("/library/")
  ) {
    return true;
  }
  if (path.startsWith("/veteran/")) return roles.includes("veteran");
  if (path.startsWith("/user/")) {
    if (roles.includes("veteran")) return false;
    return true;
  }
  if (path.startsWith("/admin/")) {
    return isAdminOnlyPath(path) ? roles.includes("admin") : true;
  }
  return false;
}

export function resolvePostLoginPath(
  roles: string[],
  from?: string | null,
  mustChangePassword?: boolean
): string {
  if (mustChangePassword) return CHANGE_PASSWORD_PATH;
  if (from && canAccessPath(roles, from)) return from;
  return getDefaultHomePath(roles);
}

export function isPasswordChangeAllowedPath(path: string): boolean {
  return PASSWORD_CHANGE_ALLOWED_PATHS.some(
    (allowed) => path === allowed || path.startsWith(`${allowed}/`)
  );
}
