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
import { EVENT_STATUSES, EVENT_TYPES, REGISTRATION_AUDIENCES } from "@/features/admin/community-events/communityEvent.types";
import {
  NONE,
  type CommunityEventForm,
} from "@/features/admin/community-events/communityEventsPage.constants";
import {
  communityEventStatusLabel,
  communityEventTypeLabel,
} from "@/features/admin/community-events/communityEventsPage.utils";
import type { Region } from "@/features/admin/regions/region.types";
import { useI18n } from "@/i18n/I18nProvider";

type CrudForm<T extends Record<string, unknown>> = {
  form: T;
  fieldErrors: Partial<Record<keyof T & string, string>>;
  patchForm: (patch: Partial<T>) => void;
};

type CommunityEventFormFieldsProps = {
  idPrefix: string;
  crud: CrudForm<CommunityEventForm>;
  regions: Region[];
  showStatus?: boolean;
};

export function CommunityEventFormFields({
  idPrefix,
  crud,
  regions,
  showStatus = false,
}: CommunityEventFormFieldsProps) {
  const { t } = useI18n();

  return (
    <>
      <FormField
        label={t("community_events.fields.title")}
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
        label={t("community_events.fields.event_type")}
        htmlFor={`${idPrefix}-type`}
        error={crud.fieldErrors.eventType}
      >
        <Select
          value={crud.form.eventType}
          onValueChange={(eventType) => crud.patchForm({ eventType })}
        >
          <SelectTrigger
            id={`${idPrefix}-type`}
            aria-invalid={!!crud.fieldErrors.eventType}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EVENT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {communityEventTypeLabel(t, type)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("community_events.fields.event_date")}
        htmlFor={`${idPrefix}-date`}
        error={crud.fieldErrors.eventDate}
      >
        <Input
          id={`${idPrefix}-date`}
          type="datetime-local"
          aria-invalid={!!crud.fieldErrors.eventDate}
          value={crud.form.eventDate}
          onChange={(e) => crud.patchForm({ eventDate: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_events.fields.location")}
        htmlFor={`${idPrefix}-loc`}
      >
        <Input
          id={`${idPrefix}-loc`}
          value={crud.form.location}
          onChange={(e) => crud.patchForm({ location: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_events.fields.region")}
        htmlFor={`${idPrefix}-region`}
      >
        <Select
          value={crud.form.regionId}
          onValueChange={(regionId) => crud.patchForm({ regionId })}
        >
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("community_events.fields.region_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>
              {t("community_events.fields.region_none")}
            </SelectItem>
            {regions.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("community_events.fields.registration_audience")}
        htmlFor={`${idPrefix}-audience`}
      >
        <Select
          value={crud.form.registrationAudience}
          onValueChange={(registrationAudience) => crud.patchForm({ registrationAudience })}
        >
          <SelectTrigger id={`${idPrefix}-audience`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REGISTRATION_AUDIENCES.map((audience) => (
              <SelectItem key={audience} value={audience}>
                {t(`community_events.registration_audience.${audience}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("community_events.fields.max_participants")}
        htmlFor={`${idPrefix}-max`}
      >
        <Input
          id={`${idPrefix}-max`}
          type="number"
          min={1}
          value={crud.form.maxParticipants}
          onChange={(e) => crud.patchForm({ maxParticipants: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_events.fields.description")}
        htmlFor={`${idPrefix}-desc`}
      >
        <Textarea
          id={`${idPrefix}-desc`}
          rows={3}
          value={crud.form.description}
          onChange={(e) => crud.patchForm({ description: e.target.value })}
        />
      </FormField>
      {showStatus ? (
        <FormField
          label={t("community_events.fields.status")}
          htmlFor={`${idPrefix}-status`}
        >
          <Select
            value={crud.form.status}
            onValueChange={(status) => crud.patchForm({ status })}
          >
            <SelectTrigger id={`${idPrefix}-status`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENT_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {communityEventStatusLabel(t, s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      ) : null}
    </>
  );
}
