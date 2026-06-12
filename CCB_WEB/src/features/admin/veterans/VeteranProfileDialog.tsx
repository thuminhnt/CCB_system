import { CreateEditDialog } from "@/features/admin/_shared/crud";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { VeteranProfileFormFields } from "@/features/admin/veterans/VeteranProfileFormFields";
import type { VeteranProfileDialogProps } from "@/features/admin/veterans/veteranProfileDialog.types";
import { useVeteranProfileDialog } from "@/features/admin/veterans/useVeteranProfileDialog";

export function VeteranProfileDialog({
  open,
  onOpenChange,
  userId = null,
  veteranId: initialVeteranId = null,
  onSaved,
}: VeteranProfileDialogProps) {
  const vp = useVeteranProfileDialog({
    open,
    onOpenChange,
    userId,
    veteranId: initialVeteranId,
    onSaved,
  });

  return (
    <CreateEditDialog
      open={open}
      onOpenChange={onOpenChange}
      mode="edit"
      title={vp.t("veterans.edit_title")}
      onSubmit={() => void vp.submitEdit()}
      isSubmitting={vp.submitting || vp.loading}
    >
      <VeteranProfileFormFields
        t={vp.t}
        form={vp.form}
        fieldErrors={vp.fieldErrors}
        loading={vp.loading}
        deathYearRequired={vp.deathYearRequired}
        patchForm={vp.patchForm}
        handleStatusChange={vp.handleStatusChange}
        statusLabel={vp.statusLabel}
      />
      <ConnectionSuggestionsPanel veteranId={vp.veteranId} />
    </CreateEditDialog>
  );
}
