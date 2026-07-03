import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { AdminListPageShell } from "@/features/admin/_shared/crud";
import { adminEntityLabel } from "@/features/admin/_shared/adminEntityLabel";
import { AUDIT_ENTITY_FILTER_VALUES } from "@/features/admin/_shared/adminEntityTypes";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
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

const ALL_USERS = "all";

function formatJson(raw: string | null, empty: string): string {
  if (!raw) return empty;
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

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

  const entityLabel = (entityType: string) => adminEntityLabel(t, entityType);

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);
  const emptyCell = t("common.empty_dash");

  const columns = useMemo<ColumnDef<AuditLog, unknown>[]>(
    () => [
      {
        accessorKey: "createdAt",
        header: t("audit_logs.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "userName",
        header: t("audit_logs.fields.user"),
        cell: ({ row }) => row.original.userName ?? emptyCell,
      },
      {
        accessorKey: "action",
        header: t("audit_logs.fields.action"),
      },
      {
        accessorKey: "entityType",
        header: t("audit_logs.fields.entity_type"),
        cell: ({ row }) => entityLabel(row.original.entityType),
      },
      {
        accessorKey: "entityId",
        header: t("audit_logs.fields.entity_id"),
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.entityId ?? emptyCell}</span>
        ),
      },
      {
        accessorKey: "ipAddress",
        header: t("audit_logs.fields.ip"),
        cell: ({ row }) => row.original.ipAddress ?? emptyCell,
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.view")}</span>,
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDetail(row.original)}
          >
            {t("common.view")}
          </Button>
        ),
      },
    ],
    [t, locale, emptyCell]
  );

  const filterOptions = AUDIT_ENTITY_FILTER_VALUES.map((value) => ({
    value,
    label: entityLabel(value),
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
          value: (row) => row.userName ?? "",
        },
        { header: t("audit_logs.fields.action"), value: (row) => row.action },
        {
          header: t("audit_logs.fields.entity_type"),
          value: (row) => entityLabel(row.entityType),
        },
        {
          header: t("audit_logs.fields.entity_id"),
          value: (row) => row.entityId ?? "",
        },
        {
          header: t("audit_logs.fields.ip"),
          value: (row) => row.ipAddress ?? "",
        },
      ]);
      appToast.success(t("admin.export.success", { count: rows.length }));
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "admin.export.failed"));
    } finally {
      setExporting(false);
    }
  }, [entityLabel, formatDate, list.filters, list.query.statusFilter, t]);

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
        columns={columns}
        emptyTitle={t("audit_logs.empty_title")}
        emptyDescription={t("audit_logs.empty_description")}
        filterOptions={filterOptions}
        statusFilterLabel={t("audit_logs.filter_entity")}
        loadingColumns={7}
        hideSearch
        toolbarExtra={filtersRow}
      />

      <Dialog open={detail != null} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>{t("audit_logs.detail_title")}</DialogTitle>
          </DialogHeader>
          {detail ? (
            <div className="flex flex-col gap-4 overflow-y-auto text-sm">
              <dl className="grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">{t("audit_logs.fields.action")}</dt>
                  <dd className="font-medium">{detail.action}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("audit_logs.fields.user")}</dt>
                  <dd>{detail.userName ?? emptyCell}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("audit_logs.fields.entity_type")}</dt>
                  <dd>{entityLabel(detail.entityType)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("audit_logs.fields.created_at")}</dt>
                  <dd>{formatDate(detail.createdAt)}</dd>
                </div>
              </dl>
              <div>
                <p className="mb-1 text-muted-foreground">{t("audit_logs.fields.old_data")}</p>
                <pre className="max-h-48 overflow-auto rounded-md bg-muted p-3 text-xs">
                  {formatJson(detail.oldData, emptyCell)}
                </pre>
              </div>
              <div>
                <p className="mb-1 text-muted-foreground">{t("audit_logs.fields.new_data")}</p>
                <pre className="max-h-48 overflow-auto rounded-md bg-muted p-3 text-xs">
                  {formatJson(detail.newData, emptyCell)}
                </pre>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
