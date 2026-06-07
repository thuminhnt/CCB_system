import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";

type UseHistoricalEventsColumnsOptions = {
  onEdit: (row: HistoricalEvent) => void;
  onDelete: (row: HistoricalEvent) => void;
  onPublish: (row: HistoricalEvent) => void;
  onFigures: (eventId: string) => void;
};

export function useHistoricalEventsColumns({
  onEdit,
  onDelete,
  onPublish,
  onFigures,
}: UseHistoricalEventsColumnsOptions) {
  const { t } = useI18n();

  return useMemo<ColumnDef<HistoricalEvent, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("historical_events.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">{row.original.slug}</span>
          </div>
        ),
      },
      {
        id: "years",
        header: t("historical_events.fields.years"),
        cell: ({ row }) =>
          row.original.yearEnd != null
            ? `${row.original.yearStart} – ${row.original.yearEnd}`
            : String(row.original.yearStart),
      },
      {
        accessorKey: "status",
        header: t("historical_events.fields.status"),
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "published" ? "default" : "secondary"}
          >
            {historicalEventStatusLabel(t, row.original.status)}
          </Badge>
        ),
      },
      adminActionsColumn<HistoricalEvent>({
        t,
        entityName: t("historical_events.entity_name"),
        onEdit,
        onDelete,
        moreActions: (row) => [
          ...(row.status !== "published"
            ? [
                {
                  label: t("historical_events.actions.publish"),
                  onClick: () => void onPublish(row),
                },
              ]
            : []),
          {
            label: t("historical_events.actions.figures"),
            onClick: () => onFigures(row.id),
          },
        ],
      }),
    ],
    [t, onEdit, onDelete, onPublish, onFigures]
  );
}
