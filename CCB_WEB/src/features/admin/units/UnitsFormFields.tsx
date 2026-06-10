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
import type { Region } from "@/features/admin/regions/region.types";
import { UNIT_NO_REGION, type UnitForm } from "@/features/admin/units/unitsPage.types";

type UnitsFormFieldsProps = {
  idPrefix: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  form: UnitForm;
  fieldErrors: Partial<Record<keyof UnitForm, string>>;
  patchForm: (patch: Partial<UnitForm>) => void;
  provinceOptions: Region[];
};

export function UnitsFormFields({
  idPrefix,
  t,
  form,
  fieldErrors,
  patchForm,
  provinceOptions,
}: UnitsFormFieldsProps) {
  return (
    <>
      <FormField
        label={t("units.fields.name")}
        htmlFor={`${idPrefix}-name`}
        error={fieldErrors.name}
      >
        <Input
          id={`${idPrefix}-name`}
          aria-invalid={!!fieldErrors.name}
          value={form.name}
          onChange={(e) => patchForm({ name: e.target.value })}
        />
      </FormField>
      <FormField label={t("units.fields.code")} htmlFor={`${idPrefix}-code`}>
        <Input
          id={`${idPrefix}-code`}
          value={form.code}
          onChange={(e) => patchForm({ code: e.target.value })}
        />
      </FormField>
      <FormField label={t("units.fields.province")} htmlFor={`${idPrefix}-region`}>
        <Select
          value={form.regionId}
          onValueChange={(regionId) => patchForm({ regionId })}
        >
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("units.fields.province_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNIT_NO_REGION}>
              {t("units.fields.province_none")}
            </SelectItem>
            {provinceOptions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("units.fields.description")}
        htmlFor={`${idPrefix}-description`}
      >
        <Textarea
          id={`${idPrefix}-description`}
          value={form.description}
          onChange={(e) => patchForm({ description: e.target.value })}
          rows={3}
        />
      </FormField>
    </>
  );
}
