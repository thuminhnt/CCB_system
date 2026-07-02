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
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">{t(titleKey)}</div>
      <div className="admin-sidebar__body ccb-scroll">
        <AppSidebarNav groups={groups} items={items} />
      </div>
      {switchLink ? (
        <div className="admin-sidebar__footer">
          <AppSidebarSwitchLink link={switchLink} />
        </div>
      ) : null}
    </aside>
  );
}
