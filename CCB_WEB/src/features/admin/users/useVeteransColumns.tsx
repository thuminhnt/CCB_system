import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  adminActionsColumn,
  displayText,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

type UseVeteransColumnsOptions = {
  onProfile: (veteran: Veteran) => void;
  onServiceHistory: (veteran: Veteran) => void;
};

export function useVeteransColumns({
  onProfile,
  onServiceHistory,
}: UseVeteransColumnsOptions) {
  const { t, locale } = useI18n();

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
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <VeteranAvatar
              fullName={row.original.fullName}
              avatarUrl={row.original.avatarUrl}
              size="sm"
            />
            <span className="font-medium">{row.original.fullName}</span>
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: t("veterans.fields.email"),
        cell: ({ row }) => <TableTextCell value={row.original.email} />,
      },
      {
        accessorKey: "birthYear",
        header: t("veterans.fields.birth_year"),
        cell: ({ row }) => displayText(row.original.birthYear),
      },
      {
        accessorKey: "deathYear",
        header: t("veterans.fields.death_year"),
        cell: ({ row }) => displayText(row.original.deathYear),
      },
      {
        accessorKey: "hometown",
        header: t("veterans.fields.hometown"),
        cell: ({ row }) => <TableTextCell value={row.original.hometown} />,
      },
      {
        accessorKey: "achievements",
        header: t("veterans.fields.achievements"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.achievements} muted clamp />
        ),
      },
      {
        accessorKey: "status",
        header: t("veterans.fields.status"),
        cell: ({ row }) => (
          <Badge variant="secondary">{statusLabel(row.original.status)}</Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("veterans.fields.created_at"),
        cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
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
    [t, locale, onProfile, onServiceHistory]
  );
}
