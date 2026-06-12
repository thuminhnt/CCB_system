import { useMemo } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useRegionsList } from "@/features/admin/regions/useRegionsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createRegion,
  deleteRegion,
  updateRegion,
} from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { buildRegionsPageColumns } from "@/features/admin/regions/regionsPageColumns";
import {
  emptyRegionForm,
  REGION_TYPES,
  regionFormToPayload,
  type RegionForm,
} from "@/features/admin/regions/regionsPage.types";

export function useRegionsPage() {
  const { t } = useI18n();
  const list = useRegionsList();

  const crud = useAdminCrudForm<RegionForm, Region>({
    emptyForm: emptyRegionForm,
    validate: (form) => {
      const errs: Partial<Record<keyof RegionForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      if (!form.type) errs.type = t("validation.required");
      return errs;
    },
    mapEntityToForm: (region) => ({
      name: region.name,
      type: region.type,
      coordinates: region.coordinates ?? "",
      parentId: region.parentId ?? emptyRegionForm.parentId,
    }),
    onCreate: async (form) => {
      await createRegion(regionFormToPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateRegion(id, regionFormToPayload(form));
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

  const columns = useMemo(
    () =>
      buildRegionsPageColumns({
        t,
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        parentName,
        typeLabel,
      }),
    [t, crud.openEdit, crud.setDeleteTarget, parentName, typeLabel]
  );

  const typeFilterOptions = useMemo(
    () =>
      REGION_TYPES.map((type) => ({
        value: type,
        label: typeLabel(type),
      })),
    [typeLabel]
  );

  return {
    t,
    list,
    crud,
    parentOptions,
    typeLabel,
    typeFilterOptions,
    columns,
  };
}
