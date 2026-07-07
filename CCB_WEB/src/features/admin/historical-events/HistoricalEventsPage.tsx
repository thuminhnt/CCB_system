import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  useBulkSelection,
  useListStatusFromUrl,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  historicalEventsImportConfig,
} from "@/features/admin/_shared/import";
import { HistoricalEventCardList } from "@/features/admin/historical-events/HistoricalEventCardList";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { HistoricalEventFormFields } from "@/features/admin/historical-events/HistoricalEventFormFields";
import { HISTORICAL_EVENT_STATUSES } from "@/features/admin/historical-events/historicalEvent.types";
import {
  deleteHistoricalEvent,
  publishHistoricalEvent,
} from "@/features/admin/historical-events/historicalEventsService";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { useHistoricalEventsList } from "@/features/admin/historical-events/useHistoricalEventsList";
import { useHistoricalEventsPageCrud } from "@/features/admin/historical-events/useHistoricalEventsPageCrud";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function HistoricalEventsPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const navigate = useNavigate();
  const list = useHistoricalEventsList();
  const bulk = useBulkSelection();
  useListStatusFromUrl(list, HISTORICAL_EVENT_STATUSES);
  const { crud, periods, regions, tags, handlePublish, handleUnpublish } = useHistoricalEventsPageCrud(
    list.refresh
  );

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
      await Promise.all(targets.map((row) => publishHistoricalEvent(row.id)));
      appToast.success(t("admin.bulk.publish_success", { count: targets.length }));
      bulk.clear();
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "historical_events.publish_failed"));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    try {
      await Promise.all(selectedRows.map((row) => deleteHistoricalEvent(row.id)));
      appToast.success(t("admin.bulk.delete_success", { count: selectedRows.length }));
      bulk.clear();
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "historical_events.delete_failed"));
    }
  };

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
      renderList={({ data, emptyTitle, emptyDescription }) => (
        <HistoricalEventCardList
          t={t}
          data={data}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          formatDate={formatDate}
          onEdit={crud.openEdit}
          onDelete={crud.setDeleteTarget}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
          onFigures={(eventId) =>
            navigate(`/admin/historical-figures?eventId=${eventId}`)
          }
          selectedIds={bulk.selectedIds}
          onToggleRow={bulk.toggleRow}
          bulkAriaLabel={t("admin.bulk.select_row")}
        />
      )}
      emptyTitle={t("historical_events.empty_title")}
      emptyDescription={t("historical_events.empty_description")}
      filterOptions={HISTORICAL_EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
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
