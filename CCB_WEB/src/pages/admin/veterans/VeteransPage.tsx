import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
  TableRowActions,
} from "@/components/shared/admin-crud";
import { ServiceHistoryDialog } from "@/pages/admin/veterans/ServiceHistoryDialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useVeteransList } from "@/hooks/useVeteransList";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import {
  createVeteran,
  deleteVeteran,
  updateVeteran,
} from "@/services/veteransService";
import { VETERAN_STATUSES, type Veteran } from "@/types/veteran";

type VeteranForm = {
  fullName: string;
  birthYear: string;
  deathYear: string;
  hometown: string;
  achievements: string;
  status: string;
};

type FieldErrors = Partial<Record<keyof VeteranForm, string>>;

const emptyForm: VeteranForm = {
  fullName: "",
  birthYear: "",
  deathYear: "",
  hometown: "",
  achievements: "",
  status: "active",
};

function toOptionalYear(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isNaN(n) ? null : n;
}

export function VeteransPage() {
  const { t } = useI18n();
  const list = useVeteransList();

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VeteranForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Veteran | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [historyVeteran, setHistoryVeteran] = useState<Veteran | null>(null);

  const statusLabel = (status: string) => {
    const key = `veterans.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const statusVariant = (status: string) => {
    if (status === "active") return "default" as const;
    if (status === "deceased") return "destructive" as const;
    return "secondary" as const;
  };

  const patchForm = (patch: Partial<VeteranForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.fullName.trim()) {
      errs.fullName = t("validation.full_name_required");
    }
    if (!form.status) errs.status = t("validation.required");
    return errs;
  };

  const toPayload = () => ({
    fullName: form.fullName.trim(),
    birthYear: toOptionalYear(form.birthYear),
    deathYear: toOptionalYear(form.deathYear),
    hometown: form.hometown.trim() || null,
    achievements: form.achievements.trim() || null,
    status: form.status,
  });

  const openCreate = () => {
    setForm(emptyForm);
    setFieldErrors({});
    setCreateOpen(true);
  };

  const openEdit = (v: Veteran) => {
    setEditingId(v.id);
    setForm({
      fullName: v.fullName,
      birthYear: v.birthYear != null ? String(v.birthYear) : "",
      deathYear: v.deathYear != null ? String(v.deathYear) : "",
      hometown: v.hometown ?? "",
      achievements: v.achievements ?? "",
      status: v.status,
    });
    setFieldErrors({});
    setEditOpen(true);
  };

  const submitCreate = async () => {
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await createVeteran(toPayload());
      setCreateOpen(false);
      appToast.success("veterans.create_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "veterans.create_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitEdit = async () => {
    if (!editingId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await updateVeteran(editingId, toPayload());
      setEditOpen(false);
      appToast.success("veterans.save_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "veterans.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteVeteran(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("veterans.delete_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "veterans.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const veteranFields = (idPrefix: string) => (
    <>
      <FormField
        label={t("veterans.fields.full_name")}
        htmlFor={`${idPrefix}-name`}
        error={fieldErrors.fullName}
      >
        <Input
          id={`${idPrefix}-name`}
          aria-invalid={!!fieldErrors.fullName}
          value={form.fullName}
          onChange={(e) => patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("veterans.fields.birth_year")}
          htmlFor={`${idPrefix}-birth`}
        >
          <Input
            id={`${idPrefix}-birth`}
            type="number"
            value={form.birthYear}
            onChange={(e) => patchForm({ birthYear: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("veterans.fields.death_year")}
          htmlFor={`${idPrefix}-death`}
        >
          <Input
            id={`${idPrefix}-death`}
            type="number"
            value={form.deathYear}
            onChange={(e) => patchForm({ deathYear: e.target.value })}
          />
        </FormField>
      </div>
      <FormField label={t("veterans.fields.hometown")} htmlFor={`${idPrefix}-home`}>
        <Input
          id={`${idPrefix}-home`}
          value={form.hometown}
          onChange={(e) => patchForm({ hometown: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("veterans.fields.status")}
        htmlFor={`${idPrefix}-status`}
        error={fieldErrors.status}
      >
        <Select
          value={form.status}
          onValueChange={(status) => patchForm({ status })}
        >
          <SelectTrigger id={`${idPrefix}-status`} aria-invalid={!!fieldErrors.status}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VETERAN_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("veterans.fields.achievements")}
        htmlFor={`${idPrefix}-achievements`}
      >
        <Textarea
          id={`${idPrefix}-achievements`}
          rows={3}
          value={form.achievements}
          onChange={(e) => patchForm({ achievements: e.target.value })}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<Veteran, unknown>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: t("veterans.fields.full_name"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.fullName}</span>
            {row.original.hometown ? (
              <span className="text-xs text-muted-foreground">
                {row.original.hometown}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        id: "years",
        header: t("veterans.fields.years"),
        cell: ({ row }) => {
          const b = row.original.birthYear;
          const d = row.original.deathYear;
          if (b == null && d == null) return "—";
          if (d != null) return `${b ?? "?"} – ${d}`;
          return b != null ? String(b) : "—";
        },
      },
      {
        accessorKey: "status",
        header: t("veterans.fields.status"),
        cell: ({ row }) => (
          <Badge variant={statusVariant(row.original.status)}>
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("veterans.entity_name")}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
            moreActions={[
              {
                label: t("veterans.actions.service_history"),
                onClick: () => setHistoryVeteran(row.original),
              },
            ]}
          />
        ),
      },
    ],
    [t]
  );

  return (
    <>
      <AdminListPageShell
        title={t("veterans.page_title")}
        description={t("veterans.page_description")}
        onCreate={openCreate}
        createLabel={t("veterans.create_button")}
        searchPlaceholder={t("veterans.search_placeholder")}
        list={list}
        columns={columns}
        emptyTitle={t("veterans.empty_title")}
        emptyDescription={t("veterans.empty_description")}
        filterOptions={[
          { value: "active", label: statusLabel("active") },
          { value: "deceased", label: statusLabel("deceased") },
          { value: "unknown", label: statusLabel("unknown") },
        ]}
        loadingColumns={4}
      >
        <CreateEditDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          mode="create"
          title={t("veterans.create_title")}
          onSubmit={() => void submitCreate()}
          isSubmitting={submitting}
        >
          {veteranFields("create-veteran")}
        </CreateEditDialog>

        <CreateEditDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          mode="edit"
          title={t("veterans.edit_title")}
          onSubmit={() => void submitEdit()}
          isSubmitting={submitting}
        >
          {veteranFields("edit-veteran")}
        </CreateEditDialog>

        <DeleteConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          description={
            deleteTarget
              ? t("veterans.delete_description", { name: deleteTarget.fullName })
              : undefined
          }
          onConfirm={() => void confirmDelete()}
          isDeleting={deleting}
        />
      </AdminListPageShell>

      <ServiceHistoryDialog
        open={!!historyVeteran}
        onOpenChange={(open) => !open && setHistoryVeteran(null)}
        veteranId={historyVeteran?.id ?? null}
        veteranName={historyVeteran?.fullName ?? ""}
      />
    </>
  );
}
