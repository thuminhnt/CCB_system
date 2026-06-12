import { useEffect, useMemo, useState } from "react";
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
import { buildUnitsPageColumns } from "@/features/admin/units/unitsPageColumns";
import {
  emptyUnitForm,
  unitFormToPayload,
  type UnitForm,
} from "@/features/admin/units/unitsPage.types";

export function useUnitsPage() {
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
    emptyForm: emptyUnitForm,
    validate: (form) => {
      const errs: Partial<Record<keyof UnitForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      return errs;
    },
    mapEntityToForm: (unit) => ({
      name: unit.name,
      code: unit.code ?? "",
      description: unit.description ?? "",
      regionId: unit.regionId ?? emptyUnitForm.regionId,
    }),
    onCreate: async (form) => {
      await createMilitaryUnit(unitFormToPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateMilitaryUnit(id, unitFormToPayload(form));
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

  const columns = useMemo(
    () =>
      buildUnitsPageColumns({
        t,
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        regionName,
      }),
    [t, crud.openEdit, crud.setDeleteTarget, regionName]
  );

  return {
    t,
    list,
    crud,
    provinceOptions,
    columns,
  };
}
