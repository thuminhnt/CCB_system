import { ArrowDownIcon, Link2Icon } from "lucide-react";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import {
  connectionStatusLabel,
  connectionStatusVariant,
  connectionTypeLabel,
} from "@/features/admin/connections/connectionsPageLabels";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Badge } from "@/ui/badge";
import { cn } from "@/lib/utils";

type ConnectionsCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: VeteranConnection[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
};

function VeteranParty({
  label,
  fullName,
  avatarUrl,
}: {
  label: string;
  fullName: string;
  avatarUrl?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <VeteranAvatar fullName={fullName} avatarUrl={avatarUrl} size="md" />
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-foreground">{fullName}</p>
      </div>
    </div>
  );
}

export function ConnectionsCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
}: ConnectionsCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-4">
      {data.map((row) => (
          <li
            key={row.id}
            className={cn(
              "flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm",
              row.status === "pending" && "border-amber-200/80 bg-amber-50/30"
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <Badge variant={connectionStatusVariant(row.status)} className="text-xs">
                {connectionStatusLabel(t, row.status)}
              </Badge>
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground/80">
                  {t("connections.card.sent_at")}
                </span>
                {": "}
                {formatDate(row.createdAt)}
              </p>
            </div>

            <div className="grid gap-3 rounded-lg border border-dashed bg-muted/30 p-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <VeteranParty
                label={t("connections.card.sender")}
                fullName={row.veteran1Name}
                avatarUrl={row.veteran1AvatarUrl}
              />
              <div
                className="flex items-center justify-center gap-1 text-muted-foreground sm:flex-col"
                aria-hidden
              >
                <ArrowDownIcon className="size-4 sm:hidden" />
                <Link2Icon className="hidden size-4 sm:block" />
              </div>
              <VeteranParty
                label={t("connections.card.receiver")}
                fullName={row.veteran2Name}
                avatarUrl={row.veteran2AvatarUrl}
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link2Icon className="size-4 shrink-0 text-brand-red" aria-hidden />
              <span>
                <span className="font-medium text-foreground/80">
                  {t("connections.card.connection_reason")}
                </span>
                {": "}
                {connectionTypeLabel(t, row.connectionType)}
              </span>
            </div>
          </li>
      ))}
    </ul>
  );
}
