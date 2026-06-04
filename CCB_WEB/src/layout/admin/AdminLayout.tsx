import { AppShellLayout } from "@/features/admin/_shared/shell/AppShellLayout";
import { getAdminNavItems } from "@/layout/admin/adminNav";
import { isAdmin } from "@/lib/authStorage";

export function AdminLayout() {
  return <AppShellLayout navItems={getAdminNavItems(isAdmin())} />;
}
