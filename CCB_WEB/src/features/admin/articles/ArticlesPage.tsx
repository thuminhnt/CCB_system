import { useCallback, useState } from "react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  useBulkSelection,
  useListStatusFromUrl,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  articlesImportConfig,
} from "@/features/admin/_shared/import";
import { ArticleCardList } from "@/features/admin/articles/ArticleCardList";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { ArticleFormFields } from "@/features/admin/articles/ArticleFormFields";
import { ARTICLE_STATUSES } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { useArticlesList } from "@/features/admin/articles/useArticlesList";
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

export function ArticlesPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<Article | null>(null);
  const list = useArticlesList();
  const bulk = useBulkSelection();
  useListStatusFromUrl(list, ARTICLE_STATUSES);
  const historicalEvents = useHistoricalEventsOptions();
  const communityEvents = useCommunityEventsOptions();
  const { crud, tags, handlePublish, handleUnpublish } = useArticlesPageCrud(list.refresh);

  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  const selectedRows = list.data.data.filter((row) => bulk.selectedIds.has(row.id));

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
      await list.refresh();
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
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "articles.delete_failed"));
    }
  };

  const statusLabel = (status: string) => articleStatusLabel(t, status);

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
      renderList={({ data, emptyTitle, emptyDescription }) => (
        <ArticleCardList
          t={t}
          data={data}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          formatDate={formatDate}
          onEdit={crud.openEdit}
          onDelete={crud.setDeleteTarget}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
          onSchedule={setScheduleTarget}
          selectedIds={bulk.selectedIds}
          onToggleRow={bulk.toggleRow}
          bulkAriaLabel={t("admin.bulk.select_row")}
        />
      )}
      emptyTitle={t("articles.empty_title")}
      emptyDescription={t("articles.empty_description")}
      filterOptions={ARTICLE_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={3}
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
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...articlesImportConfig}
    />
    <ArticleScheduleDialog
      article={scheduleTarget}
      onOpenChange={(open) => !open && setScheduleTarget(null)}
      onScheduled={list.refresh}
    />
    </>
  );
}
