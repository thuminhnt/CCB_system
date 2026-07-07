import type { EventRegistration } from "@/features/admin/event-registrations/eventRegistration.types";
import { AdminCardBulkCheckbox } from "@/features/admin/_shared/crud/AdminCardBulkCheckbox";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type EventRegistrationCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: EventRegistration[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  showEvent: boolean;
  onEdit: (item: EventRegistration) => void;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
};

function registrationStatusLabel(
  t: EventRegistrationCardListProps["t"],
  status: string
) {
  const key = `event_registrations.status.${status}`;
  const label = t(key);
  return label === key ? status : label;
}

export function EventRegistrationCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  showEvent,
  onEdit,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: EventRegistrationCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const canSelect = selectedIds != null && onToggleRow != null;
  const checkboxLabel = bulkAriaLabel ?? t("admin.bulk.select_row");

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-start gap-3">
            {canSelect ? (
              <AdminCardBulkCheckbox
                id={item.id}
                checked={selectedIds.has(item.id)}
                onToggle={onToggleRow}
                ariaLabel={checkboxLabel}
              />
            ) : null}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-base font-semibold text-foreground">{item.veteranName}</p>
                <Badge variant="secondary" className="text-xs">
                  {registrationStatusLabel(t, item.status)}
                </Badge>
              </div>
              {showEvent ? (
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground/80">
                    {t("event_registrations.fields.event")}
                  </span>
                  {": "}
                  {item.eventTitle ?? "—"}
                </p>
              ) : null}
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground/80">
                  {t("event_registrations.fields.registered_at")}
                </span>
                {": "}
                {formatDate(item.registeredAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t pt-3">
            <Button type="button" size="sm" variant="outline" onClick={() => onEdit(item)}>
              {t("common.edit")}
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
