import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { PageHeader } from "@/features/admin/_shared/crud/PageHeader";
import {
  broadcastAnnouncements,
  fetchAllUserIds,
  fetchEventRegistrantUserIds,
} from "@/features/admin/announcements/announcementsService";
import { useCommunityEventsPicker } from "@/features/admin/community-events/useCommunityEventsPicker";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Spinner } from "@/ui/spinner";
import { Textarea } from "@/ui/textarea";

const TARGETS = ["all", "user", "role", "event_registrants"] as const;
const ROLES = ["user", "veteran", "admin"] as const;
const TYPES = ["general", "event_reminder", "content_update"] as const;

export function AnnouncementsPage() {
  const { t } = useI18n();
  const { events } = useCommunityEventsPicker(new URLSearchParams());
  const [target, setTarget] = useState<(typeof TARGETS)[number]>("all");
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("veteran");
  const [eventId, setEventId] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("general");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState<{ sent: number; total: number } | null>(null);

  useEffect(() => {
    if (target !== "event_registrants" || eventId || events.length === 0) return;
    setEventId(events[0]?.id ?? "");
  }, [target, eventId, events]);

  const resolveRecipients = async (): Promise<string[]> => {
    if (target === "user") {
      if (!userId.trim()) throw new Error(t("announcements.errors.user_required"));
      return [userId.trim()];
    }
    if (target === "role") {
      return fetchAllUserIds(role);
    }
    if (target === "event_registrants") {
      if (!eventId) throw new Error(t("announcements.errors.event_required"));
      return fetchEventRegistrantUserIds(eventId);
    }
    return fetchAllUserIds();
  };

  const handleSend = async () => {
    if (!title.trim()) {
      appToast.error(t("announcements.errors.title_required"));
      return;
    }

    setSending(true);
    setProgress(null);
    try {
      const recipients = await resolveRecipients();
      if (recipients.length === 0) {
        appToast.error(t("announcements.errors.no_recipients"));
        return;
      }

      const sent = await broadcastAnnouncements(
        recipients,
        {
          type,
          title: title.trim(),
          content: content.trim() || null,
        },
        (done, total) => setProgress({ sent: done, total })
      );

      appToast.success(t("announcements.send_success", { count: sent }));
      setTitle("");
      setContent("");
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "announcements.send_failed"));
    } finally {
      setSending(false);
      setProgress(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("announcements.page_title")}
        description={t("announcements.page_description")}
      />

      <Card>
        <CardContent className="flex flex-col gap-5 pt-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Megaphone className="size-4" strokeWidth={1.75} />
            <span>{t("announcements.hint")}</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announce-target">{t("announcements.fields.target")}</Label>
              <Select
                value={target}
                onValueChange={(value) => setTarget(value as (typeof TARGETS)[number])}
              >
                <SelectTrigger id="announce-target">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TARGETS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`announcements.target.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announce-type">{t("announcements.fields.type")}</Label>
              <Select
                value={type}
                onValueChange={(value) => setType(value as (typeof TYPES)[number])}
              >
                <SelectTrigger id="announce-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`announcements.type.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {target === "user" ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announce-user">{t("announcements.fields.user_id")}</Label>
              <Input
                id="announce-user"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder={t("announcements.fields.user_id_placeholder")}
              />
            </div>
          ) : null}

          {target === "role" ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announce-role">{t("announcements.fields.role")}</Label>
              <Select value={role} onValueChange={(value) => setRole(value as (typeof ROLES)[number])}>
                <SelectTrigger id="announce-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`users.roles.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {target === "event_registrants" ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="announce-event">{t("announcements.fields.event")}</Label>
              <Select value={eventId} onValueChange={setEventId}>
                <SelectTrigger id="announce-event">
                  <SelectValue placeholder={t("announcements.fields.event_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  {events.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="announce-title">{t("announcements.fields.title")}</Label>
            <Input
              id="announce-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("announcements.fields.title_placeholder")}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="announce-content">{t("announcements.fields.content")}</Label>
            <Textarea
              id="announce-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              placeholder={t("announcements.fields.content_placeholder")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={sending} onClick={() => void handleSend()}>
              {sending ? <Spinner data-icon="inline-start" /> : null}
              {t("announcements.send_button")}
            </Button>
            {progress ? (
              <span className="text-sm text-muted-foreground">
                {t("announcements.progress", {
                  sent: progress.sent,
                  total: progress.total,
                })}
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
