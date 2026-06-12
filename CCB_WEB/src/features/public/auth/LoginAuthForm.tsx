import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import { FormField } from "@/features/admin/_shared/crud";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

export const REGISTER_FORM_ID = "auth-register-form";

export const registerSubmitButtonClassName =
  "auth-shell__cta mt-1 h-11 w-full rounded-lg text-sm font-semibold tracking-wide active:translate-y-px";

type LoginAuthFormProps = Pick<
  ReturnType<typeof useLoginPage>,
  | "t"
  | "mode"
  | "switchMode"
  | "fullName"
  | "setFullName"
  | "loginAccount"
  | "setLoginAccount"
  | "email"
  | "setEmail"
  | "nationalId"
  | "setNationalId"
  | "password"
  | "setPassword"
  | "confirmPassword"
  | "setConfirmPassword"
  | "fieldErrors"
  | "clearField"
  | "loading"
  | "submitLabel"
  | "handleSubmit"
>;

const submitButtonClassName = registerSubmitButtonClassName;

export function LoginAuthForm({
  t,
  mode,
  switchMode,
  fullName,
  setFullName,
  loginAccount,
  setLoginAccount,
  email,
  setEmail,
  nationalId,
  setNationalId,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  fieldErrors,
  clearField,
  loading,
  submitLabel,
  handleSubmit,
}: LoginAuthFormProps) {
  if (mode === "forgot") {
    return (
      <form onSubmit={handleSubmit} className="auth-shell__forgot-form">
        <FormField label={t("users.fields.email")} htmlFor="email" error={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={t("auth.email_example_placeholder")}
            value={email}
            aria-invalid={!!fieldErrors.email}
            className="auth-shell__input auth-shell__input--lg"
            onChange={(e) => {
              setEmail(e.target.value);
              clearField("email");
            }}
          />
        </FormField>

        <Button type="submit" disabled={loading} className={submitButtonClassName}>
          {loading && <Spinner data-icon="inline-start" />}
          {submitLabel}
        </Button>
      </form>
    );
  }

  if (mode === "register") {
    return (
      <form id={REGISTER_FORM_ID} onSubmit={handleSubmit} className="auth-shell__register-form">
        <section className="auth-shell__register-section" aria-labelledby="register-step-profile">
          <header className="auth-shell__register-section-head">
            <span className="auth-shell__register-step" aria-hidden>
              01
            </span>
            <div>
              <h3 id="register-step-profile" className="text-[0.9375rem] font-semibold tracking-wide text-brand-cream">
                {t("auth.register_step_profile")}
              </h3>
              <p className="mt-1 text-[0.8125rem] leading-snug text-brand-cream/60">
                {t("auth.register_step_profile_hint")}
              </p>
            </div>
          </header>

          <div className="auth-shell__register-grid">
            <div className="auth-shell__register-span-2">
              <FormField label={t("auth.full_name")} htmlFor="fullName" error={fieldErrors.fullName}>
                <Input
                  id="fullName"
                  type="text"
                  placeholder={t("auth.full_name_placeholder")}
                  value={fullName}
                  aria-invalid={!!fieldErrors.fullName}
                  className="auth-shell__input"
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearField("fullName");
                  }}
                />
              </FormField>
            </div>

            <FormField label={t("users.fields.email")} htmlFor="email" error={fieldErrors.email}>
              <Input
                id="email"
                type="email"
                placeholder={t("auth.email_example_placeholder")}
                value={email}
                aria-invalid={!!fieldErrors.email}
                className="auth-shell__input"
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearField("email");
                }}
              />
            </FormField>

            <FormField label={t("auth.national_id")} htmlFor="nationalId" error={fieldErrors.nationalId}>
              <Input
                id="nationalId"
                type="text"
                inputMode="numeric"
                placeholder={t("auth.national_id_placeholder")}
                value={nationalId}
                aria-invalid={!!fieldErrors.nationalId}
                className="auth-shell__input"
                onChange={(e) => {
                  setNationalId(e.target.value);
                  clearField("nationalId");
                }}
              />
            </FormField>
          </div>
        </section>

        <section className="auth-shell__register-section" aria-labelledby="register-step-security">
          <header className="auth-shell__register-section-head">
            <span className="auth-shell__register-step" aria-hidden>
              02
            </span>
            <div>
              <h3 id="register-step-security" className="text-[0.9375rem] font-semibold tracking-wide text-brand-cream">
                {t("auth.register_step_security")}
              </h3>
              <p className="mt-1 text-[0.8125rem] leading-snug text-brand-cream/60">
                {t("auth.register_step_security_hint")}
              </p>
            </div>
          </header>

          <div className="auth-shell__register-grid">
            <FormField label={t("auth.password")} htmlFor="password" error={fieldErrors.password}>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                aria-invalid={!!fieldErrors.password}
                className="auth-shell__input"
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField("password");
                }}
              />
            </FormField>

            <FormField
              label={t("auth.confirm_password")}
              htmlFor="confirmPassword"
              error={fieldErrors.confirmPassword}
            >
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                aria-invalid={!!fieldErrors.confirmPassword}
                className="auth-shell__input"
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearField("confirmPassword");
                }}
              />
            </FormField>
          </div>
        </section>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField label={t("auth.account_label")} htmlFor="loginAccount" error={fieldErrors.account}>
        <Input
          id="loginAccount"
          type="text"
          placeholder={t("auth.account_placeholder")}
          value={loginAccount}
          aria-invalid={!!fieldErrors.account}
          className="auth-shell__input"
          onChange={(e) => {
            setLoginAccount(e.target.value);
            clearField("account");
          }}
        />
      </FormField>

      <FormField label={t("auth.password")} htmlFor="password" error={fieldErrors.password}>
        <div className="relative">
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            aria-invalid={!!fieldErrors.password}
            className="auth-shell__input pr-28"
            onChange={(e) => {
              setPassword(e.target.value);
              clearField("password");
            }}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-gold underline-offset-4 hover:text-brand-cream hover:underline"
            onClick={() => switchMode("forgot")}
          >
            {t("auth.forgot_password_link")}
          </button>
        </div>
      </FormField>

      <Button type="submit" disabled={loading} className={submitButtonClassName}>
        {loading && <Spinner data-icon="inline-start" />}
        {submitLabel}
      </Button>
    </form>
  );
}
