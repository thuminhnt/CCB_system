import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  EmptyState,
  useBulkSelection,
  useListStatusFromUrl,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  articlesImportConfig,
} from "@/features/admin/_shared/import";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { ArticleFormFields } from "@/features/admin/articles/ArticleFormFields";
import {
  ArticleWorkspaceBrowser,
  type ArticleScope,
} from "@/features/admin/articles/ArticleWorkspaceBrowser";
import { ArticleWorkspaceDetail } from "@/features/admin/articles/ArticleWorkspaceDetail";
import { ARTICLE_STATUSES } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { useArticlesList } from "@/features/admin/articles/useArticlesList";
import { useArticleScopeCounts } from "@/features/admin/articles/useArticleScopeCounts";
import { ArticleScheduleDialog } from "@/features/admin/articles/ArticleScheduleDialog";
import { useArticlesPageCrud } from "@/features/admin/articles/useArticlesPageCrud";
import { deleteArticle, publishArticle } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { useCommunityEventsOptions } from "@/features/admin/community-events/useCommunityEventsOptions";
import { useHistoricalEventsOptions } from "@/features/admin/historical-events/useHistoricalEventsOptions";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Badge } from "@/ui/badge";
import { cn } from "@/lib/utils";

function scopeFromStatusFilter(statusFilter: string): ArticleScope {
  if (statusFilter === "all") return "all";
  if (
    statusFilter === "draft" ||
    statusFilter === "scheduled" ||
    statusFilter === "published"
  ) {
    return statusFilter;
  }
  return "all";
}

