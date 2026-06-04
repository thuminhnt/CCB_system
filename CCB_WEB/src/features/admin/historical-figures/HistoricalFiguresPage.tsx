import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
import { Label } from "@/ui/label";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useHistoricalFiguresList } from "@/features/admin/historical-figures/useHistoricalFiguresList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import {
  createHistoricalFigure,
  deleteHistoricalFigure,
  updateHistoricalFigure,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";

type FigureForm = {
  name: string;
  biography: string;
  roleInEvent: string;
};

type FieldErrors = Partial<Record<keyof FigureForm, string>>;

const emptyForm: FigureForm = { name: "", biography: "", roleInEvent: "" };

export function HistoricalFiguresPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") ?? "");
  const list = useHistoricalFiguresList(eventId);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FigureForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HistoricalFigure | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fromUrl = searchParams.get("eventId");
    fetchHistoricalEvents({ page: 1, pageSize: 200 })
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

  const patchForm = (patch: Partial<FigureForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.name.trim()) errs.name = t("validation.name_required");
    return errs;
  };

  const openCreate = () => {
    if (!eventId) return;
    setForm(emptyForm);
    setFieldErrors({});
    setCreateOpen(true);
  };

  const openEdit = (row: HistoricalFigure) => {
    setEditingId(row.id);
    setForm({
      name: row.name,
      biography: row.biography ?? "",
      roleInEvent: row.roleInEvent ?? "",
    });
    setFieldErrors({});
    setEditOpen(true);
  };

  const submitCreate = async () => {
    if (!eventId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    try {
      await createHistoricalFigure({
        historicalEventId: eventId,
        name: form.name.trim(),
        biography: form.biography.trim() || null,
        roleInEvent: form.roleInEvent.trim() || null,
      });
      setCreateOpen(false);
      appToast.success("historical_figures.create_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "historical_figures.create_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitEdit = async () => {
    if (!editingId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    try {
      await updateHistoricalFigure(editingId, {
        name: form.name.trim(),
        biography: form.biography.trim() || null,
        roleInEvent: form.roleInEvent.trim() || null,
      });
      setEditOpen(false);
      appToast.success("historical_figures.save_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "historical_figures.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteHistoricalFigure(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("historical_figures.delete_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "historical_figures.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const formFields = (idPrefix: string) => (
    <>
      <FormField
        label={t("historical_figures.fields.name")}
        htmlFor={`${idPrefix}-name`}
        error={fieldErrors.name}
      >
        <Input
          id={`${idPrefix}-name`}
          value={form.name}
          onChange={(e) => patchForm({ name: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.role")}
        htmlFor={`${idPrefix}-role`}
      >
        <Input
          id={`${idPrefix}-role`}
          value={form.roleInEvent}
          onChange={(e) => patchForm({ roleInEvent: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.biography")}
        htmlFor={`${idPrefix}-bio`}
      >
        <Textarea
          id={`${idPrefix}-bio`}
          rows={4}
          value={form.biography}
          onChange={(e) => patchForm({ biography: e.target.value })}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<HistoricalFigure, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("historical_figures.fields.name") },
      {
        accessorKey: "roleInEvent",
        header: t("historical_figures.fields.role"),
        cell: ({ row }) => row.original.roleInEvent ?? "—",
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("historical_figures.entity_name")}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
          />
        ),
      },
    ],
    [t]
  );

  const eventSelector = (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-4">
      <Label htmlFor="figure-event-select">
        {t("historical_figures.select_event")}
      </Label>
      <Select value={eventId || undefined} onValueChange={setEventId}>
        <SelectTrigger id="figure-event-select" className="max-w-md bg-background">
          <SelectValue placeholder={t("historical_figures.select_event_placeholder")} />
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
      title={t("historical_figures.page_title")}
      description={t("historical_figures.page_description")}
      onCreate={eventId ? openCreate : undefined}
      createLabel={t("historical_figures.create_button")}
      searchPlaceholder={t("historical_figures.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={
        eventId
          ? t("historical_figures.empty_title")
          : t("historical_figures.no_event_title")
      }
      emptyDescription={
        eventId
          ? t("historical_figures.empty_description")
          : t("historical_figures.no_event_description")
      }
      toolbarExtra={eventSelector}
      loadingColumns={3}
    >
      <CreateEditDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        title={t("historical_figures.create_title")}
        onSubmit={() => void submitCreate()}
        isSubmitting={submitting}
      >
        {formFields("create-figure")}
      </CreateEditDialog>

      <CreateEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("historical_figures.edit_title")}
        onSubmit={() => void submitEdit()}
        isSubmitting={submitting}
      >
        {formFields("edit-figure")}
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("historical_figures.delete_description", { name: deleteTarget.name })
            : undefined
        }
        onConfirm={() => void confirmDelete()}
        isDeleting={deleting}
      />
    </AdminListPageShell>
  );
}
