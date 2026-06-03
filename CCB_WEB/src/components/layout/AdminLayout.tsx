import { AppShellLayout } from "@/components/layout/AppShellLayout";
import { ADMIN_NAV_ITEMS } from "@/components/layout/adminNav";

export function AdminLayout() {
  return <AppShellLayout navItems={ADMIN_NAV_ITEMS} />;
}
