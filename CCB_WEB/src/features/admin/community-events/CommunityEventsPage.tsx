import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminCrudDialogs, AdminListPageShell, useListStatusFromUrl } from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  communityEventsImportConfig,
} from "@/features/admin/_shared/import";
import { CommunityEventCardList } from "@/features/admin/community-events/CommunityEventCardList";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { CommunityEventFormFields } from "@/features/admin/community-events/CommunityEventFormFields";
import { EVENT_STATUSES } from "@/features/admin/community-events/communityEvent.types";
import { communityEventStatusLabel } from "@/features/admin/community-events/communityEventsPage.utils";
import { useCommunityEventsList } from "@/features/admin/community-events/useCommunityEventsList";
import { useCommunityEventsPageCrud } from "@/features/admin/community-events/useCommunityEventsPageCrud";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleDateTime } from "@/lib/formatLocaleDate";

export function CommunityEventsPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const navigate = useNavigate();
  const list = useCommunityEventsList();
  useListStatusFromUrl(list, EVENT_STATUSES);
  const { crud, regions, openCreate } = useCommunityEventsPageCrud(list.refresh);

  const formatEventDate = useCallback(
    (iso: string) => formatLocaleDateTime(iso, locale),
    [locale]
  );

  const formatCreatedAt = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  const statusLabel = (status: string) => communityEventStatusLabel(t, status);

  return (
    <>
    <AdminListPageShell
      title={t("community_events.page_title")}
      description={t("community_events.page_description")}
      onCreate={openCreate}
      createLabel={t("community_events.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("community_events.search_placeholder")}
      list={list}
      renderList={({ data, emptyTitle, emptyDescription }) => (
        <CommunityEventCardList
          t={t}
          data={data}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          formatEventDate={formatEventDate}
          formatCreatedAt={formatCreatedAt}
          onEdit={crud.openEdit}
          onDelete={crud.setDeleteTarget}
          onRegistrations={(eventId) =>
            navigate(`/admin/event-registrations?eventId=${eventId}`)
          }
        />
      )}
      emptyTitle={t("community_events.empty_title")}
      emptyDescription={t("community_events.empty_description")}
      filterOptions={EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={5}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("community_events.create_title")}
        editTitle={t("community_events.edit_title")}
        renderForm={(idPrefix) => (
          <>
            <CommunityEventFormFields
              idPrefix={idPrefix}
              crud={crud}
              regions={regions}
              showStatus={idPrefix.startsWith("edit")}
            />
            {idPrefix.startsWith("edit") && crud.editingId ? (
              <EntityFormExtensions
                entityId={crud.editingId}
                entityType="community_event"
              />
            ) : null}
          </>
        )}
        formIdPrefix={{ create: "create-event", edit: "edit-event" }}
        deleteDescription={(row) =>
          t("community_events.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...communityEventsImportConfig}
    />
    </>
  );
}
