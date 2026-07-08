import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOutIcon, User as UserIcon } from "lucide-react";
import { Button } from "@/ui/button";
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
  getStoredUserSnapshot,
  subscribeStoredUser,
  type StoredUser,
} from "@/lib/authStorage";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useChangePasswordDialog } from "@/shared/auth/ChangePasswordDialog";
import { PROFILE_PATH } from "@/shared/auth/authRouting";
import { cn } from "@/lib/utils";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UserAvatar({
  fullName,
  avatarUrl,
  className,
}: {
  fullName: string;
  avatarUrl?: string | null;
  className?: string;
}) {
  const src = resolveMediaUrl(avatarUrl);
  if (src) {
    return (
      <img
        key={src}
        src={src}
        alt=""
        className={cn("rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground",
        className
      )}
    >
      {getInitials(fullName)}
    </span>
  );
}

export function UserMenuDropdown() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { open: openChangePassword } = useChangePasswordDialog();
  const [user, setUser] = useState<StoredUser | null>(() => getStoredUserSnapshot());

  useEffect(() => {
    return subscribeStoredUser((next) => {
      setUser(next ? { ...next } : null);
    });
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    clearAuth();
    appToast.success(t("auth.logout_success"));
    navigate("/login", { replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          key={user.avatarUrl ?? "no-avatar"}
          variant="ghost"
          size="sm"
          className="gap-2 px-2"
          aria-label={t("user_menu.label")}
        >
          <UserAvatar
            fullName={user.fullName}
            avatarUrl={user.avatarUrl}
            className="size-8"
          />
          <span className="hidden max-w-[10rem] truncate sm:inline">
            {user.fullName}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar
            fullName={user.fullName}
            avatarUrl={user.avatarUrl}
            className="size-10 shrink-0"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.fullName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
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
        <DropdownMenuItem onClick={() => navigate(PROFILE_PATH)}>
          <UserIcon className="size-4" />
          {t("user_menu.profile")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openChangePassword}>
          <KeyRound className="size-4" />
          {t("user_menu.change_password")}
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
