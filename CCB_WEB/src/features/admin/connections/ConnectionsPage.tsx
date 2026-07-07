import { AdminListPageShell } from "@/features/admin/_shared/crud";
import { ConnectionsCardList } from "@/features/admin/connections/ConnectionsCardList";
import { useConnectionsPage } from "@/features/admin/connections/useConnectionsPage";

export function ConnectionsPage() {
  const page = useConnectionsPage();

  return (
    <AdminListPageShell
      title={page.t("connections.page_title")}
      description={page.t("connections.page_description")}
      searchPlaceholder={page.t("connections.search_placeholder")}
      list={page.list}
      emptyTitle={page.t("connections.empty_title")}
      emptyDescription={page.t("connections.empty_description")}
      filterOptions={page.filterOptions}
      statusFilterLabel={page.t("connections.filter_status")}
      loadingColumns={4}
      renderList={({ data, emptyTitle, emptyDescription }) => (
        <ConnectionsCardList
          t={page.t}
          data={data}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          formatDate={page.formatDate}
        />
      )}
    />
  );
}
