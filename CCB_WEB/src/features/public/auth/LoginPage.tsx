import { useLoginPage } from "@/features/public/auth/useLoginPage";
import { LoginGoogleSection } from "@/features/public/auth/LoginGoogleSection";
import { LoginAuthForm } from "@/features/public/auth/LoginAuthForm";
import { LoginRegisterDock } from "@/features/public/auth/LoginRegisterDock";
import { LoginModeLinks } from "@/features/public/auth/LoginModeLinks";
import { LoginDevAccounts } from "@/features/public/auth/LoginDevAccounts";
import { AuthHeroDrum } from "@/shared/auth/AuthHeroDrum";
import { AuthShellFloatControls } from "@/shared/auth/AuthShellFloatControls";
import { useAuthShellScope } from "@/shared/shell/useAuthShellScope";
import { CcbBrandLogoMark } from "@/shared/brand/CcbBrandLogoMark";
import { cn } from "@/lib/utils";
import "./loginPage.css";

const cardTitleClassName =
  "auth-shell__font-display m-0 text-balance text-[clamp(1.65rem,3vw,2rem)] font-bold leading-[1.1] tracking-tight text-brand-cream";

const cardSubtitleClassName = "mt-2.5 text-[0.9375rem] leading-relaxed text-brand-cream/72";

export function LoginPage() {
  const auth = useLoginPage();
  useAuthShellScope();
  const isRegister = auth.mode === "register";
  const isForgot = auth.mode === "forgot";

  return (
    <div
      className={cn(
        "auth-shell",
        isRegister && "auth-shell--register"
      )}
    >
      <div className="auth-shell__page-backdrop" aria-hidden="true" />

      <AuthShellFloatControls />

      <aside className="auth-shell__hero" aria-hidden="true">
        <AuthHeroDrum variant="hero" />
        <div className="auth-shell__hero-vignette" />
        <div className="auth-shell__hero-scrim" />
        <div className="auth-shell__hero-content">
          <div className="mb-8 flex items-center gap-3 lg:mb-10">
            <CcbBrandLogoMark className="size-14 shadow-lg shadow-brand-red/35" />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-wide text-brand-cream">
                {auth.t("auth.hero_brand_primary")}
              </span>
              <span className="text-[0.65rem] tracking-[0.2em] text-brand-cream/75">
                {auth.t("auth.hero_brand_secondary")}
              </span>
            </div>
          </div>

          <div
            key={auth.mode}
            className={cn("auth-shell__hero-copy", "auth-shell__mode-enter")}
          >
            {isRegister ? (
              <>
                <p className="auth-shell__hero-eyebrow">{auth.t("auth.register_hero_eyebrow")}</p>
                <h1 className="auth-shell__hero-title">{auth.t("auth.register_hero_title")}</h1>
                <p className="auth-shell__hero-motto">{auth.t("public.landing.banner_motto")}</p>
                <p className="auth-shell__hero-desc auth-shell__hero-desc--register">
                  {auth.t("auth.register_hero_desc")}
                </p>
                <div className="auth-shell__hero-rule" />
              </>
            ) : isForgot ? (
              <>
                <p className="auth-shell__hero-eyebrow">{auth.t("auth.forgot_hero_eyebrow")}</p>
                <h1 className="auth-shell__hero-title">{auth.t("auth.forgot_hero_title")}</h1>
                <p className="auth-shell__hero-motto">{auth.t("auth.forgot_hero_motto")}</p>
                <p className="auth-shell__hero-desc auth-shell__hero-desc--forgot">
                  {auth.t("auth.forgot_hero_desc")}
                </p>
                <div className="auth-shell__hero-rule" />
              </>
            ) : (
              <>
                <p className="auth-shell__hero-eyebrow">{auth.t("auth.hero_eyebrow")}</p>
                <h1 className="auth-shell__hero-title">{auth.t("auth.hero_title")}</h1>
                <p className="auth-shell__hero-motto">{auth.t("public.landing.banner_motto")}</p>
                <p className="auth-shell__hero-desc">{auth.t("public.landing.footer_description")}</p>
                <div className="auth-shell__hero-rule" />
              </>
            )}
          </div>
        </div>
      </aside>

      <main className="auth-shell__panel">
        <div className="auth-shell__panel-inner">
          <div className="auth-shell__mobile-brand">
            <CcbBrandLogoMark className="size-11 shadow-md shadow-brand-red/25" />
            <div className="auth-shell__mobile-brand-text">
              <span className="text-[0.9375rem] font-bold tracking-wide text-brand-cream">
                {auth.t("auth.app_brand")}
              </span>
              <span className="text-[0.6875rem] font-medium tracking-[0.16em] text-brand-cream/65 uppercase">
                {auth.t("auth.hero_brand_secondary")}
              </span>
            </div>
          </div>

          {isRegister ? (
            <>
              <div key={auth.mode} className={cn("auth-shell__panel-body", "auth-shell__mode-enter")}>
                <header className="auth-shell__page-head">
                  <p className="auth-shell__page-eyebrow">{auth.t("auth.register_hero_eyebrow")}</p>
                  <h2 className={cardTitleClassName}>{auth.title}</h2>
                  <p className={cardSubtitleClassName}>{auth.subtitle}</p>
                </header>

                <div className="auth-shell__register-shell">
                  <aside
                    className="auth-shell__offset-note auth-shell__offset-note--start"
                    aria-label={auth.t("auth.register_hero_note")}
                  >
                    <span className="auth-shell__offset-note-mark" aria-hidden>
                      ✦
                    </span>
                    <p>{auth.t("auth.register_hero_note")}</p>
                  </aside>

                  <div className="auth-shell__surface auth-shell__surface--wide">
                    <LoginAuthForm {...auth} />
                  </div>
                </div>
              </div>

              <div key={`${auth.mode}-dock`} className="auth-shell__mode-enter">
                <LoginRegisterDock
                  t={auth.t}
                  mode={auth.mode}
                  switchMode={auth.switchMode}
                  loading={auth.loading}
                  submitLabel={auth.submitLabel}
                />
              </div>
            </>
          ) : (
            <div key={auth.mode} className={cn("auth-shell__panel-body", "auth-shell__mode-enter")}>
            {isForgot ? (
              <div className="auth-shell__card">
                <header className="auth-shell__card-header">
                  <h2 className={cardTitleClassName}>{auth.title}</h2>
                  <p className={cardSubtitleClassName}>{auth.subtitle}</p>
                </header>

                <LoginAuthForm {...auth} />

                <LoginModeLinks t={auth.t} mode={auth.mode} switchMode={auth.switchMode} />
              </div>
            ) : (
              <div className="auth-shell__card">
                <header className="auth-shell__card-header">
                  <h2 className={cardTitleClassName}>{auth.title}</h2>
                  <p className={cardSubtitleClassName}>{auth.subtitle}</p>
                </header>

                <LoginGoogleSection t={auth.t} handleGoogleSuccess={auth.handleGoogleSuccess} />

                <LoginAuthForm {...auth} />

                <LoginModeLinks t={auth.t} mode={auth.mode} switchMode={auth.switchMode} />

                <LoginDevAccounts
                  t={auth.t}
                  loading={auth.loading}
                  handleDevLogin={auth.handleDevLogin}
                />
              </div>
            )}
            </div>
          )}

          <p className="auth-shell__footer">
            {auth.t("layout.footer", {
              year: new Date().getFullYear(),
              app: auth.t("auth.app_brand"),
            })}
          </p>
        </div>
      </main>
    </div>
  );
}
