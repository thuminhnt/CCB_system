import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Camera, User as UserIcon } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  CreateEditDialog,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Badge } from "@/ui/badge";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useUsersList } from "@/features/admin/users/useUsersList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { VeteranProfileDialog } from "@/features/admin/veterans/VeteranProfileDialog";
import { ServiceHistoryDialog } from "@/features/admin/veterans/ServiceHistoryDialog";
import { fetchRoles, type Role } from "@/features/admin/users/rolesService";
import { createUser, updateUserStatus, updateUser } from "@/features/admin/users/usersService";
import { fetchVeteranByUserId } from "@/features/admin/veterans/veteransService";
import { uploadMedia } from "@/features/admin/users/mediaService";
import type { User, UserFormValues } from "@/features/admin/users/user.types";

function userHasVeteranRole(user: User) {
  return user.roles.some((r) => r.toLowerCase() === "veteran");
}

type CreateUserForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
};

const emptyCreateForm: CreateUserForm = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "user",
};

const emptyEditForm: UserFormValues = {
  fullName: "",
  email: "",
  isActive: true,
  role: "user",
  avatarUrl: null,
};

export function UsersPage() {
  const { t, locale } = useI18n();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(localeTag);

  const list = useUsersList();
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [veteranProfileUserId, setVeteranProfileUserId] = useState<string | null>(
    null
  );
  const [serviceHistory, setServiceHistory] = useState<{
    veteranId: string;
    veteranName: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadRoles = async () => {
      try {
        const roles = await fetchRoles();
        if (!cancelled) setRoleOptions(roles);
      } catch {
        if (!cancelled) setRoleOptions([]);
      }
    };
    void loadRoles();
    return () => {
      cancelled = true;
    };
  }, []);

  const createCrud = useAdminCrudForm<CreateUserForm, User>({
    emptyForm: emptyCreateForm,
    validate: (form) => {
      const errs: Partial<Record<keyof CreateUserForm, string>> = {};
      if (!form.fullName.trim()) {
        errs.fullName = t("validation.full_name_required");
      }
      if (!form.email.trim()) {
        errs.email = t("validation.required");
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        errs.email = t("validation.email_invalid");
      }
      if (!form.password) {
        errs.password = t("validation.password_required");
      } else if (form.password.length < 6) {
        errs.password = t("validation.password_min_length");
      }
      if (form.password !== form.confirmPassword) {
        errs.confirmPassword = t("validation.password_confirm_mismatch");
      }
      if (!form.role) {
        errs.role = t("validation.role_required");
      }
      return errs;
    },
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
    onUpdate: async () => {},
    onDelete: async () => {},
    toastKeys: {
      createSuccess: "users.create_success",
      saveSuccess: "users.save_success",
      deleteSuccess: "users.save_success",
      createFailed: "users.create_failed",
      saveFailed: "users.save_failed",
      deleteFailed: "users.save_failed",
    },
    refresh: list.refresh,
  });

  const editCrud = useAdminCrudForm<UserFormValues, User>({
    emptyForm: emptyEditForm,
    validate: (form) => {
      const errs: Partial<Record<keyof UserFormValues, string>> = {};
      if (!form.fullName.trim()) {
        errs.fullName = t("validation.full_name_required");
      }
      return errs;
    },
    mapEntityToForm: (user) => ({
      fullName: user.fullName,
      email: user.email,
      isActive: user.isActive,
      role: user.roles.join(", ") || "—",
      avatarUrl: user.avatarUrl,
    }),
    onCreate: async () => {},
    onUpdate: async (id, form) => {
      await updateUser(id, {
        fullName: form.fullName,
        avatarUrl: form.avatarUrl,
        isActive: form.isActive,
      });
    },
    onDelete: async () => {},
    toastKeys: {
      createSuccess: "users.save_success",
      saveSuccess: "users.save_success",
      deleteSuccess: "users.save_success",
      createFailed: "users.save_failed",
      saveFailed: "users.save_failed",
      deleteFailed: "users.save_failed",
    },
    refresh: list.refresh,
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
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "veterans.load_failed"));
    }
  };

  const toggleStatus = async (user: User) => {
    try {
      await updateUserStatus(user.id, !user.isActive);
      appToast.success(
        user.isActive ? t("users.lock_success") : t("users.activate_success")
      );
      await list.refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "users.save_failed"));
    }
  };

  const renderCreateForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("users.fields.full_name")}
        htmlFor={`${idPrefix}-fullName`}
        error={createCrud.fieldErrors.fullName}
      >
        <Input
          id={`${idPrefix}-fullName`}
          aria-invalid={!!createCrud.fieldErrors.fullName}
          value={createCrud.form.fullName}
          onChange={(e) => createCrud.patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.email")}
        htmlFor={`${idPrefix}-email`}
        error={createCrud.fieldErrors.email}
      >
        <Input
          id={`${idPrefix}-email`}
          type="email"
          aria-invalid={!!createCrud.fieldErrors.email}
          value={createCrud.form.email}
          onChange={(e) => createCrud.patchForm({ email: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.roles")}
        htmlFor={`${idPrefix}-role`}
        error={createCrud.fieldErrors.role}
      >
        <Select
          value={createCrud.form.role}
          onValueChange={(role) => createCrud.patchForm({ role })}
          disabled={roleOptions.length === 0}
        >
          <SelectTrigger
            id={`${idPrefix}-role`}
            aria-invalid={!!createCrud.fieldErrors.role}
          >
            <SelectValue placeholder={t("users.fields.role_select")} />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((r) => (
              <SelectItem key={r.id} value={r.name}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("users.fields.password")}
        htmlFor={`${idPrefix}-password`}
        error={createCrud.fieldErrors.password}
      >
        <Input
          id={`${idPrefix}-password`}
          type="password"
          autoComplete="new-password"
          aria-invalid={!!createCrud.fieldErrors.password}
          value={createCrud.form.password}
          onChange={(e) => createCrud.patchForm({ password: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("users.fields.confirm_password")}
        htmlFor={`${idPrefix}-confirm`}
        error={createCrud.fieldErrors.confirmPassword}
      >
        <Input
          id={`${idPrefix}-confirm`}
          type="password"
          autoComplete="new-password"
          aria-invalid={!!createCrud.fieldErrors.confirmPassword}
          value={createCrud.form.confirmPassword}
          onChange={(e) =>
            createCrud.patchForm({ confirmPassword: e.target.value })
          }
        />
      </FormField>
    </>
  );

  const renderEditForm = (_idPrefix: string) => (
    <>
      <div className="mb-2 flex flex-col items-center gap-4">
        <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-secondary">
          {editCrud.form.avatarUrl ? (
            <img
              src={editCrud.form.avatarUrl}
              alt=""
              className="aspect-square h-full w-full object-cover"
            />
          ) : (
            <UserIcon className="h-10 w-10 text-muted-foreground" />
          )}
          {avatarUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50">
              <Spinner className="h-5 w-5" />
            </div>
          )}
        </div>
        <div className="relative">
          <Input
            type="file"
            accept="image/*"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={handleAvatarUpload}
            disabled={avatarUploading}
          />
          <Badge
            variant="outline"
            className="pointer-events-none gap-2 px-3 py-1 text-sm font-normal"
          >
            <Camera className="h-4 w-4" />
            {t("profile.change_avatar")}
          </Badge>
        </div>
      </div>
      <FormField
        label={t("users.fields.full_name")}
        htmlFor="edit-fullName"
        error={editCrud.fieldErrors.fullName}
      >
        <Input
          id="edit-fullName"
          aria-invalid={!!editCrud.fieldErrors.fullName}
          value={editCrud.form.fullName}
          onChange={(e) => editCrud.patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <FormField label={t("users.fields.email")} htmlFor="edit-email">
        <Input
          id="edit-email"
          type="email"
          value={editCrud.form.email}
          disabled
        />
      </FormField>
      <FormField label={t("users.fields.roles")} htmlFor="edit-role">
        <Input id="edit-role" value={editCrud.form.role} disabled />
      </FormField>
      <FormField label={t("users.fields.status")} htmlFor="edit-status">
        <Select
          value={editCrud.form.isActive ? "active" : "inactive"}
          onValueChange={(v) =>
            editCrud.patchForm({ isActive: v === "active" })
          }
        >
          <SelectTrigger id="edit-status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">{t("users.status.active")}</SelectItem>
            <SelectItem value="inactive">{t("users.status.inactive")}</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<User, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("users.fields.full_name"),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
              {row.original.avatarUrl ? (
                <img
                  src={row.original.avatarUrl}
                  alt=""
                  className="aspect-square h-full w-full object-cover"
                />
              ) : (
                <UserIcon className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-medium">{row.original.fullName}</span>
              <span className="text-xs text-muted-foreground">
                {row.original.email}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "roles",
        header: t("users.fields.roles"),
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: t("users.fields.status"),
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "destructive"}>
            {row.original.isActive
              ? t("users.status.active")
              : t("users.status.inactive")}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("users.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      adminActionsColumn<User>({
        t,
        entityName: t("users.entity_name"),
        onView: (row) => setViewUser(row),
        onEdit: editCrud.openEdit,
        moreActions: (row) => {
          const isVeteran = userHasVeteranRole(row);
          return [
            ...(isVeteran
              ? [
                  {
                    label: t("users.actions.edit_veteran_profile"),
                    onClick: () => setVeteranProfileUserId(row.id),
                  },
                  {
                    label: t("veterans.actions.service_history"),
                    onClick: () => void openServiceHistory(row),
                  },
                ]
              : []),
            {
              label: row.isActive
                ? t("users.actions.lock")
                : t("users.actions.activate"),
              onClick: () => void toggleStatus(row),
            },
          ];
        },
      }),
    ],
    [t, localeTag, editCrud.openEdit]
  );

  return (
    <AdminListPageShell
      title={t("users.page_title")}
      description={t("users.page_description")}
      onCreate={createCrud.openCreate}
      createLabel={t("users.create_button")}
      searchPlaceholder={t("users.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("users.empty_title")}
      emptyDescription={t("users.empty_description")}
      statusFilterLabel={t("users.filters.status")}
      filterOptions={[
        { value: "active", label: t("users.status.active") },
        { value: "inactive", label: t("users.status.inactive") },
      ]}
      roleFilterLabel={t("users.filters.role")}
      roleFilterOptions={roleOptions.map((r) => ({
        value: r.name,
        label: r.name,
      }))}
    >
      <AdminCrudDialogs
        crud={createCrud}
        createTitle={t("users.create_title")}
        editTitle={t("users.create_title")}
        createDescription={t("users.create_hint")}
        renderForm={renderCreateForm}
        formIdPrefix={{ create: "create-user", edit: "create-user" }}
        showEdit={false}
        showDelete={false}
      />

      <AdminCrudDialogs
        crud={editCrud}
        createTitle={t("users.edit_title")}
        editTitle={t("users.edit_title")}
        editDescription={t("users.edit_hint")}
        renderForm={renderEditForm}
        formIdPrefix={{ create: "edit-user", edit: "edit-user" }}
        showCreate={false}
        showDelete={false}
        contentClassName="sm:max-w-lg"
      />

      <CreateEditDialog
        open={!!viewUser}
        onOpenChange={(open) => !open && setViewUser(null)}
        mode="edit"
        title={t("users.detail_title")}
        description={viewUser?.email}
        onSubmit={() => setViewUser(null)}
        submitLabel={t("common.close")}
      >
        {viewUser ? (
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{t("users.fields.id")}</dt>
              <dd className="font-mono text-xs">{viewUser.id}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {t("users.fields.full_name")}
              </dt>
              <dd>{viewUser.fullName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{t("users.fields.roles")}</dt>
              <dd>{viewUser.roles.join(", ")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{t("users.fields.status")}</dt>
              <dd>
                {viewUser.isActive
                  ? t("users.status.active")
                  : t("users.status.inactive")}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {t("users.fields.created_at")}
              </dt>
              <dd>{formatDate(viewUser.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </CreateEditDialog>

      <VeteranProfileDialog
        open={!!veteranProfileUserId}
        onOpenChange={(open) => !open && setVeteranProfileUserId(null)}
        userId={veteranProfileUserId}
        onSaved={() => void list.refresh()}
      />

      <ServiceHistoryDialog
        open={!!serviceHistory}
        onOpenChange={(open) => !open && setServiceHistory(null)}
        veteranId={serviceHistory?.veteranId ?? null}
        veteranName={serviceHistory?.veteranName ?? ""}
      />
    </AdminListPageShell>
  );
}
