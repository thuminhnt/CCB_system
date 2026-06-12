import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import {
  fetchVeteranById,
  fetchVeteranByUserId,
  updateVeteran,
} from "@/features/admin/veterans/veteransService";
import {
  emptyVeteranForm,
  type VeteranFieldErrors,
  type VeteranForm,
  type VeteranProfileDialogProps,
} from "@/features/admin/veterans/veteranProfileDialog.types";
import {
  isDeathYearRequired,
  toOptionalYear,
  validateVeteranProfileForm,
} from "@/shared/profile/profileValidation";

type UseVeteranProfileDialogOptions = Pick<
  VeteranProfileDialogProps,
  "open" | "onOpenChange" | "userId" | "veteranId" | "onSaved"
>;

export function useVeteranProfileDialog({
  open,
  onOpenChange,
  userId = null,
  veteranId: initialVeteranId = null,
  onSaved,
}: UseVeteranProfileDialogOptions) {
  const { t } = useI18n();
  const [veteranId, setVeteranId] = useState<string | null>(null);
  const [form, setForm] = useState<VeteranForm>(emptyVeteranForm);
  const [fieldErrors, setFieldErrors] = useState<VeteranFieldErrors>({});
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
      setForm(emptyVeteranForm);
      setFieldErrors({});
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        if (!userId && initialVeteranId == null) return;
        let v;
        if (userId) {
          v = await fetchVeteranByUserId(userId);
        } else if (initialVeteranId != null) {
          v = await fetchVeteranById(initialVeteranId);
        } else {
          return;
        }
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

  const deathYearRequired = isDeathYearRequired(form.status);

  const handleStatusChange = (status: string) => {
    const patch: Partial<VeteranForm> = { status };
    if (!isDeathYearRequired(status)) {
      patch.deathYear = "";
    }
    patchForm(patch);
  };

  const submitEdit = async () => {
    if (!veteranId) return;
    const clientErrors = validateVeteranProfileForm(form, t);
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
        deathYear: deathYearRequired ? toOptionalYear(form.deathYear) : null,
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

  return {
    t,
    veteranId,
    form,
    fieldErrors,
    loading,
    submitting,
    deathYearRequired,
    patchForm,
    handleStatusChange,
    statusLabel,
    submitEdit,
  };
}
