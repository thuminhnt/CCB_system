import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, LogOutIcon, MenuIcon, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Badge } from "@/ui/badge";
import {
  clearAuth,
  getAccessToken,
  getStoredUserSnapshot,
  subscribeStoredUser,
  type StoredUser,
} from "@/lib/authStorage";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";
import { NotificationDropdown } from "@/features/admin/_shared/shell/NotificationDropdown";
import { USER_NAV_ITEMS } from "@/features/user/_shared/shell/userNav";
import { cn } from "@/lib/utils";
import "./userHeader.css";

type UserHeaderProps = {
  onMenuClick?: () => void;
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UserHeaderAuth() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const isLoggedIn = Boolean(getAccessToken());
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUserSnapshot());

  useEffect(() => {
    return subscribeStoredUser((next) => {
      setUser(next ? { ...next } : null);
    });
  }, []);

  const handleLogout = () => {
    clearAuth();
    appToast.success(t("auth.logout_success"));
    navigate("/login", { replace: true });
  };

  if (!isLoggedIn || !user) {
    return (
      <Link to="/login" className="user-header__login-btn">
        <UserIcon className="size-3.5" strokeWidth={1.75} />
        <span>{t("user_header.login")}</span>
      </Link>
    );
  }

  const avatarSrc = resolveMediaUrl(user.avatarUrl);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="user-header__user-trigger" aria-label={t("user_menu.label")}>
          <span className="user-header__user-avatar">
            {avatarSrc ? (
              <img src={avatarSrc} alt="" />
            ) : (
              getInitials(user.fullName)
            )}
          </span>
          <span>{user.fullName.split(/\s+/).pop()}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-2">
          <p className="truncate text-sm font-medium">{user.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        {user.roles.length > 0 && (
          <div className="flex flex-wrap gap-1 px-2 pb-2">
            {user.roles.map((role) => (
              <Badge key={role} variant="secondary" className="text-xs">
                {t(`roles.${role}`)}
              </Badge>
            ))}
          </div>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/admin/profile")}>
          <UserIcon className="size-4" />
          {t("user_menu.profile")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={handleLogout}
        >
          <LogOutIcon className="size-4" />
          {t("user_menu.logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserHeader({ onMenuClick }: UserHeaderProps) {
  const { t } = useI18n();
  const isLoggedIn = Boolean(getAccessToken());

  return (
    <header className="user-header">
      <div className="user-header__top">
        <p className="user-header__portal-title">{t("user_header.portal_title")}</p>
        <p className="user-header__motto">{t("user_header.motto")}</p>
      </div>

      <nav className="user-header__nav" aria-label={t("user_header.nav_label")}>
        {onMenuClick && (
          <button
            type="button"
            className="user-header__menu-btn"
            onClick={onMenuClick}
            aria-label={t("layout.open_menu")}
          >
            <MenuIcon className="size-5" strokeWidth={1.75} />
          </button>
        )}

        <div className="user-header__nav-links">
          {USER_NAV_ITEMS.map(({ to, labelKey, icon: Icon, showChevronWhenActive }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn("user-header__nav-link", isActive && "is-active")
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  <span>{t(labelKey)}</span>
                  {showChevronWhenActive && isActive && (
                    <ChevronDown className="size-3.5 shrink-0" strokeWidth={1.75} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="user-header__nav-spacer" />

        <div className="user-header__auth">
          {isLoggedIn ? (
            <NotificationDropdown viewAllPath="/user/notifications" />
          ) : null}
          <UserHeaderAuth />
        </div>
      </nav>
    </header>
  );
}
