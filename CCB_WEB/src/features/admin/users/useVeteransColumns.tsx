import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";

type UseVeteransColumnsOptions = {
  onProfile: (veteran: Veteran) => void;
  onServiceHistory: (veteran: Veteran) => void;
};

export function useVeteransColumns({
  onProfile,
  onServiceHistory,
}: UseVeteransColumnsOptions) {
  const { t } = useI18n();

  const statusLabel = (status: string) => {
    const key = `veterans.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  return useMemo<ColumnDef<Veteran, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("veterans.fields.full_name"),
      },
      {
        accessorKey: "hometown",
        header: t("veterans.fields.hometown"),
        cell: ({ row }) => row.original.hometown ?? "—",
      },
      {
        accessorKey: "status",
        header: t("veterans.fields.status"),
        cell: ({ row }) => (
          <Badge variant="secondary">{statusLabel(row.original.status)}</Badge>
        ),
      },
      adminActionsColumn<Veteran>({
        t,
        entityName: t("veterans.entity_name"),
        onEdit: onProfile,
        moreActions: (row) => [
          {
            label: t("users.actions.service_history"),
            onClick: () => onServiceHistory(row),
          },
        ],
      }),
    ],
    [t, onProfile, onServiceHistory]
  );
}
