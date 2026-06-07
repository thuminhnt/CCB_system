import { Link, useLocation } from "react-router-dom";
import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useNotifications } from "@/features/admin/notifications/useNotifications";
import { getDefaultHomePath } from "@/shared/auth/authRouting";
import { LOCALES, useI18n } from "@/i18n/I18nProvider";
import { getStoredUser, isAdmin } from "@/lib/authStorage";
import { cn } from "@/lib/utils";

function formatNotificationDate(iso: string, locale: (typeof LOCALES)[number]) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function getNotificationsBackPath(pathname: string, roles: string[]): string {
  if (pathname.startsWith("/user")) return "/user/explore";
  return isAdmin() ? "/admin/dashboard" : getDefaultHomePath(roles);
}

export function NotificationsPage() {
  const { t, locale } = useI18n();
  const { pathname } = useLocation();
  const { items, loading, unreadCount, refresh, markAsRead } = useNotifications();

  const roles = getStoredUser()?.roles ?? [];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("notifications.page_title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("notifications.page_description")}
          </p>
          {unreadCount > 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {t("notifications.unread_count", { count: unreadCount })}
            </p>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={loading}
        >
          {loading ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <RefreshCwIcon data-icon="inline-start" />
          )}
          {t("notifications.refresh")}
        </Button>
      </div>

      <div className="rounded-lg border bg-card">
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <Spinner className="size-6 text-muted-foreground" />
          </div>
        ) : items.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted-foreground">
            {t("notifications.empty")}
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full flex-col gap-1 px-6 py-4 text-left text-sm transition-colors hover:bg-accent",
                    !item.isRead && "bg-accent/40"
                  )}
                  onClick={() => void markAsRead(item.id)}
                >
                  <span className="flex items-start gap-2">
                    {!item.isRead && (
                      <span
                        className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                        aria-hidden
                      />
                    )}
                    <span
                      className={cn(
                        "min-w-0 flex-1",
                        !item.isRead && "font-medium"
                      )}
                    >
                      {item.title}
                    </span>
                  </span>
                  {item.content ? (
                    <span className="pl-4 text-muted-foreground">{item.content}</span>
                  ) : null}
                  <span className="pl-4 text-xs text-muted-foreground">
                    {formatNotificationDate(item.createdAt, locale)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        <Link to={getNotificationsBackPath(pathname, roles)} className="underline underline-offset-4">
          {t("notifications.back_to_dashboard")}
        </Link>
      </p>
    </div>
  );
}
