import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";

type HistoricalFiguresPageColumnsParams = {
  t: (key: string, params?: Record<string, string | number>) => string;
  onEdit: (row: HistoricalFigure) => void;
  onDelete: (row: HistoricalFigure) => void;
  showEventColumn: boolean;
};

export function buildHistoricalFiguresPageColumns({
  t,
  onEdit,
  onDelete,
  showEventColumn,
}: HistoricalFiguresPageColumnsParams): ColumnDef<HistoricalFigure, unknown>[] {
  const cols: ColumnDef<HistoricalFigure, unknown>[] = [];
  if (showEventColumn) {
    cols.push({
      accessorKey: "eventTitle",
      header: t("historical_figures.fields.event"),
      cell: ({ row }) => row.original.eventTitle ?? "—",
    });
  }
  cols.push(
    { accessorKey: "name", header: t("historical_figures.fields.name") },
    {
      accessorKey: "roleInEvent",
      header: t("historical_figures.fields.role"),
      cell: ({ row }) => row.original.roleInEvent ?? "—",
    },
    {
      accessorKey: "veteranName",
      header: t("historical_figures.fields.veteran"),
      cell: ({ row }) => row.original.veteranName ?? "—",
    },
    adminActionsColumn<HistoricalFigure>({
      t,
      entityName: t("historical_figures.entity_name"),
      onEdit,
      onDelete,
    })
  );
  return cols;
}
