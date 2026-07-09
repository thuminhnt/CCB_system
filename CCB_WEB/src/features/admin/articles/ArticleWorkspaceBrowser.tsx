import { useMemo } from "react";
import { StarIcon } from "lucide-react";
import type { Article } from "@/features/admin/articles/article.types";
import { ARTICLE_STATUSES } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { AdminCardBulkCheckbox } from "@/features/admin/_shared/crud/AdminCardBulkCheckbox";
import { Badge } from "@/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ScrollArea } from "@/shared/ui";
import { cn } from "@/lib/utils";

export type ArticleScope = "all" | "draft" | "scheduled" | "published" | "featured";

type ArticleWorkspaceBrowserProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  articles: Article[];
  scope: ArticleScope;
  selectedArticleId: string;
  onSelectArticle: (id: string) => void;
  formatDate: (iso: string) => string;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
};

function articleSortTimestamp(article: Article): number {
  const iso = article.publishedAt ?? article.createdAt;
  return new Date(iso).getTime();
}

function sortArticlesNewestFirst(items: Article[]): Article[] {
  return [...items].sort(
    (a, b) => articleSortTimestamp(b) - articleSortTimestamp(a)
  );
}

type BrowserSection = {
  id: string;
  label: string;
  items: Article[];
};

function ArticleBrowserItem({
  t,
  article,
  active,
  formatDate,
  onSelect,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: {
  t: ArticleWorkspaceBrowserProps["t"];
  article: Article;
  active: boolean;
  formatDate: ArticleWorkspaceBrowserProps["formatDate"];
  onSelect: () => void;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  bulkAriaLabel?: string;
}) {
  const canSelect = selectedIds != null && onToggleRow != null;
  const dateIso = article.publishedAt ?? article.createdAt;

  return (
    <div
      className={cn(
        "flex w-full items-start gap-2 rounded-2xl border px-3 py-3 transition-colors",
        active
          ? "border-primary/40 bg-primary/10 shadow-sm"
          : "border-border/60 bg-background hover:bg-muted/40"
      )}
    >
      {canSelect ? (
        <AdminCardBulkCheckbox
          id={article.id}
          checked={selectedIds.has(article.id)}
          onToggle={onToggleRow}
          ariaLabel={bulkAriaLabel ?? t("admin.bulk.select_row")}
        />
      ) : null}
      <button
        type="button"
        onClick={onSelect}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex w-full items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-semibold text-foreground">
            {article.title}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            {article.isFeatured ? (
              <StarIcon className="size-3.5 fill-primary text-primary" aria-hidden />
            ) : null}
            <Badge
              variant={article.status === "published" ? "default" : "secondary"}
              className="rounded-full text-[0.6875rem]"
            >
              {articleStatusLabel(t, article.status)}
            </Badge>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{formatDate(dateIso)}</p>
      </button>
    </div>
  );
}

export function ArticleWorkspaceBrowser({
  t,
  articles,
  scope,
  selectedArticleId,
  onSelectArticle,
  formatDate,
  selectedIds,
  onToggleRow,
  bulkAriaLabel,
}: ArticleWorkspaceBrowserProps) {
  const sections = useMemo((): BrowserSection[] => {
    if (scope !== "all") {
      return [
        {
          id: scope,
          label:
            scope === "featured"
              ? t("articles.workspace.scope_featured")
              : articleStatusLabel(t, scope),
          items: sortArticlesNewestFirst(articles),
        },
      ];
    }

    return ARTICLE_STATUSES.map((status) => ({
      id: status,
      label: articleStatusLabel(t, status),
      items: sortArticlesNewestFirst(
        articles.filter((article) => article.status === status)
      ),
    })).filter((section) => section.items.length > 0);
  }, [articles, scope, t]);

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections]
  );

  return (
    <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="border-b bg-muted/20 pb-3">
        <CardTitle className="text-base">{t("articles.workspace.browser_title")}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {t("articles.workspace.browser_description")}
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea orientation="vertical" className="max-h-[760px]">
          <div className="space-y-4 p-3">
            {flatItems.length === 0 ? (
              <p className="px-1 text-sm text-muted-foreground">
                {t("articles.workspace.browser_empty")}
              </p>
            ) : scope === "all" ? (
              sections.map((section) => (
                <section key={section.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                      {section.label}
                    </p>
                    <Badge variant="outline" className="rounded-full text-[0.6875rem]">
                      {section.items.length}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {section.items.map((article) => (
                      <ArticleBrowserItem
                        key={article.id}
                        t={t}
                        article={article}
                        active={article.id === selectedArticleId}
                        formatDate={formatDate}
                        onSelect={() => onSelectArticle(article.id)}
                        selectedIds={selectedIds}
                        onToggleRow={onToggleRow}
                        bulkAriaLabel={bulkAriaLabel}
                      />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <div className="space-y-2">
                {flatItems.map((article) => (
                  <ArticleBrowserItem
                    key={article.id}
                    t={t}
                    article={article}
                    active={article.id === selectedArticleId}
                    formatDate={formatDate}
                    onSelect={() => onSelectArticle(article.id)}
                    selectedIds={selectedIds}
                    onToggleRow={onToggleRow}
                    bulkAriaLabel={bulkAriaLabel}
                  />
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
