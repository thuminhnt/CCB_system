import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";

export function useHistoricalPeriodsList() {
  return useClientAdminList<HistoricalPeriod>({
    fetchAll: fetchHistoricalPeriods,
    searchKeys: ["name", "description"],
    loadFailedKey: "periods.load_failed",
  });
}
