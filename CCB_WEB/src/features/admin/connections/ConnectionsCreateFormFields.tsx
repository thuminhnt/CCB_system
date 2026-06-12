import { FormField } from "@/features/admin/_shared/crud";
import { CONNECTION_TYPES } from "@/features/admin/connections/connection.types";
import type { useConnectionsPage } from "@/features/admin/connections/useConnectionsPage";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

type ConnectionsCreateFormFieldsProps = Pick<
  ReturnType<typeof useConnectionsPage>,
  "t" | "veterans" | "createCrud" | "connectionTypeLabel"
> & {
  idPrefix: string;
};

export function ConnectionsCreateFormFields({
  t,
  veterans,
  createCrud,
  connectionTypeLabel,
  idPrefix,
}: ConnectionsCreateFormFieldsProps) {
  return (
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
      <FormField label={t("connections.fields.type")} htmlFor={`${idPrefix}-type`}>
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
                {connectionTypeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </>
  );
}
