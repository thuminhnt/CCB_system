import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminCrudDialogs, AdminListPageShell } from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  historicalEventsImportConfig,
} from "@/features/admin/_shared/import";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { HistoricalEventFormFields } from "@/features/admin/historical-events/HistoricalEventFormFields";
import { HISTORICAL_EVENT_STATUSES } from "@/features/admin/historical-events/historicalEvent.types";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { useHistoricalEventsColumns } from "@/features/admin/historical-events/useHistoricalEventsColumns";
import { useHistoricalEventsList } from "@/features/admin/historical-events/useHistoricalEventsList";
import { useHistoricalEventsPageCrud } from "@/features/admin/historical-events/useHistoricalEventsPageCrud";
import { useI18n } from "@/i18n/I18nProvider";

export function HistoricalEventsPage() {
  const { t } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const navigate = useNavigate();
  const list = useHistoricalEventsList();
  const { crud, periods, regions, tags, handlePublish } = useHistoricalEventsPageCrud(
    list.refresh
  );

  const columns = useHistoricalEventsColumns({
    onEdit: crud.openEdit,
    onDelete: crud.setDeleteTarget,
    onPublish: handlePublish,
    onFigures: (eventId) =>
      navigate(`/admin/historical-figures?eventId=${eventId}`),
  });

  const statusLabel = (status: string) => historicalEventStatusLabel(t, status);

  return (
    <>
    <AdminListPageShell
      title={t("historical_events.page_title")}
      description={t("historical_events.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("historical_events.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("historical_events.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("historical_events.empty_title")}
      emptyDescription={t("historical_events.empty_description")}
      filterOptions={HISTORICAL_EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={4}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("historical_events.create_title")}
        editTitle={t("historical_events.edit_title")}
        renderForm={(idPrefix) => (
          <>
            <HistoricalEventFormFields
              idPrefix={idPrefix}
              crud={crud}
              periods={periods}
              regions={regions}
              tags={tags}
              entityId={idPrefix.startsWith("edit") ? crud.editingId : null}
            />
            {idPrefix.startsWith("edit") && crud.editingId ? (
              <EntityFormExtensions
                entityId={crud.editingId}
                entityType="historical_event"
                relatedKind="historical_event"
              />
            ) : null}
          </>
        )}
        formIdPrefix={{ create: "create-he", edit: "edit-he" }}
        deleteDescription={(row) =>
          t("historical_events.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...historicalEventsImportConfig}
    />
    </>
  );
}
