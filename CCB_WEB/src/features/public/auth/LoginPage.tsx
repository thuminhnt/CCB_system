import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import {
  forgotPassword,
  login,
  registerUser,
  loginWithGoogle,
} from "@/features/public/auth/authService";
import { isValidEmail, isValidLoginAccount, isValidNationalId, validatePasswordStrength } from "@/features/public/auth/authValidation";
import { DEV_LOGIN_ACCOUNTS } from "@/features/public/auth/devLoginAccounts";
import { resolvePostLoginPath } from "@/shared/auth/authRouting";
import { setAuth } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { hasFieldErrors } from "@/lib/crudForm";

type AuthFieldErrors = Partial<
  Record<"fullName" | "account" | "email" | "nationalId" | "password" | "confirmPassword", string>
>;

// ─── Minimal inline field wrapper (no dependency on FormField) ────────────────
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}



// ─── Main page ────────────────────────────────────────────────────────────────
export function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [loginAccount, setLoginAccount] = useState("");
  const [email, setEmail] = useState("");
  const [nationalId, setNationalId] = useState("");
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

    if (mode === "login") {
      const trimmedAccount = loginAccount.trim();
      if (!trimmedAccount) {
        errs.account = t("validation.required");
      } else if (!isValidLoginAccount(trimmedAccount)) {
        errs.account = t("validation.login_account_invalid");
      }
      if (!password) errs.password = t("validation.password_required");
      return errs;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = t("validation.required");
    } else if (!isValidEmail(trimmedEmail)) {
      errs.email = t("validation.email_invalid");
    }

    if (mode === "register") {
      if (!fullName.trim()) errs.fullName = t("validation.full_name_required");
      if (!nationalId.trim()) {
        errs.nationalId = t("validation.national_id_required");
      } else if (!isValidNationalId(nationalId)) {
        errs.nationalId = t("validation.national_id_invalid");
      }
      if (!password) {
        errs.password = t("validation.password_required");
      } else {
        const strength = validatePasswordStrength(password);
        if (!strength.minLength) errs.password = t("validation.password_min_length");
        else if (!strength.hasCase) errs.password = t("validation.password_case_required");
      }
      if (password !== confirmPassword)
        errs.confirmPassword = t("validation.password_confirm_mismatch");
    }

    return errs;
  };

  const handleDevLogin = async (accountEmail: string, accountPassword: string) => {
    setLoginAccount(accountEmail);
    setPassword(accountPassword);
    setFieldErrors({});
    setLoading(true);
    try {
      const result = await login(accountEmail, accountPassword);
      setAuth(result.accessToken, result.user, result.refreshToken);
      navigate(
        resolvePostLoginPath(
          result.user.roles,
          redirectFrom,
          result.user.mustChangePassword
        ),
        { replace: true }
      );
    } catch (err) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) return;
    setLoading(true);
    setFieldErrors({});
    try {
      const result = await loginWithGoogle(response.credential);
      setAuth(result.accessToken, result.user, result.refreshToken);
      navigate(
        resolvePostLoginPath(
          result.user.roles,
          redirectFrom,
          result.user.mustChangePassword
        ),
        { replace: true }
      );
    } catch (err) {
      appToast.error(formatApiError(err, t, "common.request_failed"));
    } finally {
      setLoading(false);
    }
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
        const result = await login(loginAccount.trim(), password);
        setAuth(result.accessToken, result.user, result.refreshToken);
        navigate(
          resolvePostLoginPath(
            result.user.roles,
            redirectFrom,
            result.user.mustChangePassword
          ),
          { replace: true }
        );
      } else if (mode === "register") {
        await registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          nationalId: nationalId.trim(),
          password,
          confirmPassword,
        });
        appToast.success(t("auth.register_success"));
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setNationalId("");
      } else if (mode === "forgot") {
        await forgotPassword(email.trim());
        appToast.success(t("auth.forgot_password_hint"));
        setMode("login");
      }
    } catch (err) {
      if (mode === "register") {
        const apiFieldErrors = parseApiFieldErrors(err, t);
        if (hasFieldErrors(apiFieldErrors)) {
          setFieldErrors(apiFieldErrors as AuthFieldErrors);
        } else {
          appToast.error(formatApiError(err, t, "common.request_failed"));
        }
      } else {
        appToast.error(formatApiError(err, t, "common.request_failed"));
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── Derived labels ──────────────────────────────────────────────────────────
  const title =
    mode === "login"
      ? t("auth.login_title")
      : mode === "register"
      ? t("auth.register_title")
      : t("auth.forgot_password_title");

  const subtitle =
    mode === "login"
      ? t("auth.login_hint")
      : mode === "register"
      ? t("auth.register_hint")
      : t("auth.forgot_password_description");

  const submitLabel = loading
    ? mode === "login"
      ? t("auth.logging_in")
      : t("auth.saving")
    : mode === "login"
    ? t("auth.login_button")
    : mode === "register"
    ? t("auth.register_button")
    : t("auth.forgot_password_button");

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-lg px-10 py-10">
          {/* Logo */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold shadow-md"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
              }}
            >
              CCB
            </div>
            <span className="text-lg font-semibold tracking-tight text-foreground">CCB System</span>
          </div>

          {/* Header */}
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          </div>

          {/* Google login — only on login mode */}
          {mode === "login" && (
            <div className="mb-6">
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => appToast.error("auth.google_login_failed")}
                  width="360"
                  theme="outline"
                  shape="rectangular"
                  text="continue_with"
                />
              </div>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-background px-3 text-xs uppercase tracking-widest text-muted-foreground">
                    {t("auth.or_login_with_account")}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === "register" && (
              <Field label={t("auth.full_name")} error={fieldErrors.fullName}>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Nguyễn Văn A"
                  value={fullName}
                  aria-invalid={!!fieldErrors.fullName}
                  className="h-11"
                  onChange={(e) => { setFullName(e.target.value); clearField("fullName"); }}
                />
              </Field>
            )}

            {mode === "login" ? (
              <Field label={t("auth.account_label")} error={fieldErrors.account}>
                <Input
                  id="loginAccount"
                  type="text"
                  placeholder={t("auth.account_placeholder")}
                  value={loginAccount}
                  aria-invalid={!!fieldErrors.account}
                  className="h-11"
                  onChange={(e) => {
                    setLoginAccount(e.target.value);
                    clearField("account");
                  }}
                />
              </Field>
            ) : (
              <Field label={t("users.fields.email")} error={fieldErrors.email}>
                <Input
                  id="email"
                  type="email"
                  placeholder="ten@example.com"
                  value={email}
                  aria-invalid={!!fieldErrors.email}
                  className="h-11"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearField("email");
                  }}
                />
              </Field>
            )}

            {mode === "register" && (
              <Field label={t("auth.national_id")} error={fieldErrors.nationalId}>
                <Input
                  id="nationalId"
                  type="text"
                  inputMode="numeric"
                  placeholder={t("auth.national_id_placeholder")}
                  value={nationalId}
                  aria-invalid={!!fieldErrors.nationalId}
                  className="h-11"
                  onChange={(e) => {
                    setNationalId(e.target.value);
                    clearField("nationalId");
                  }}
                />
              </Field>
            )}

            {mode !== "forgot" && (
              <>
                <Field label={t("auth.password")} error={fieldErrors.password}>
                  <div className="relative">
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      aria-invalid={!!fieldErrors.password}
                      className="h-11"
                      onChange={(e) => { setPassword(e.target.value); clearField("password"); }}
                    />
                    {mode === "login" && (
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary hover:underline underline-offset-4 font-medium"
                        onClick={() => { setMode("forgot"); setFieldErrors({}); }}
                      >
                        {t("auth.forgot_password_link")}
                      </button>
                    )}
                  </div>
                </Field>

                {mode === "register" && (
                  <Field label={t("auth.confirm_password")} error={fieldErrors.confirmPassword}>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      aria-invalid={!!fieldErrors.confirmPassword}
                      className="h-11"
                      onChange={(e) => { setConfirmPassword(e.target.value); clearField("confirmPassword"); }}
                    />
                  </Field>
                )}
              </>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="mt-1 h-11 w-full text-sm font-semibold tracking-wide"
            >
              {loading && <Spinner data-icon="inline-start" />}
              {submitLabel}
            </Button>
          </form>

          {/* Footer links */}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {mode === "login" && (
              <span className="text-muted-foreground">
                Chưa có tài khoản?{" "}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => { setMode("register"); setFieldErrors({}); }}
                >
                  {t("auth.register_link")}
                </button>
              </span>
            )}
            {mode === "register" && (
              <span className="text-muted-foreground">
                Đã có tài khoản?{" "}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => { setMode("login"); setFieldErrors({}); }}
                >
                  {t("auth.already_have_account")}
                </button>
              </span>
            )}
            {mode === "forgot" && (
              <button
                type="button"
                className="font-medium text-primary underline-offset-4 hover:underline"
                onClick={() => { setMode("login"); setFieldErrors({}); }}
              >
                ← {t("auth.back_to_login")}
              </button>
            )}
          </div>

          {/* Dev accounts */}
          {import.meta.env.DEV && mode === "login" && (
            <div className="mt-8 rounded-xl border border-border bg-muted/30 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {t("auth.dev_accounts_title")}
              </p>
              <div className="flex flex-col gap-1.5">
                {DEV_LOGIN_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    disabled={loading}
                    className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-left text-xs transition-all hover:border-primary/50 hover:bg-accent disabled:opacity-50"
                    onClick={() => handleDevLogin(account.email, account.password)}
                  >
                    <div>
                      <span className="font-semibold text-foreground block">
                        {t(`auth.dev_role.${account.role}`)}
                      </span>
                      <span className="text-muted-foreground">
                        {account.email} / {account.password}
                      </span>
                    </div>
                    <svg
                      className="h-3.5 w-3.5 text-muted-foreground shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}
        <p className="mt-10 text-center text-xs text-muted-foreground">
          © 2025 CCB System. Bảo lưu mọi quyền.
        </p>
      </div>
    </div>
  );
}
