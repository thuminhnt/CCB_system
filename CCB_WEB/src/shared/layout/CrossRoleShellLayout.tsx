import { AdminLayout } from "@/layout/admin/AdminLayout";
import { UserLayout } from "@/layout/user/UserLayout";
import { getStoredUser } from "@/lib/authStorage";

/** Shell cho trang cross-role (notifications) — admin sidebar vs user shell. */
export function CrossRoleShellLayout() {
  const roles = getStoredUser()?.roles ?? [];
  if (roles.includes("admin")) {
    return <AdminLayout />;
  }
  return <UserLayout />;
}
