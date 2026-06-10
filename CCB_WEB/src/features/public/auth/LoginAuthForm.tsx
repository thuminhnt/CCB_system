import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { Input } from "@/ui/input";
import { FormField } from "@/features/admin/_shared/crud";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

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
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {mode === "register" && (
        <FormField label={t("auth.full_name")} htmlFor="fullName" error={fieldErrors.fullName}>
          <Input
            id="fullName"
            type="text"
            placeholder={t("auth.full_name_placeholder")}
            value={fullName}
            aria-invalid={!!fieldErrors.fullName}
            className="h-11"
            onChange={(e) => {
              setFullName(e.target.value);
              clearField("fullName");
            }}
          />
        </FormField>
      )}

      {mode === "login" ? (
        <FormField label={t("auth.account_label")} htmlFor="loginAccount" error={fieldErrors.account}>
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
        </FormField>
      ) : (
        <FormField label={t("users.fields.email")} htmlFor="email" error={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            placeholder={t("auth.email_example_placeholder")}
            value={email}
            aria-invalid={!!fieldErrors.email}
            className="h-11"
            onChange={(e) => {
              setEmail(e.target.value);
              clearField("email");
            }}
          />
        </FormField>
      )}

      {mode === "register" && (
        <FormField label={t("auth.national_id")} htmlFor="nationalId" error={fieldErrors.nationalId}>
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
        </FormField>
      )}

      {mode !== "forgot" && (
        <>
          <FormField label={t("auth.password")} htmlFor="password" error={fieldErrors.password}>
            <div className="relative">
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                aria-invalid={!!fieldErrors.password}
                className="h-11"
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearField("password");
                }}
              />
              {mode === "login" && (
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  onClick={() => switchMode("forgot")}
                >
                  {t("auth.forgot_password_link")}
                </button>
              )}
            </div>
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
                placeholder="••••••••"
                value={confirmPassword}
                aria-invalid={!!fieldErrors.confirmPassword}
                className="h-11"
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearField("confirmPassword");
                }}
              />
            </FormField>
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
  );
}
