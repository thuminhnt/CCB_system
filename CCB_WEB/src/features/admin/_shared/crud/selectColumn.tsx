import type { ColumnDef } from "@tanstack/react-table";
import { cn } from "@/lib/utils";

type SelectColumnOptions<T> = {
  selectedIds: Set<string>;
  onToggleRow: (id: string) => void;
  onToggleAll: (ids: string[], selected: boolean) => void;
  getRowId?: (row: T) => string;
  ariaLabel?: string;
};

export function createSelectColumn<T extends { id: string }>({
  selectedIds,
  onToggleRow,
  onToggleAll,
  getRowId = (row) => row.id,
  ariaLabel = "Select row",
}: SelectColumnOptions<T>): ColumnDef<T, unknown> {
  return {
    id: "select",
    header: ({ table }) => {
      const pageIds = table
        .getRowModel()
        .rows.map((row) => getRowId(row.original));
      const allSelected =
        pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
      const someSelected =
        !allSelected && pageIds.some((id) => selectedIds.has(id));

      return (
        <input
          type="checkbox"
          className={cn(
            "size-4 rounded border border-input accent-primary",
            someSelected && "opacity-70"
          )}
          checked={allSelected}
          aria-label={ariaLabel}
          onChange={() => onToggleAll(pageIds, !allSelected)}
        />
      );
    },
    cell: ({ row }) => {
      const id = getRowId(row.original);
      return (
        <input
          type="checkbox"
          className="size-4 rounded border border-input accent-primary"
          checked={selectedIds.has(id)}
          aria-label={ariaLabel}
          onChange={() => onToggleRow(id)}
        />
      );
    },
    enableSorting: false,
    enableHiding: false,
  };
}
