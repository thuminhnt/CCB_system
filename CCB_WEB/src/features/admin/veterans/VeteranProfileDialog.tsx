import { useEffect, useState } from "react";
import {
  CreateEditDialog,
  FormField,
} from "@/features/admin/_shared/crud";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import {
  fetchVeteranById,
  fetchVeteranByUserId,
  updateVeteran,
} from "@/features/admin/veterans/veteransService";
import { VETERAN_STATUSES } from "@/features/admin/veterans/veteran.types";

type VeteranForm = {
  fullName: string;
  birthYear: string;
  deathYear: string;
  hometown: string;
  achievements: string;
  status: string;
};

type FieldErrors = Partial<Record<keyof VeteranForm, string>>;

const emptyForm: VeteranForm = {
  fullName: "",
  birthYear: "",
  deathYear: "",
  hometown: "",
  achievements: "",
  status: "active",
};

function toOptionalYear(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isNaN(n) ? null : n;
}

type VeteranProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string | null;
  veteranId?: string | null;
  onSaved?: () => void;
};

export function VeteranProfileDialog({
  open,
  onOpenChange,
  userId = null,
  veteranId: initialVeteranId = null,
  onSaved,
}: VeteranProfileDialogProps) {
  const { t } = useI18n();
  const [veteranId, setVeteranId] = useState<string | null>(null);
  const [form, setForm] = useState<VeteranForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  const statusLabel = (status: string) => {
    const key = `veterans.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const patchForm = (patch: Partial<VeteranForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  useEffect(() => {
    if (!open || (!userId && !initialVeteranId)) {
      setVeteranId(null);
      setForm(emptyForm);
      setFieldErrors({});
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const v = userId
          ? await fetchVeteranByUserId(userId)
          : await fetchVeteranById(initialVeteranId!);
        if (cancelled) return;
        setVeteranId(v.id);
        setForm({
          fullName: v.fullName,
          birthYear: v.birthYear != null ? String(v.birthYear) : "",
          deathYear: v.deathYear != null ? String(v.deathYear) : "",
          hometown: v.hometown ?? "",
          achievements: v.achievements ?? "",
          status: v.status,
        });
        setFieldErrors({});
      } catch (e: unknown) {
        if (!cancelled) {
          appToast.error(formatApiError(e, t, "veterans.load_failed"));
          onOpenChange(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();

    return () => {
      cancelled = true;
    };
  }, [open, userId, initialVeteranId, t, onOpenChange]);

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.fullName.trim()) {
      errs.fullName = t("validation.full_name_required");
    }
    if (!form.status) errs.status = t("validation.required");
    return errs;
  };

  const submitEdit = async () => {
    if (!veteranId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await updateVeteran(veteranId, {
        fullName: form.fullName.trim(),
        birthYear: toOptionalYear(form.birthYear),
        deathYear: toOptionalYear(form.deathYear),
        hometown: form.hometown.trim() || null,
        achievements: form.achievements.trim() || null,
        status: form.status,
      });
      onOpenChange(false);
      appToast.success(t("veterans.save_success"));
      onSaved?.();
    } catch (e: unknown) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "veterans.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CreateEditDialog
      open={open}
      onOpenChange={onOpenChange}
      mode="edit"
      title={t("veterans.edit_title")}
      onSubmit={() => void submitEdit()}
      isSubmitting={submitting || loading}
    >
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
        >
          <Input
            id="veteran-profile-birth"
            type="number"
            disabled={loading}
            value={form.birthYear}
            onChange={(e) => patchForm({ birthYear: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("veterans.fields.death_year")}
          htmlFor="veteran-profile-death"
        >
          <Input
            id="veteran-profile-death"
            type="number"
            disabled={loading}
            value={form.deathYear}
            onChange={(e) => patchForm({ deathYear: e.target.value })}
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
          onValueChange={(status) => patchForm({ status })}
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
      <ConnectionSuggestionsPanel veteranId={veteranId} />
    </CreateEditDialog>
  );
}
