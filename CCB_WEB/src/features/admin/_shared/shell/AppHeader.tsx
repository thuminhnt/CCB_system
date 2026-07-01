import type { ReactNode } from "react";
import { MenuIcon } from "lucide-react";
import { LanguageSwitcher } from "@/features/admin/_shared/shell/LanguageSwitcher";
import { ThemeToggle } from "@/features/admin/_shared/shell/ThemeToggle";
import { NotificationDropdown } from "@/shared/notifications/NotificationDropdown";
import { UserMenuDropdown } from "@/features/admin/_shared/shell/UserMenuDropdown";
import { getAccessToken } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/user/_shared/shell/userHeader.css";

type AppHeaderProps = {
  mobileTitle?: string;
  onMenuClick?: () => void;
  startSlot?: ReactNode;
};

export function AppHeader({
  mobileTitle,
  onMenuClick,
  startSlot,
}: AppHeaderProps) {
  const { t } = useI18n();
  const isLoggedIn = Boolean(getAccessToken());

  return (
    <header className="user-header admin-header">
      <div className="user-header__nav">
        {onMenuClick ? (
          <button
            type="button"
            className="user-header__menu-btn"
            onClick={onMenuClick}
            aria-label={t("layout.open_menu")}
          >
            <MenuIcon className="size-5 md:hidden" strokeWidth={1.75} />
          </button>
        ) : null}
        {startSlot}
        {mobileTitle ? (
          <span className="truncate text-sm font-medium text-[var(--ushell-cream)] md:hidden">
            {mobileTitle}
          </span>
        ) : null}
        <div className="user-header__nav-spacer" />
        <div className="user-header__auth admin-header__auth">
          {isLoggedIn ? <NotificationDropdown /> : null}
          <LanguageSwitcher />
          <ThemeToggle />
          {isLoggedIn ? <UserMenuDropdown /> : null}
        </div>
      </div>
    </header>
  );
}
