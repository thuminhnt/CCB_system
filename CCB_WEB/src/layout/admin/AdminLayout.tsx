import { AppShellLayout } from "@/features/admin/_shared/shell/AppShellLayout";
import { ADMIN_NAV_ITEMS } from "@/layout/admin/adminNav";

export function AdminLayout() {
  return <AppShellLayout navItems={ADMIN_NAV_ITEMS} />;
}
