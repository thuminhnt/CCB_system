import type { ColumnDef } from "@tanstack/react-table";
import { TableRowActions, type RowAction } from "./TableRowActions";

type AdminActionsColumnOptions<T> = {
  t: (key: string) => string;
  entityName: string;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  onView?: (row: T) => void;
  moreActions?: (row: T) => RowAction[];
};

/** Cột actions chuẩn (edit/delete) — tránh copy block `id: "actions"` mỗi page. */
export function adminActionsColumn<T>({
  t,
  entityName,
  onEdit,
  onDelete,
  onView,
  moreActions,
}: AdminActionsColumnOptions<T>): ColumnDef<T, unknown> {
  return {
    id: "actions",
    header: () => <span className="sr-only">{t("common.more_actions")}</span>,
    cell: ({ row }) => (
      <TableRowActions
        entityName={entityName}
        onView={onView ? () => onView(row.original) : undefined}
        onEdit={onEdit ? () => onEdit(row.original) : undefined}
        onDelete={onDelete ? () => onDelete(row.original) : undefined}
        moreActions={moreActions?.(row.original)}
      />
    ),
  };
}
