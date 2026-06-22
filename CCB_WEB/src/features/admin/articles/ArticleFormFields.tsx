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
  type ArticleForm,
} from "@/features/admin/articles/articlesPage.constants";
import type { Tag } from "@/features/admin/tags/tag.types";
import { useI18n } from "@/i18n/I18nProvider";

type EventOption = { id: string; title: string };

type CrudForm<T extends Record<string, unknown>> = {
  form: T;
  fieldErrors: Partial<Record<keyof T & string, string>>;
  patchForm: (patch: Partial<T>) => void;
};

type ArticleFormFieldsProps = {
  idPrefix: string;
  crud: CrudForm<ArticleForm>;
  historicalEvents: EventOption[];
  communityEvents: EventOption[];
  tags: Tag[];
  entityId?: string | null;
};

export function ArticleFormFields({
  idPrefix,
  crud,
  historicalEvents,
  communityEvents,
  tags,
  entityId,
}: ArticleFormFieldsProps) {
  const { t } = useI18n();

  return (
    <>
      <FormField
        label={t("articles.fields.title")}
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
      <FormField
        label={t("articles.fields.image_url")}
        htmlFor={`${idPrefix}-imageUrl`}
      >
        <ImageUrlField
          id={`${idPrefix}-imageUrl`}
          placeholder={t("articles.fields.image_url_hint")}
          value={crud.form.imageUrl}
          onChange={(imageUrl) => crud.patchForm({ imageUrl })}
          entityType="article"
          entityId={entityId ?? undefined}
        />
      </FormField>
      <FormField
        label={t("articles.fields.content")}
        htmlFor={`${idPrefix}-content`}
        error={crud.fieldErrors.content}
      >
        <Textarea
          id={`${idPrefix}-content`}
          rows={6}
          aria-invalid={!!crud.fieldErrors.content}
          value={crud.form.content}
          onChange={(e) => crud.patchForm({ content: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("articles.fields.excerpt")}
        htmlFor={`${idPrefix}-excerpt`}
        error={crud.fieldErrors.excerpt}
      >
        <Textarea
          id={`${idPrefix}-excerpt`}
          rows={3}
          placeholder={t("articles.fields.excerpt_hint")}
          value={crud.form.excerpt}
          onChange={(e) => crud.patchForm({ excerpt: e.target.value })}
        />
      </FormField>
      <FormField label={t("articles.fields.is_featured")} htmlFor={`${idPrefix}-featured`}>
        <label className="flex items-center gap-2 text-sm">
          <input
            id={`${idPrefix}-featured`}
            type="checkbox"
            checked={crud.form.isFeatured}
            onChange={(e) => crud.patchForm({ isFeatured: e.target.checked })}
          />
          <span>{t("articles.fields.is_featured_hint")}</span>
        </label>
      </FormField>
      {crud.form.isFeatured ? (
        <FormField
          label={t("articles.fields.featured_order")}
          htmlFor={`${idPrefix}-featured-order`}
        >
          <Input
            id={`${idPrefix}-featured-order`}
            type="number"
            min={0}
            value={crud.form.featuredOrder}
            onChange={(e) => crud.patchForm({ featuredOrder: e.target.value })}
          />
        </FormField>
      ) : null}
      <FormField
        label={t("articles.fields.historical_event")}
        htmlFor={`${idPrefix}-he`}
      >
        <Select
          value={crud.form.historicalEventId}
          onValueChange={(historicalEventId) =>
            crud.patchForm({ historicalEventId })
          }
        >
          <SelectTrigger id={`${idPrefix}-he`}>
            <SelectValue placeholder={t("articles.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("articles.fields.none")}</SelectItem>
            {historicalEvents.map((ev) => (
              <SelectItem key={ev.id} value={ev.id}>
                {ev.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("articles.fields.community_event")}
        htmlFor={`${idPrefix}-ce`}
      >
        <Select
          value={crud.form.communityEventId}
          onValueChange={(communityEventId) =>
            crud.patchForm({ communityEventId })
          }
        >
          <SelectTrigger id={`${idPrefix}-ce`}>
            <SelectValue placeholder={t("articles.fields.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("articles.fields.none")}</SelectItem>
            {communityEvents.map((ev) => (
              <SelectItem key={ev.id} value={ev.id}>
                {ev.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("articles.fields.tags")} htmlFor={`${idPrefix}-tags`}>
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
