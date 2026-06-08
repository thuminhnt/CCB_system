import { useCallback, useState } from "react";
import { FileSpreadsheetIcon } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
} from "@/features/admin/_shared/crud";
import { UserDetailDialog } from "@/features/admin/users/UserDetailDialog";
import { UserCreateForm, UserEditForm } from "@/features/admin/users/UserFormFields";
import type { User } from "@/features/admin/users/user.types";
import { VeteranImportDialog } from "@/features/admin/users/VeteranImportDialog";
import { useUsersColumns } from "@/features/admin/users/useUsersColumns";
import { useUsersList } from "@/features/admin/users/useUsersList";
import { useUsersPageCrud } from "@/features/admin/users/useUsersPageCrud";
import { roleLabel } from "@/features/admin/users/usersPage.utils";
import { useVeteransAdminList } from "@/features/admin/users/useVeteransAdminList";
import { useVeteransColumns } from "@/features/admin/users/useVeteransColumns";
import { VeteranProfileDialog } from "@/features/admin/veterans/VeteranProfileDialog";
import { ServiceHistoryDialog } from "@/features/admin/veterans/ServiceHistoryDialog";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";

type UsersTab = "accounts" | "veterans";

export function UsersPage() {
  const { t, locale } = useI18n();
  const [tab, setTab] = useState<UsersTab>("accounts");
  const [importOpen, setImportOpen] = useState(false);
  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  const accountsList = useUsersList();
  const veteransList = useVeteransAdminList();
  const {
    roleOptions,
    avatarUploading,
    serviceHistory,
    setServiceHistory,
    createCrud,
    editCrud,
    handleAvatarUpload,
    openServiceHistory,
    toggleStatus,
  } = useUsersPageCrud(accountsList.refresh);

  const [viewUser, setViewUser] = useState<User | null>(null);
  const [veteranProfileUserId, setVeteranProfileUserId] = useState<string | null>(
    null
  );
  const [veteranProfileId, setVeteranProfileId] = useState<string | null>(null);

  const openVeteranProfile = useCallback((veteran: Veteran) => {
    if (veteran.userId) {
      setVeteranProfileUserId(veteran.userId);
      setVeteranProfileId(null);
    } else {
      setVeteranProfileId(veteran.id);
      setVeteranProfileUserId(null);
    }
  }, []);

  const accountColumns = useUsersColumns({
    formatDate,
    onView: setViewUser,
    onEdit: editCrud.openEdit,
    onVeteranProfile: setVeteranProfileUserId,
    onServiceHistory: openServiceHistory,
    onToggleStatus: toggleStatus,
  });

  const veteranColumns = useVeteransColumns({
    onProfile: openVeteranProfile,
    onServiceHistory: (veteran) =>
      setServiceHistory({
        veteranId: veteran.id,
        veteranName: veteran.fullName,
      }),
  });

  const tabToggle = (
    <div className="inline-flex rounded-md border p-0.5" role="group">
      <Button
        type="button"
        size="sm"
        variant={tab === "accounts" ? "default" : "ghost"}
        className={cn("h-8", tab !== "accounts" && "text-muted-foreground")}
        onClick={() => setTab("accounts")}
      >
        {t("users.tabs.accounts")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant={tab === "veterans" ? "default" : "ghost"}
        className={cn("h-8", tab !== "veterans" && "text-muted-foreground")}
        onClick={() => setTab("veterans")}
      >
        {t("users.tabs.veterans")}
      </Button>
    </div>
  );

  const importButton = (
    <Button type="button" variant="outline" onClick={() => setImportOpen(true)}>
      <FileSpreadsheetIcon data-icon="inline-start" />
      {t("users.import.button")}
    </Button>
  );

  return (
    <>
      {tab === "accounts" ? (
        <AdminListPageShell
          title={t("users.page_title")}
          description={t("users.page_description")}
          onCreate={createCrud.openCreate}
          createLabel={t("users.create_button")}
          headerActions={importButton}
          searchPlaceholder={t("users.search_placeholder")}
          list={accountsList}
          columns={accountColumns}
          emptyTitle={t("users.empty_title")}
          emptyDescription={t("users.empty_description")}
          statusFilterLabel={t("users.filters.status")}
          filterOptions={[
            { value: "active", label: t("users.status.active") },
            { value: "inactive", label: t("users.status.inactive") },
          ]}
          roleFilterLabel={t("users.filters.role")}
          roleFilterOptions={roleOptions.map((role) => ({
            value: role.name,
            label: roleLabel(t, role.name),
          }))}
          toolbarInlineExtra={tabToggle}
        >
          <AdminCrudDialogs
            crud={createCrud}
            createTitle={t("users.create_title")}
            editTitle={t("users.create_title")}
            createDescription={t("users.create_hint")}
            renderForm={(idPrefix) => (
              <UserCreateForm
                idPrefix={idPrefix}
                crud={createCrud}
                roleOptions={roleOptions}
              />
            )}
            formIdPrefix={{ create: "create-user", edit: "create-user" }}
            showEdit={false}
            showDelete={false}
          />

          <AdminCrudDialogs
            crud={editCrud}
            editTitle={t("users.edit_title")}
            editDescription={t("users.edit_hint")}
            renderForm={() => (
              <UserEditForm
                crud={editCrud}
                avatarUploading={avatarUploading}
                onAvatarUpload={handleAvatarUpload}
              />
            )}
            formIdPrefix={{ create: "edit-user", edit: "edit-user" }}
            showCreate={false}
            showDelete={false}
            contentClassName="sm:max-w-lg"
          />

          <UserDetailDialog
            user={viewUser}
            onClose={() => setViewUser(null)}
            formatDate={formatDate}
          />
        </AdminListPageShell>
      ) : (
        <AdminListPageShell
          title={t("users.page_title")}
          description={t("users.page_description")}
          searchPlaceholder={t("veterans.search_placeholder")}
          list={veteransList}
          columns={veteranColumns}
          emptyTitle={t("veterans.empty_title")}
          emptyDescription={t("veterans.empty_description")}
          statusFilterLabel={t("veterans.filters.status")}
          filterOptions={[
            { value: "active", label: t("veterans.status.active") },
            { value: "deceased", label: t("veterans.status.deceased") },
            { value: "unknown", label: t("veterans.status.unknown") },
          ]}
          toolbarInlineExtra={tabToggle}
        />
      )}

      <VeteranProfileDialog
        open={!!veteranProfileUserId || !!veteranProfileId}
        onOpenChange={(open) => {
          if (!open) {
            setVeteranProfileUserId(null);
            setVeteranProfileId(null);
          }
        }}
        userId={veteranProfileUserId}
        veteranId={veteranProfileId}
        onSaved={() => {
          void accountsList.refresh();
          void veteransList.refresh();
        }}
      />

      <ServiceHistoryDialog
        open={!!serviceHistory}
        onOpenChange={(open) => !open && setServiceHistory(null)}
        veteranId={serviceHistory?.veteranId ?? null}
        veteranName={serviceHistory?.veteranName ?? ""}
      />

      <VeteranImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={accountsList.refresh}
      />
    </>
  );
}
