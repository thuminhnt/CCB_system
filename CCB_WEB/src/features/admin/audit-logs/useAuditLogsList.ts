import { useCallback, useState } from "react";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import {
  fetchAuditLogs,
  type AuditLogsQuery,
} from "@/features/admin/audit-logs/auditLogsService";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";

export type AuditLogsFilters = {
  from: string;
  to: string;
  userId: string;
};

const emptyFilters: AuditLogsFilters = { from: "", to: "", userId: "" };

/** `date` (yyyy-MM-dd) → ISO ở đầu/cuối ngày để lọc theo khoảng. */
function toIsoStart(date: string) {
  return date ? new Date(`${date}T00:00:00`).toISOString() : undefined;
}
function toIsoEnd(date: string) {
  return date ? new Date(`${date}T23:59:59.999`).toISOString() : undefined;
}

export function useAuditLogsList() {
  const [filters, setFilters] = useState<AuditLogsFilters>(emptyFilters);

  const fetchAuditLogsPage = useCallback(
    (
      query: AdminListQuery,
      _debouncedSearch: string,
      extra?: unknown
    ): Promise<PaginatedResult<AuditLog>> => {
      const f = (extra as AuditLogsFilters | undefined) ?? emptyFilters;
      const apiQuery: AuditLogsQuery = {
        page: query.page,
        pageSize: query.pageSize,
        entityType: query.statusFilter,
        userId: f.userId || undefined,
        from: toIsoStart(f.from),
        to: toIsoEnd(f.to),
      };
      return fetchAuditLogs(apiQuery);
    },
    []
  );

  const list = useApiAdminList<AuditLog>({
    fetchPage: fetchAuditLogsPage,
    loadFailedKey: "audit_logs.load_failed",
    initialPageSize: 20,
    extraParams: filters,
  });

  const setDateFrom = useCallback(
    (from: string) => setFilters((f) => ({ ...f, from })),
    []
  );
  const setDateTo = useCallback(
    (to: string) => setFilters((f) => ({ ...f, to })),
    []
  );
  const setUserId = useCallback(
    (userId: string) => setFilters((f) => ({ ...f, userId })),
    []
  );
  const resetFilters = useCallback(() => setFilters(emptyFilters), []);

  return {
    ...list,
    filters,
    setDateFrom,
    setDateTo,
    setUserId,
    resetFilters,
  };
}
