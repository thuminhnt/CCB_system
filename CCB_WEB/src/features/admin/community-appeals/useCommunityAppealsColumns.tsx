import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  adminActionsColumn,
  TableImageCell,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import {
  communityAppealStatusLabel,
  communityAppealTypeLabel,
} from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

type UseCommunityAppealsColumnsOptions = {
  onEdit: (row: CommunityAppeal) => void;
  onDelete: (row: CommunityAppeal) => void;
  onPublish: (row: CommunityAppeal) => void;
  onUnpublish: (row: CommunityAppeal) => void;
};

export function useCommunityAppealsColumns({
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
}: UseCommunityAppealsColumnsOptions) {
  const { t, locale } = useI18n();

  return useMemo<ColumnDef<CommunityAppeal, unknown>[]>(
    () => [
      {
        accessorKey: "imageUrl",
        header: t("community_appeals.fields.image_url"),
        cell: ({ row }) => <TableImageCell url={row.original.imageUrl} />,
      },
      {
        accessorKey: "title",
        header: t("community_appeals.fields.title"),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.title}</span>
        ),
      },
      {
        accessorKey: "appealType",
        header: t("community_appeals.fields.appeal_type"),
        cell: ({ row }) => (
          <Badge variant="outline">
            {communityAppealTypeLabel(t, row.original.appealType)}
          </Badge>
        ),
      },
      {
        accessorKey: "organizationName",
        header: t("community_appeals.fields.organization_name"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.organizationName} muted clamp />
        ),
      },
      {
        accessorKey: "status",
        header: t("community_appeals.fields.status"),
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "published" ? "default" : "secondary"}
          >
            {communityAppealStatusLabel(t, row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "viewCount",
        header: t("community_appeals.fields.view_count"),
        cell: ({ row }) => row.original.viewCount,
      },
      {
        accessorKey: "publishedAt",
        header: t("community_appeals.fields.published_at"),
        cell: ({ row }) =>
          row.original.publishedAt
            ? formatLocaleDate(row.original.publishedAt, locale)
            : "—",
      },
      adminActionsColumn<CommunityAppeal>({
        t,
        entityName: t("community_appeals.entity_name"),
        onEdit,
        onDelete,
        moreActions: (row) =>
          row.status !== "published"
            ? [
                {
                  label: t("community_appeals.actions.publish"),
                  onClick: () => void onPublish(row),
                },
              ]
            : [
                {
                  label: t("community_appeals.actions.unpublish"),
                  onClick: () => void onUnpublish(row),
                },
              ],
      }),
    ],
    [t, locale, onEdit, onDelete, onPublish, onUnpublish]
  );
}
