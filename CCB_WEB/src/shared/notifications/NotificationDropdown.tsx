import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BellIcon, CheckCheck } from "lucide-react";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Spinner } from "@/ui/spinner";
import { NOTIFICATIONS_PATH } from "@/shared/notifications/notificationsRouting";
import { notificationLink } from "@/shared/notifications/notificationLinks";
import { useNotifications } from "@/shared/notifications/useNotifications";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTimeShort } from "@/lib/formatLocaleDate";
import { cn } from "@/lib/utils";

export function NotificationDropdown() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { items, loading, unreadCount, refresh, markAsRead, markAllAsRead } =
    useNotifications();

  const badgeLabel =
    unreadCount > 99 ? "99+" : unreadCount > 0 ? String(unreadCount) : null;

  const handleItemClick = (id: string, type: string) => {
    void markAsRead(id);
    const link = notificationLink(type);
    if (link) {
      setOpen(false);
      navigate(link);
    }
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void refresh();
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label={t("notifications.label")}
        >
          <BellIcon className="size-4" />
          {badgeLabel && (
            <span className="absolute -top-0.5 -right-0.5 flex min-w-[1.125rem] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
              {badgeLabel}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <p className="text-sm font-medium">{t("notifications.title")}</p>
          {unreadCount > 0 && (
            <button
              type="button"
              className="flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
              onClick={() => void markAllAsRead()}
            >
              <CheckCheck className="size-3.5" />
              {t("notifications.mark_all_read")}
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Spinner className="size-4 text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              {t("notifications.empty")}
            </p>
          ) : (
            <ul className="divide-y">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full flex-col gap-0.5 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent",
                      !item.isRead && "bg-accent/40"
                    )}
                    onClick={() => handleItemClick(item.id, item.type)}
                  >
                    <span className="flex items-start gap-2">
                      {!item.isRead && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                          aria-hidden
                        />
                      )}
                      <span className={cn("min-w-0 flex-1", !item.isRead && "font-medium")}>
                        {item.title}
                      </span>
                    </span>
                    {item.content ? (
                      <span className="line-clamp-2 pl-4 text-xs text-muted-foreground">
                        {item.content}
                      </span>
                    ) : null}
                    <span className="pl-4 text-xs text-muted-foreground">
                      {formatLocaleDateTimeShort(item.createdAt, locale)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex justify-center border-t px-3 py-2">
          <Link
            to={NOTIFICATIONS_PATH}
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => setOpen(false)}
          >
            {t("notifications.view_all")}
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
