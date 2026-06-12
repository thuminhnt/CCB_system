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
  regionsImportConfig,
} from "@/features/admin/_shared/import";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useRegionsList } from "@/features/admin/regions/useRegionsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createRegion,
  deleteRegion,
  updateRegion,
} from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";

const NO_PARENT = "__none__";
const REGION_TYPES = ["province", "district", "battlefield"] as const;

type RegionForm = {
  name: string;
  type: string;
  coordinates: string;
  parentId: string;
};

const emptyForm: RegionForm = {
  name: "",
  type: "province",
  coordinates: "",
  parentId: NO_PARENT,
};

function toPayload(form: RegionForm) {
  return {
    name: form.name.trim(),
    type: form.type,
    coordinates: form.coordinates.trim() || null,
    parentId: form.parentId === NO_PARENT ? null : form.parentId,
  };
}

export function RegionsPage() {
  const { t } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const list = useRegionsList();

  const crud = useAdminCrudForm<RegionForm, Region>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof RegionForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      if (!form.type) errs.type = t("validation.required");
      if (form.type !== "province" && form.parentId === NO_PARENT) {
        errs.parentId = t("validation.region_parent_required");
      }
      return errs;
    },
    mapEntityToForm: (region) => ({
      name: region.name,
      type: region.type,
      coordinates: region.coordinates ?? "",
      parentId: region.parentId ?? NO_PARENT,
    }),
    onCreate: async (form) => {
      await createRegion(toPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateRegion(id, toPayload(form));
    },
    onDelete: async (id) => {
      await deleteRegion(id);
    },
    toastKeys: {
      createSuccess: "regions.create_success",
      saveSuccess: "regions.save_success",
      deleteSuccess: "regions.delete_success",
      createFailed: "regions.create_failed",
      saveFailed: "regions.save_failed",
      deleteFailed: "regions.delete_failed",
    },
    refresh: list.refresh,
  });

  const parentOptions = useMemo(
    () =>
      list.allItems.filter(
        (r) => r.id !== crud.editingId && r.id !== crud.deleteTarget?.id
      ),
    [list.allItems, crud.editingId, crud.deleteTarget?.id]
  );

  const parentName = (id: string | null | undefined) => {
    if (!id) return "—";
    return list.allItems.find((r) => r.id === id)?.name ?? id;
  };

  const typeLabel = (type: string) => {
    const key = `regions.types.${type}` as const;
    const translated = t(key);
    return translated === key ? type : translated;
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("regions.fields.name")}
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
        label={t("regions.fields.type")}
        htmlFor={`${idPrefix}-type`}
        error={crud.fieldErrors.type}
      >
        <Select
          value={crud.form.type}
          onValueChange={(type) =>
            crud.patchForm({
              type,
              ...(type === "province" ? { parentId: NO_PARENT } : {}),
            })
          }
        >
          <SelectTrigger id={`${idPrefix}-type`} aria-invalid={!!crud.fieldErrors.type}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REGION_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {typeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("regions.fields.parent")}
        htmlFor={`${idPrefix}-parent`}
        error={crud.fieldErrors.parentId}
      >
        <Select
          value={crud.form.parentId}
          onValueChange={(parentId) => crud.patchForm({ parentId })}
          disabled={crud.form.type === "province"}
        >
          <SelectTrigger
            id={`${idPrefix}-parent`}
            aria-invalid={!!crud.fieldErrors.parentId}
          >
            <SelectValue placeholder={t("regions.fields.parent_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_PARENT}>
              {t("regions.fields.parent_none")}
            </SelectItem>
            {parentOptions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("regions.fields.coordinates")}
        htmlFor={`${idPrefix}-coordinates`}
      >
        <Input
          id={`${idPrefix}-coordinates`}
          value={crud.form.coordinates}
          onChange={(e) => crud.patchForm({ coordinates: e.target.value })}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<Region, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("regions.fields.name") },
      {
        accessorKey: "type",
        header: t("regions.fields.type"),
        cell: ({ row }) => typeLabel(row.original.type),
      },
      {
        id: "parent",
        header: t("regions.fields.parent"),
        cell: ({ row }) => parentName(row.original.parentId),
      },
      {
        accessorKey: "coordinates",
        header: t("regions.fields.coordinates"),
        cell: ({ row }) => <TableTextCell value={row.original.coordinates} muted />,
      },
      adminActionsColumn<Region>({
        t,
        entityName: t("regions.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, list.allItems, crud.openEdit]
  );

  const typeFilterOptions = useMemo(
    () =>
      REGION_TYPES.map((type) => ({
        value: type,
        label: typeLabel(type),
      })),
    [t]
  );

  return (
    <>
    <AdminListPageShell
      title={t("regions.page_title")}
      description={t("regions.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("regions.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("regions.search_placeholder")}
      filterOptions={typeFilterOptions}
      statusFilterLabel={t("regions.filter_type")}
      list={list}
      columns={columns}
      emptyTitle={t("regions.empty_title")}
      emptyDescription={t("regions.empty_description")}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("regions.create_title")}
        editTitle={t("regions.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-region", edit: "edit-region" }}
        deleteDescription={(region) =>
          t("regions.delete_description", { name: region.name })
        }
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...regionsImportConfig}
    />
    </>
  );
}
