import type { ReactNode } from "react";
import { CreateEditDialog } from "./CreateEditDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

/** Phần state/handlers CRUD mà `useAdminCrudForm` trả về — dùng cho dialog bundle. */
export type AdminCrudController<TEntity extends { id: string }> = {
  createOpen: boolean;
  setCreateOpen: (open: boolean) => void;
  editOpen: boolean;
  setEditOpen: (open: boolean) => void;
  submitting: boolean;
  deleteTarget: TEntity | null;
  setDeleteTarget: (entity: TEntity | null) => void;
  deleting: boolean;
  submitCreate: () => Promise<void>;
  submitEdit: () => Promise<void>;
  confirmDelete: () => Promise<void>;
  /** Optional — dùng khi form cần loại trừ bản ghi đang sửa (parent select). */
  editingId?: string | null;
};

type AdminCrudDialogsProps<TEntity extends { id: string }> = {
  crud: AdminCrudController<TEntity>;
  createTitle: string;
  editTitle: string;
  /** Nội dung form — nhận idPrefix để tránh trùng htmlFor giữa create/edit. */
  renderForm: (idPrefix: string) => ReactNode;
  formIdPrefix: { create: string; edit: string };
  deleteDescription?: (entity: TEntity) => string;
};

/** Gom 3 dialog create / edit / delete — wiring giống nhau mọi trang CRUD. */
export function AdminCrudDialogs<TEntity extends { id: string }>({
  crud,
  createTitle,
  editTitle,
  renderForm,
  formIdPrefix,
  deleteDescription,
}: AdminCrudDialogsProps<TEntity>) {
  return (
    <>
      <CreateEditDialog
        open={crud.createOpen}
        onOpenChange={crud.setCreateOpen}
        mode="create"
        title={createTitle}
        onSubmit={() => void crud.submitCreate()}
        isSubmitting={crud.submitting}
      >
        {renderForm(formIdPrefix.create)}
      </CreateEditDialog>

      <CreateEditDialog
        open={crud.editOpen}
        onOpenChange={crud.setEditOpen}
        mode="edit"
        title={editTitle}
        onSubmit={() => void crud.submitEdit()}
        isSubmitting={crud.submitting}
      >
        {renderForm(formIdPrefix.edit)}
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!crud.deleteTarget}
        onOpenChange={(open) => !open && crud.setDeleteTarget(null)}
        description={
          crud.deleteTarget && deleteDescription
            ? deleteDescription(crud.deleteTarget)
            : undefined
        }
        onConfirm={() => void crud.confirmDelete()}
        isDeleting={crud.deleting}
      />
    </>
  );
}
