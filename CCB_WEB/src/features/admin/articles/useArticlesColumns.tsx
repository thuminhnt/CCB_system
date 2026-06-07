import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { Article } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { useI18n } from "@/i18n/I18nProvider";

type UseArticlesColumnsOptions = {
  onEdit: (row: Article) => void;
  onDelete: (row: Article) => void;
  onPublish: (row: Article) => void;
  onUnpublish: (row: Article) => void;
};

export function useArticlesColumns({
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
}: UseArticlesColumnsOptions) {
  const { t } = useI18n();

  return useMemo<ColumnDef<Article, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("articles.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.authorName}
            </span>
          </div>
        ),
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
      adminActionsColumn<Article>({
        t,
        entityName: t("articles.entity_name"),
        onEdit,
        onDelete,
        moreActions: (row) =>
          row.status !== "published"
            ? [
                {
                  label: t("articles.actions.publish"),
                  onClick: () => void onPublish(row),
                },
              ]
            : [
                {
                  label: t("articles.actions.unpublish"),
                  onClick: () => void onUnpublish(row),
                },
              ],
      }),
    ],
    [t, onEdit, onDelete, onPublish, onUnpublish]
  );
}
