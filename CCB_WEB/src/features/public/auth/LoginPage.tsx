import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FormField } from "@/features/admin/_shared/crud";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { forgotPassword, login, registerUser } from "@/features/public/auth/authService";
import { resolvePostLoginPath } from "@/shared/auth/authRouting";
import { setAuth } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";

type AuthFieldErrors = Partial<
  Record<"fullName" | "email" | "password" | "confirmPassword", string>
>;

export function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [loading, setLoading] = useState(false);

  const clearField = (field: keyof AuthFieldErrors) => {
    setFieldErrors((errs) => {
      const next = { ...errs };
      delete next[field];
      return next;
    });
  };

  const validate = (): AuthFieldErrors => {
    const errs: AuthFieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errs.email = t("validation.required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = t("validation.email_invalid");
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        errs.fullName = t("validation.full_name_required");
      }
      if (!password) {
        errs.password = t("validation.password_required");
      } else if (password.length < 6) {
        errs.password = t("validation.password_min_length");
      }
      if (password !== confirmPassword) {
        errs.confirmPassword = t("validation.password_confirm_mismatch");
      }
    } else if (mode === "login") {
      if (!password) {
        errs.password = t("validation.password_required");
      }
    }

    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clientErrors = validate();
    if (hasFieldErrors(clientErrors)) {
      setFieldErrors(clientErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);

    try {
      if (mode === "login") {
        const result = await login(email.trim(), password);
        setAuth(result.accessToken, result.user, result.refreshToken);
        navigate(resolvePostLoginPath(result.user.roles, redirectFrom), {
          replace: true,
        });
      } else if (mode === "register") {
        await registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        });
        appToast.success(t("auth.register_success"));
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } else if (mode === "forgot") {
        await forgotPassword(email.trim());
        appToast.success(t("auth.forgot_password_hint"));
        setMode("login");
      }
    } catch (err) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
  };

  const title =
    mode === "login"
      ? t("auth.login_title")
      : mode === "register"
      ? t("auth.register_title")
      : t("auth.forgot_password_title");

  const hint =
    mode === "login"
      ? t("auth.login_hint")
      : mode === "register"
      ? t("auth.register_hint")
      : t("auth.forgot_password_description");

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{hint}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <FormField
                label={t("auth.full_name")}
                htmlFor="fullName"
                error={fieldErrors.fullName}
              >
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  aria-invalid={!!fieldErrors.fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearField("fullName");
                  }}
                />
              </FormField>
            )}

            <FormField
              label={t("users.fields.email")}
              htmlFor="email"
              error={fieldErrors.email}
            >
              <Input
                id="email"
                type="email"
                value={email}
                aria-invalid={!!fieldErrors.email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearField("email");
                }}
              />
            </FormField>

            {mode !== "forgot" && (
              <>
                <FormField
                  label={t("auth.password")}
                  htmlFor="password"
                  error={fieldErrors.password}
                >
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    aria-invalid={!!fieldErrors.password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearField("password");
                    }}
                  />
                </FormField>
                {mode === "register" && (
                  <FormField
                    label={t("auth.confirm_password")}
                    htmlFor="confirmPassword"
                    error={fieldErrors.confirmPassword}
                  >
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      aria-invalid={!!fieldErrors.confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearField("confirmPassword");
                      }}
                    />
                  </FormField>
                )}
              </>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner data-icon="inline-start" />}
              {loading
                ? mode === "login"
                  ? t("auth.logging_in")
                  : t("auth.saving")
                : mode === "login"
                  ? t("auth.login_button")
                  : mode === "register"
                    ? t("auth.register_button")
                    : t("auth.forgot_password_button")}
            </Button>
          </form>

          <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
            {mode === "login" && (
              <>
                <button
                  type="button"
                  className="text-left text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    setMode("forgot");
                    setFieldErrors({});
                  }}
                >
                  {t("auth.forgot_password_link")}
                </button>
                <button
                  type="button"
                  className="text-left text-primary underline-offset-4 hover:underline"
                  onClick={() => {
                    setMode("register");
                    setFieldErrors({});
                  }}
                >
                  {t("auth.register_link")}
                </button>
              </>
            )}
            {mode === "register" && (
              <button
                type="button"
                className="text-left text-primary underline-offset-4 hover:underline"
                onClick={() => {
                  setMode("login");
                  setFieldErrors({});
                }}
              >
                {t("auth.already_have_account")}
              </button>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                className="text-left text-primary underline-offset-4 hover:underline"
                onClick={() => {
                  setMode("login");
                  setFieldErrors({});
                }}
              >
                {t("auth.back_to_login")}
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
