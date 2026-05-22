import { useClientAdminList } from "@/hooks/useAdminList";
import { fetchMilitaryUnits } from "@/services/militaryUnitsService";
import type { MilitaryUnit } from "@/types/militaryUnit";

export function useMilitaryUnitsList() {
  return useClientAdminList<MilitaryUnit>({
    fetchAll: fetchMilitaryUnits,
    searchKeys: ["name", "code", "description"],
    loadFailedKey: "units.load_failed",
  });
}
