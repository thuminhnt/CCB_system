import { useState } from "react";
import { AdminCrudDialogs, AdminListPageShell } from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  articlesImportConfig,
} from "@/features/admin/_shared/import";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { ArticleFormFields } from "@/features/admin/articles/ArticleFormFields";
import { ARTICLE_STATUSES } from "@/features/admin/articles/article.types";
import { articleStatusLabel } from "@/features/admin/articles/articlesPage.utils";
import { useArticlesColumns } from "@/features/admin/articles/useArticlesColumns";
import { useArticlesList } from "@/features/admin/articles/useArticlesList";
import { useArticlesPageCrud } from "@/features/admin/articles/useArticlesPageCrud";
import { useCommunityEventsOptions } from "@/features/admin/community-events/useCommunityEventsOptions";
import { useHistoricalEventsOptions } from "@/features/admin/historical-events/useHistoricalEventsOptions";
import { useI18n } from "@/i18n/I18nProvider";

export function ArticlesPage() {
  const { t } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const list = useArticlesList();
  const historicalEvents = useHistoricalEventsOptions();
  const communityEvents = useCommunityEventsOptions();
  const { crud, tags, handlePublish, handleUnpublish } = useArticlesPageCrud(list.refresh);

  const columns = useArticlesColumns({
    onEdit: crud.openEdit,
    onDelete: crud.setDeleteTarget,
    onPublish: handlePublish,
    onUnpublish: handleUnpublish,
  });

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
      columns={columns}
      emptyTitle={t("articles.empty_title")}
      emptyDescription={t("articles.empty_description")}
      filterOptions={ARTICLE_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={3}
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
    </>
  );
}
