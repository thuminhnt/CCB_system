import { useState } from "react";
import type { Article } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { AdminCardBulkCheckbox } from "@/features/admin/_shared/crud/AdminCardBulkCheckbox";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type ArticleCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: Article[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onEdit: (item: Article) => void;
  onDelete: (item: Article) => void;
  onPublish: (item: Article) => void;
  onUnpublish: (item: Article) => void;
  onSchedule: (item: Article) => void;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
};

function ArticleCard({
  t,
  item,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onSchedule,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: {
  t: ArticleCardListProps["t"];
  item: Article;
  formatDate: ArticleCardListProps["formatDate"];
  onEdit: ArticleCardListProps["onEdit"];
  onDelete: ArticleCardListProps["onDelete"];
  onPublish: ArticleCardListProps["onPublish"];
  onUnpublish: ArticleCardListProps["onUnpublish"];
  onSchedule: ArticleCardListProps["onSchedule"];
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
}) {
  const [showTechnical, setShowTechnical] = useState(false);
  const canSelect = selectedIds != null && onToggleRow != null;
  const isPublished = item.status === "published";
  const visibleTags = item.tags.slice(0, 3);
  const hiddenTagsCount = Math.max(item.tags.length - visibleTags.length, 0);
  const linkedEvents = [item.historicalEventTitle, item.communityEventTitle].filter(
    (value): value is string => !!value?.trim()
  );

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {canSelect ? (
          <AdminCardBulkCheckbox
            id={item.id}
            checked={selectedIds.has(item.id)}
            onToggle={onToggleRow}
            ariaLabel={bulkAriaLabel ?? t("admin.bulk.select_row")}
          />
        ) : null}
        <AdminCardCoverImage url={item.imageUrl} alt={item.title} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-foreground">{item.title}</h3>
            <Badge variant={isPublished ? "default" : "secondary"} className="text-xs">
              {articleStatusLabel(t, item.status)}
            </Badge>
          </div>

          {visibleTags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs font-normal">
                  {tag}
                </Badge>
              ))}
              {hiddenTagsCount > 0 ? (
                <Badge variant="outline" className="text-xs font-normal">
                  +{hiddenTagsCount}
                </Badge>
              ) : null}
            </div>
          ) : null}

          {linkedEvents.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {t("articles.fields.historical_event")}
              </span>
              {": "}
              {linkedEvents.join(" · ")}
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground"
          onClick={() => setShowTechnical((value) => !value)}
        >
          {showTechnical ? t("common.hide_technical") : t("common.show_technical")}
        </Button>
        {showTechnical ? (
          <dl className="mt-1 space-y-1 rounded-lg bg-muted/40 p-3 text-xs">
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("articles.fields.slug")}
              </dt>
              <dd className="font-mono">{item.slug}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("articles.fields.author")}
              </dt>
              <dd>{item.authorName}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("articles.fields.view_count")}
              </dt>
              <dd>{item.viewCount}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("articles.fields.created_at")}
              </dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        {isPublished ? (
          <Button type="button" size="sm" variant="outline" onClick={() => onUnpublish(item)}>
            {t("articles.actions.unpublish")}
          </Button>
        ) : (
          <>
            <Button type="button" size="sm" variant="outline" onClick={() => onPublish(item)}>
              {t("articles.actions.publish")}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => onSchedule(item)}>
              {t("articles.actions.schedule")}
            </Button>
          </>
        )}
        <Button type="button" size="sm" variant="outline" onClick={() => onEdit(item)}>
          {t("common.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(item)}
        >
          {t("common.delete")}
        </Button>
      </div>
    </li>
  );
}

export function ArticleCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onSchedule,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: ArticleCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((item) => (
        <ArticleCard
          key={item.id}
          t={t}
          item={item}
          formatDate={formatDate}
          onEdit={onEdit}
          onDelete={onDelete}
          onPublish={onPublish}
          onUnpublish={onUnpublish}
          onSchedule={onSchedule}
          selectedIds={selectedIds}
          onToggleRow={onToggleRow}
          bulkAriaLabel={bulkAriaLabel}
        />
      ))}
    </ul>
  );
}
