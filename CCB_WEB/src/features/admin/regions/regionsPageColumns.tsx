import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import type { Region } from "@/features/admin/regions/region.types";

type RegionsPageColumnsParams = {
  t: (key: string, params?: Record<string, string | number>) => string;
  onEdit: (row: Region) => void;
  onDelete: (row: Region) => void;
  parentName: (id: string | null | undefined) => string;
  typeLabel: (type: string) => string;
};

export function buildRegionsPageColumns({
  t,
  onEdit,
  onDelete,
  parentName,
  typeLabel,
}: RegionsPageColumnsParams): ColumnDef<Region, unknown>[] {
  return [
    { accessorKey: "name", header: t("regions.fields.name") },
    {
      accessorKey: "type",
      header: t("regions.fields.type"),
      cell: ({ row }) => typeLabel(row.original.type),
    },
    {
      id: "parent",
      header: t("regions.fields.parent"),
      cell: ({ row }) => parentName(row.original.parentId),
    },
    adminActionsColumn<Region>({
      t,
      entityName: t("regions.entity_name"),
      onEdit,
      onDelete,
    }),
  ];
}
