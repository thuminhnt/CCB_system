import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { HistoricalFiguresEventFilter } from "@/features/admin/historical-figures/HistoricalFiguresEventFilter";
import { HistoricalFiguresFormFields } from "@/features/admin/historical-figures/HistoricalFiguresFormFields";
import { useHistoricalFiguresPage } from "@/features/admin/historical-figures/useHistoricalFiguresPage";

export function HistoricalFiguresPage() {
  const page = useHistoricalFiguresPage();

  const renderForm = (idPrefix: string) => (
    <HistoricalFiguresFormFields
      idPrefix={idPrefix}
      t={page.t}
      form={page.crud.form}
      fieldErrors={page.crud.fieldErrors}
      patchForm={page.crud.patchForm}
      veterans={page.veterans}
    />
  );

  return (
    <AdminListPageShell
      title={page.t("historical_figures.page_title")}
      description={page.t("historical_figures.page_description")}
      onCreate={page.canCreate ? page.openCreate : undefined}
      createLabel={page.t("historical_figures.create_button")}
      searchPlaceholder={page.t("historical_figures.search_placeholder")}
      list={page.list}
      columns={page.columns}
      emptyTitle={page.t("historical_figures.empty_title")}
      emptyDescription={page.t("historical_figures.empty_description")}
      toolbarInlineExtra={
        <HistoricalFiguresEventFilter
          eventFilterId={page.eventFilterId}
          onEventFilterChange={page.setEventFilterId}
          events={page.events}
          filterLabel={page.t("historical_figures.filter_event")}
          allEventsLabel={page.t("historical_figures.all_events")}
        />
      }
      loadingColumns={page.showEventColumn ? 4 : 3}
    >
      <AdminCrudDialogs<HistoricalFigure>
        crud={page.crud}
        createTitle={page.t("historical_figures.create_title")}
        editTitle={page.t("historical_figures.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-figure", edit: "edit-figure" }}
        deleteDescription={(row) =>
          page.t("historical_figures.delete_description", { name: row.name })
        }
      />
    </AdminListPageShell>
  );
}
