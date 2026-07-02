import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CcbBrandLogoMark } from "@/shared/brand/CcbBrandLogoMark";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip";
import {
  VETERAN_NAV_ITEMS,
  VETERAN_SWITCH_TO_EXPLORE,
} from "@/features/veteran/_shared/shell/veteranNav";
import { SavedBookmarksNav } from "@/features/user/_shared/shell/SavedBookmarksNav";
import "@/features/user/_shared/shell/userSidebar.css";

type VeteranSidebarProps = {
  className?: string;
  onNavigate?: () => void;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
};

function isNavItemActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function VeteranSidebar({
  className,
  onNavigate,
  collapsed = false,
  onCollapsedChange,
  collapsible = false,
}: VeteranSidebarProps) {
  const { t } = useI18n();
  const location = useLocation();
  const isCollapsed = collapsible && collapsed;
  const switchLabel = t(VETERAN_SWITCH_TO_EXPLORE.labelKey);

  const switchLink = (
    <Link
      to={VETERAN_SWITCH_TO_EXPLORE.to}
      className="user-sidebar__back-link"
      title={isCollapsed ? switchLabel : undefined}
      onClick={onNavigate}
    >
      <ArrowRight className="user-sidebar__nav-icon size-4 shrink-0" strokeWidth={1.75} />
      <span className="user-sidebar__nav-label">{switchLabel}</span>
    </Link>
  );

  const nav = (
    <nav className="user-sidebar__nav" aria-label={t("veteran_app.title")}>
      {VETERAN_NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => {
        const active = isNavItemActive(location.pathname, to);
        const label = t(labelKey);

        const link = (
          <NavLink
            key={to}
            to={to}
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
          to="/veteran/home"
          className="user-sidebar__brand-text"
          title={isCollapsed ? t("veteran_app.title") : undefined}
          onClick={onNavigate}
        >
          <p className="user-sidebar__brand-title">{t("veteran_app.title")}</p>
          <p className="user-sidebar__brand-subtitle">{t("veteran_portal.eyebrow")}</p>
        </Link>
      </div>

      <div className="user-sidebar__body ccb-scroll">
        {isCollapsed ? <TooltipProvider delayDuration={0}>{nav}</TooltipProvider> : nav}
      </div>

      <div className="user-sidebar__footer">
        {isCollapsed ? (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>{switchLink}</TooltipTrigger>
              <TooltipContent
                side="right"
                sideOffset={10}
                className="user-sidebar__tooltip !animate-none"
              >
                {switchLabel}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          switchLink
        )}
      </div>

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
