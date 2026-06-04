import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";

export function useRegionsList() {
  return useClientAdminList<Region>({
    fetchAll: fetchRegions,
    searchKeys: ["name", "type", "coordinates"],
    loadFailedKey: "regions.load_failed",
  });
}
