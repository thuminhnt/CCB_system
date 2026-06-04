import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useHistoricalEventsList } from "@/features/admin/historical-events/useHistoricalEventsList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import {
  createHistoricalEvent,
  deleteHistoricalEvent,
  publishHistoricalEvent,
  updateHistoricalEvent,
} from "@/features/admin/historical-events/historicalEventsService";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import {
  HISTORICAL_EVENT_STATUSES,
  type HistoricalEvent,
} from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { Region } from "@/features/admin/regions/region.types";

const NONE = "__none__";

type EventForm = {
  title: string;
  overview: string;
  historicalContext: string;
  keyDevelopments: string;
  yearStart: string;
  yearEnd: string;
  periodId: string;
  regionId: string;
};

type FieldErrors = Partial<Record<keyof EventForm, string>>;

const emptyForm: EventForm = {
  title: "",
  overview: "",
  historicalContext: "",
  keyDevelopments: "",
  yearStart: "",
  yearEnd: "",
  periodId: NONE,
  regionId: NONE,
};

export function HistoricalEventsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const list = useHistoricalEventsList();

  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<HistoricalEvent | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([fetchHistoricalPeriods(), fetchRegions()])
      .then(([p, r]) => {
        setPeriods(p);
        setRegions(r);
      })
      .catch(() => {
        setPeriods([]);
        setRegions([]);
      });
  }, []);

  const statusLabel = (status: string) => {
    const key = `historical_events.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const patchForm = (patch: Partial<EventForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.title.trim()) errs.title = t("validation.title_required");
    const start = Number(form.yearStart);
    const end = form.yearEnd.trim() ? Number(form.yearEnd) : null;
    if (!form.yearStart.trim() || Number.isNaN(start)) {
      errs.yearStart = t("validation.year_invalid");
    }
    if (form.yearEnd.trim() && Number.isNaN(end)) {
      errs.yearEnd = t("validation.year_invalid");
    }
    if (
      !errs.yearStart &&
      !errs.yearEnd &&
      end !== null &&
      !Number.isNaN(start) &&
      start > end
    ) {
      errs.yearEnd = t("validation.year_range");
    }
    return errs;
  };

  const toPayload = () => ({
    title: form.title.trim(),
    overview: form.overview.trim() || null,
    historicalContext: form.historicalContext.trim() || null,
    keyDevelopments: form.keyDevelopments.trim() || null,
    yearStart: Number(form.yearStart),
    yearEnd: form.yearEnd.trim() ? Number(form.yearEnd) : null,
    periodId: form.periodId === NONE ? null : form.periodId,
    regionId: form.regionId === NONE ? null : form.regionId,
  });

  const openCreate = () => {
    setForm(emptyForm);
    setFieldErrors({});
    setCreateOpen(true);
  };

  const openEdit = (row: HistoricalEvent) => {
    setEditingId(row.id);
    setForm({
      title: row.title,
      overview: row.overview ?? "",
      historicalContext: row.historicalContext ?? "",
      keyDevelopments: row.keyDevelopments ?? "",
      yearStart: String(row.yearStart),
      yearEnd: row.yearEnd != null ? String(row.yearEnd) : "",
      periodId: row.periodId ?? NONE,
      regionId: row.regionId ?? NONE,
    });
    setFieldErrors({});
    setEditOpen(true);
  };

  const submitCreate = async () => {
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await createHistoricalEvent(toPayload());
      setCreateOpen(false);
      appToast.success("historical_events.create_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "historical_events.create_failed"));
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
    setFieldErrors({});
    try {
      await updateHistoricalEvent(editingId, toPayload());
      setEditOpen(false);
      appToast.success("historical_events.save_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "historical_events.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (row: HistoricalEvent) => {
    try {
      await publishHistoricalEvent(row.id);
      appToast.success("historical_events.publish_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "historical_events.publish_failed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteHistoricalEvent(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("historical_events.delete_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "historical_events.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const formFields = (idPrefix: string) => (
    <>
      <FormField
        label={t("historical_events.fields.title")}
        htmlFor={`${idPrefix}-title`}
        error={fieldErrors.title}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!fieldErrors.title}
          value={form.title}
          onChange={(e) => patchForm({ title: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("historical_events.fields.year_start")}
          htmlFor={`${idPrefix}-yearStart`}
          error={fieldErrors.yearStart}
        >
          <Input
            id={`${idPrefix}-yearStart`}
            type="number"
            value={form.yearStart}
            onChange={(e) => patchForm({ yearStart: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("historical_events.fields.year_end")}
          htmlFor={`${idPrefix}-yearEnd`}
          error={fieldErrors.yearEnd}
        >
          <Input
            id={`${idPrefix}-yearEnd`}
            type="number"
            value={form.yearEnd}
            onChange={(e) => patchForm({ yearEnd: e.target.value })}
          />
        </FormField>
      </div>
      <FormField label={t("historical_events.fields.period")} htmlFor={`${idPrefix}-period`}>
        <Select value={form.periodId} onValueChange={(periodId) => patchForm({ periodId })}>
          <SelectTrigger id={`${idPrefix}-period`}>
            <SelectValue placeholder={t("historical_events.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_events.fields.none")}</SelectItem>
            {periods.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("historical_events.fields.region")} htmlFor={`${idPrefix}-region`}>
        <Select value={form.regionId} onValueChange={(regionId) => patchForm({ regionId })}>
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("historical_events.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_events.fields.none")}</SelectItem>
            {regions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("historical_events.fields.overview")} htmlFor={`${idPrefix}-overview`}>
        <Textarea
          id={`${idPrefix}-overview`}
          rows={2}
          value={form.overview}
          onChange={(e) => patchForm({ overview: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.historical_context")}
        htmlFor={`${idPrefix}-context`}
      >
        <Textarea
          id={`${idPrefix}-context`}
          rows={2}
          value={form.historicalContext}
          onChange={(e) => patchForm({ historicalContext: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.key_developments")}
        htmlFor={`${idPrefix}-key`}
      >
        <Textarea
          id={`${idPrefix}-key`}
          rows={2}
          value={form.keyDevelopments}
          onChange={(e) => patchForm({ keyDevelopments: e.target.value })}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<HistoricalEvent, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("historical_events.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">{row.original.slug}</span>
          </div>
        ),
      },
      {
        id: "years",
        header: t("historical_events.fields.years"),
        cell: ({ row }) =>
          row.original.yearEnd != null
            ? `${row.original.yearStart} – ${row.original.yearEnd}`
            : String(row.original.yearStart),
      },
      {
        accessorKey: "status",
        header: t("historical_events.fields.status"),
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "published" ? "default" : "secondary"}
          >
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("historical_events.entity_name")}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
            moreActions={[
              ...(row.original.status !== "published"
                ? [
                    {
                      label: t("historical_events.actions.publish"),
                      onClick: () => void handlePublish(row.original),
                    },
                  ]
                : []),
              {
                label: t("historical_events.actions.figures"),
                onClick: () =>
                  navigate(
                    `/admin/historical-figures?eventId=${row.original.id}`
                  ),
              },
            ]}
          />
        ),
      },
    ],
    [t, navigate]
  );

  return (
    <AdminListPageShell
      title={t("historical_events.page_title")}
      description={t("historical_events.page_description")}
      onCreate={openCreate}
      createLabel={t("historical_events.create_button")}
      searchPlaceholder={t("historical_events.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("historical_events.empty_title")}
      emptyDescription={t("historical_events.empty_description")}
      filterOptions={HISTORICAL_EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={4}
    >
      <CreateEditDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        title={t("historical_events.create_title")}
        onSubmit={() => void submitCreate()}
        isSubmitting={submitting}
      >
        {formFields("create-he")}
      </CreateEditDialog>

      <CreateEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("historical_events.edit_title")}
        onSubmit={() => void submitEdit()}
        isSubmitting={submitting}
      >
        {formFields("edit-he")}
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("historical_events.delete_description", { name: deleteTarget.title })
            : undefined
        }
        onConfirm={() => void confirmDelete()}
        isDeleting={deleting}
      />
    </AdminListPageShell>
  );
}