export function ArticlesPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<Article | null>(null);
  const [scope, setScope] = useState<ArticleScope>("all");
  const [selectedArticleId, setSelectedArticleId] = useState("");
  const list = useArticlesList();
  const scopeCounts = useArticleScopeCounts();
  const bulk = useBulkSelection();
  useListStatusFromUrl(list, ARTICLE_STATUSES);
  const historicalEvents = useHistoricalEventsOptions();
  const communityEvents = useCommunityEventsOptions();

  const refreshPage = useCallback(async () => {
    await list.refresh();
    await scopeCounts.refresh();
  }, [list.refresh, scopeCounts.refresh]);

  const { crud, tags, handlePublish, handleUnpublish } = useArticlesPageCrud(refreshPage);

  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  useEffect(() => {
    if (scope === "featured") return;
    const nextScope = scopeFromStatusFilter(list.query.statusFilter);
    if (nextScope !== scope) {
      setScope(nextScope);
    }
  }, [list.query.statusFilter, scope]);

  const filteredArticles = useMemo(() => {
    if (scope === "featured") {
      return list.data.data.filter((article) => article.isFeatured);
    }
    return list.data.data;
  }, [list.data.data, scope]);

  useEffect(() => {
    if (filteredArticles.length === 0) {
      if (selectedArticleId) setSelectedArticleId("");
      return;
    }
    if (!filteredArticles.some((article) => article.id === selectedArticleId)) {
      setSelectedArticleId(filteredArticles[0].id);
    }
  }, [filteredArticles, selectedArticleId]);

  const selectedArticle =
    filteredArticles.find((article) => article.id === selectedArticleId) ?? null;

  const selectedRows = filteredArticles.filter((row) => bulk.selectedIds.has(row.id));

  const handleScopeChange = (nextScope: ArticleScope) => {
    setScope(nextScope);
    if (nextScope === "featured") {
      list.setStatusFilter("published");
      return;
    }
    if (nextScope === "all") {
      list.setStatusFilter("all");
      return;
    }
    list.setStatusFilter(nextScope);
  };

  const scopeCards = useMemo(() => {
    const { counts } = scopeCounts;

    return [
      {
        value: "all" as ArticleScope,
        label: t("articles.workspace.scope_all"),
        count: counts.all,
        hint: t("articles.workspace.scope_all_hint"),
      },
      {
        value: "draft" as ArticleScope,
        label: articleStatusLabel(t, "draft"),
        count: counts.draft,
        hint: t("articles.workspace.scope_draft_hint"),
      },
      {
        value: "scheduled" as ArticleScope,
        label: articleStatusLabel(t, "scheduled"),
        count: counts.scheduled,
        hint: t("articles.workspace.scope_scheduled_hint"),
      },
      {
        value: "published" as ArticleScope,
        label: articleStatusLabel(t, "published"),
        count: counts.published,
        hint: t("articles.workspace.scope_published_hint"),
      },
      {
        value: "featured" as ArticleScope,
        label: t("articles.workspace.scope_featured"),
        count: counts.featured,
        hint: t("articles.workspace.scope_featured_hint"),
      },
    ];
  }, [scopeCounts, t]);

  const activeScopeHint =
    scope === "featured"
      ? t("articles.workspace.scope_featured_hint")
      : scope === "draft"
        ? t("articles.workspace.scope_draft_hint")
        : scope === "scheduled"
          ? t("articles.workspace.scope_scheduled_hint")
          : scope === "published"
            ? t("articles.workspace.scope_published_hint")
            : t("articles.workspace.scope_all_hint");

  const handleBulkPublish = async () => {
    const targets = selectedRows.filter((row) => row.status !== "published");
    if (targets.length === 0) {
      appToast.error(t("admin.bulk.nothing_to_publish"));
      return;
    }
    try {
      await Promise.all(targets.map((row) => publishArticle(row.id)));
      appToast.success(t("admin.bulk.publish_success", { count: targets.length }));
      bulk.clear();
      await refreshPage();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "articles.publish_failed"));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    try {
      await Promise.all(selectedRows.map((row) => deleteArticle(row.id)));
      appToast.success(t("admin.bulk.delete_success", { count: selectedRows.length }));
      bulk.clear();
      await refreshPage();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "articles.delete_failed"));
    }
  };

  const scopeToolbar = (
    <div className="space-y-3">
      <p className="text-xs font-medium tracking-wide text-muted-foreground">{activeScopeHint}</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {scopeCards.map((item) => {
          const active = scope === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => handleScopeChange(item.value)}
              className={cn(
                "flex min-h-28 flex-col justify-between rounded-2xl border px-4 py-3 text-left transition-colors",
                active
                  ? "border-primary/45 bg-primary/10 shadow-sm"
                  : item.value === "featured" && item.count > 0
                    ? "border-dashed border-primary/35 bg-primary/5 hover:bg-primary/10"
                    : "border-border/70 bg-card hover:bg-muted/30"
              )}
              aria-pressed={active}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <Badge variant={active ? "default" : "secondary"} className="rounded-full">
                    {item.count}
                  </Badge>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{item.hint}</p>
              </div>
              <p className="pt-3 text-2xl font-semibold tabular-nums text-foreground">
                {item.count}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <AdminListPageShell
        title={t("articles.page_title")}
        description={t("articles.page_description")}
        onCreate={crud.openCreate}
        createLabel={t("articles.create_button")}
        headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
        searchPlaceholder={t("articles.search_placeholder")}
        list={list}
        toolbarExtra={scopeToolbar}
        renderList={({ emptyTitle, emptyDescription }) => {
          if (filteredArticles.length === 0) {
            return <EmptyState title={emptyTitle} description={emptyDescription} />;
          }

          return (
            <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
              <ArticleWorkspaceBrowser
                t={t}
                articles={filteredArticles}
                scope={scope}
                selectedArticleId={selectedArticleId}
                onSelectArticle={setSelectedArticleId}
                formatDate={formatDate}
                selectedIds={bulk.selectedIds}
                onToggleRow={bulk.toggleRow}
                bulkAriaLabel={t("admin.bulk.select_row")}
              />
              <ArticleWorkspaceDetail
                t={t}
                article={selectedArticle}
                formatDate={formatDate}
                onEdit={crud.openEdit}
                onDelete={crud.setDeleteTarget}
                onPublish={handlePublish}
                onUnpublish={handleUnpublish}
                onSchedule={setScheduleTarget}
              />
            </div>
          );
        }}
        emptyTitle={t("articles.empty_title")}
        emptyDescription={t("articles.empty_description")}
        loadingColumns={4}
        bulkActions={[
          {
            id: "publish",
            label: t("admin.bulk.publish"),
            onClick: () => void handleBulkPublish(),
          },
          {
            id: "delete",
            label: t("admin.bulk.delete"),
            variant: "destructive",
            onClick: () => void handleBulkDelete(),
          },
        ]}
        selectedCount={bulk.selectedCount}
        onClearSelection={bulk.clear}
        selectedIds={bulk.selectedIds}
        onToggleRow={bulk.toggleRow}
        onToggleAll={bulk.toggleAll}
      >
        <AdminCrudDialogs
          crud={crud}
          createTitle={t("articles.create_title")}
          editTitle={t("articles.edit_title")}
          renderForm={(idPrefix) => (
            <>
              <ArticleFormFields
                idPrefix={idPrefix}
                crud={crud}
                historicalEvents={historicalEvents}
                communityEvents={communityEvents}
                tags={tags}
                entityId={idPrefix.startsWith("edit") ? crud.editingId : null}
              />
              {idPrefix.startsWith("edit") && crud.editingId ? (
                <EntityFormExtensions
                  entityId={crud.editingId}
                  entityType="article"
                  relatedKind="article"
                />
              ) : null}
            </>
          )}
          formIdPrefix={{ create: "create-article", edit: "edit-article" }}
          deleteDescription={(row) =>
            t("articles.delete_description", { name: row.title })
          }
          contentClassName="sm:max-w-2xl"
        />
      </AdminListPageShell>
      <AdminImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={refreshPage}
        {...articlesImportConfig}
      />
      <ArticleScheduleDialog
        article={scheduleTarget}
        onOpenChange={(open) => !open && setScheduleTarget(null)}
        onScheduled={refreshPage}
      />
    </>
  );
}
