import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";

function typeFilter(region: Region, statusFilter: string) {
  return statusFilter === "all" || region.type === statusFilter;
}

export function useRegionsList() {
  return useClientAdminList<Region>({
    fetchAll: fetchRegions,
    searchKeys: ["name", "type", "coordinates"],
    filterFn: typeFilter,
    loadFailedKey: "regions.load_failed",
  });
}
