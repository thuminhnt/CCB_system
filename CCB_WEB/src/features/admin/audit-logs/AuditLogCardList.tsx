import { ChevronRightIcon } from "lucide-react";
import {
  auditActionLabel,
  auditActionVariant,
  auditModuleLabel,
  auditPerformerLabel,
  buildAuditLogHeadline,
} from "@/features/admin/audit-logs/auditLogLabels";
import type { AuditLog } from "@/features/admin/audit-logs/auditLog.types";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type AuditLogCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: AuditLog[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onView: (log: AuditLog) => void;
};

export function AuditLogCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onView,
}: AuditLogCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((log) => (
        <li
          key={log.id}
          className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={auditActionVariant(log.action)} className="text-xs">
                {auditActionLabel(t, log.action)}
              </Badge>
              <Badge variant="outline" className="text-xs font-normal">
                {auditModuleLabel(t, log.entityType)}
              </Badge>
            </div>
            <p className="text-sm font-semibold leading-snug text-foreground">
              {buildAuditLogHeadline(t, log)}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("audit_logs.card.meta", {
                user: auditPerformerLabel(t, log),
                time: formatDate(log.createdAt),
              })}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0 self-start sm:self-center"
            onClick={() => onView(log)}
          >
            {t("audit_logs.view_detail")}
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
