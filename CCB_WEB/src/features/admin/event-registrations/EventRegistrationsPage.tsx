import { useMemo, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
  createSelectColumn,
  useBulkSelection,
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
import { fetchEventRegistrationsPage } from "@/features/admin/event-registrations/eventRegistrationsService";
import {
  REGISTRATION_STATUSES,
  type EventRegistration,
} from "@/features/admin/event-registrations/eventRegistration.types";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { exportRowsToCsv } from "@/lib/exportCsv";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Button } from "@/ui/button";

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
  const bulk = useBulkSelection();
  const [exporting, setExporting] = useState(false);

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
      const cols: ColumnDef<EventRegistration, unknown>[] = [
        createSelectColumn<EventRegistration>({
          selectedIds: bulk.selectedIds,
          onToggleRow: bulk.toggleRow,
          onToggleAll: bulk.toggleAll,
          ariaLabel: t("admin.bulk.select_row"),
        }),
      ];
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
    [t, locale, crud.openEdit, showEventColumn, bulk.selectedIds, bulk.toggleRow, bulk.toggleAll]
  );

  const selectedRows = list.data.data.filter((row) => bulk.selectedIds.has(row.id));

  const handleBulkMarkAttended = async () => {
    const targets = selectedRows.filter((row) => row.status !== "attended");
    if (targets.length === 0) {
      appToast.error(t("event_registrations.bulk.nothing_to_mark"));
      return;
    }
    try {
      await Promise.all(
        targets.map((row) => updateEventRegistrationStatus(row.id, "attended"))
      );
      appToast.success(t("event_registrations.bulk.mark_attended_success", {
        count: targets.length,
      }));
      bulk.clear();
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "event_registrations.save_failed"));
    }
  };

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const rows: EventRegistration[] = [];
      const pageSize = 100;
      let page = 1;
      let totalPages = 1;

      while (page <= totalPages) {
        const result = await fetchEventRegistrationsPage({
          page,
          pageSize,
          search: list.query.search.trim() || undefined,
          status:
            list.query.statusFilter === "all" ? undefined : list.query.statusFilter,
          eventId: eventFilterId || undefined,
        });
        rows.push(...result.data);
        totalPages = Math.ceil(result.total / pageSize) || 1;
        page += 1;
      }

      exportRowsToCsv("event-registrations", rows, [
        {
          header: t("event_registrations.fields.event"),
          value: (row) => row.eventTitle ?? "",
        },
        {
          header: t("event_registrations.fields.veteran"),
          value: (row) => row.veteranName,
        },
        {
          header: t("event_registrations.fields.status"),
          value: (row) => regStatusLabel(row.status),
        },
        {
          header: t("event_registrations.fields.registered_at"),
          value: (row) => formatDate(row.registeredAt),
        },
      ]);
      appToast.success(t("admin.export.success", { count: rows.length }));
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.export.failed"));
    } finally {
      setExporting(false);
    }
  }, [
    eventFilterId,
    formatDate,
    list.query.search,
    list.query.statusFilter,
    regStatusLabel,
    t,
  ]);

  const exportButton = (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={exporting}
        onClick={() => void handleExport()}
      >
        <Download data-icon="inline-start" className="size-4" />
        {t("admin.export.csv")}
      </Button>
      <ImportExcelButton onClick={() => setImportOpen(true)} />
    </div>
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
      headerActions={exportButton}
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
      loadingColumns={showEventColumn ? 5 : 4}
      bulkActions={[
        {
          id: "mark-attended",
          label: t("event_registrations.bulk.mark_attended"),
          onClick: () => void handleBulkMarkAttended(),
        },
      ]}
      selectedCount={bulk.selectedCount}
      onClearSelection={bulk.clear}
      selectedIds={bulk.selectedIds}
      onToggleRow={bulk.toggleRow}
      onToggleAll={bulk.toggleAll}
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
