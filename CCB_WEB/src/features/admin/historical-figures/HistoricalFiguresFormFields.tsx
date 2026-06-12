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
import { FIGURE_VETERAN_NONE } from "@/features/admin/historical-figures/historicalFiguresPage.types";
import type { FigureForm } from "@/features/admin/historical-figures/historicalFiguresPage.types";
import type { Veteran } from "@/features/admin/veterans/veteran.types";

type HistoricalFiguresFormFieldsProps = {
  idPrefix: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  form: FigureForm;
  fieldErrors: Partial<Record<keyof FigureForm, string>>;
  patchForm: (patch: Partial<FigureForm>) => void;
  veterans: Veteran[];
};

export function HistoricalFiguresFormFields({
  idPrefix,
  t,
  form,
  fieldErrors,
  patchForm,
  veterans,
}: HistoricalFiguresFormFieldsProps) {
  return (
    <>
      <FormField
        label={t("historical_figures.fields.name")}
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
        label={t("historical_figures.fields.role")}
        htmlFor={`${idPrefix}-role`}
      >
        <Input
          id={`${idPrefix}-role`}
          value={form.roleInEvent}
          onChange={(e) => patchForm({ roleInEvent: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.veteran")}
        htmlFor={`${idPrefix}-veteran`}
      >
        <Select
          value={form.veteranId}
          onValueChange={(veteranId) => patchForm({ veteranId })}
        >
          <SelectTrigger id={`${idPrefix}-veteran`}>
            <SelectValue placeholder={t("historical_figures.fields.veteran_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={FIGURE_VETERAN_NONE}>
              {t("historical_figures.fields.veteran_none")}
            </SelectItem>
            {veterans.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("historical_figures.fields.biography")}
        htmlFor={`${idPrefix}-bio`}
      >
        <Textarea
          id={`${idPrefix}-bio`}
          rows={4}
          value={form.biography}
          onChange={(e) => patchForm({ biography: e.target.value })}
        />
      </FormField>
    </>
  );
}
