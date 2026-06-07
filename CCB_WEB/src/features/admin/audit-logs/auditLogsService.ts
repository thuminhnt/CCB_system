import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";

export type AuditLogsQuery = {
  page: number;
  pageSize: number;
  entityType?: string;
  userId?: string;
  from?: string;
  to?: string;
};

export async function fetchAuditLogs(
  params: AuditLogsQuery
): Promise<PaginatedResult<AuditLog>> {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<AuditLog>>>(
    "/api/audit-logs",
    {
      params: {
        page: params.page,
        pageSize: params.pageSize,
        entityType:
          params.entityType && params.entityType !== "all"
            ? params.entityType
            : undefined,
        userId: params.userId,
        from: params.from,
        to: params.to,
      },
    }
  );
  const result = unwrapApi(data);
  return {
    data: result.data,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
    totalPages: result.totalPages,
  };
}
