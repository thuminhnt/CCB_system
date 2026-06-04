import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Camera, User as UserIcon } from "lucide-react";
import {
  AdminListPageShell,
  CreateEditDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useUsersList } from "@/features/admin/users/useUsersList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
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

type CreateFieldErrors = Partial<
  Record<keyof CreateUserForm | "_form", string>
>;

const emptyForm: UserFormValues = {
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

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserForm>(emptyCreateForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormValues>(emptyForm);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createFieldErrors, setCreateFieldErrors] = useState<CreateFieldErrors>(
    {}
  );
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [veteranProfileUserId, setVeteranProfileUserId] = useState<string | null>(
    null
  );
  const [serviceHistory, setServiceHistory] = useState<{
    veteranId: string;
    veteranName: string;
  } | null>(null);

  const patchCreateForm = (patch: Partial<CreateUserForm>) => {
    setCreateForm((f) => ({ ...f, ...patch }));
    setCreateFieldErrors((errs) => {
      const next: CreateFieldErrors = patchFieldErrors(
        errs,
        patch as Partial<Record<keyof CreateUserForm, unknown>>
      );
      delete next._form;
      return next;
    });
  };

  const validateCreateForm = (): CreateFieldErrors => {
    const errs: CreateFieldErrors = {};
    if (!createForm.fullName.trim()) {
      errs.fullName = t("validation.full_name_required");
    }
    if (!createForm.email.trim()) {
      errs.email = t("validation.required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createForm.email.trim())) {
      errs.email = t("validation.email_invalid");
    }
    if (!createForm.password) {
      errs.password = t("validation.password_required");
    } else if (createForm.password.length < 6) {
      errs.password = t("validation.password_min_length");
    }
    if (createForm.password !== createForm.confirmPassword) {
      errs.confirmPassword = t("validation.password_confirm_mismatch");
    }
    if (!createForm.role) {
      errs.role = t("validation.role_required");
    }
    return errs;
  };

  useEffect(() => {
    let cancelled = false;
    fetchRoles()
      .then((roles) => {
        if (!cancelled) setRoleOptions(roles);
      })
      .catch(() => {
        if (!cancelled) setRoleOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const openCreate = () => {
    setCreateForm(emptyCreateForm);
    setCreateFieldErrors({});
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    const clientErrors = validateCreateForm();
    if (Object.keys(clientErrors).length > 0) {
      setCreateFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setCreateFieldErrors({});
    try {
      await createUser({
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        confirmPassword: createForm.confirmPassword,
        role: createForm.role,
      });
      setCreateOpen(false);
      appToast.success(t("users.create_success"));
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fieldOnly } = parsed;
      if (Object.keys(fieldOnly).length > 0) {
        setCreateFieldErrors(fieldOnly);
      }
      if (_form || Object.keys(fieldOnly).length === 0) {
        appToast.error(_form ?? formatApiError(e, t, "users.create_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (user: User) => {
    setEditingId(user.id);
    setForm({
      fullName: user.fullName,
      email: user.email,
      isActive: user.isActive,
      role: user.roles.join(", ") || "—",
      avatarUrl: user.avatarUrl,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!editingId) return;
    setSubmitting(true);
    try {
      await updateUser(editingId, {
        fullName: form.fullName,
        avatarUrl: form.avatarUrl,
        isActive: form.isActive,
      });
      setDialogOpen(false);
      appToast.success(t("users.save_success"));
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "users.save_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await uploadMedia(file, "user", editingId || undefined);
      setForm((f) => ({ ...f, avatarUrl: res.fileUrl }));
      appToast.success("Upload ảnh đại diện thành công!");
    } catch (err) {
      appToast.error("Upload ảnh thất bại!");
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
    } catch (e) {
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
    } catch (e) {
      appToast.error(formatApiError(e, t, "users.save_failed"));
    }
  };

  const columns = useMemo<ColumnDef<User, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("users.fields.full_name"),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-secondary items-center justify-center">
              {row.original.avatarUrl ? (
                <img src={row.original.avatarUrl} alt="Avatar" className="aspect-square h-full w-full object-cover" />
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
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => {
          const isVeteran = userHasVeteranRole(row.original);
          const moreActions = [
            ...(isVeteran
              ? [
                  {
                    label: t("users.actions.edit_veteran_profile"),
                    onClick: () => setVeteranProfileUserId(row.original.id),
                  },
                  {
                    label: t("veterans.actions.service_history"),
                    onClick: () => void openServiceHistory(row.original),
                  },
                ]
              : []),
            {
              label: row.original.isActive
                ? t("users.actions.lock")
                : t("users.actions.activate"),
              onClick: () => void toggleStatus(row.original),
            },
          ];
          return (
            <TableRowActions
              entityName={t("users.entity_name")}
              onView={() => setViewUser(row.original)}
              onEdit={() => openEdit(row.original)}
              moreActions={moreActions}
            />
          );
        },
      },
    ],
    [t, localeTag]
  );

  return (
    <AdminListPageShell
      title={t("users.page_title")}
      description={t("users.page_description")}
      onCreate={openCreate}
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
        <CreateEditDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          mode="create"
          title={t("users.create_title")}
          description={t("users.create_hint")}
          onSubmit={() => void handleCreate()}
          isSubmitting={submitting}
        >
          <FormField
            label={t("users.fields.full_name")}
            htmlFor="create-fullName"
            error={createFieldErrors.fullName}
          >
            <Input
              id="create-fullName"
              aria-invalid={!!createFieldErrors.fullName}
              value={createForm.fullName}
              onChange={(e) => patchCreateForm({ fullName: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("users.fields.email")}
            htmlFor="create-email"
            error={createFieldErrors.email}
          >
            <Input
              id="create-email"
              type="email"
              aria-invalid={!!createFieldErrors.email}
              value={createForm.email}
              onChange={(e) => patchCreateForm({ email: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("users.fields.roles")}
            htmlFor="create-role"
            error={createFieldErrors.role}
          >
            <Select
              value={createForm.role}
              onValueChange={(role) => patchCreateForm({ role })}
              disabled={roleOptions.length === 0}
            >
              <SelectTrigger
                id="create-role"
                aria-invalid={!!createFieldErrors.role}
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
            htmlFor="create-password"
            error={createFieldErrors.password}
          >
            <Input
              id="create-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!createFieldErrors.password}
              value={createForm.password}
              onChange={(e) => patchCreateForm({ password: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("users.fields.confirm_password")}
            htmlFor="create-confirm"
            error={createFieldErrors.confirmPassword}
          >
            <Input
              id="create-confirm"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!createFieldErrors.confirmPassword}
              value={createForm.confirmPassword}
              onChange={(e) =>
                patchCreateForm({ confirmPassword: e.target.value })
              }
            />
          </FormField>
        </CreateEditDialog>

        <CreateEditDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          mode="edit"
          title={t("users.edit_title")}
          description={t("users.edit_hint")}
          onSubmit={() => void handleSubmit()}
          isSubmitting={submitting}
        >
          <div className="flex flex-col gap-4 items-center mb-2">
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-secondary flex items-center justify-center">
              {form.avatarUrl ? (
                <img src={form.avatarUrl} alt="Avatar" className="aspect-square h-full w-full object-cover" />
              ) : (
                <UserIcon className="h-10 w-10 text-muted-foreground" />
              )}
              {avatarUploading && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                  <Spinner className="h-5 w-5" />
                </div>
              )}
            </div>
            <div className="relative">
              <Input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                onChange={handleAvatarUpload}
                disabled={avatarUploading}
              />
              <Badge variant="outline" className="pointer-events-none gap-2 px-3 py-1 text-sm font-normal">
                <Camera className="h-4 w-4" />
                Đổi ảnh đại diện
              </Badge>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fullName">{t("users.fields.full_name")}</Label>
            <Input id="fullName" value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{t("users.fields.email")}</Label>
            <Input id="email" type="email" value={form.email} disabled />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="role">{t("users.fields.roles")}</Label>
            <Input id="role" value={form.role} disabled />
          </div>
          <FormField label={t("users.fields.status")} htmlFor="edit-status">
            <Select
              value={form.isActive ? "active" : "inactive"}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, isActive: v === "active" }))
              }
            >
              <SelectTrigger id="edit-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">{t("users.status.active")}</SelectItem>
                <SelectItem value="inactive">
                  {t("users.status.inactive")}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </CreateEditDialog>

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
