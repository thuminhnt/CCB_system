import { FormField } from "@/features/admin/_shared/crud";
import { ImageUrlField } from "@/features/admin/_shared/ImageUrlField";
import { TagMultiSelect } from "@/features/admin/_shared/TagMultiSelect";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import {
  NONE,
  type HistoricalEventForm,
} from "@/features/admin/historical-events/historicalEventsPage.constants";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { Region } from "@/features/admin/regions/region.types";
import type { Tag } from "@/features/admin/tags/tag.types";
import { useI18n } from "@/i18n/I18nProvider";

type CrudForm<T extends Record<string, unknown>> = {
  form: T;
  fieldErrors: Partial<Record<keyof T & string, string>>;
  patchForm: (patch: Partial<T>) => void;
};

type HistoricalEventFormFieldsProps = {
  idPrefix: string;
  crud: CrudForm<HistoricalEventForm>;
  periods: HistoricalPeriod[];
  regions: Region[];
  tags: Tag[];
  entityId?: string | null;
};

export function HistoricalEventFormFields({
  idPrefix,
  crud,
  periods,
  regions,
  tags,
  entityId,
}: HistoricalEventFormFieldsProps) {
  const { t } = useI18n();

  return (
    <>
      <FormField
        label={t("historical_events.fields.title")}
        htmlFor={`${idPrefix}-title`}
        error={crud.fieldErrors.title}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!crud.fieldErrors.title}
          value={crud.form.title}
          onChange={(e) => crud.patchForm({ title: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("historical_events.fields.year_start")}
          htmlFor={`${idPrefix}-yearStart`}
          error={crud.fieldErrors.yearStart}
        >
          <Input
            id={`${idPrefix}-yearStart`}
            type="number"
            value={crud.form.yearStart}
            onChange={(e) => crud.patchForm({ yearStart: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("historical_events.fields.year_end")}
          htmlFor={`${idPrefix}-yearEnd`}
          error={crud.fieldErrors.yearEnd}
        >
          <Input
            id={`${idPrefix}-yearEnd`}
            type="number"
            value={crud.form.yearEnd}
            onChange={(e) => crud.patchForm({ yearEnd: e.target.value })}
          />
        </FormField>
      </div>
      <FormField
        label={t("historical_events.fields.period")}
        htmlFor={`${idPrefix}-period`}
      >
        <Select
          value={crud.form.periodId}
          onValueChange={(periodId) => crud.patchForm({ periodId })}
        >
          <SelectTrigger id={`${idPrefix}-period`}>
            <SelectValue placeholder={t("historical_events.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_events.fields.none")}</SelectItem>
            {periods.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("historical_events.fields.region")}
        htmlFor={`${idPrefix}-region`}
      >
        <Select
          value={crud.form.regionId}
          onValueChange={(regionId) => crud.patchForm({ regionId })}
        >
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("historical_events.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_events.fields.none")}</SelectItem>
            {regions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("historical_events.fields.image_url")}
        htmlFor={`${idPrefix}-imageUrl`}
      >
        <ImageUrlField
          id={`${idPrefix}-imageUrl`}
          placeholder={t("historical_events.fields.image_url_hint")}
          value={crud.form.imageUrl}
          onChange={(imageUrl) => crud.patchForm({ imageUrl })}
          entityType="historical_event"
          entityId={entityId ?? undefined}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.overview")}
        htmlFor={`${idPrefix}-overview`}
      >
        <Textarea
          id={`${idPrefix}-overview`}
          rows={2}
          value={crud.form.overview}
          onChange={(e) => crud.patchForm({ overview: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.historical_context")}
        htmlFor={`${idPrefix}-context`}
      >
        <Textarea
          id={`${idPrefix}-context`}
          rows={2}
          value={crud.form.historicalContext}
          onChange={(e) => crud.patchForm({ historicalContext: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.key_developments")}
        htmlFor={`${idPrefix}-key`}
      >
        <Textarea
          id={`${idPrefix}-key`}
          rows={2}
          value={crud.form.keyDevelopments}
          onChange={(e) => crud.patchForm({ keyDevelopments: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_events.fields.tags")}
        htmlFor={`${idPrefix}-tags`}
      >
        <TagMultiSelect
          idPrefix={`${idPrefix}-tags`}
          tags={tags}
          selectedIds={crud.form.tagIds}
          onChange={(tagIds) => crud.patchForm({ tagIds })}
        />
      </FormField>
    </>
  );
}
