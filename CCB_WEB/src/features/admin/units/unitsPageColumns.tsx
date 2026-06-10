import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";

type UnitsPageColumnsParams = {
  t: (key: string, params?: Record<string, string | number>) => string;
  onEdit: (row: MilitaryUnit) => void;
  onDelete: (row: MilitaryUnit) => void;
  regionName: (id: string | null | undefined) => string;
};

export function buildUnitsPageColumns({
  t,
  onEdit,
  onDelete,
  regionName,
}: UnitsPageColumnsParams): ColumnDef<MilitaryUnit, unknown>[] {
  return [
    { accessorKey: "name", header: t("units.fields.name") },
    {
      accessorKey: "code",
      header: t("units.fields.code"),
      cell: ({ row }) => row.original.code ?? "—",
    },
    {
      id: "region",
      header: t("units.fields.province"),
      cell: ({ row }) => regionName(row.original.regionId),
    },
    adminActionsColumn<MilitaryUnit>({
      t,
      entityName: t("units.entity_name"),
      onEdit,
      onDelete,
    }),
  ];
}
