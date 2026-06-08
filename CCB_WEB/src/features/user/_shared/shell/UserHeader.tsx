import { Link } from "react-router-dom";
import { MenuIcon, User as UserIcon } from "lucide-react";
import { LanguageSwitcher } from "@/features/admin/_shared/shell/LanguageSwitcher";
import { ThemeToggle } from "@/features/admin/_shared/shell/ThemeToggle";
import { UserMenuDropdown } from "@/features/admin/_shared/shell/UserMenuDropdown";
import { getAccessToken } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { NotificationDropdown } from "@/shared/notifications/NotificationDropdown";
import { UserBreadcrumbs } from "@/features/user/_shared/shell/UserBreadcrumbs";
import "./userHeader.css";

type UserHeaderProps = {
  onMenuClick?: () => void;
};

export function UserHeader({ onMenuClick }: UserHeaderProps) {
  const { t } = useI18n();
  const isLoggedIn = Boolean(getAccessToken());

  return (
    <header className="user-header">
      <div className="user-header__nav">
        {onMenuClick ? (
          <button
            type="button"
            className="user-header__menu-btn"
            onClick={onMenuClick}
            aria-label={t("layout.open_menu")}
          >
            <MenuIcon className="size-5" strokeWidth={1.75} />
          </button>
        ) : null}

        <UserBreadcrumbs />

        <div className="user-header__nav-spacer" />

        <div className="user-header__auth">
          {isLoggedIn ? <NotificationDropdown /> : null}
          <LanguageSwitcher />
          <ThemeToggle />
          {isLoggedIn ? (
            <UserMenuDropdown />
          ) : (
            <Link to="/login" className="user-header__login-btn">
              <UserIcon className="size-3.5" strokeWidth={1.75} />
              <span>{t("user_header.login")}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
