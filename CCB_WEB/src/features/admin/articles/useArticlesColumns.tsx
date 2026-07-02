import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  adminActionsColumn,
  TableImageCell,
  TableTagsCell,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { Article } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

type UseArticlesColumnsOptions = {
  onEdit: (row: Article) => void;
  onDelete: (row: Article) => void;
  onPublish: (row: Article) => void;
  onUnpublish: (row: Article) => void;
  onSchedule: (row: Article) => void;
};

export function useArticlesColumns({
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onSchedule,
}: UseArticlesColumnsOptions) {
  const { t, locale } = useI18n();

  return useMemo<ColumnDef<Article, unknown>[]>(
    () => [
      {
        accessorKey: "imageUrl",
        header: t("articles.fields.image_url"),
        cell: ({ row }) => <TableImageCell url={row.original.imageUrl} />,
      },
      {
        accessorKey: "title",
        header: t("articles.fields.title"),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.title}</span>
        ),
      },
      {
        accessorKey: "slug",
        header: t("articles.fields.slug"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.slug} className="font-mono text-xs" />
        ),
      },
      {
        accessorKey: "authorName",
        header: t("articles.fields.author"),
        cell: ({ row }) => <TableTextCell value={row.original.authorName} />,
      },
      {
        accessorKey: "status",
        header: t("articles.fields.status"),
        cell: ({ row }) => (
          <Badge
            variant={row.original.status === "published" ? "default" : "secondary"}
          >
            {articleStatusLabel(t, row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "historicalEventTitle",
        header: t("articles.fields.historical_event"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.historicalEventTitle} muted clamp />
        ),
      },
      {
        accessorKey: "communityEventTitle",
        header: t("articles.fields.community_event"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.communityEventTitle} muted clamp />
        ),
      },
      {
        id: "tags",
        header: t("articles.fields.tags"),
        cell: ({ row }) => <TableTagsCell tags={row.original.tags} />,
      },
      {
        accessorKey: "viewCount",
        header: t("articles.fields.view_count"),
        cell: ({ row }) => row.original.viewCount,
      },
      {
        accessorKey: "publishedAt",
        header: t("articles.fields.published_at"),
        cell: ({ row }) =>
          row.original.publishedAt
            ? formatLocaleDate(row.original.publishedAt, locale)
            : "—",
      },
      {
        accessorKey: "createdAt",
        header: t("articles.fields.created_at"),
        cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
      },
      adminActionsColumn<Article>({
        t,
        entityName: t("articles.entity_name"),
        onEdit,
        onDelete,
        moreActions: (row) =>
          row.status === "published"
            ? [
                {
                  label: t("articles.actions.unpublish"),
                  onClick: () => void onUnpublish(row),
                },
              ]
            : [
                {
                  label: t("articles.actions.publish"),
                  onClick: () => void onPublish(row),
                },
                {
                  label: t("articles.actions.schedule"),
                  onClick: () => onSchedule(row),
                },
              ],
      }),
    ],
    [t, locale, onEdit, onDelete, onPublish, onUnpublish, onSchedule]
  );
}
