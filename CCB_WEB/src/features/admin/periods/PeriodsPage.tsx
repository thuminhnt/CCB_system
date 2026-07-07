import { useMemo, useState, type ChangeEvent } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  periodsImportConfig,
} from "@/features/admin/_shared/import";
import { Input } from "@/ui/input";
import { Textarea } from "@/ui/textarea";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useHistoricalPeriodsList } from "@/features/admin/periods/useHistoricalPeriodsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createHistoricalPeriod,
  deleteHistoricalPeriod,
  updateHistoricalPeriod,
} from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

type PeriodForm = {
  name: string;
  yearStart: string;
  yearEnd: string;
  description: string;
};

const emptyForm: PeriodForm = {
  name: "",
  yearStart: "",
  yearEnd: "",
  description: "",
};

function toPayload(form: PeriodForm) {
  return {
    name: form.name.trim(),
    yearStart: Number(form.yearStart),
    yearEnd: Number(form.yearEnd),
    description: form.description.trim() || null,
  };
}

export function PeriodsPage() {
  const { t } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const list = useHistoricalPeriodsList();

  const crud = useAdminCrudForm<PeriodForm, HistoricalPeriod>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof PeriodForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      const start = Number(form.yearStart);
      const end = Number(form.yearEnd);
      if (!form.yearStart.trim() || Number.isNaN(start)) {
        errs.yearStart = t("validation.year_invalid");
      }
      if (!form.yearEnd.trim() || Number.isNaN(end)) {
        errs.yearEnd = t("validation.year_invalid");
      }
      if (
        !errs.yearStart &&
        !errs.yearEnd &&
        !Number.isNaN(start) &&
        !Number.isNaN(end) &&
        start > end
      ) {
        errs.yearEnd = t("validation.year_range");
      }
      return errs;
    },
    mapEntityToForm: (period) => ({
      name: period.name,
      yearStart: String(period.yearStart),
      yearEnd: String(period.yearEnd),
      description: period.description ?? "",
    }),
    onCreate: async (form) => {
      await createHistoricalPeriod(toPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateHistoricalPeriod(id, toPayload(form));
    },
    onDelete: async (id) => {
      await deleteHistoricalPeriod(id);
    },
    toastKeys: {
      createSuccess: "periods.create_success",
      saveSuccess: "periods.save_success",
      deleteSuccess: "periods.delete_success",
      createFailed: "periods.create_failed",
      saveFailed: "periods.save_failed",
      deleteFailed: "periods.delete_failed",
    },
    refresh: list.refresh,
  });

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("periods.fields.name")}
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
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("periods.fields.year_start")}
          htmlFor={`${idPrefix}-yearStart`}
          error={crud.fieldErrors.yearStart}
        >
          <Input
            id={`${idPrefix}-yearStart`}
            type="number"
            aria-invalid={!!crud.fieldErrors.yearStart}
            value={crud.form.yearStart}
            onChange={(e) => crud.patchForm({ yearStart: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("periods.fields.year_end")}
          htmlFor={`${idPrefix}-yearEnd`}
          error={crud.fieldErrors.yearEnd}
        >
          <Input
            id={`${idPrefix}-yearEnd`}
            type="number"
            aria-invalid={!!crud.fieldErrors.yearEnd}
            value={crud.form.yearEnd}
            onChange={(e) => crud.patchForm({ yearEnd: e.target.value })}
          />
        </FormField>
      </div>
      <FormField
        label={t("periods.fields.description")}
        htmlFor={`${idPrefix}-description`}
      >
        <Textarea
          id={`${idPrefix}-description`}
          value={crud.form.description}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            crud.patchForm({ description: e.target.value })
          }
          rows={3}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<HistoricalPeriod, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("periods.fields.name") },
      {
        id: "years",
        header: t("periods.fields.years"),
        cell: ({ row }) =>
          `${row.original.yearStart} – ${row.original.yearEnd}`,
      },
      {
        accessorKey: "description",
        header: t("periods.fields.description"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.description} muted clamp />
        ),
      },
      adminActionsColumn<HistoricalPeriod>({
        t,
        entityName: t("periods.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, crud.openEdit, crud.setDeleteTarget]
  );

  return (
    <>
    <AdminListPageShell
      title={t("periods.page_title")}
      description={t("periods.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("periods.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("periods.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("periods.empty_title")}
      emptyDescription={t("periods.empty_description")}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("periods.create_title")}
        editTitle={t("periods.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-period", edit: "edit-period" }}
        deleteDescription={(period) =>
          t("periods.delete_description", { name: period.name })
        }
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...periodsImportConfig}
    />
    </>
  );
}
