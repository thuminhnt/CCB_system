import { useI18n } from "@/i18n/I18nProvider";
import { AppSidebarNav } from "@/features/admin/_shared/shell/AppSidebarNav";
import { AppSidebarSwitchLink } from "@/features/admin/_shared/shell/AppSidebarSwitchLink";
import type { NavGroup, NavItem, NavSwitchLink } from "@/features/admin/_shared/shell/types";
import "./appSidebarNav.css";

type AppSidebarProps = {
  groups?: NavGroup[];
  items?: NavItem[];
  titleKey?: string;
  switchLink?: NavSwitchLink;
};

export function AppSidebar({
  groups,
  items,
  titleKey = "app.title",
  switchLink,
}: AppSidebarProps) {
  const { t } = useI18n();

  return (
    <aside className="hidden h-svh w-56 shrink-0 flex-col border-r bg-card md:flex">
      <div className="flex h-14 shrink-0 items-center border-b px-4 font-semibold">
        {t(titleKey)}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AppSidebarNav groups={groups} items={items} />
      </div>
      {switchLink ? (
        <div className="shrink-0 border-t p-3">
          <AppSidebarSwitchLink link={switchLink} />
        </div>
      ) : null}
    </aside>
  );
}
