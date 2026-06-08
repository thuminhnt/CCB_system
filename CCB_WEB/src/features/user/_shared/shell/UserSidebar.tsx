import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Star } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { USER_NAV_ITEMS } from "@/features/user/_shared/shell/userNav";
import "./userSidebar.css";

type UserSidebarProps = {
  className?: string;
  onNavigate?: () => void;
};

function isNavItemActive(pathname: string, to: string) {
  if (to === "/") {
    return pathname === "/" || pathname === "/user/explore";
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function UserSidebar({ className, onNavigate }: UserSidebarProps) {
  const { t } = useI18n();
  const location = useLocation();

  return (
    <aside className={cn("user-sidebar", className)}>
      <Link to="/" className="user-sidebar__brand" onClick={onNavigate}>
        <div className="user-sidebar__brand-mark" aria-hidden="true">
          <Star className="size-5 fill-brand-gold text-brand-gold" strokeWidth={1.5} />
        </div>
        <div className="user-sidebar__brand-text">
          <p className="user-sidebar__brand-title">{t("user_footer.brand_title")}</p>
          <p className="user-sidebar__brand-subtitle">{t("user_footer.brand_subtitle")}</p>
        </div>
      </Link>

      <div className="user-sidebar__body">
        <nav className="user-sidebar__nav" aria-label={t("user_header.nav_label")}>
          {USER_NAV_ITEMS.map(({ to, labelKey, icon: Icon, showChevronWhenActive }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={cn(
                "user-sidebar__nav-link",
                isNavItemActive(location.pathname, to) && "is-active"
              )}
              onClick={onNavigate}
            >
              {() => (
                <>
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  <span>{t(labelKey)}</span>
                  {showChevronWhenActive && isNavItemActive(location.pathname, to) ? (
                    <ChevronDown
                      className="user-sidebar__nav-chevron size-3.5 shrink-0"
                      strokeWidth={1.75}
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}
