import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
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
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import { updateEventRegistrationStatus } from "@/features/admin/event-registrations/eventRegistrationsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  REGISTRATION_STATUSES,
  type EventRegistration,
} from "@/features/admin/event-registrations/eventRegistration.types";

type StatusForm = {
  status: string;
  veteranName: string;
};

const emptyForm: StatusForm = { status: "registered", veteranName: "" };

export function EventRegistrationsPage() {
  const { t, locale } = useI18n();
  const [searchParams] = useSearchParams();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";

  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") ?? "");
  const list = useEventRegistrationsList(eventId);

  useEffect(() => {
    let cancelled = false;
    const fromUrl = searchParams.get("eventId");
    const load = async () => {
      try {
        const res = await fetchCommunityEvents({ page: 1, pageSize: 200 });
        if (cancelled) return;
        setEvents(res.data);
        if (fromUrl && res.data.some((e) => e.id === fromUrl)) {
          setEventId(fromUrl);
        } else {
          setEventId((current) => current || res.data[0]?.id || "");
        }
      } catch {
        if (!cancelled) setEvents([]);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const crud = useAdminCrudForm<StatusForm, EventRegistration>({
    emptyForm,
    validate: () => ({}),
    mapEntityToForm: (row) => ({
      status: row.status,
      veteranName: row.veteranName,
    }),
    onCreate: async () => {},
    onUpdate: async (id, form) => {
      await updateEventRegistrationStatus(id, form.status);
    },
    onDelete: async () => {},
    toastKeys: {
      createSuccess: "event_registrations.save_success",
      saveSuccess: "event_registrations.save_success",
      deleteSuccess: "event_registrations.save_success",
      createFailed: "event_registrations.save_failed",
      saveFailed: "event_registrations.save_failed",
      deleteFailed: "event_registrations.save_failed",
    },
    refresh: list.refresh,
  });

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

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("event_registrations.fields.veteran")}
        htmlFor={`${idPrefix}-veteran`}
      >
        <p id={`${idPrefix}-veteran`} className="text-sm text-muted-foreground">
          {crud.form.veteranName}
        </p>
      </FormField>
      <FormField
        label={t("event_registrations.fields.status")}
        htmlFor={`${idPrefix}-status`}
      >
        <Select
          value={crud.form.status}
          onValueChange={(status) => crud.patchForm({ status })}
        >
          <SelectTrigger id={`${idPrefix}-status`}>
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
    </>
  );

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
      adminActionsColumn<EventRegistration>({
        t,
        entityName: t("event_registrations.entity_name"),
        onEdit: crud.openEdit,
      }),
    ],
    [t, localeTag, crud.openEdit]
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
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("event_registrations.edit_title")}
        editTitle={t("event_registrations.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-reg", edit: "edit-reg" }}
        showCreate={false}
        showDelete={false}
      />
    </AdminListPageShell>
  );
}
