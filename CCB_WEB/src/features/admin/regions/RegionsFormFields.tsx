import { FormField } from "@/features/admin/_shared/crud";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import type { Region } from "@/features/admin/regions/region.types";
import {
  REGION_NO_PARENT,
  REGION_TYPES,
  type RegionForm,
} from "@/features/admin/regions/regionsPage.types";

type RegionsFormFieldsProps = {
  idPrefix: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  form: RegionForm;
  fieldErrors: Partial<Record<keyof RegionForm, string>>;
  patchForm: (patch: Partial<RegionForm>) => void;
  parentOptions: Region[];
  typeLabel: (type: string) => string;
};

export function RegionsFormFields({
  idPrefix,
  t,
  form,
  fieldErrors,
  patchForm,
  parentOptions,
  typeLabel,
}: RegionsFormFieldsProps) {
  return (
    <>
      <FormField
        label={t("regions.fields.name")}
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
      <FormField
        label={t("regions.fields.type")}
        htmlFor={`${idPrefix}-type`}
        error={fieldErrors.type}
      >
        <Select
          value={form.type}
          onValueChange={(type) => patchForm({ type })}
        >
          <SelectTrigger id={`${idPrefix}-type`} aria-invalid={!!fieldErrors.type}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REGION_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {typeLabel(type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("regions.fields.parent")} htmlFor={`${idPrefix}-parent`}>
        <Select
          value={form.parentId}
          onValueChange={(parentId) => patchForm({ parentId })}
        >
          <SelectTrigger id={`${idPrefix}-parent`}>
            <SelectValue placeholder={t("regions.fields.parent_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={REGION_NO_PARENT}>
              {t("regions.fields.parent_none")}
            </SelectItem>
            {parentOptions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("regions.fields.coordinates")}
        htmlFor={`${idPrefix}-coordinates`}
      >
        <Input
          id={`${idPrefix}-coordinates`}
          value={form.coordinates}
          onChange={(e) => patchForm({ coordinates: e.target.value })}
        />
      </FormField>
    </>
  );
}
