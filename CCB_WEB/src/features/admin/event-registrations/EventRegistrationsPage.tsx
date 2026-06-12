import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  eventRegistrationsImportConfig,
} from "@/features/admin/_shared/import";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Badge } from "@/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useCommunityEventsPicker } from "@/features/admin/community-events/useCommunityEventsPicker";
import { useEventRegistrationsAllList } from "@/features/admin/event-registrations/useEventRegistrationsAllList";
import { useI18n } from "@/i18n/I18nProvider";
import { updateEventRegistrationStatus } from "@/features/admin/event-registrations/eventRegistrationsService";
import {
  REGISTRATION_STATUSES,
  type EventRegistration,
} from "@/features/admin/event-registrations/eventRegistration.types";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

type StatusForm = {
  status: string;
  veteranName: string;
};

const emptyForm: StatusForm = { status: "registered", veteranName: "" };

export function EventRegistrationsPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [eventFilterId, setEventFilterId] = useState(
    () => searchParams.get("eventId") ?? ""
  );
  const { events } = useCommunityEventsPicker(searchParams);
  const list = useEventRegistrationsAllList(eventFilterId || undefined, true);

  const crud = useAdminCrudForm<StatusForm, EventRegistration>({
    emptyForm,
    validate: () => ({}),
    mapEntityToForm: (row) => ({
      status: row.status,
      veteranName: row.veteranName,
    }),
    onUpdate: async (id, form) => {
      await updateEventRegistrationStatus(id, form.status);
    },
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

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);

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

  const showEventColumn = !eventFilterId;

  const columns = useMemo<ColumnDef<EventRegistration, unknown>[]>(
    () => {
      const cols: ColumnDef<EventRegistration, unknown>[] = [];
      if (showEventColumn) {
        cols.push({
          accessorKey: "eventTitle",
          header: t("event_registrations.fields.event"),
          cell: ({ row }) => row.original.eventTitle ?? "—",
        });
      }
      cols.push(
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
        })
      );
      return cols;
    },
    [t, locale, crud.openEdit, showEventColumn]
  );

  const eventSelector = (
    <Select
      value={eventFilterId || "__all__"}
      onValueChange={(value) => setEventFilterId(value === "__all__" ? "" : value)}
    >
      <SelectTrigger
        id="reg-event-filter"
        className="w-full min-w-[180px] sm:w-[220px]"
        aria-label={t("event_registrations.filter_event")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">{t("event_registrations.all_events")}</SelectItem>
        {events.map((ev) => (
          <SelectItem key={ev.id} value={ev.id}>
            {ev.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <>
    <AdminListPageShell
      title={t("event_registrations.page_title")}
      description={t("event_registrations.page_description")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("event_registrations.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("event_registrations.empty_title")}
      emptyDescription={t("event_registrations.empty_description")}
      filterOptions={REGISTRATION_STATUSES.map((s) => ({
        value: s,
        label: regStatusLabel(s),
      }))}
      toolbarInlineExtra={eventSelector}
      loadingColumns={showEventColumn ? 4 : 3}
    >
      <AdminCrudDialogs
        crud={crud}
        editTitle={t("event_registrations.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-reg", edit: "edit-reg" }}
        showCreate={false}
        showDelete={false}
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...eventRegistrationsImportConfig}
    />
    </>
  );
}
