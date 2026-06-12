import { useLoginPage } from "@/features/public/auth/useLoginPage";
import { LoginGoogleSection } from "@/features/public/auth/LoginGoogleSection";
import { LoginAuthForm } from "@/features/public/auth/LoginAuthForm";
import { LoginModeLinks } from "@/features/public/auth/LoginModeLinks";
import { LoginDevAccounts } from "@/features/public/auth/LoginDevAccounts";

export function LoginPage() {
  const auth = useLoginPage();

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card px-10 py-10 shadow-lg">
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
          <span className="text-lg font-semibold tracking-tight text-foreground">
            {auth.t("auth.app_brand")}
          </span>
        </div>

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{auth.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{auth.subtitle}</p>
        </div>

        {auth.mode === "login" && (
          <LoginGoogleSection t={auth.t} handleGoogleSuccess={auth.handleGoogleSuccess} />
        )}

        <LoginAuthForm {...auth} />

        <LoginModeLinks t={auth.t} mode={auth.mode} switchMode={auth.switchMode} />

        {auth.mode === "login" && (
          <LoginDevAccounts
            t={auth.t}
            loading={auth.loading}
            handleDevLogin={auth.handleDevLogin}
          />
        )}

        <p className="mt-10 text-center text-xs text-muted-foreground">
          {auth.t("layout.footer", {
            year: new Date().getFullYear(),
            app: auth.t("auth.app_brand"),
          })}
        </p>
      </div>
    </div>
  );
}
