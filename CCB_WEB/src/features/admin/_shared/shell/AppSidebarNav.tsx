import { NavLink } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import type { NavGroup, NavItem } from "@/features/admin/_shared/shell/types";
import "./appSidebarNav.css";

type AppSidebarNavProps = {
  groups?: NavGroup[];
  items?: NavItem[];
  onNavigate?: () => void;
};

function NavLinks({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const { t } = useI18n();

  return (
    <>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "admin-sidebar-nav__link",
              isActive
                ? "admin-sidebar-nav__link--active"
                : "admin-sidebar-nav__link--idle"
            )
          }
        >
          {t(item.labelKey)}
        </NavLink>
      ))}
    </>
  );
}

export function AppSidebarNav({ groups, items, onNavigate }: AppSidebarNavProps) {
  const { t } = useI18n();

  if (groups?.length) {
    return (
      <nav className="admin-sidebar-nav">
        {groups.map((group) => (
          <div key={group.labelKey} className="admin-sidebar-nav__group">
            <p className="admin-sidebar-nav__group-label">{t(group.labelKey)}</p>
            <NavLinks items={group.items} onNavigate={onNavigate} />
          </div>
        ))}
      </nav>
    );
  }

  return (
    <nav className="admin-sidebar-nav--flat">
      <NavLinks items={items ?? []} onNavigate={onNavigate} />
    </nav>
  );
}
