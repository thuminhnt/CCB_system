import { AdminLayout } from "@/layout/admin/AdminLayout";
import { UserShellLayout } from "@/features/user/_shared/shell/UserShellLayout";
import { VeteranLayout } from "@/layout/veteran/VeteranLayout";
import { getStoredUser } from "@/lib/authStorage";

/** Shell cho trang cross-role (profile, notifications) — theo vai trò. */
export function CrossRoleShellLayout() {
  const roles = getStoredUser()?.roles ?? [];
  if (roles.includes("admin")) {
    return <AdminLayout />;
  }
  if (roles.includes("veteran")) {
    return <VeteranLayout />;
  }
  return <UserShellLayout />;
}
