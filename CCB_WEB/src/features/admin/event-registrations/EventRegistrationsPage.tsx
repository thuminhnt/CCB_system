import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useEventRegistrationsList } from "@/features/admin/event-registrations/useEventRegistrationsList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import { updateEventRegistrationStatus } from "@/features/admin/event-registrations/eventRegistrationsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  REGISTRATION_STATUSES,
  type EventRegistration,
} from "@/features/admin/event-registrations/eventRegistration.types";

export function EventRegistrationsPage() {
  const { t, locale } = useI18n();
  const [searchParams] = useSearchParams();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";

  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [eventId, setEventId] = useState(
    searchParams.get("eventId") ?? ""
  );
  const list = useEventRegistrationsList(eventId);

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<EventRegistration | null>(null);
  const [status, setStatus] = useState("registered");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fromUrl = searchParams.get("eventId");
    fetchCommunityEvents({ page: 1, pageSize: 200 })
      .then((res) => {
        setEvents(res.data);
        if (fromUrl && res.data.some((e) => e.id === fromUrl)) {
          setEventId(fromUrl);
        } else {
          setEventId((current) => current || res.data[0]?.id || "");
        }
      })
      .catch(() => setEvents([]));
  }, [searchParams]);

  const regStatusLabel = (s: string) => {
    const key = `event_registrations.status.${s}`;
    const label = t(key);
    return label === key ? s : label;
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(localeTag, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const openEdit = (row: EventRegistration) => {
    setEditing(row);
    setStatus(row.status);
    setEditOpen(true);
  };

  const submitStatus = async () => {
    if (!editing) return;
    setSubmitting(true);
    try {
      await updateEventRegistrationStatus(editing.id, status);
      setEditOpen(false);
      appToast.success("event_registrations.save_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "event_registrations.save_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = useMemo<ColumnDef<EventRegistration, unknown>[]>(
    () => [
      {
        accessorKey: "veteranName",
        header: t("event_registrations.fields.veteran"),
      },
      {
        accessorKey: "status",
        header: t("event_registrations.fields.status"),
        cell: ({ row }) => (
          <Badge variant="secondary">{regStatusLabel(row.original.status)}</Badge>
        ),
      },
      {
        accessorKey: "registeredAt",
        header: t("event_registrations.fields.registered_at"),
        cell: ({ row }) => formatDate(row.original.registeredAt),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("event_registrations.entity_name")}
            onEdit={() => openEdit(row.original)}
          />
        ),
      },
    ],
    [t, localeTag]
  );

  const eventSelector = (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-4">
      <Label htmlFor="reg-event-select">
        {t("event_registrations.select_event")}
      </Label>
      <Select value={eventId || undefined} onValueChange={setEventId}>
        <SelectTrigger id="reg-event-select" className="max-w-md bg-background">
          <SelectValue placeholder={t("event_registrations.select_event_placeholder")} />
        </SelectTrigger>
        <SelectContent>
          {events.map((ev) => (
            <SelectItem key={ev.id} value={ev.id}>
              {ev.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <AdminListPageShell
      title={t("event_registrations.page_title")}
      description={t("event_registrations.page_description")}
      searchPlaceholder={t("event_registrations.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={
        eventId
          ? t("event_registrations.empty_title")
          : t("event_registrations.no_event_title")
      }
      emptyDescription={
        eventId
          ? t("event_registrations.empty_description")
          : t("event_registrations.no_event_description")
      }
      filterOptions={REGISTRATION_STATUSES.map((s) => ({
        value: s,
        label: regStatusLabel(s),
      }))}
      toolbarExtra={eventSelector}
      loadingColumns={3}
    >
      <CreateEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("event_registrations.edit_title")}
        description={editing?.veteranName}
        onSubmit={() => void submitStatus()}
        isSubmitting={submitting}
      >
        <FormField
          label={t("event_registrations.fields.status")}
          htmlFor="reg-status"
        >
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="reg-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REGISTRATION_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {regStatusLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </CreateEditDialog>
    </AdminListPageShell>
  );
}
