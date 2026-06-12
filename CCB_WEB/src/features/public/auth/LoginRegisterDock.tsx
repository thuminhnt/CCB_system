import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import {
  REGISTER_FORM_ID,
  registerSubmitButtonClassName,
} from "@/features/public/auth/LoginAuthForm";
import { LoginModeLinks } from "@/features/public/auth/LoginModeLinks";
import type { useLoginPage } from "@/features/public/auth/useLoginPage";

type LoginRegisterDockProps = Pick<
  ReturnType<typeof useLoginPage>,
  "t" | "mode" | "switchMode" | "loading" | "submitLabel"
>;

export function LoginRegisterDock({
  t,
  mode,
  switchMode,
  loading,
  submitLabel,
}: LoginRegisterDockProps) {
  return (
    <div className="auth-shell__register-dock">
      <Button
        type="submit"
        form={REGISTER_FORM_ID}
        disabled={loading}
        className={registerSubmitButtonClassName}
      >
        {loading && <Spinner data-icon="inline-start" />}
        {submitLabel}
      </Button>
      <LoginModeLinks t={t} mode={mode} switchMode={switchMode} />
    </div>
  );
}
