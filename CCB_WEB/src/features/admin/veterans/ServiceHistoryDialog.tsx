import { PlusIcon } from "lucide-react";
import { CreateEditDialog, DeleteConfirmDialog } from "@/features/admin/_shared/crud";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { formatServiceHistoryYearRange } from "@/features/admin/veterans/serviceHistoryDialog.types";
import { ServiceHistoryFormFields } from "@/features/admin/veterans/ServiceHistoryFormFields";
import { ServiceHistoryTable } from "@/features/admin/veterans/ServiceHistoryTable";
import { useServiceHistoryDialog } from "@/features/admin/veterans/useServiceHistoryDialog";

type ServiceHistoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  veteranId: string | null;
  veteranName: string;
};

export function ServiceHistoryDialog({
  open,
  onOpenChange,
  veteranId,
  veteranName,
}: ServiceHistoryDialogProps) {
  const sh = useServiceHistoryDialog({ open, veteranId });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden sm:max-w-3xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle>{sh.t("service_history.dialog_title")}</DialogTitle>
            <DialogDescription>
              {sh.t("service_history.dialog_description", { name: veteranName })}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 overflow-y-auto py-4">
            <div className="flex justify-end">
              <Button type="button" size="sm" onClick={sh.openCreate}>
                <PlusIcon data-icon="inline-start" />
                {sh.t("service_history.add_button")}
              </Button>
            </div>

            <ServiceHistoryTable
              t={sh.t}
              items={sh.items}
              loading={sh.loading}
              openEdit={sh.openEdit}
              setDeleteTarget={sh.setDeleteTarget}
            />
          </div>
        </DialogContent>
      </Dialog>

      <CreateEditDialog
        open={sh.formOpen}
        onOpenChange={sh.setFormOpen}
        mode={sh.editingId ? "edit" : "create"}
        title={
          sh.editingId
            ? sh.t("service_history.edit_title")
            : sh.t("service_history.create_title")
        }
        onSubmit={() => void sh.submitForm()}
        isSubmitting={sh.submitting}
      >
        <ServiceHistoryFormFields
          t={sh.t}
          form={sh.form}
          patchForm={sh.patchForm}
          fieldErrors={sh.fieldErrors}
          units={sh.units}
          regions={sh.regions}
          periods={sh.periods}
        />
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!sh.deleteTarget}
        onOpenChange={(o) => !o && sh.setDeleteTarget(null)}
        description={
          sh.deleteTarget
            ? sh.t("service_history.delete_description", {
                years: formatServiceHistoryYearRange(sh.deleteTarget),
              })
            : undefined
        }
        onConfirm={() => void sh.confirmDelete()}
        isDeleting={sh.deleting}
      />
    </>
  );
}
