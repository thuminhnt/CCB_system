import { AppShellLayout } from "@/features/admin/_shared/shell/AppShellLayout";
import { getVeteranNavGroups } from "@/layout/veteran/veteranNav";

export function VeteranLayout() {
  return (
    <AppShellLayout
      navGroups={getVeteranNavGroups()}
      titleKey="veteran_app.title"
    />
  );
}
