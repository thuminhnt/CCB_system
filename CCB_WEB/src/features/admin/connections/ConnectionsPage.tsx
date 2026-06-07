import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Badge } from "@/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useConnectionsList } from "@/features/admin/connections/useConnectionsList";
import {
  CONNECTION_STATUSES,
  CONNECTION_TYPES,
  type VeteranConnection,
} from "@/features/admin/connections/connection.types";
import {
  createConnection,
  deleteConnection,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

type StatusForm = {
  status: string;
  veteran1Name: string;
  veteran2Name: string;
  connectionType: string;
};

type CreateForm = {
  veteranId1: string;
  veteranId2: string;
  connectionType: string;
};

const emptyStatusForm: StatusForm = {
  status: "pending",
  veteran1Name: "",
  veteran2Name: "",
  connectionType: "",
};

const emptyCreateForm: CreateForm = {
  veteranId1: "",
  veteranId2: "",
  connectionType: CONNECTION_TYPES[0],
};

export function ConnectionsPage() {
  const { t, locale } = useI18n();
  const list = useConnectionsList();
  const [veterans, setVeterans] = useState<Veteran[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetchVeterans({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!cancelled) setVeterans(res.data);
      })
      .catch(() => {
        if (!cancelled) setVeterans([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<StatusForm, VeteranConnection>({
    emptyForm: emptyStatusForm,
    validate: () => ({}),
    mapEntityToForm: (row) => ({
      status: row.status,
      veteran1Name: row.veteran1Name,
      veteran2Name: row.veteran2Name,
      connectionType: row.connectionType,
    }),
    onUpdate: async (id, form) => {
      await updateConnectionStatus(id, form.status);
    },
    onDelete: async (id) => {
      await deleteConnection(id);
    },
    toastKeys: {
      createSuccess: "connections.save_success",
      saveSuccess: "connections.save_success",
      deleteSuccess: "connections.delete_success",
      createFailed: "connections.save_failed",
      saveFailed: "connections.save_failed",
      deleteFailed: "connections.delete_failed",
    },
    refresh: list.refresh,
  });

  const createCrud = useAdminCrudForm<CreateForm, VeteranConnection>({
    emptyForm: emptyCreateForm,
    validate: (form) => {
      const errs: Partial<Record<keyof CreateForm, string>> = {};
      if (!form.veteranId1) errs.veteranId1 = t("validation.required");
      if (!form.veteranId2) errs.veteranId2 = t("validation.required");
      if (form.veteranId1 && form.veteranId2 && form.veteranId1 === form.veteranId2) {
        errs.veteranId2 = t("connections.create.same_veteran");
      }
      return errs;
    },
    mapEntityToForm: () => emptyCreateForm,
    onCreate: async (form) => {
      await createConnection({
        veteranId1: form.veteranId1,
        veteranId2: form.veteranId2,
        connectionType: form.connectionType,
      });
    },
    toastKeys: {
      createSuccess: "connections.create.success",
      saveSuccess: "connections.create.success",
      deleteSuccess: "connections.delete_success",
      createFailed: "connections.create.failed",
      saveFailed: "connections.create.failed",
      deleteFailed: "connections.delete_failed",
    },
    refresh: list.refresh,
  });

  const statusLabel = (status: string) => {
    const key = `connections.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const typeLabel = (type: string) => {
    const key = `connections.type.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const statusVariant = (status: string) => {
    if (status === "accepted") return "default" as const;
    if (status === "rejected") return "destructive" as const;
    return "secondary" as const;
  };

  const handleQuickStatus = async (row: VeteranConnection, status: string) => {
    try {
      await updateConnectionStatus(row.id, status);
      appToast.success(t("connections.save_success"));
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "connections.save_failed"));
    }
  };

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);

  const renderEditForm = (idPrefix: string) => (
    <>
      <FormField label={t("connections.fields.veteran1")} htmlFor={`${idPrefix}-v1`}>
        <p id={`${idPrefix}-v1`} className="text-sm text-muted-foreground">
          {crud.form.veteran1Name}
        </p>
      </FormField>
      <FormField label={t("connections.fields.veteran2")} htmlFor={`${idPrefix}-v2`}>
        <p id={`${idPrefix}-v2`} className="text-sm text-muted-foreground">
          {crud.form.veteran2Name}
        </p>
      </FormField>
      <FormField label={t("connections.fields.type")} htmlFor={`${idPrefix}-type`}>
        <p id={`${idPrefix}-type`} className="text-sm text-muted-foreground">
          {typeLabel(crud.form.connectionType)}
        </p>
      </FormField>
      <FormField
        label={t("connections.fields.status")}
        htmlFor={`${idPrefix}-status`}
      >
        <Select
          value={crud.form.status}
          onValueChange={(status) => crud.patchForm({ status })}
        >
          <SelectTrigger id={`${idPrefix}-status`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONNECTION_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </>
  );

  const renderCreateForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("connections.fields.veteran1")}
        htmlFor={`${idPrefix}-v1`}
        error={createCrud.fieldErrors.veteranId1}
      >
        <Select
          value={createCrud.form.veteranId1 || undefined}
          onValueChange={(veteranId1) => createCrud.patchForm({ veteranId1 })}
        >
          <SelectTrigger id={`${idPrefix}-v1`}>
            <SelectValue placeholder={t("connections.create.select_veteran")} />
          </SelectTrigger>
          <SelectContent>
            {veterans.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("connections.fields.veteran2")}
        htmlFor={`${idPrefix}-v2`}
        error={createCrud.fieldErrors.veteranId2}
      >
        <Select
          value={createCrud.form.veteranId2 || undefined}
          onValueChange={(veteranId2) => createCrud.patchForm({ veteranId2 })}
        >
          <SelectTrigger id={`${idPrefix}-v2`}>
            <SelectValue placeholder={t("connections.create.select_veteran")} />
          </SelectTrigger>
          <SelectContent>
            {veterans.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("connections.fields.type")}
        htmlFor={`${idPrefix}-type`}
      >
        <Select
          value={createCrud.form.connectionType}
          onValueChange={(connectionType) => createCrud.patchForm({ connectionType })}
        >
          <SelectTrigger id={`${idPrefix}-type`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONNECTION_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {typeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<VeteranConnection, unknown>[]>(
    () => [
      {
        accessorKey: "veteran1Name",
        header: t("connections.fields.veteran1"),
      },
      {
        accessorKey: "veteran2Name",
        header: t("connections.fields.veteran2"),
      },
      {
        accessorKey: "connectionType",
        header: t("connections.fields.type"),
        cell: ({ row }) => typeLabel(row.original.connectionType),
      },
      {
        accessorKey: "status",
        header: t("connections.fields.status"),
        cell: ({ row }) => (
          <Badge variant={statusVariant(row.original.status)}>
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: t("connections.fields.created_at"),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      adminActionsColumn<VeteranConnection>({
        t,
        entityName: t("connections.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        moreActions: (row) => {
          if (row.status !== "pending") return [];
          return [
            {
              label: t("connections.actions.accept"),
              onClick: () => void handleQuickStatus(row, "accepted"),
            },
            {
              label: t("connections.actions.reject"),
              onClick: () => void handleQuickStatus(row, "rejected"),
            },
          ];
        },
      }),
    ],
    [t, locale, crud.openEdit]
  );

  const filterOptions = CONNECTION_STATUSES.map((s) => ({
    value: s,
    label: statusLabel(s),
  }));

  return (
    <AdminListPageShell
      title={t("connections.page_title")}
      description={t("connections.page_description")}
      onCreate={createCrud.openCreate}
      createLabel={t("connections.create.button")}
      searchPlaceholder={t("connections.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("connections.empty_title")}
      emptyDescription={t("connections.empty_description")}
      filterOptions={filterOptions}
      statusFilterLabel={t("connections.filter_status")}
      loadingColumns={6}
    >
      <AdminCrudDialogs
        crud={crud}
        editTitle={t("connections.edit_title")}
        renderForm={renderEditForm}
        formIdPrefix={{ create: "create-connection", edit: "edit-connection" }}
        showCreate={false}
        showDelete
        deleteDescription={(row) =>
          t("connections.delete_description", {
            name: `${row.veteran1Name} — ${row.veteran2Name}`,
          })
        }
      />
      <AdminCrudDialogs
        crud={createCrud}
        createTitle={t("connections.create.title")}
        editTitle={t("connections.create.title")}
        renderForm={renderCreateForm}
        formIdPrefix={{ create: "create-connection-new", edit: "create-connection-new" }}
        showEdit={false}
        showDelete={false}
      />
    </AdminListPageShell>
  );
}
