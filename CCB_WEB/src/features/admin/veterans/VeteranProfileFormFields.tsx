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
import { VETERAN_STATUSES } from "@/features/admin/veterans/veteran.types";
import type { useVeteranProfileDialog } from "@/features/admin/veterans/useVeteranProfileDialog";

type VeteranProfileFormFieldsProps = Pick<
  ReturnType<typeof useVeteranProfileDialog>,
  | "t"
  | "form"
  | "fieldErrors"
  | "loading"
  | "deathYearRequired"
  | "patchForm"
  | "handleStatusChange"
  | "statusLabel"
>;

export function VeteranProfileFormFields({
  t,
  form,
  fieldErrors,
  loading,
  deathYearRequired,
  patchForm,
  handleStatusChange,
  statusLabel,
}: VeteranProfileFormFieldsProps) {
  return (
    <>
      <FormField
        label={t("veterans.fields.full_name")}
        htmlFor="veteran-profile-name"
        error={fieldErrors.fullName}
      >
        <Input
          id="veteran-profile-name"
          aria-invalid={!!fieldErrors.fullName}
          value={form.fullName}
          disabled={loading}
          onChange={(e) => patchForm({ fullName: e.target.value })}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField
          label={t("veterans.fields.birth_year")}
          htmlFor="veteran-profile-birth"
          error={fieldErrors.birthYear}
        >
          <Input
            id="veteran-profile-birth"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="yyyy"
            aria-invalid={!!fieldErrors.birthYear}
            disabled={loading}
            value={form.birthYear}
            onChange={(e) =>
              patchForm({ birthYear: e.target.value.replace(/\D/g, "").slice(0, 4) })
            }
          />
        </FormField>
        <FormField
          label={t("veterans.fields.death_year")}
          htmlFor="veteran-profile-death"
          error={fieldErrors.deathYear}
        >
          <Input
            id="veteran-profile-death"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="yyyy"
            aria-invalid={!!fieldErrors.deathYear}
            disabled={loading || !deathYearRequired}
            value={form.deathYear}
            onChange={(e) =>
              patchForm({ deathYear: e.target.value.replace(/\D/g, "").slice(0, 4) })
            }
          />
        </FormField>
      </div>
      <FormField label={t("veterans.fields.hometown")} htmlFor="veteran-profile-home">
        <Input
          id="veteran-profile-home"
          disabled={loading}
          value={form.hometown}
          onChange={(e) => patchForm({ hometown: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("veterans.fields.status")}
        htmlFor="veteran-profile-status"
        error={fieldErrors.status}
      >
        <Select
          value={form.status}
          disabled={loading}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger
            id="veteran-profile-status"
            aria-invalid={!!fieldErrors.status}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {VETERAN_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {statusLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("veterans.fields.achievements")}
        htmlFor="veteran-profile-achievements"
      >
        <Textarea
          id="veteran-profile-achievements"
          rows={3}
          disabled={loading}
          value={form.achievements}
          onChange={(e) => patchForm({ achievements: e.target.value })}
        />
      </FormField>
    </>
  );
}
