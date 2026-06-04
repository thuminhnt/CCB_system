import type { ReactNode } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { LanguageSwitcher } from "@/features/admin/_shared/shell/LanguageSwitcher";
import { ThemeToggle } from "@/features/admin/_shared/shell/ThemeToggle";
import { NotificationDropdown } from "@/features/admin/_shared/shell/NotificationDropdown";
import { UserMenuDropdown } from "@/features/admin/_shared/shell/UserMenuDropdown";
import { getAccessToken } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";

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
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:px-6">
      {onMenuClick && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={onMenuClick}
          aria-label={t("layout.open_menu")}
        >
          <MenuIcon className="size-5" />
        </Button>
      )}
      {startSlot}
      {mobileTitle && (
        <span className="truncate text-sm font-medium md:hidden">
          {mobileTitle}
        </span>
      )}
      <div className="ml-auto flex items-center gap-1">
        {isLoggedIn && <NotificationDropdown />}
        <LanguageSwitcher />
        <ThemeToggle />
        {isLoggedIn && <UserMenuDropdown />}
      </div>
    </header>
  );
}
