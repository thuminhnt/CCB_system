import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { CcbBrandLogoMark } from "@/shared/brand/CcbBrandLogoMark";
import { useI18n } from "@/i18n/I18nProvider";
import { isVeteran } from "@/lib/authStorage";
import { cn } from "@/lib/utils";
import { USER_NAV_ITEMS } from "@/features/user/_shared/shell/userNav";
import { SavedBookmarksNav } from "@/features/user/_shared/shell/SavedBookmarksNav";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip";
import "./userSidebar.css";

type UserSidebarProps = {
  className?: string;
  onNavigate?: () => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Drawer mobile luôn mở rộng, không hiện nút thu gọn. */
  collapsible?: boolean;
};

function isNavItemActive(pathname: string, to: string) {
  if (to === "/") {
    return pathname === "/" || pathname === "/user/explore";
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function UserSidebar({
  className,
  onNavigate,
  collapsed = false,
  onCollapsedChange,
  collapsible = false,
}: UserSidebarProps) {
  const { t } = useI18n();
  const location = useLocation();
  const isCollapsed = collapsible && collapsed;
  const showVeteranBack = isVeteran();
  const backLabel = t("user_sidebar.back_to_ccb");

  const veteranBackLink = showVeteranBack ? (
    <Link
      to="/veteran/home"
      className="user-sidebar__back-link"
      title={isCollapsed ? backLabel : undefined}
      onClick={onNavigate}
    >
      <ArrowLeft className="user-sidebar__nav-icon size-4 shrink-0" strokeWidth={1.75} />
      <span className="user-sidebar__nav-label">{backLabel}</span>
    </Link>
  ) : null;

  const nav = (
    <nav className="user-sidebar__nav" aria-label={t("user_header.nav_label")}>
      {USER_NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => {
        const active = isNavItemActive(location.pathname, to);
        const label = t(labelKey);

        const link = (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            title={isCollapsed ? label : undefined}
            className={cn("user-sidebar__nav-link", active && "is-active")}
            onClick={onNavigate}
          >
            <Icon className="user-sidebar__nav-icon size-4 shrink-0" strokeWidth={1.75} />
            <span className="user-sidebar__nav-label">{label}</span>
          </NavLink>
        );

        if (!isCollapsed) {
          return link;
        }

        return (
          <Tooltip key={to}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent
              side="right"
              sideOffset={10}
              className="user-sidebar__tooltip !animate-none"
            >
              {label}
            </TooltipContent>
          </Tooltip>
        );
      })}
      <SavedBookmarksNav
        isCollapsed={isCollapsed}
        onNavigate={onNavigate}
        onExpandSidebar={() => onCollapsedChange?.(false)}
      />
    </nav>
  );

  return (
    <aside
      className={cn("user-sidebar", isCollapsed && "is-collapsed", className)}
      data-collapsed={isCollapsed ? "true" : "false"}
    >
      <div className="user-sidebar__brand">
        <CcbBrandLogoMark className="user-sidebar__brand-mark" />
        <Link
          to="/"
          className="user-sidebar__brand-text"
          title={isCollapsed ? t("user_footer.brand_title") : undefined}
          onClick={onNavigate}
        >
          <p className="user-sidebar__brand-title">{t("user_footer.brand_title")}</p>
          <p className="user-sidebar__brand-subtitle">{t("user_footer.brand_subtitle")}</p>
        </Link>
      </div>

      <div className="user-sidebar__body ccb-scroll">
        {isCollapsed ? <TooltipProvider delayDuration={0}>{nav}</TooltipProvider> : nav}
      </div>

      {showVeteranBack ? (
        <div className="user-sidebar__footer">
          {isCollapsed ? (
            <TooltipProvider delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>{veteranBackLink}</TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={10}
                  className="user-sidebar__tooltip !animate-none"
                >
                  {backLabel}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            veteranBackLink
          )}
        </div>
      ) : null}

      {collapsible ? (
        <button
          type="button"
          className="user-sidebar__toggle"
          onClick={() => onCollapsedChange?.(!collapsed)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? t("user_sidebar.expand") : t("user_sidebar.collapse")}
        >
          {collapsed ? (
            <ChevronRight className="size-4" strokeWidth={2} />
          ) : (
            <ChevronLeft className="size-4" strokeWidth={2} />
          )}
        </button>
      ) : null}
    </aside>
  );
}
