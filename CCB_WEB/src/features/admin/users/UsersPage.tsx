import { FileSpreadsheetIcon } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import { UserAccountCardList } from "@/features/admin/users/UserAccountCardList";
import { VeteranCardList } from "@/features/admin/users/VeteranCardList";
import { UserDetailDialog } from "@/features/admin/users/UserDetailDialog";
import { UserCreateForm, UserEditForm } from "@/features/admin/users/UserFormFields";
import { VeteranImportDialog } from "@/features/admin/users/VeteranImportDialog";
import { roleLabel, useUsersPage } from "@/features/admin/users/useUsersPage";
import { VeteranProfileDialog } from "@/features/admin/veterans/VeteranProfileDialog";
import { ServiceHistoryDialog } from "@/features/admin/veterans/ServiceHistoryDialog";
import { SegmentToggle } from "@/shared/ui";
import { Button } from "@/ui/button";

export function UsersPage() {
  const page = useUsersPage();

  const tabToggle = (
    <SegmentToggle
      value={page.tab}
      onChange={page.setTab}
      options={[
        { value: "accounts", label: page.t("users.tabs.accounts") },
        { value: "veterans", label: page.t("users.tabs.veterans") },
      ]}
    />
  );

  const importButton = (
    <Button type="button" variant="outline" onClick={() => page.setImportOpen(true)}>
      <FileSpreadsheetIcon data-icon="inline-start" />
      {page.t("users.import.button")}
    </Button>
  );

  return (
    <>
      {page.tab === "accounts" ? (
        <AdminListPageShell
          title={page.t("users.page_title")}
          description={page.t("users.page_description")}
          onCreate={page.createCrud.openCreate}
          createLabel={page.t("users.create_button")}
          headerActions={importButton}
          searchPlaceholder={page.t("users.search_placeholder")}
          list={page.accountsList}
          renderList={({ data, emptyTitle, emptyDescription }) => (
            <UserAccountCardList
              t={page.t}
              data={data}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              formatDate={page.formatDate}
              onView={page.setViewUser}
              onEdit={page.editCrud.openEdit}
              onVeteranProfile={page.setVeteranProfileUserId}
              onServiceHistory={page.openServiceHistory}
              onToggleStatus={page.toggleStatus}
            />
          )}
          emptyTitle={page.t("users.empty_title")}
          emptyDescription={page.t("users.empty_description")}
          statusFilterLabel={page.t("users.filters.status")}
          filterOptions={[
            { value: "active", label: page.t("users.status.active") },
            { value: "inactive", label: page.t("users.status.inactive") },
          ]}
          roleFilterLabel={page.t("users.filters.role")}
          roleFilterOptions={page.roleOptions.map((role) => ({
            value: role.name,
            label: roleLabel(page.t, role.name),
          }))}
          toolbarInlineExtra={tabToggle}
        >
          <AdminCrudDialogs
            crud={page.createCrud}
            createTitle={page.t("users.create_title")}
            editTitle={page.t("users.create_title")}
            createDescription={page.t("users.create_hint")}
            renderForm={(idPrefix) => (
              <UserCreateForm
                idPrefix={idPrefix}
                crud={page.createCrud}
                roleOptions={page.roleOptions}
              />
            )}
            formIdPrefix={{ create: "create-user", edit: "create-user" }}
            showEdit={false}
            showDelete={false}
          />

          <AdminCrudDialogs
            crud={page.editCrud}
            editTitle={page.t("users.edit_title")}
            editDescription={page.t("users.edit_hint")}
            renderForm={() => (
              <UserEditForm
                crud={page.editCrud}
                roleOptions={page.roleOptions}
                avatarUploading={page.avatarUploading}
                onAvatarUpload={page.handleAvatarUpload}
              />
            )}
            formIdPrefix={{ create: "edit-user", edit: "edit-user" }}
            showCreate={false}
            showDelete={false}
            contentClassName="sm:max-w-lg"
          />

          <UserDetailDialog
            user={page.viewUser}
            onClose={() => page.setViewUser(null)}
            formatDate={page.formatDate}
          />
        </AdminListPageShell>
      ) : (
        <AdminListPageShell
          title={page.t("users.page_title")}
          description={page.t("users.page_description")}
          searchPlaceholder={page.t("veterans.search_placeholder")}
          list={page.veteransList}
          renderList={({ data, emptyTitle, emptyDescription }) => (
            <VeteranCardList
              t={page.t}
              data={data}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              formatDate={page.formatDate}
              onProfile={page.openVeteranProfile}
              onServiceHistory={(veteran) =>
                page.setServiceHistory({
                  veteranId: veteran.id,
                  veteranName: veteran.fullName,
                })
              }
            />
          )}
          emptyTitle={page.t("veterans.empty_title")}
          emptyDescription={page.t("veterans.empty_description")}
          statusFilterLabel={page.t("veterans.filters.status")}
          filterOptions={[
            { value: "active", label: page.t("veterans.status.active") },
            { value: "deceased", label: page.t("veterans.status.deceased") },
            { value: "unknown", label: page.t("veterans.status.unknown") },
          ]}
          toolbarInlineExtra={tabToggle}
        />
      )}

      <VeteranProfileDialog
        open={!!page.veteranProfileUserId || !!page.veteranProfileId}
        onOpenChange={(open) => !open && page.closeVeteranProfile()}
        userId={page.veteranProfileUserId}
        veteranId={page.veteranProfileId}
        onSaved={page.refreshAfterVeteranSave}
      />

      <ServiceHistoryDialog
        open={!!page.serviceHistory}
        onOpenChange={(open) => !open && page.setServiceHistory(null)}
        veteranId={page.serviceHistory?.veteranId ?? null}
        veteranName={page.serviceHistory?.veteranName ?? ""}
      />

      <VeteranImportDialog
        open={page.importOpen}
        onOpenChange={page.setImportOpen}
        onImported={page.accountsList.refresh}
      />
    </>
  );
}
