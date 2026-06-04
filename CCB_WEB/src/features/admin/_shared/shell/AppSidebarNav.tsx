import { NavLink } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/features/admin/_shared/shell/types";

type AppSidebarNavProps = {
  items: NavItem[];
  onNavigate?: () => void;
};

export function AppSidebarNav({ items, onNavigate }: AppSidebarNavProps) {
  const { t } = useI18n();

  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "rounded-md px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )
          }
        >
          {t(item.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}
