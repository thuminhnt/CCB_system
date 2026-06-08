import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword } from "@/features/public/auth/authService";
import {
  validatePasswordStrength,
} from "@/features/public/auth/authValidation";
import { resolvePostLoginPath } from "@/shared/auth/authRouting";
import { getStoredUser, updateStoredUser } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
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
    if (Object.keys(errs).length > 0) {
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
    } catch (err) {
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
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" htmlFor="current-password">
                {t("auth.current_password")}
              </label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.currentPassword;
                    return next;
                  });
                }}
                aria-invalid={!!fieldErrors.currentPassword}
              />
              {fieldErrors.currentPassword && (
                <p className="text-xs text-destructive">{fieldErrors.currentPassword}</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="new-password">
              {t("auth.new_password")}
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.newPassword;
                  return next;
                });
              }}
              aria-invalid={!!fieldErrors.newPassword}
            />
            {fieldErrors.newPassword && (
              <p className="text-xs text-destructive">{fieldErrors.newPassword}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="confirm-password">
              {t("auth.confirm_password")}
            </label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.confirmPassword;
                  return next;
                });
              }}
              aria-invalid={!!fieldErrors.confirmPassword}
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-destructive">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <Button type="submit" disabled={loading} className="mt-2 w-full">
            {loading && <Spinner data-icon="inline-start" />}
            {loading ? t("auth.saving") : t("auth.change_password_button")}
          </Button>
        </form>
      </div>
    </div>
  );
}
