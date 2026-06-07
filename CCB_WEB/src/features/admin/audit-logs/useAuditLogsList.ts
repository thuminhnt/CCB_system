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

async function fetchAuditLogsPage(
  query: AdminListQuery,
  _debouncedSearch: string
): Promise<PaginatedResult<AuditLog>> {
  const apiQuery: AuditLogsQuery = {
    page: query.page,
    pageSize: query.pageSize,
    entityType: query.statusFilter,
  };
  return fetchAuditLogs(apiQuery);
}

export function useAuditLogsList() {
  return useApiAdminList<AuditLog>({
    fetchPage: fetchAuditLogsPage,
    loadFailedKey: "audit_logs.load_failed",
    initialPageSize: 20,
  });
}
