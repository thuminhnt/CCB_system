import { useCallback } from "react";
import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchVeteranConnections } from "@/features/admin/connections/connectionsService";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";

const SEARCH_KEYS: (keyof VeteranConnection)[] = [
  "veteran1Name",
  "veteran2Name",
  "connectionType",
  "status",
];

function statusFilter(item: VeteranConnection, statusFilter: string) {
  return statusFilter === "all" || item.status === statusFilter;
}

export function useConnectionsList() {
  const fetchAll = useCallback(async () => fetchVeteranConnections(), []);

  return useClientAdminList<VeteranConnection>({
    fetchAll,
    searchKeys: SEARCH_KEYS,
    loadFailedKey: "connections.load_failed",
    filterFn: statusFilter,
  });
}
