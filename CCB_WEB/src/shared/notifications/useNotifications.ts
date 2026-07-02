import { useCallback, useEffect, useMemo, useState } from "react";
import { connectNotificationHub } from "@/shared/notifications/notificationHub";
import {
  fetchNotifications,
  markNotificationRead,
} from "@/shared/notifications/notificationsService";
import type { Notification } from "@/shared/notifications/notification.types";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";

/** Fallback poll when SignalR is unavailable. */
const POLL_INTERVAL_MS = 120_000;

type RefreshOptions = {
  /** Skip spinner; omit toast on error (background poll). */
  silent?: boolean;
};

export function useNotifications() {
  const { t } = useI18n();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.isRead).length,
    [items]
  );

  const refresh = useCallback(async (options?: RefreshOptions) => {
    const silent = options?.silent ?? false;
    if (!silent) setLoading(true);
    try {
      const list = await fetchNotifications();
      setItems(list);
    } catch (err: unknown) {
      if (!silent) {
        appToast.error(formatApiError(err, t, "notifications.load_failed"));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [t]);

  const markAsRead = useCallback(
    async (id: string) => {
      const target = items.find((n) => n.id === id);
      if (!target || target.isRead) return;

      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );

      try {
        await markNotificationRead(id);
      } catch (err: unknown) {
        setItems((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: false } : n))
        );
        appToast.error(formatApiError(err, t, "notifications.mark_read_failed"));
      }
    },
    [items, t]
  );

  const markAllAsRead = useCallback(async () => {
    const unread = items.filter((n) => !n.isRead);
    if (unread.length === 0) return;

    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));

    const results = await Promise.allSettled(
      unread.map((n) => markNotificationRead(n.id))
    );
    const failedIds = unread
      .filter((_, i) => results[i]?.status === "rejected")
      .map((n) => n.id);

    if (failedIds.length > 0) {
      setItems((prev) =>
        prev.map((n) => (failedIds.includes(n.id) ? { ...n, isRead: false } : n))
      );
      appToast.error(formatApiError(null, t, "notifications.mark_read_failed"));
    }
  }, [items, t]);

  useEffect(() => {
    void refresh();

    const disconnectHub = connectNotificationHub(() => {
      void refresh({ silent: true });
    });

    const poll = () => {
      if (document.visibilityState === "visible") {
        void refresh({ silent: true });
      }
    };

    const intervalId = window.setInterval(poll, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("focus", poll);

    return () => {
      disconnectHub();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("focus", poll);
    };
  }, [refresh]);

  return { items, loading, unreadCount, refresh, markAsRead, markAllAsRead };
}
