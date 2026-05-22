import { useClientAdminList } from "@/hooks/useAdminList";
import { fetchHistoricalPeriods } from "@/services/historicalPeriodsService";
import type { HistoricalPeriod } from "@/types/historicalPeriod";

export function useHistoricalPeriodsList() {
  return useClientAdminList<HistoricalPeriod>({
    fetchAll: fetchHistoricalPeriods,
    searchKeys: ["name", "description"],
    loadFailedKey: "periods.load_failed",
  });
}
