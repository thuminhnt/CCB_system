import { useCallback, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { hasFieldErrors, patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";

export type CrudToastKeys = {
  createSuccess: string;
  saveSuccess: string;
  deleteSuccess: string;
  createFailed: string;
  saveFailed: string;
  deleteFailed: string;
};

type UseAdminCrudFormOptions<
  TForm extends Record<string, unknown>,
  TEntity extends { id: string },
> = {
  emptyForm: TForm;
  validate: (
    form: TForm,
    mode?: "create" | "edit"
  ) => Partial<Record<keyof TForm & string, string>>;
  mapEntityToForm: (entity: TEntity) => TForm;
  onCreate?: (form: TForm) => Promise<void>;
  onUpdate?: (id: string, form: TForm) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  toastKeys: CrudToastKeys;
  refresh: () => void | Promise<void>;
};

/** State + handlers CRUD lặp lại trên mọi trang admin (create/edit/delete + toast). */
export function useAdminCrudForm<
  TForm extends Record<string, unknown>,
  TEntity extends { id: string },
>({
  emptyForm,
  validate,
  mapEntityToForm,
  onCreate,
  onUpdate,
  onDelete,
  toastKeys,
  refresh,
}: UseAdminCrudFormOptions<TForm, TEntity>) {
  const { t } = useI18n();

  const [form, setForm] = useState<TForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof TForm & string, string>>
  >({});
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TEntity | null>(null);
  const [deleting, setDeleting] = useState(false);

  const patchForm = useCallback((patch: Partial<TForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) =>
      patchFieldErrors(errs, patch as Partial<Record<keyof TForm & string, unknown>>)
    );
  }, []);

  const applyApiError = useCallback(
    (e: unknown, failedKey: string) => {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields as Partial<Record<keyof TForm & string, string>>);
      }
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(_form ?? formatApiError(e, t, failedKey));
      }
    },
    [t]
  );

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFieldErrors({});
    setCreateOpen(true);
  }, [emptyForm]);

  const openEdit = useCallback(
    (entity: TEntity) => {
      setEditingId(entity.id);
      setForm(mapEntityToForm(entity));
      setFieldErrors({});
      setEditOpen(true);
    },
    [mapEntityToForm]
  );

  const submitCreate = useCallback(async () => {
    if (!onCreate) return;
    const clientErrors = validate(form, "create");
    if (hasFieldErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await onCreate(form);
      setCreateOpen(false);
      appToast.success(toastKeys.createSuccess);
      await refresh();
    } catch (e: unknown) {
      applyApiError(e, toastKeys.createFailed);
    } finally {
      setSubmitting(false);
    }
  }, [form, validate, onCreate, toastKeys, refresh, applyApiError]);

  const submitEdit = useCallback(async () => {
    if (!editingId || !onUpdate) return;
    const clientErrors = validate(form, "edit");
    if (hasFieldErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await onUpdate(editingId, form);
      setEditOpen(false);
      appToast.success(toastKeys.saveSuccess);
      await refresh();
    } catch (e: unknown) {
      applyApiError(e, toastKeys.saveFailed);
    } finally {
      setSubmitting(false);
    }
  }, [editingId, form, validate, onUpdate, toastKeys, refresh, applyApiError]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success(toastKeys.deleteSuccess);
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, toastKeys.deleteFailed));
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, onDelete, toastKeys, refresh, t]);

  return {
    form,
    fieldErrors,
    patchForm,
    editingId,
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    submitting,
    deleteTarget,
    setDeleteTarget,
    deleting,
    openCreate,
    openEdit,
    submitCreate,
    submitEdit,
    confirmDelete,
  };
}
