import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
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
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";

const NO_REGION = "__none__";

type UnitForm = {
  name: string;
  code: string;
  description: string;
  regionId: string;
};

const emptyForm: UnitForm = {
  name: "",
  code: "",
  description: "",
  regionId: NO_REGION,
};

function toPayload(form: UnitForm) {
  return {
    name: form.name.trim(),
    code: form.code.trim() || null,
    description: form.description.trim() || null,
    regionId: form.regionId === NO_REGION ? null : form.regionId,
  };
}

export function UnitsPage() {
  const { t } = useI18n();
  const list = useMilitaryUnitsList();
  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchRegions();
        if (!cancelled) setRegions(data);
      } catch {
        if (!cancelled) setRegions([]);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const provinceOptions = useMemo(
    () =>
      regions
        .filter((r) => r.type === "province")
        .sort((a, b) => a.name.localeCompare(b.name, "vi")),
    [regions]
  );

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
      regionId: unit.regionId ?? NO_REGION,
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

  const regionName = (id: string | null | undefined) => {
    if (!id) return "—";
    return provinceOptions.find((r) => r.id === id)?.name ?? id;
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
      <FormField label={t("units.fields.province")} htmlFor={`${idPrefix}-region`}>
        <Select
          value={crud.form.regionId}
          onValueChange={(regionId) => crud.patchForm({ regionId })}
        >
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("units.fields.province_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_REGION}>
              {t("units.fields.province_none")}
            </SelectItem>
            {provinceOptions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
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
        id: "region",
        header: t("units.fields.province"),
        cell: ({ row }) => regionName(row.original.regionId),
      },
      adminActionsColumn<MilitaryUnit>({
        t,
        entityName: t("units.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, provinceOptions, crud.openEdit]
  );

  return (
    <AdminListPageShell
      title={t("units.page_title")}
      description={t("units.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("units.create_button")}
      searchPlaceholder={t("units.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("units.empty_title")}
      emptyDescription={t("units.empty_description")}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("units.create_title")}
        editTitle={t("units.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-unit", edit: "edit-unit" }}
        deleteDescription={(unit) =>
          t("units.delete_description", { name: unit.name })
        }
      />
    </AdminListPageShell>
  );
}
