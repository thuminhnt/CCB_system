import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import { AdminListPageShell } from "@/features/admin/_shared/crud";
import { AuditLogCardList } from "@/features/admin/audit-logs/AuditLogCardList";
import { AuditLogDetailDialog } from "@/features/admin/audit-logs/AuditLogDetailDialog";
import {
  AUDIT_MODULE_FILTER_VALUES,
  auditActionLabel,
  auditModuleLabel,
  auditPerformerLabel,
  buildAuditLogHeadline,
  formatAuditIp,
} from "@/features/admin/audit-logs/auditLogLabels";
import { useAuditLogsList } from "@/features/admin/audit-logs/useAuditLogsList";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";
import { fetchAuditLogs } from "@/features/admin/audit-logs/auditLogsService";
import { fetchUsers } from "@/features/admin/users/usersService";
import type { User } from "@/features/admin/users/user.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { exportRowsToCsv } from "@/lib/exportCsv";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

const ALL_USERS = "all";

export function AuditLogsPage() {
  const { t, locale } = useI18n();
  const list = useAuditLogsList();
  const [detail, setDetail] = useState<AuditLog | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadUsers() {
      try {
        const result = await fetchUsers({ page: 1, pageSize: 100 });
        if (!cancelled) setUsers(result.data);
      } catch {
        if (!cancelled) setUsers([]);
      }
    }
    void loadUsers();
    return () => {
      cancelled = true;
    };
  }, []);

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);

  const filterOptions = AUDIT_MODULE_FILTER_VALUES.map((value) => ({
    value,
    label: auditModuleLabel(t, value),
  }));

  const hasActiveFilters =
    !!list.filters.from || !!list.filters.to || !!list.filters.userId;

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const rows: AuditLog[] = [];
      const pageSize = 100;
      let page = 1;
      let totalPages = 1;

      while (page <= totalPages) {
        const result = await fetchAuditLogs({
          page,
          pageSize,
          entityType: list.query.statusFilter,
          userId: list.filters.userId || undefined,
          from: list.filters.from
            ? new Date(`${list.filters.from}T00:00:00`).toISOString()
            : undefined,
          to: list.filters.to
            ? new Date(`${list.filters.to}T23:59:59.999`).toISOString()
            : undefined,
        });
        rows.push(...result.data);
        totalPages = result.totalPages || 1;
        page += 1;
      }

      exportRowsToCsv("audit-logs", rows, [
        {
          header: t("audit_logs.fields.created_at"),
          value: (row) => formatDate(row.createdAt),
        },
        {
          header: t("audit_logs.fields.user"),
          value: (row) => auditPerformerLabel(t, row),
        },
        {
          header: t("audit_logs.fields.summary"),
          value: (row) => buildAuditLogHeadline(t, row),
        },
        {
          header: t("audit_logs.fields.action"),
          value: (row) => auditActionLabel(t, row.action),
        },
        {
          header: t("audit_logs.filter_entity"),
          value: (row) => auditModuleLabel(t, row.entityType),
        },
        {
          header: t("audit_logs.fields.access_from"),
          value: (row) => formatAuditIp(t, row.ipAddress),
        },
      ]);
      appToast.success(t("admin.export.success", { count: rows.length }));
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.export.failed"));
    } finally {
      setExporting(false);
    }
  }, [formatDate, list.filters, list.query.statusFilter, t]);

  const exportButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={exporting}
      onClick={() => void handleExport()}
    >
      <Download data-icon="inline-start" className="size-4" />
      {t("admin.export.csv")}
    </Button>
  );

  const filtersRow = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="audit-from" className="text-xs text-muted-foreground">
          {t("audit_logs.filter_from")}
        </Label>
        <Input
          id="audit-from"
          type="date"
          className="w-[170px]"
          value={list.filters.from}
          max={list.filters.to || undefined}
          onChange={(e) => list.setDateFrom(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="audit-to" className="text-xs text-muted-foreground">
          {t("audit_logs.filter_to")}
        </Label>
        <Input
          id="audit-to"
          type="date"
          className="w-[170px]"
          value={list.filters.to}
          min={list.filters.from || undefined}
          onChange={(e) => list.setDateTo(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs text-muted-foreground">
          {t("audit_logs.filter_user")}
        </Label>
        <Select
          value={list.filters.userId || ALL_USERS}
          onValueChange={(value) =>
            list.setUserId(value === ALL_USERS ? "" : value)
          }
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder={t("audit_logs.filter_user_all")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_USERS}>
              {t("audit_logs.filter_user_all")}
            </SelectItem>
            {users.map((user) => (
              <SelectItem key={user.id} value={user.id}>
                {user.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {hasActiveFilters ? (
        <Button variant="ghost" size="sm" onClick={list.resetFilters}>
          {t("audit_logs.reset_filters")}
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      <AdminListPageShell
        title={t("audit_logs.page_title")}
        description={t("audit_logs.page_description")}
        headerActions={exportButton}
        searchPlaceholder={t("audit_logs.search_placeholder")}
        list={list}
        emptyTitle={t("audit_logs.empty_title")}
        emptyDescription={t("audit_logs.empty_description")}
        filterOptions={filterOptions}
        statusFilterLabel={t("audit_logs.filter_entity")}
        loadingColumns={4}
        hideSearch
        toolbarExtra={filtersRow}
        renderList={({ data, emptyTitle, emptyDescription }) => (
          <AuditLogCardList
            t={t}
            data={data}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
            formatDate={formatDate}
            onView={setDetail}
          />
        )}
      />

      <AuditLogDetailDialog
        log={detail}
        onOpenChange={(open) => !open && setDetail(null)}
        t={t}
        formatDate={formatDate}
      />
    </>
  );
}
