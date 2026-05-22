import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CreateEditDialog,
  DataTable,
  LoadingState,
  PageHeader,
  PaginationControls,
  TableRowActions,
  TableToolbar,
} from "@/components/shared/admin-crud";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUsersList } from "@/hooks/useUsersList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  updateUserRoles,
  updateUserStatus,
} from "@/services/usersService";
import type { User, UserFormValues } from "@/types/user";

const emptyForm: UserFormValues = {
  fullName: "",
  email: "",
  isActive: true,
  roles: "user",
};

export function UsersPage() {
  const { t, locale } = useI18n();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(localeTag);

  const list = useUsersList();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormValues>(emptyForm);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const openEdit = (user: User) => {
    setEditingId(user.id);
    setForm({
      fullName: user.fullName,
      email: user.email,
      isActive: user.isActive,
      roles: user.roles.join(", "),
    });
    setActionError(null);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!editingId) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const roles = form.roles
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);

      await updateUserRoles(editingId, roles.length ? roles : ["user"]);
      await updateUserStatus(editingId, form.isActive);
      setDialogOpen(false);
      await list.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : t("users.save_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (user: User) => {
    setActionError(null);
    try {
      await updateUserStatus(user.id, !user.isActive);
      await list.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : t("users.save_failed"));
    }
  };

  const columns = useMemo<ColumnDef<User, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("users.fields.full_name"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.fullName}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.email}
            </span>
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
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("users.entity_name")}
            onView={() => setViewUser(row.original)}
            onEdit={() => openEdit(row.original)}
            moreActions={[
              {
                label: row.original.isActive
                  ? t("users.actions.lock")
                  : t("users.actions.activate"),
                onClick: () => void toggleStatus(row.original),
              },
            ]}
          />
        ),
      },
    ],
    [t, localeTag]
  );

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("users.page_title")}
          description={t("users.page_description")}
        />

        {list.error || actionError ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {list.error ?? actionError}
          </p>
        ) : null}

        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <TableToolbar
              search={list.query.search}
              onSearchChange={list.setSearch}
              searchPlaceholder={t("users.search_placeholder")}
              onRefresh={() => void list.refresh()}
              isRefreshing={list.loading}
              filterValue={list.query.statusFilter}
              onFilterChange={list.setStatusFilter}
              filterOptions={[
                { value: "active", label: t("users.status.active") },
                { value: "inactive", label: t("users.status.inactive") },
              ]}
            />

            {list.loading ? (
              <LoadingState columns={5} />
            ) : (
              <DataTable
                columns={columns}
                data={list.data.data}
                emptyTitle={t("users.empty_title")}
                emptyDescription={t("users.empty_description")}
              />
            )}

            <PaginationControls
              page={list.data.page}
              pageSize={list.data.pageSize}
              total={list.data.total}
              totalPages={list.data.totalPages}
              onPageChange={list.setPage}
              onPageSizeChange={list.setPageSize}
            />
          </CardContent>
        </Card>

        <CreateEditDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          mode="edit"
          title={t("users.edit_title")}
          description={t("users.edit_hint")}
          onSubmit={() => void handleSubmit()}
          isSubmitting={submitting}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="fullName">{t("users.fields.full_name")}</Label>
            <Input id="fullName" value={form.fullName} disabled />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{t("users.fields.email")}</Label>
            <Input id="email" type="email" value={form.email} disabled />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="roles">
              {t("users.fields.roles")} ({t("users.fields.roles_hint")})
            </Label>
            <Input
              id="roles"
              value={form.roles}
              onChange={(e) =>
                setForm((f) => ({ ...f, roles: e.target.value }))
              }
              placeholder="user, admin"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>{t("users.fields.status")}</Label>
            <Select
              value={form.isActive ? "active" : "inactive"}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, isActive: v === "active" }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">{t("users.status.active")}</SelectItem>
                <SelectItem value="inactive">
                  {t("users.status.inactive")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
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
      </div>
    </TooltipProvider>
  );
}
