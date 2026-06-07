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

const emptyForm: FigureForm = { name: "", biography: "", roleInEvent: "" };

function toPayload(form: FigureForm) {
  return {
    name: form.name.trim(),
    biography: form.biography.trim() || null,
    roleInEvent: form.roleInEvent.trim() || null,
  };
}

export function HistoricalFiguresPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") ?? "");
  const list = useHistoricalFiguresList(eventId);

  useEffect(() => {
    let cancelled = false;
    const fromUrl = searchParams.get("eventId");
    const load = async () => {
      try {
        const res = await fetchHistoricalEvents({ page: 1, pageSize: 200 });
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
    }),
    onCreate: async (form) => {
      if (!eventId) return;
      await createHistoricalFigure({
        historicalEventId: eventId,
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

  const openCreate = () => {
    if (!eventId) return;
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

  const columns = useMemo<ColumnDef<HistoricalFigure, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("historical_figures.fields.name") },
      {
        accessorKey: "roleInEvent",
        header: t("historical_figures.fields.role"),
        cell: ({ row }) => row.original.roleInEvent ?? "—",
      },
      adminActionsColumn<HistoricalFigure>({
        t,
        entityName: t("historical_figures.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, crud.openEdit]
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
      <AdminCrudDialogs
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
  );
}
