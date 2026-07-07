import { useEffect, useState } from "react";
import {
  auditActionLabel,
  auditActionVariant,
  auditModuleLabel,
  auditPerformerLabel,
  buildAuditLogHeadline,
  formatAuditDataEntries,
  formatAuditIp,
} from "@/features/admin/audit-logs/auditLogLabels";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";

type AuditLogDetailDialogProps = {
  log: AuditLog | null;
  onOpenChange: (open: boolean) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  formatDate: (iso: string) => string;
};

function DataSection({
  title,
  entries,
  empty,
}: {
  title: string;
  entries: { label: string; value: string }[];
  empty: string;
}) {
  if (entries.length === 0) {
    return (
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">{title}</p>
        <p className="rounded-md border border-dashed bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
          {empty}
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-foreground">{title}</p>
      <dl className="divide-y rounded-md border bg-muted/20 text-sm">
        {entries.map((entry) => (
          <div key={entry.label} className="grid gap-1 px-3 py-2 sm:grid-cols-[minmax(0,9rem)_1fr]">
            <dt className="text-muted-foreground">{entry.label}</dt>
            <dd className="break-words font-medium text-foreground">{entry.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function AuditLogDetailDialog({
  log,
  onOpenChange,
  t,
  formatDate,
}: AuditLogDetailDialogProps) {
  const [showTechnical, setShowTechnical] = useState(false);

  useEffect(() => {
    setShowTechnical(false);
  }, [log?.id]);

  const oldEntries = log ? formatAuditDataEntries(t, log.oldData) : [];
  const newEntries = log ? formatAuditDataEntries(t, log.newData) : [];
  const hasTechnical = !!(log?.entityId || log?.ipAddress);

  return (
    <Dialog open={log != null} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>{t("audit_logs.detail_title")}</DialogTitle>
        </DialogHeader>
        {log ? (
          <div className="flex flex-col gap-4 overflow-y-auto text-sm">
            <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant={auditActionVariant(log.action)}>
                  {auditActionLabel(t, log.action)}
                </Badge>
                <Badge variant="outline">{auditModuleLabel(t, log.entityType)}</Badge>
              </div>
              <p className="text-base font-semibold leading-snug">
                {buildAuditLogHeadline(t, log)}
              </p>
              <dl className="grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t("audit_logs.fields.user")}
                  </dt>
                  <dd className="font-medium">{auditPerformerLabel(t, log)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t("audit_logs.fields.created_at")}
                  </dt>
                  <dd className="font-medium">{formatDate(log.createdAt)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">
                    {t("audit_logs.fields.access_from")}
                  </dt>
                  <dd className="font-medium">{formatAuditIp(t, log.ipAddress)}</dd>
                </div>
              </dl>
            </div>

            <DataSection
              title={t("audit_logs.fields.old_data")}
              entries={oldEntries}
              empty={t("audit_logs.no_data")}
            />
            <DataSection
              title={t("audit_logs.fields.new_data")}
              entries={newEntries}
              empty={t("audit_logs.no_data")}
            />

            {hasTechnical ? (
              <div className="border-t pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-muted-foreground"
                  onClick={() => setShowTechnical((v) => !v)}
                >
                  {showTechnical
                    ? t("audit_logs.hide_technical")
                    : t("audit_logs.show_technical")}
                </Button>
                {showTechnical ? (
                  <dl className="mt-2 grid gap-2 rounded-md border border-dashed bg-muted/20 p-3 text-xs">
                    {log.entityId ? (
                      <div>
                        <dt className="text-muted-foreground">
                          {t("audit_logs.fields.entity_id")}
                        </dt>
                        <dd className="font-mono break-all">{log.entityId}</dd>
                      </div>
                    ) : null}
                    {log.ipAddress ? (
                      <div>
                        <dt className="text-muted-foreground">
                          {t("audit_logs.fields.ip_raw")}
                        </dt>
                        <dd className="font-mono">{log.ipAddress}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
