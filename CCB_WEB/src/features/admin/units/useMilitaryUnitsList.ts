import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";

export function useMilitaryUnitsList() {
  return useClientAdminList<MilitaryUnit>({
    fetchAll: fetchMilitaryUnits,
    searchKeys: ["name", "code", "description"],
    loadFailedKey: "units.load_failed",
  });
}
