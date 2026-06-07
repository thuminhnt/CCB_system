import { AppShellLayout } from "@/features/admin/_shared/shell/AppShellLayout";
import { getAdminNavGroups } from "@/layout/admin/adminNav";
import { isAdmin } from "@/lib/authStorage";

export function AdminLayout() {
  return <AppShellLayout navGroups={getAdminNavGroups(isAdmin())} />;
}
