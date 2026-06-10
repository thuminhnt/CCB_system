import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FormField } from "@/features/admin/_shared/crud";
import { changePassword } from "@/features/public/auth/authService";
import { validatePasswordStrength } from "@/features/public/auth/authValidation";
import { resolvePostLoginPath } from "@/shared/auth/authRouting";
import { getStoredUser, updateStoredUser } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Spinner } from "@/ui/spinner";

type FieldErrors = Partial<
  Record<"currentPassword" | "newPassword" | "confirmPassword", string>
>;

export function ChangePasswordPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const user = getStoredUser();
  const mustChange = user?.mustChangePassword ?? false;

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const clearField = (field: keyof FieldErrors) => {
    setFieldErrors((errs) => {
      const next = { ...errs };
      delete next[field];
      return next;
    });
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!mustChange && !currentPassword) {
      errs.currentPassword = t("validation.password_required");
    }
    if (!newPassword) {
      errs.newPassword = t("validation.password_required");
    } else {
      const strength = validatePasswordStrength(newPassword);
      if (!strength.minLength) errs.newPassword = t("validation.password_min_length");
      else if (!strength.hasCase) errs.newPassword = t("validation.password_case_required");
    }
    if (newPassword !== confirmPassword) {
      errs.confirmPassword = t("validation.password_confirm_mismatch");
    }
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (hasFieldErrors(errs)) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      await changePassword({
        currentPassword: mustChange ? undefined : currentPassword,
        newPassword,
        confirmPassword,
      });
      updateStoredUser({ mustChangePassword: false });
      appToast.success(t("auth.password_changed"));
      navigate(
        resolvePostLoginPath(user?.roles ?? [], null, false),
        { replace: true }
      );
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "auth.change_password_failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card px-10 py-10 shadow-lg">
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("auth.change_password_title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mustChange
              ? t("auth.change_password_required_hint")
              : t("auth.change_password_hint")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!mustChange && (
            <FormField
              label={t("auth.current_password")}
              htmlFor="current-password"
              error={fieldErrors.currentPassword}
            >
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                aria-invalid={!!fieldErrors.currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  clearField("currentPassword");
                }}
              />
            </FormField>
          )}

          <FormField
            label={t("auth.new_password")}
            htmlFor="new-password"
            error={fieldErrors.newPassword}
          >
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              aria-invalid={!!fieldErrors.newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                clearField("newPassword");
              }}
            />
          </FormField>

          <FormField
            label={t("auth.confirm_password")}
            htmlFor="confirm-password"
            error={fieldErrors.confirmPassword}
          >
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              aria-invalid={!!fieldErrors.confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearField("confirmPassword");
              }}
            />
          </FormField>

          <Button type="submit" disabled={loading} className="mt-2 w-full">
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? t("auth.saving") : t("auth.change_password_button")}
          </Button>
        </form>
      </div>
    </div>
  );
}
