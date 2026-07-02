import { useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  BadgeX,
  BellRing,
  CalendarCheck,
  CheckCheck,
  Heart,
  MessageCircle,
  RefreshCwIcon,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useNotifications } from "@/shared/notifications/useNotifications";
import { notificationLink } from "@/shared/notifications/notificationLinks";
import type { Notification } from "@/shared/notifications/notification.types";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTimeShort } from "@/lib/formatLocaleDate";
import { hasRole } from "@/lib/authStorage";
import { cn } from "@/lib/utils";
import "@/features/user/_shared/portal/userPortalPages.css";
import "@/shared/notifications/notifications.css";

type NotificationVisual = { icon: LucideIcon; tone?: "gold" };

const TYPE_VISUALS: Record<string, NotificationVisual> = {
  connection_request: { icon: UserPlus },
  connection_update: { icon: Users },
  event_registration: { icon: CalendarCheck, tone: "gold" },
  post_like: { icon: Heart },
  post_comment: { icon: MessageCircle },
  comment_reply: { icon: MessageCircle },
  veteran_verification_approved: { icon: BadgeCheck, tone: "gold" },
  veteran_verification_rejected: { icon: BadgeX },
};

type DayGroupKey = "today" | "yesterday" | "earlier";

const DAY_MS = 86_400_000;

function startOfDay(value: number): number {
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function dayGroupKey(createdAt: string, todayStart: number): DayGroupKey {
  const created = startOfDay(new Date(createdAt).getTime());
  if (created >= todayStart) return "today";
  if (created >= todayStart - DAY_MS) return "yesterday";
  return "earlier";
}

export function NotificationsPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const { items, loading, unreadCount, refresh, markAsRead, markAllAsRead } =
    useNotifications();

  const isVeteran = hasRole("veteran");

  const groups = useMemo(() => {
    const todayStart = startOfDay(Date.now());
    const order: DayGroupKey[] = ["today", "yesterday", "earlier"];
    const buckets: Record<DayGroupKey, Notification[]> = {
      today: [],
      yesterday: [],
      earlier: [],
    };
    for (const item of items) {
      buckets[dayGroupKey(item.createdAt, todayStart)].push(item);
    }
    return order
      .map((key) => ({ key, items: buckets[key] }))
      .filter((group) => group.items.length > 0);
  }, [items]);

  useReveal(rootRef, { duration: 0.7, stagger: 0.06 }, [loading, groups.length]);

  const handleItemClick = (id: string, type: string) => {
    void markAsRead(id);
    const link = notificationLink(type);
    if (link) navigate(link);
  };

  const actions = (
    <>
      {unreadCount > 0 ? (
        <Button variant="outline" size="sm" onClick={() => void markAllAsRead()}>
          <CheckCheck data-icon="inline-start" />
          {t("notifications.mark_all_read")}
        </Button>
      ) : null}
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
    </>
  );

  const body = (
    <div className="uc-notif">
      {loading && items.length === 0 ? (
        <ul className="uc-notif__list" aria-hidden>
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i}>
              <div className="uc-notif__skeleton">
                <span className="uc-notif__skeleton-icon" />
                <div className="uc-notif__skeleton-lines">
                  <span className="uc-notif__skeleton-line uc-notif__skeleton-line--lg" />
                  <span className="uc-notif__skeleton-line uc-notif__skeleton-line--sm" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--uc-canvas-line)] bg-[var(--uc-canvas-paper)] px-6 py-16 text-center"
          data-reveal
        >
          <span className="uc-notif__empty-icon">
            <BellRing className="size-6" strokeWidth={1.6} />
          </span>
          <p className="uc-notif__empty-title">{t("notifications.empty_title")}</p>
          <p className="uc-notif__empty-text">{t("notifications.empty")}</p>
        </div>
      ) : (
        <>
          {unreadCount > 0 ? (
            <div className="uc-notif__summary" data-reveal>
              <span className="uc-notif__summary-badge">
                <span className="uc-notif__summary-dot" aria-hidden />
                {t("notifications.unread_count", { count: unreadCount })}
              </span>
              <span className="uc-notif__summary-text">
                {t("notifications.summary_hint")}
              </span>
            </div>
          ) : null}

          {groups.map((group) => (
            <section className="uc-notif__group" key={group.key} data-reveal>
              <h2 className="uc-notif__group-label">
                {t(`notifications.group.${group.key}`)}
              </h2>
              <ul className="uc-notif__list">
                {group.items.map((item) => {
                  const visual = TYPE_VISUALS[item.type];
                  const Icon = visual?.icon ?? BellRing;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={cn(
                          "uc-notif__item",
                          !item.isRead && "uc-notif__item--unread"
                        )}
                        onClick={() => handleItemClick(item.id, item.type)}
                      >
                        <span
                          className={cn(
                            "uc-notif__icon",
                            visual?.tone === "gold" && "uc-notif__icon--gold"
                          )}
                          aria-hidden
                        >
                          <Icon className="size-5" strokeWidth={1.75} />
                        </span>
                        <span className="uc-notif__body">
                          <span className="uc-notif__title">{item.title}</span>
                          {item.content ? (
                            <span className="uc-notif__text">{item.content}</span>
                          ) : null}
                        </span>
                        <span className="uc-notif__meta">
                          <span className="uc-notif__time">
                            {formatLocaleDateTimeShort(item.createdAt, locale)}
                          </span>
                          {!item.isRead ? (
                            <span
                              className="uc-notif__dot"
                              aria-label={t("notifications.unread_badge")}
                            />
                          ) : null}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );

  if (isVeteran) {
    return (
      <VeteranPortalPageShell
        rootRef={rootRef}
        title={t("notifications.page_title")}
        description={t("notifications.page_description")}
        actions={actions}
      >
        {body}
      </VeteranPortalPageShell>
    );
  }

  return (
    <UserPortalPageShell
      rootRef={rootRef}
      title={t("notifications.page_title")}
      description={t("notifications.page_description")}
      actions={actions}
    >
      {body}
    </UserPortalPageShell>
  );
}
