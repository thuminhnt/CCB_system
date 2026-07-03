import { useEffect, useRef, useState } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { fetchRoles, type Role } from "@/features/admin/users/rolesService";
import {
  createUser,
  updateUser,
  updateUserRoles,
  updateUserStatus,
} from "@/features/admin/users/usersService";
import { fetchVeteranByUserId } from "@/features/admin/veterans/veteransService";
import { uploadMedia } from "@/shared/media/mediaService";
import {
  emptyCreateForm,
  emptyEditForm,
  type CreateUserForm,
} from "@/features/admin/users/usersPage.constants";
import {
  validateCreateUserForm,
  validateEditUserForm,
} from "@/features/admin/users/usersPageValidation";
import type { User, UserFormValues } from "@/features/admin/users/user.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useUsersPageCrud(refresh: () => void | Promise<void>) {
  const { t } = useI18n();
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const originalRolesRef = useRef<string[]>([]);
  const [serviceHistory, setServiceHistory] = useState<{
    veteranId: string;
    veteranName: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadRoles() {
      try {
        const roles = await fetchRoles();
        if (!cancelled) setRoleOptions(roles);
      } catch {
        if (!cancelled) setRoleOptions([]);
      }
    }
    void loadRoles();
    return () => {
      cancelled = true;
    };
  }, []);

  const createCrud = useAdminCrudForm<CreateUserForm, User>({
    emptyForm: emptyCreateForm,
    validate: (form) => validateCreateUserForm(form, t),
    mapEntityToForm: () => emptyCreateForm,
    onCreate: async (form) => {
      await createUser({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      });
    },
    toastKeys: {
      createSuccess: "users.create_success",
      saveSuccess: "users.save_success",
      deleteSuccess: "users.save_success",
      createFailed: "users.create_failed",
      saveFailed: "users.save_failed",
      deleteFailed: "users.save_failed",
    },
    refresh,
  });

  const editCrud = useAdminCrudForm<UserFormValues, User>({
    emptyForm: emptyEditForm,
    validate: (form) => validateEditUserForm(form, t),
    mapEntityToForm: (user) => {
      originalRolesRef.current = user.roles;
      return {
        fullName: user.fullName,
        email: user.email ?? "",
        isActive: user.isActive,
        role: user.roles[0] ?? "user",
        avatarUrl: user.avatarUrl,
      };
    },
    onUpdate: async (id, form) => {
      await updateUser(id, {
        fullName: form.fullName,
        avatarUrl: form.avatarUrl,
        isActive: form.isActive,
      });
      const nextRoles = form.role ? [form.role] : [];
      const rolesChanged =
        nextRoles.length !== originalRolesRef.current.length ||
        nextRoles.some((r, i) => r !== originalRolesRef.current[i]);
      if (rolesChanged && nextRoles.length > 0) {
        await updateUserRoles(id, nextRoles);
      }
    },
    toastKeys: {
      createSuccess: "users.save_success",
      saveSuccess: "users.save_success",
      deleteSuccess: "users.save_success",
      createFailed: "users.save_failed",
      saveFailed: "users.save_failed",
      deleteFailed: "users.save_failed",
    },
    refresh,
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await uploadMedia(file, "user", editCrud.editingId || undefined);
      editCrud.patchForm({ avatarUrl: res.fileUrl });
      appToast.success(t("profile.avatar_upload_success"));
    } catch {
      appToast.error(t("profile.avatar_upload_failed"));
    } finally {
      setAvatarUploading(false);
    }
  };

  const openServiceHistory = async (user: User) => {
    try {
      const veteran = await fetchVeteranByUserId(user.id);
      setServiceHistory({
        veteranId: veteran.id,
        veteranName: veteran.fullName,
      });
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "veterans.load_failed"));
    }
  };

  const toggleStatus = async (user: User) => {
    try {
      await updateUserStatus(user.id, !user.isActive);
      appToast.success(
        user.isActive ? t("users.lock_success") : t("users.activate_success")
      );
      await refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "users.save_failed"));
    }
  };

  return {
    roleOptions,
    avatarUploading,
    serviceHistory,
    setServiceHistory,
    createCrud,
    editCrud,
    handleAvatarUpload,
    openServiceHistory,
    toggleStatus,
  };
}
