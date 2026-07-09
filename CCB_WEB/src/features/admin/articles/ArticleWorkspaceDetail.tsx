import {
  CalendarIcon,
  EyeIcon,
  PencilIcon,
  StarIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react";
import type { Article } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";

type ArticleWorkspaceDetailProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  article: Article | null;
  formatDate: (iso: string) => string;
  onEdit: (item: Article) => void;
  onDelete: (item: Article) => void;
  onPublish: (item: Article) => void;
  onUnpublish: (item: Article) => void;
  onSchedule: (item: Article) => void;
};

function stripHtmlContent(value?: string | null): string {
  if (!value?.trim()) return "";
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function ArticleWorkspaceDetail({
  t,
  article,
  formatDate,
  onEdit,
  onDelete,
  onPublish,
  onUnpublish,
  onSchedule,
}: ArticleWorkspaceDetailProps) {
  if (!article) {
    return (
      <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
        <CardContent className="flex min-h-64 items-center justify-center p-6">
          <p className="text-center text-sm text-muted-foreground">
            {t("articles.workspace.detail_empty")}
          </p>
        </CardContent>
      </Card>
    );
  }

  const isPublished = article.status === "published";
  const contentPreview = stripHtmlContent(article.content);
  const excerptText = article.excerpt?.trim() || "";
  const linkedEvents = [article.historicalEventTitle, article.communityEventTitle].filter(
    (value): value is string => !!value?.trim()
  );
  const displayDate = article.publishedAt ?? article.createdAt;

  return (
    <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
      <CardContent className="space-y-6 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <AdminCardCoverImage
            url={article.imageUrl}
            alt={article.title}
            className="h-48 w-full rounded-2xl border object-cover lg:h-56 lg:w-80"
          />
          <div className="min-w-0 flex-1 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isPublished ? "default" : "secondary"}>
                  {articleStatusLabel(t, article.status)}
                </Badge>
                {article.isFeatured ? (
                  <Badge variant="outline" className="gap-1">
                    <StarIcon className="size-3 fill-primary text-primary" />
                    {t("articles.fields.is_featured")}
                  </Badge>
                ) : null}
                {article.tags.length > 0 ? (
                  <Badge variant="outline">
                    {article.tags.length} {t("articles.fields.tags")}
                  </Badge>
                ) : null}
              </div>
              <h3 className="text-2xl font-semibold leading-tight text-foreground">
                {article.title}
              </h3>
              <p className="font-mono text-xs text-muted-foreground/80">/{article.slug}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <EyeIcon className="size-3" />
                  {t("articles.workspace.metrics.views")}
                </p>
                <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                  {article.viewCount}
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <UserIcon className="size-3" />
                  {t("articles.workspace.metrics.author")}
                </p>
                <p className="mt-1 line-clamp-2 text-base font-semibold text-foreground">
                  {article.authorName}
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarIcon className="size-3" />
                  {t("articles.workspace.metrics.published_at")}
                </p>
                <p className="mt-1 text-base font-semibold text-foreground">
                  {formatDate(displayDate)}
                </p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <StarIcon className="size-3" />
                  {t("articles.workspace.metrics.featured_order")}
                </p>
                <p className="mt-1 text-base font-semibold tabular-nums text-foreground">
                  {article.isFeatured ? article.featuredOrder : "—"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isPublished ? (
                <Button type="button" variant="outline" onClick={() => void onUnpublish(article)}>
                  {t("articles.actions.unpublish")}
                </Button>
              ) : (
                <>
                  <Button type="button" onClick={() => void onPublish(article)}>
                    {t("articles.actions.publish")}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => onSchedule(article)}>
                    {t("articles.actions.schedule")}
                  </Button>
                </>
              )}
              <Button type="button" variant="outline" onClick={() => onEdit(article)}>
                <PencilIcon data-icon="inline-start" />
                {t("common.edit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(article)}
              >
                <Trash2Icon data-icon="inline-start" />
                {t("common.delete")}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <div className="space-y-4">
            <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
              <h4 className="text-sm font-semibold text-foreground">
                {t("articles.fields.excerpt")}
              </h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                {excerptText || t("articles.workspace.excerpt_empty")}
              </p>
            </section>
            {contentPreview ? (
              <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                <h4 className="text-sm font-semibold text-foreground">
                  {t("articles.workspace.content_preview")}
                </h4>
                <p className="mt-2 line-clamp-6 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                  {contentPreview}
                </p>
              </section>
            ) : null}
          </div>

          <div className="space-y-4">
            {article.tags.length > 0 ? (
              <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                <h4 className="text-sm font-semibold text-foreground">
                  {t("articles.fields.tags")}
                </h4>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {article.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs font-normal">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </section>
            ) : null}

            {linkedEvents.length > 0 ? (
              <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                <h4 className="text-sm font-semibold text-foreground">
                  {t("articles.fields.related")}
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {article.historicalEventTitle ? (
                    <li>
                      <span className="font-medium text-foreground/80">
                        {t("articles.fields.historical_event")}:
                      </span>{" "}
                      {article.historicalEventTitle}
                    </li>
                  ) : null}
                  {article.communityEventTitle ? (
                    <li>
                      <span className="font-medium text-foreground/80">
                        {t("articles.fields.community_event")}:
                      </span>{" "}
                      {article.communityEventTitle}
                    </li>
                  ) : null}
                </ul>
              </section>
            ) : null}

            <section className="rounded-2xl border border-border/70 bg-muted/15 p-4 text-sm text-muted-foreground">
              <p>
                {t("articles.fields.created_at")}:{" "}
                <span className="font-medium text-foreground">
                  {formatDate(article.createdAt)}
                </span>
              </p>
              {article.updatedAt ? (
                <p className="mt-1">
                  {t("articles.workspace.updated_at")}:{" "}
                  <span className="font-medium text-foreground">
                    {formatDate(article.updatedAt)}
                  </span>
                </p>
              ) : null}
            </section>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
