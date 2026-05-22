import { useClientAdminList } from "@/hooks/useAdminList";
import { fetchRegions } from "@/services/regionsService";
import type { Region } from "@/types/region";

export function useRegionsList() {
  return useClientAdminList<Region>({
    fetchAll: fetchRegions,
    searchKeys: ["name", "type", "coordinates"],
    loadFailedKey: "regions.load_failed",
  });
}
