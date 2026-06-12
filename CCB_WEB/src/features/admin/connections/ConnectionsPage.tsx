import { AdminCrudDialogs, AdminListPageShell } from "@/features/admin/_shared/crud";
import { ConnectionsCreateFormFields } from "@/features/admin/connections/ConnectionsCreateFormFields";
import { ConnectionsStatusFormFields } from "@/features/admin/connections/ConnectionsStatusFormFields";
import { useConnectionsPage } from "@/features/admin/connections/useConnectionsPage";

export function ConnectionsPage() {
  const page = useConnectionsPage();

  return (
    <AdminListPageShell
      title={page.t("connections.page_title")}
      description={page.t("connections.page_description")}
      onCreate={page.createCrud.openCreate}
      createLabel={page.t("connections.create.button")}
      searchPlaceholder={page.t("connections.search_placeholder")}
      list={page.list}
      columns={page.columns}
      emptyTitle={page.t("connections.empty_title")}
      emptyDescription={page.t("connections.empty_description")}
      filterOptions={page.filterOptions}
      statusFilterLabel={page.t("connections.filter_status")}
      loadingColumns={6}
    >
      <AdminCrudDialogs
        crud={page.crud}
        editTitle={page.t("connections.edit_title")}
        renderForm={(idPrefix) => (
          <ConnectionsStatusFormFields
            t={page.t}
            crud={page.crud}
            connectionTypeLabel={page.connectionTypeLabel}
            connectionStatusLabel={page.connectionStatusLabel}
            idPrefix={idPrefix}
          />
        )}
        formIdPrefix={{ create: "create-connection", edit: "edit-connection" }}
        showCreate={false}
        showDelete
        deleteDescription={(row) =>
          page.t("connections.delete_description", {
            name: `${row.veteran1Name} — ${row.veteran2Name}`,
          })
        }
      />
      <AdminCrudDialogs
        crud={page.createCrud}
        createTitle={page.t("connections.create.title")}
        editTitle={page.t("connections.create.title")}
        renderForm={(idPrefix) => (
          <ConnectionsCreateFormFields
            t={page.t}
            veterans={page.veterans}
            createCrud={page.createCrud}
            connectionTypeLabel={page.connectionTypeLabel}
            idPrefix={idPrefix}
          />
        )}
        formIdPrefix={{ create: "create-connection-new", edit: "create-connection-new" }}
        showEdit={false}
        showDelete={false}
      />
    </AdminListPageShell>
  );
}
