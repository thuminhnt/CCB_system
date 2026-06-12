import { FormField } from "@/features/admin/_shared/crud";
import { CONNECTION_STATUSES } from "@/features/admin/connections/connection.types";
import type { useConnectionsPage } from "@/features/admin/connections/useConnectionsPage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

type ConnectionsStatusFormFieldsProps = Pick<
  ReturnType<typeof useConnectionsPage>,
  "t" | "crud" | "connectionTypeLabel" | "connectionStatusLabel"
> & {
  idPrefix: string;
};

export function ConnectionsStatusFormFields({
  t,
  crud,
  connectionTypeLabel,
  connectionStatusLabel,
  idPrefix,
}: ConnectionsStatusFormFieldsProps) {
  return (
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
          {connectionTypeLabel(crud.form.connectionType)}
        </p>
      </FormField>
      <FormField label={t("connections.fields.status")} htmlFor={`${idPrefix}-status`}>
        <Select value={crud.form.status} onValueChange={(status) => crud.patchForm({ status })}>
          <SelectTrigger id={`${idPrefix}-status`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONNECTION_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {connectionStatusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </>
  );
}
