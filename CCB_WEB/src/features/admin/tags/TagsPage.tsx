import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { Input } from "@/ui/input";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useTagsList } from "@/features/admin/tags/useTagsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createTag,
  deleteTag,
  updateTag,
} from "@/features/admin/tags/tagsService";
import type { Tag } from "@/features/admin/tags/tag.types";

type TagForm = { name: string; type: string };

const emptyForm: TagForm = { name: "", type: "" };

export function TagsPage() {
  const { t } = useI18n();
  const list = useTagsList();

  const crud = useAdminCrudForm<TagForm, Tag>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof TagForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      if (!form.type.trim()) errs.type = t("validation.required");
      return errs;
    },
    mapEntityToForm: (tag) => ({ name: tag.name, type: tag.type }),
    onCreate: async (form) => {
      await createTag({ name: form.name.trim(), type: form.type.trim() });
    },
    onUpdate: async (id, form) => {
      await updateTag(id, { name: form.name.trim(), type: form.type.trim() });
    },
    onDelete: async (id) => {
      await deleteTag(id);
    },
    toastKeys: {
      createSuccess: "tags.create_success",
      saveSuccess: "tags.save_success",
      deleteSuccess: "tags.delete_success",
      createFailed: "tags.create_failed",
      saveFailed: "tags.save_failed",
      deleteFailed: "tags.delete_failed",
    },
    refresh: list.refresh,
  });

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("tags.fields.name")}
        htmlFor={`${idPrefix}-name`}
        error={crud.fieldErrors.name}
      >
        <Input
          id={`${idPrefix}-name`}
          aria-invalid={!!crud.fieldErrors.name}
          value={crud.form.name}
          onChange={(e) => crud.patchForm({ name: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("tags.fields.type")}
        htmlFor={`${idPrefix}-type`}
        error={crud.fieldErrors.type}
      >
        <Input
          id={`${idPrefix}-type`}
          aria-invalid={!!crud.fieldErrors.type}
          value={crud.form.type}
          onChange={(e) => crud.patchForm({ type: e.target.value })}
        />
      </FormField>
    </>
  );

  const columns = useMemo<ColumnDef<Tag, unknown>[]>(
    () => [
      { accessorKey: "name", header: t("tags.fields.name") },
      { accessorKey: "type", header: t("tags.fields.type") },
      { accessorKey: "slug", header: t("tags.fields.slug") },
      adminActionsColumn<Tag>({
        t,
        entityName: t("tags.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
      }),
    ],
    [t, crud.openEdit, crud.setDeleteTarget]
  );

  return (
    <AdminListPageShell
      title={t("tags.page_title")}
      description={t("tags.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("tags.create_button")}
      searchPlaceholder={t("tags.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("tags.empty_title")}
      emptyDescription={t("tags.empty_description")}
      loadingColumns={4}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("tags.create_title")}
        editTitle={t("tags.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-tag", edit: "edit-tag" }}
        deleteDescription={(tag) =>
          t("tags.delete_description", { name: tag.name })
        }
      />
    </AdminListPageShell>
  );
}
