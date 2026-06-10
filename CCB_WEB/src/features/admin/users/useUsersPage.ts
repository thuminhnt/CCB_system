import { useCallback, useState } from "react";
import { useUsersColumns } from "@/features/admin/users/useUsersColumns";
import { useUsersList } from "@/features/admin/users/useUsersList";
import { useUsersPageCrud } from "@/features/admin/users/useUsersPageCrud";
import { roleLabel } from "@/features/admin/users/usersPage.utils";
import { useVeteransAdminList } from "@/features/admin/users/useVeteransAdminList";
import { useVeteransColumns } from "@/features/admin/users/useVeteransColumns";
import type { User } from "@/features/admin/users/user.types";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

export type UsersTab = "accounts" | "veterans";

export function useUsersPage() {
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
  const [veteranProfileUserId, setVeteranProfileUserId] = useState<string | null>(null);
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

  const closeVeteranProfile = () => {
    setVeteranProfileUserId(null);
    setVeteranProfileId(null);
  };

  const refreshAfterVeteranSave = () => {
    void accountsList.refresh();
    void veteransList.refresh();
  };

  return {
    t,
    tab,
    setTab,
    importOpen,
    setImportOpen,
    formatDate,
    accountsList,
    veteransList,
    roleOptions,
    avatarUploading,
    serviceHistory,
    setServiceHistory,
    createCrud,
    editCrud,
    handleAvatarUpload,
    viewUser,
    setViewUser,
    veteranProfileUserId,
    veteranProfileId,
    closeVeteranProfile,
    refreshAfterVeteranSave,
    accountColumns,
    veteranColumns,
  };
}

export { roleLabel };
