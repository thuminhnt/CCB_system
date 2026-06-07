import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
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
import { formatApiError } from "@/lib/apiError";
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

function toPayload(form: EventForm) {
  return {
    title: form.title.trim(),
    overview: form.overview.trim() || null,
    historicalContext: form.historicalContext.trim() || null,
    keyDevelopments: form.keyDevelopments.trim() || null,
    yearStart: Number(form.yearStart),
    yearEnd: form.yearEnd.trim() ? Number(form.yearEnd) : null,
    periodId: form.periodId === NONE ? null : form.periodId,
    regionId: form.regionId === NONE ? null : form.regionId,
  };
}

export function HistoricalEventsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const list = useHistoricalEventsList();

  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [p, r] = await Promise.all([fetchHistoricalPeriods(), fetchRegions()]);
        if (!cancelled) {
          setPeriods(p);
          setRegions(r);
        }
      } catch {
        if (!cancelled) {
          setPeriods([]);
          setRegions([]);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<EventForm, HistoricalEvent>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof EventForm, string>> = {};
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
    },
    mapEntityToForm: (row) => ({
      title: row.title,
      overview: row.overview ?? "",
      historicalContext: row.historicalContext ?? "",
      keyDevelopments: row.keyDevelopments ?? "",
      yearStart: String(row.yearStart),
      yearEnd: row.yearEnd != null ? String(row.yearEnd) : "",
      periodId: row.periodId ?? NONE,
      regionId: row.regionId ?? NONE,
    }),
    onCreate: async (form) => {
      await createHistoricalEvent(toPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateHistoricalEvent(id, toPayload(form));
    },
    onDelete: async (id) => {
      await deleteHistoricalEvent(id);
    },
    toastKeys: {
      createSuccess: "historical_events.create_success",
      saveSuccess: "historical_events.save_success",
      deleteSuccess: "historical_events.delete_success",
      createFailed: "historical_events.create_failed",
      saveFailed: "historical_events.save_failed",
      deleteFailed: "historical_events.delete_failed",
    },
    refresh: list.refresh,
  });

  const statusLabel = (status: string) => {
    const key = `historical_events.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const handlePublish = async (row: HistoricalEvent) => {
    try {
      await publishHistoricalEvent(row.id);
      appToast.success("historical_events.publish_success");
      await list.refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "historical_events.publish_failed"));
    }
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("historical_events.fields.title")}
        htmlFor={`${idPrefix}-title`}
        error={crud.fieldErrors.title}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!crud.fieldErrors.title}
          value={crud.form.title}
          onChange={(e) => crud.patchForm({ title: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("historical_events.fields.year_start")}
          htmlFor={`${idPrefix}-yearStart`}
          error={crud.fieldErrors.yearStart}
        >
          <Input
            id={`${idPrefix}-yearStart`}
            type="number"
            value={crud.form.yearStart}
            onChange={(e) => crud.patchForm({ yearStart: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("historical_events.fields.year_end")}
          htmlFor={`${idPrefix}-yearEnd`}
          error={crud.fieldErrors.yearEnd}
        >
          <Input
            id={`${idPrefix}-yearEnd`}
            type="number"
            value={crud.form.yearEnd}
            onChange={(e) => crud.patchForm({ yearEnd: e.target.value })}
          />
        </FormField>
      </div>
      <FormField
        label={t("historical_events.fields.period")}
        htmlFor={`${idPrefix}-period`}
      >
        <Select
          value={crud.form.periodId}
          onValueChange={(periodId) => crud.patchForm({ periodId })}
        >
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
      <FormField
        label={t("historical_events.fields.region")}
        htmlFor={`${idPrefix}-region`}
      >
        <Select
          value={crud.form.regionId}
          onValueChange={(regionId) => crud.patchForm({ regionId })}
        >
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
      <FormField
        label={t("historical_events.fields.overview")}
        htmlFor={`${idPrefix}-overview`}
      >
        <Textarea
          id={`${idPrefix}-overview`}
          rows={2}
          value={crud.form.overview}
          onChange={(e) => crud.patchForm({ overview: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.historical_context")}
        htmlFor={`${idPrefix}-context`}
      >
        <Textarea
          id={`${idPrefix}-context`}
          rows={2}
          value={crud.form.historicalContext}
          onChange={(e) => crud.patchForm({ historicalContext: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.key_developments")}
        htmlFor={`${idPrefix}-key`}
      >
        <Textarea
          id={`${idPrefix}-key`}
          rows={2}
          value={crud.form.keyDevelopments}
          onChange={(e) => crud.patchForm({ keyDevelopments: e.target.value })}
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
      adminActionsColumn<HistoricalEvent>({
        t,
        entityName: t("historical_events.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        moreActions: (row) => [
          ...(row.status !== "published"
            ? [
                {
                  label: t("historical_events.actions.publish"),
                  onClick: () => void handlePublish(row),
                },
              ]
            : []),
          {
            label: t("historical_events.actions.figures"),
            onClick: () =>
              navigate(`/admin/historical-figures?eventId=${row.id}`),
          },
        ],
      }),
    ],
    [t, navigate, crud.openEdit]
  );

  return (
    <AdminListPageShell
      title={t("historical_events.page_title")}
      description={t("historical_events.page_description")}
      onCreate={crud.openCreate}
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
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("historical_events.create_title")}
        editTitle={t("historical_events.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-he", edit: "edit-he" }}
        deleteDescription={(row) =>
          t("historical_events.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
  );
}
