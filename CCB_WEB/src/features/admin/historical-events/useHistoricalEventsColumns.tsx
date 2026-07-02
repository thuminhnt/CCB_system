import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  adminActionsColumn,
  TableImageCell,
  TableTagsCell,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

type UseHistoricalEventsColumnsOptions = {
  onEdit: (row: HistoricalEvent) => void;
  onDelete: (row: HistoricalEvent) => void;
  onPublish: (row: HistoricalEvent) => void;
  onUnpublish: (row: HistoricalEvent) => void;
  onFigures: (eventId: string) => void;
};

export function useHistoricalEventsColumns({
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onFigures,
}: UseHistoricalEventsColumnsOptions) {
  const { t, locale } = useI18n();

  return useMemo<ColumnDef<HistoricalEvent, unknown>[]>(
    () => [
      {
        accessorKey: "imageUrl",
        header: t("historical_events.fields.image_url"),
        cell: ({ row }) => <TableImageCell url={row.original.imageUrl} />,
      },
      {
        accessorKey: "title",
        header: t("historical_events.fields.title"),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.title}</span>
        ),
      },
      {
        accessorKey: "slug",
        header: t("historical_events.fields.slug"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.slug} className="font-mono text-xs" />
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
        accessorKey: "periodName",
        header: t("historical_events.fields.period"),
        cell: ({ row }) => <TableTextCell value={row.original.periodName} />,
      },
      {
        accessorKey: "regionName",
        header: t("historical_events.fields.region"),
        cell: ({ row }) => <TableTextCell value={row.original.regionName} />,
      },
      {
        accessorKey: "overview",
        header: t("historical_events.fields.overview"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.overview} muted clamp />
        ),
      },
      {
        id: "tags",
        header: t("historical_events.fields.tags"),
        cell: ({ row }) => <TableTagsCell tags={row.original.tags} />,
      },
      {
        accessorKey: "viewCount",
        header: t("historical_events.fields.view_count"),
        cell: ({ row }) => row.original.viewCount,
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
      {
        accessorKey: "createdAt",
        header: t("historical_events.fields.created_at"),
        cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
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
            : [
                {
                  label: t("historical_events.actions.unpublish"),
                  onClick: () => void onUnpublish(row),
                },
              ]),
          {
            label: t("historical_events.actions.figures"),
            onClick: () => onFigures(row.id),
          },
        ],
      }),
    ],
    [t, locale, onEdit, onDelete, onPublish, onUnpublish, onFigures]
  );
}
