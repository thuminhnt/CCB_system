import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import {
  connectionStatusLabel,
  connectionStatusVariant,
  connectionTypeLabel,
} from "@/features/admin/connections/connectionsPageLabels";
import { Badge } from "@/ui/badge";

type ConnectionsPageColumnsParams = {
  t: (key: string, params?: Record<string, string | number>) => string;
  formatDate: (iso: string) => string;
  onEdit: (row: VeteranConnection) => void;
  onDelete: (row: VeteranConnection) => void;
  onQuickStatus: (row: VeteranConnection, status: string) => void;
};

export function buildConnectionsPageColumns({
  t,
  formatDate,
  onEdit,
  onDelete,
  onQuickStatus,
}: ConnectionsPageColumnsParams): ColumnDef<VeteranConnection, unknown>[] {
  return [
    {
      accessorKey: "veteran1Name",
      header: t("connections.fields.veteran1"),
    },
    {
      accessorKey: "veteran2Name",
      header: t("connections.fields.veteran2"),
    },
    {
      accessorKey: "connectionType",
      header: t("connections.fields.type"),
      cell: ({ row }) => connectionTypeLabel(t, row.original.connectionType),
    },
    {
      accessorKey: "status",
      header: t("connections.fields.status"),
      cell: ({ row }) => (
        <Badge variant={connectionStatusVariant(row.original.status)}>
          {connectionStatusLabel(t, row.original.status)}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: t("connections.fields.created_at"),
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    adminActionsColumn<VeteranConnection>({
      t,
      entityName: t("connections.entity_name"),
      onEdit,
      onDelete,
      moreActions: (row) => {
        if (row.status !== "pending") return [];
        return [
          {
            label: t("connections.actions.accept"),
            onClick: () => void onQuickStatus(row, "accepted"),
          },
          {
            label: t("connections.actions.reject"),
            onClick: () => void onQuickStatus(row, "rejected"),
          },
        ];
      },
    }),
  ];
}
