import { AdminCrudDialogs, AdminListPageShell } from "@/features/admin/_shared/crud";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { CommunityAppealFormFields } from "@/features/admin/community-appeals/CommunityAppealFormFields";
import { COMMUNITY_APPEAL_STATUSES } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealStatusLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { useCommunityAppealsColumns } from "@/features/admin/community-appeals/useCommunityAppealsColumns";
import { useCommunityAppealsList } from "@/features/admin/community-appeals/useCommunityAppealsList";
import { useCommunityAppealsPageCrud } from "@/features/admin/community-appeals/useCommunityAppealsPageCrud";
import { useI18n } from "@/i18n/I18nProvider";

export function CommunityAppealsPage() {
  const { t } = useI18n();
  const list = useCommunityAppealsList();
  const { crud, handlePublish, handleUnpublish } = useCommunityAppealsPageCrud(list.refresh);

  const columns = useCommunityAppealsColumns({
    onEdit: crud.openEdit,
    onDelete: crud.setDeleteTarget,
    onPublish: handlePublish,
    onUnpublish: handleUnpublish,
  });

  const statusLabel = (status: string) => communityAppealStatusLabel(t, status);

  return (
    <AdminListPageShell
      title={t("community_appeals.page_title")}
      description={t("community_appeals.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("community_appeals.create_button")}
      searchPlaceholder={t("community_appeals.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("community_appeals.empty_title")}
      emptyDescription={t("community_appeals.empty_description")}
      filterOptions={COMMUNITY_APPEAL_STATUSES.filter((s) => s !== "archived").map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={6}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("community_appeals.create_title")}
        editTitle={t("community_appeals.edit_title")}
        renderForm={(idPrefix) => (
          <>
            <CommunityAppealFormFields
              idPrefix={idPrefix}
              crud={crud}
              entityId={idPrefix.startsWith("edit") ? crud.editingId : undefined}
            />
            {idPrefix.startsWith("edit") && crud.editingId ? (
              <EntityFormExtensions
                entityId={crud.editingId}
                entityType="community_appeal"
              />
            ) : null}
          </>
        )}
        formIdPrefix={{ create: "create-appeal", edit: "edit-appeal" }}
        deleteDescription={(row) =>
          t("community_appeals.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
  );
}
