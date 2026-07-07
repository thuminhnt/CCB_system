import { FormField } from "@/features/admin/_shared/crud";
import { ImageUrlField } from "@/features/admin/_shared/ImageUrlField";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { COMMUNITY_APPEAL_TYPES } from "@/features/admin/community-appeals/communityAppeal.types";
import type { CommunityAppealForm } from "@/features/admin/community-appeals/communityAppealsPage.constants";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";

type CrudForm<T extends Record<string, unknown>> = {
  form: T;
  fieldErrors: Partial<Record<keyof T & string, string>>;
  patchForm: (patch: Partial<T>) => void;
};

type CommunityAppealFormFieldsProps = {
  idPrefix: string;
  crud: CrudForm<CommunityAppealForm>;
  entityId?: string | null;
};

export function CommunityAppealFormFields({
  idPrefix,
  crud,
  entityId,
}: CommunityAppealFormFieldsProps) {
  const { t } = useI18n();
  const showBankFields = crud.form.appealType === "charity";

  return (
    <>
      <FormField
        label={t("community_appeals.fields.title")}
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
        label={t("community_appeals.fields.appeal_type")}
        htmlFor={`${idPrefix}-appealType`}
      >
        <Select
          value={crud.form.appealType}
          onValueChange={(appealType) => crud.patchForm({ appealType })}
        >
          <SelectTrigger id={`${idPrefix}-appealType`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COMMUNITY_APPEAL_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {communityAppealTypeLabel(t, type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("community_appeals.fields.image_url")}
        htmlFor={`${idPrefix}-imageUrl`}
      >
        <ImageUrlField
          id={`${idPrefix}-imageUrl`}
          placeholder={t("community_appeals.fields.image_url_hint")}
          value={crud.form.imageUrl}
          onChange={(imageUrl) => crud.patchForm({ imageUrl })}
          entityType="community_appeal"
          entityId={entityId ?? undefined}
        />
      </FormField>
      <FormField
        label={t("community_appeals.fields.excerpt")}
        htmlFor={`${idPrefix}-excerpt`}
      >
        <Textarea
          id={`${idPrefix}-excerpt`}
          rows={2}
          value={crud.form.excerpt}
          onChange={(e) => crud.patchForm({ excerpt: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_appeals.fields.content")}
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
        label={t("community_appeals.fields.organization_name")}
        htmlFor={`${idPrefix}-organizationName`}
      >
        <Input
          id={`${idPrefix}-organizationName`}
          value={crud.form.organizationName}
          onChange={(e) => crud.patchForm({ organizationName: e.target.value })}
        />
      </FormField>
      {showBankFields ? (
        <>
          <FormField
            label={t("community_appeals.fields.bank_name")}
            htmlFor={`${idPrefix}-bankName`}
          >
            <Input
              id={`${idPrefix}-bankName`}
              value={crud.form.bankName}
              onChange={(e) => crud.patchForm({ bankName: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("community_appeals.fields.bank_account")}
            htmlFor={`${idPrefix}-bankAccount`}
          >
            <Input
              id={`${idPrefix}-bankAccount`}
              value={crud.form.bankAccount}
              onChange={(e) => crud.patchForm({ bankAccount: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("community_appeals.fields.bank_image")}
            htmlFor={`${idPrefix}-bankImageUrl`}
          >
            <ImageUrlField
              id={`${idPrefix}-bankImageUrl`}
              placeholder={t("community_appeals.fields.bank_image_hint")}
              value={crud.form.bankImageUrl}
              onChange={(bankImageUrl) => crud.patchForm({ bankImageUrl })}
              entityType="community_appeal"
              entityId={entityId ?? undefined}
            />
          </FormField>
          <FormField
            label={t("community_appeals.fields.transfer_note")}
            htmlFor={`${idPrefix}-transferNote`}
          >
            <Input
              id={`${idPrefix}-transferNote`}
              value={crud.form.transferNote}
              onChange={(e) => crud.patchForm({ transferNote: e.target.value })}
            />
          </FormField>
        </>
      ) : null}
      <FormField
        label={t("community_appeals.fields.deadline")}
        htmlFor={`${idPrefix}-deadline`}
      >
        <Input
          id={`${idPrefix}-deadline`}
          type="date"
          value={crud.form.deadline}
          onChange={(e) => crud.patchForm({ deadline: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_appeals.fields.contact_phone")}
        htmlFor={`${idPrefix}-contactPhone`}
      >
        <Input
          id={`${idPrefix}-contactPhone`}
          value={crud.form.contactPhone}
          onChange={(e) => crud.patchForm({ contactPhone: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_appeals.fields.contact_email")}
        htmlFor={`${idPrefix}-contactEmail`}
      >
        <Input
          id={`${idPrefix}-contactEmail`}
          type="email"
          value={crud.form.contactEmail}
          onChange={(e) => crud.patchForm({ contactEmail: e.target.value })}
        />
      </FormField>
    </>
  );
}
