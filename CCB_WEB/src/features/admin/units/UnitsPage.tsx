import { useMemo, useState } from "react";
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
  militaryUnitsImportConfig,
} from "@/features/admin/_shared/import";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useMilitaryUnitsList } from "@/features/admin/units/useMilitaryUnitsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createMilitaryUnit,
  deleteMilitaryUnit,
  updateMilitaryUnit,
} from "@/features/admin/units/militaryUnitsService";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

const NO_PARENT = "__none__";

type UnitForm = {
  name: string;
  code: string;
  description: string;
  parentId: string;
};

const emptyForm: UnitForm = {
  name: "",
  code: "",
  description: "",
  parentId: NO_PARENT,
};

function toPayload(form: UnitForm) {
  return {
    name: form.name.trim(),
    code: form.code.trim() || null,
    description: form.description.trim() || null,
    parentId: form.parentId === NO_PARENT ? null : form.parentId,
  };
}

export function UnitsPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const list = useMilitaryUnitsList();

  const crud = useAdminCrudForm<UnitForm, MilitaryUnit>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof UnitForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      return errs;
    },
    mapEntityToForm: (unit) => ({
      name: unit.name,
      code: unit.code ?? "",
      description: unit.description ?? "",
      parentId: unit.parentId ?? NO_PARENT,
    }),
    onCreate: async (form) => {
      await createMilitaryUnit(toPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateMilitaryUnit(id, toPayload(form));
    },
    onDelete: async (id) => {
      await deleteMilitaryUnit(id);
    },
    toastKeys: {
      createSuccess: "units.create_success",
      saveSuccess: "units.save_success",
      deleteSuccess: "units.delete_success",
      createFailed: "units.create_failed",
      saveFailed: "units.save_failed",
      deleteFailed: "units.delete_failed",
    },
    refresh: list.refresh,
  });

  const parentOptions = useMemo(
    () =>
      list.allItems
        .filter((unit) => unit.id !== crud.editingId)
        .sort((a, b) => a.name.localeCompare(b.name, "vi")),
    [list.allItems, crud.editingId]
  );

  const parentName = (id: string | null | undefined) => {
    if (!id) return "—";
    return list.allItems.find((unit) => unit.id === id)?.name ?? id;
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("units.fields.name")}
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
      <FormField label={t("units.fields.code")} htmlFor={`${idPrefix}-code`}>
        <Input
          id={`${idPrefix}-code`}
          value={crud.form.code}
          onChange={(e) => crud.patchForm({ code: e.target.value })}
        />
      </FormField>
      <FormField label={t("units.fields.parent")} htmlFor={`${idPrefix}-parent`}>
        <Select
          value={crud.form.parentId}
          onValueChange={(parentId) => crud.patchForm({ parentId })}
        >
          <SelectTrigger id={`${idPrefix}-parent`}>
            <SelectValue placeholder={t("units.fields.parent_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_PARENT}>
              {t("units.fields.parent_none")}
            </SelectItem>
            {parentOptions.map((unit) => (
              <SelectItem key={unit.id} value={unit.id}>
                {unit.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("units.fields.description")}
        htmlFor={`${idPrefix}-description`}
      >
        <Textarea
          id={`${idPrefix}-description`}
          value={crud.form.description}
          onChange={(e) => crud.patchForm({ description: e.target.value })}
          rows={3}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<MilitaryUnit, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("units.fields.name") },
      {
        accessorKey: "code",
        header: t("units.fields.code"),
        cell: ({ row }) => row.original.code ?? "—",
      },
      {
        id: "parent",
        header: t("units.fields.parent"),
        cell: ({ row }) => parentName(row.original.parentId),
      },
      {
        accessorKey: "description",
        header: t("units.fields.description"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.description} muted clamp />
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("units.fields.created_at"),
        cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
      },
      adminActionsColumn<MilitaryUnit>({
        t,
        entityName: t("units.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, locale, list.allItems, crud.openEdit]
  );

  return (
    <>
    <AdminListPageShell
      title={t("units.page_title")}
      description={t("units.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("units.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("units.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("units.empty_title")}
      emptyDescription={t("units.empty_description")}
    >
      <AdminCrudDialogs<MilitaryUnit>
        crud={page.crud}
        createTitle={page.t("units.create_title")}
        editTitle={page.t("units.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-unit", edit: "edit-unit" }}
        deleteDescription={(unit) =>
          page.t("units.delete_description", { name: unit.name })
        }
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...militaryUnitsImportConfig}
    />
    </>
  );
}
