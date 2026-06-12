import { FormField } from "@/features/admin/_shared/crud";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { SERVICE_HISTORY_NONE } from "@/features/admin/veterans/serviceHistoryDialog.types";
import type { useServiceHistoryDialog } from "@/features/admin/veterans/useServiceHistoryDialog";

type ServiceHistoryFormFieldsProps = Pick<
  ReturnType<typeof useServiceHistoryDialog>,
  "t" | "form" | "patchForm" | "fieldErrors" | "units" | "regions" | "periods"
>;

function HistorySelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  noneLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; name: string }[];
  error?: string;
  noneLabel: string;
}) {
  return (
    <FormField label={label} htmlFor={id} error={error}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-invalid={!!error}>
          <SelectValue placeholder={noneLabel} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={SERVICE_HISTORY_NONE}>{noneLabel}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

export function ServiceHistoryFormFields({
  t,
  form,
  patchForm,
  fieldErrors,
  units,
  regions,
  periods,
}: ServiceHistoryFormFieldsProps) {
  const noneLabel = t("service_history.fields.none");

  return (
    <>
      <HistorySelectField
        id="sh-unit"
        label={t("service_history.fields.unit")}
        value={form.unitId}
        onChange={(unitId) => patchForm({ unitId })}
        options={units}
        error={fieldErrors.unitId}
        noneLabel={noneLabel}
      />
      <HistorySelectField
        id="sh-region"
        label={t("service_history.fields.region")}
        value={form.regionId}
        onChange={(regionId) => patchForm({ regionId })}
        options={regions}
        error={fieldErrors.regionId}
        noneLabel={noneLabel}
      />
      <HistorySelectField
        id="sh-period"
        label={t("service_history.fields.period")}
        value={form.periodId}
        onChange={(periodId) => patchForm({ periodId })}
        options={periods}
        error={fieldErrors.periodId}
        noneLabel={noneLabel}
      />
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("service_history.fields.start_year")}
          htmlFor="sh-start"
          error={fieldErrors.startYear}
        >
          <Input
            id="sh-start"
            type="number"
            aria-invalid={!!fieldErrors.startYear}
            value={form.startYear}
            onChange={(e) => patchForm({ startYear: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("service_history.fields.end_year")}
          htmlFor="sh-end"
          error={fieldErrors.endYear}
        >
          <Input
            id="sh-end"
            type="number"
            aria-invalid={!!fieldErrors.endYear}
            value={form.endYear}
            onChange={(e) => patchForm({ endYear: e.target.value })}
          />
        </FormField>
      </div>
      <FormField label={t("service_history.fields.role")} htmlFor="sh-role">
        <Input
          id="sh-role"
          value={form.roleTitle}
          onChange={(e) => patchForm({ roleTitle: e.target.value })}
        />
      </FormField>
      <FormField label={t("service_history.fields.note")} htmlFor="sh-note">
        <Textarea
          id="sh-note"
          rows={2}
          value={form.note}
          onChange={(e) => patchForm({ note: e.target.value })}
        />
      </FormField>
    </>
  );
}
