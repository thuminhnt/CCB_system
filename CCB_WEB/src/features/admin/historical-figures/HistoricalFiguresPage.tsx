import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useSearchParams } from "react-router-dom";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
  TableImageCell,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { ImageUrlField } from "@/features/admin/_shared/ImageUrlField";
import {
  AdminImportDialog,
  ImportExcelButton,
  historicalFiguresImportConfig,
} from "@/features/admin/_shared/import";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useHistoricalFiguresAllList } from "@/features/admin/historical-figures/useHistoricalFiguresAllList";
import { useI18n } from "@/i18n/I18nProvider";
import { useHistoricalEventsPicker } from "@/features/admin/historical-events/useHistoricalEventsPicker";
import {
  createHistoricalFigure,
  deleteHistoricalFigure,
  updateHistoricalFigure,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";

const NONE = "__none__";

type FigureForm = {
  name: string;
  biography: string;
  roleInEvent: string;
  imageUrl: string;
  veteranId: string;
};

const emptyForm: FigureForm = {
  name: "",
  biography: "",
  roleInEvent: "",
  imageUrl: "",
  veteranId: NONE,
};

function toPayload(form: FigureForm) {
  return {
    name: form.name.trim(),
    biography: form.biography.trim() || null,
    roleInEvent: form.roleInEvent.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    veteranId: form.veteranId === NONE ? null : form.veteranId,
  };
}

export function HistoricalFiguresPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [eventFilterId, setEventFilterId] = useState(
    () => searchParams.get("eventId") ?? ""
  );
  const { events } = useHistoricalEventsPicker(searchParams);
  const list = useHistoricalFiguresAllList(eventFilterId || undefined, true);
  const [veterans, setVeterans] = useState<Veteran[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetchVeterans({ page: 1, pageSize: 100 })
      .then((res) => {
        if (!cancelled) setVeterans(res.data);
      })
      .catch(() => {
        if (!cancelled) setVeterans([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<FigureForm, HistoricalFigure>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof FigureForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      return errs;
    },
    mapEntityToForm: (row) => ({
      name: row.name,
      biography: row.biography ?? "",
      roleInEvent: row.roleInEvent ?? "",
      imageUrl: row.imageUrl ?? "",
      veteranId: row.veteranId ?? NONE,
    }),
    onCreate: async (form) => {
      if (!eventFilterId) return;
      await createHistoricalFigure({
        historicalEventId: eventFilterId,
        ...toPayload(form),
      });
    },
    onUpdate: async (id, form) => {
      await updateHistoricalFigure(id, toPayload(form));
    },
    onDelete: async (id) => {
      await deleteHistoricalFigure(id);
    },
    toastKeys: {
      createSuccess: "historical_figures.create_success",
      saveSuccess: "historical_figures.save_success",
      deleteSuccess: "historical_figures.delete_success",
      createFailed: "historical_figures.create_failed",
      saveFailed: "historical_figures.save_failed",
      deleteFailed: "historical_figures.delete_failed",
    },
    refresh: list.refresh,
  });

  const canCreate = !!eventFilterId;

  const openCreate = () => {
    if (!eventFilterId) return;
    crud.openCreate();
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("historical_figures.fields.name")}
        htmlFor={`${idPrefix}-name`}
        error={crud.fieldErrors.name}
      >
        <Input
          id={`${idPrefix}-name`}
          aria-invalid={!!crud.fieldErrors.name}
          value={crud.form.name}
          onChange={(e) => crud.patchForm({ name: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.image_url")}
        htmlFor={`${idPrefix}-imageUrl`}
      >
        <ImageUrlField
          id={`${idPrefix}-imageUrl`}
          placeholder={t("historical_figures.fields.image_url_hint")}
          value={crud.form.imageUrl}
          onChange={(imageUrl) => crud.patchForm({ imageUrl })}
          entityId={idPrefix.startsWith("edit") ? (crud.editingId ?? undefined) : undefined}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.role")}
        htmlFor={`${idPrefix}-role`}
      >
        <Input
          id={`${idPrefix}-role`}
          value={crud.form.roleInEvent}
          onChange={(e) => crud.patchForm({ roleInEvent: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.veteran")}
        htmlFor={`${idPrefix}-veteran`}
      >
        <Select
          value={crud.form.veteranId}
          onValueChange={(veteranId) => crud.patchForm({ veteranId })}
        >
          <SelectTrigger id={`${idPrefix}-veteran`}>
            <SelectValue placeholder={t("historical_figures.fields.veteran_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_figures.fields.veteran_none")}</SelectItem>
            {veterans.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("historical_figures.fields.biography")}
        htmlFor={`${idPrefix}-bio`}
      >
        <Textarea
          id={`${idPrefix}-bio`}
          rows={4}
          value={crud.form.biography}
          onChange={(e) => crud.patchForm({ biography: e.target.value })}
        />
      </FormField>
    </>
  );

  const showEventColumn = !eventFilterId;

  const columns = useMemo<ColumnDef<HistoricalFigure, unknown>[]>(
    () => {
      const cols: ColumnDef<HistoricalFigure, unknown>[] = [];
      if (showEventColumn) {
        cols.push({
          accessorKey: "eventTitle",
          header: t("historical_figures.fields.event"),
          cell: ({ row }) => row.original.eventTitle ?? "—",
        });
      }
      cols.push(
        {
          accessorKey: "imageUrl",
          header: t("historical_figures.fields.image_url"),
          cell: ({ row }) => <TableImageCell url={row.original.imageUrl} />,
        },
        { accessorKey: "name", header: t("historical_figures.fields.name") },
        {
          accessorKey: "roleInEvent",
          header: t("historical_figures.fields.role"),
          cell: ({ row }) => row.original.roleInEvent ?? "—",
        },
        {
          accessorKey: "veteranName",
          header: t("historical_figures.fields.veteran"),
          cell: ({ row }) => row.original.veteranName ?? "—",
        },
        {
          accessorKey: "biography",
          header: t("historical_figures.fields.biography"),
          cell: ({ row }) => (
            <TableTextCell value={row.original.biography} muted clamp />
          ),
        },
        {
          accessorKey: "createdAt",
          header: t("historical_figures.fields.created_at"),
          cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
        },
        adminActionsColumn<HistoricalFigure>({
          t,
          entityName: t("historical_figures.entity_name"),
          onEdit: crud.openEdit,
          onDelete: crud.setDeleteTarget,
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
        id="figure-event-filter"
        className="w-full min-w-[180px] sm:w-[220px]"
        aria-label={t("historical_figures.filter_event")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">{t("historical_figures.all_events")}</SelectItem>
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
      title={t("historical_figures.page_title")}
      description={t("historical_figures.page_description")}
      onCreate={canCreate ? openCreate : undefined}
      createLabel={t("historical_figures.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("historical_figures.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("historical_figures.empty_title")}
      emptyDescription={t("historical_figures.empty_description")}
      toolbarInlineExtra={eventSelector}
      loadingColumns={showEventColumn ? 4 : 3}
    >
      <AdminCrudDialogs<HistoricalFigure>
        crud={crud}
        createTitle={t("historical_figures.create_title")}
        editTitle={t("historical_figures.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-figure", edit: "edit-figure" }}
        deleteDescription={(row) =>
          t("historical_figures.delete_description", { name: row.name })
        }
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...historicalFiguresImportConfig}
    />
    </>
  );
}
