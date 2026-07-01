import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { User as UserIcon } from "lucide-react";
import {
  adminActionsColumn,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { User } from "@/features/admin/users/user.types";
import { roleLabel, userHasVeteranRole } from "@/features/admin/users/usersPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type UseUsersColumnsOptions = {
  formatDate: (iso: string) => string;
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onVeteranProfile: (userId: string) => void;
  onServiceHistory: (user: User) => void;
  onToggleStatus: (user: User) => void;
};

export function useUsersColumns({
  formatDate,
  onView,
  onEdit,
  onVeteranProfile,
  onServiceHistory,
  onToggleStatus,
}: UseUsersColumnsOptions) {
  const { t } = useI18n();

  return useMemo<ColumnDef<User, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("users.fields.full_name"),
        cell: ({ row }) => {
          const avatarSrc = resolveMediaUrl(row.original.avatarUrl);
          return (
          <div className="flex items-center gap-3">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt=""
                  className="aspect-square h-full w-full object-cover"
                />
              ) : (
                <UserIcon className="size-4 text-muted-foreground" />
              )}
            </div>
            <span className="font-medium">{row.original.fullName}</span>
          </div>
          );
        },
      },
      {
        accessorKey: "email",
        header: t("users.fields.email"),
        cell: ({ row }) => <TableTextCell value={row.original.email} />,
      },
      {
        accessorKey: "nationalId",
        header: t("users.fields.national_id"),
        cell: ({ row }) => <TableTextCell value={row.original.nationalId} />,
      },
      {
        accessorKey: "phone",
        header: t("users.fields.phone"),
        cell: ({ row }) => <TableTextCell value={row.original.phone} />,
      },
      {
        accessorKey: "roles",
        header: t("users.fields.roles"),
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {roleLabel(t, role)}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: t("users.fields.status"),
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "destructive"}>
            {row.original.isActive
              ? t("users.status.active")
              : t("users.status.inactive")}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("users.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      adminActionsColumn<User>({
        t,
        entityName: t("users.entity_name"),
        onView,
        onEdit,
        moreActions: (row) => {
          const isVeteran = userHasVeteranRole(row);
          return [
            ...(isVeteran
              ? [
                  {
                    label: t("users.actions.edit_veteran_profile"),
                    onClick: () => onVeteranProfile(row.id),
                  },
                  {
                    label: t("veterans.actions.service_history"),
                    onClick: () => void onServiceHistory(row),
                  },
                ]
              : []),
            {
              label: row.isActive
                ? t("users.actions.lock")
                : t("users.actions.activate"),
              onClick: () => void onToggleStatus(row),
            },
          ];
        },
      }),
    ],
    [t, formatDate, onView, onEdit, onVeteranProfile, onServiceHistory, onToggleStatus]
  );
}
