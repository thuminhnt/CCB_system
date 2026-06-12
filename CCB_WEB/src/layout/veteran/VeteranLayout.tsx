import { AppShellLayout } from "@/features/admin/_shared/shell/AppShellLayout";
import "@/features/veteran/_shared/shell/veteranPortal.css";
import {
  getVeteranNavGroups,
  VETERAN_SWITCH_TO_EXPLORE,
} from "@/layout/veteran/veteranNav";

export function VeteranLayout() {
  return (
    <AppShellLayout
      navGroups={getVeteranNavGroups()}
      titleKey="veteran_app.title"
      switchLink={VETERAN_SWITCH_TO_EXPLORE}
      mainClassName="vcb-portal-canvas min-h-0 flex-1 overflow-y-auto p-4 md:p-6"
    />
  );
}
