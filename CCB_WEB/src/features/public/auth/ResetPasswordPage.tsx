import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FormField } from "@/features/admin/_shared/crud";
import { resetPassword } from "@/features/public/auth/authService";
import { isValidEmail, validatePasswordStrength } from "@/features/public/auth/authValidation";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";

type ResetFieldErrors = Partial<
  Record<"email" | "password" | "confirmPassword", string>
>;

export function ResetPasswordPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [token] = useState(searchParams.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ResetFieldErrors>({});
  const [loading, setLoading] = useState(false);

  const clearField = (field: keyof ResetFieldErrors) => {
    setFieldErrors((errs) => {
      const next = { ...errs };
      delete next[field];
      return next;
    });
  };

  const validate = (): ResetFieldErrors => {
    const errs: ResetFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errs.email = t("validation.required");
    } else if (!isValidEmail(trimmedEmail)) {
      errs.email = t("validation.email_invalid");
    }

    if (!password) {
      errs.password = t("validation.password_required");
    } else {
      const strength = validatePasswordStrength(password);
      if (!strength.minLength) {
        errs.password = t("validation.password_min_length");
      } else if (!strength.hasCase) {
        errs.password = t("validation.password_case_required");
      }
    }

    if (password !== confirmPassword) {
      errs.confirmPassword = t("validation.password_confirm_mismatch");
    }

    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) {
      appToast.error(t("auth.invalid_reset_token"));
      return;
    }

    const clientErrors = validate();
    if (hasFieldErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      await resetPassword({
        email: email.trim(),
        token,
        newPassword: password,
        confirmPassword,
      });
      appToast.success(t("auth.reset_password_success"));
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      const apiFieldErrors = parseApiFieldErrors(err, t);
      if (apiFieldErrors.newPassword) {
        apiFieldErrors.password = apiFieldErrors.newPassword;
        delete apiFieldErrors.newPassword;
      }
      if (hasFieldErrors(apiFieldErrors)) {
        setFieldErrors(apiFieldErrors as ResetFieldErrors);
      } else {
        appToast.error(formatApiError(err, t, "common.request_failed"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t("auth.reset_password_title")}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("auth.reset_password_description")}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              label={t("users.fields.email")}
              htmlFor="reset-email"
              error={fieldErrors.email}
            >
              <Input
                id="reset-email"
                type="email"
                value={email}
                readOnly={!!searchParams.get("email")}
                aria-invalid={!!fieldErrors.email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearField("email");
                }}
              />
            </FormField>

            <FormField
              label={t("auth.new_password")}
              htmlFor="reset-password"
              error={fieldErrors.password}
            >
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                aria-invalid={!!fieldErrors.password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField("password");
                }}
              />
            </FormField>

            <FormField
              label={t("auth.confirm_password")}
              htmlFor="reset-confirm-password"
              error={fieldErrors.confirmPassword}
            >
              <Input
                id="reset-confirm-password"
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

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner data-icon="inline-start" />}
              {loading ? t("auth.saving") : t("auth.reset_password_button")}
            </Button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            <Link to="/login" className="text-primary underline-offset-4 hover:underline">
              {t("auth.back_to_login")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
