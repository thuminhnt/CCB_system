import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { AdminListPageShell } from "@/features/admin/_shared/crud";
import { adminEntityLabel } from "@/features/admin/_shared/adminEntityLabel";
import { AUDIT_ENTITY_FILTER_VALUES } from "@/features/admin/_shared/adminEntityTypes";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { useAuditLogsList } from "@/features/admin/audit-logs/useAuditLogsList";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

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

  return (
    <>
      <AdminListPageShell
        title={t("audit_logs.page_title")}
        description={t("audit_logs.page_description")}
        searchPlaceholder={t("audit_logs.search_placeholder")}
        list={list}
        columns={columns}
        emptyTitle={t("audit_logs.empty_title")}
        emptyDescription={t("audit_logs.empty_description")}
        filterOptions={filterOptions}
        statusFilterLabel={t("audit_logs.filter_entity")}
        loadingColumns={7}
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
