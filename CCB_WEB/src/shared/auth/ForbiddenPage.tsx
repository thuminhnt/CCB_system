import { Link } from "react-router-dom";
import { Button } from "@/ui/button";
import { AuthHeroDrum } from "@/shared/auth/AuthHeroDrum";
import { AuthShellFloatControls } from "@/shared/auth/AuthShellFloatControls";
import { getDefaultHomePath } from "@/shared/auth/authRouting";
import { getStoredUser } from "@/lib/authStorage";
import { useAuthShellScope } from "@/shared/shell/useAuthShellScope";
import { useI18n } from "@/i18n/I18nProvider";
import "./forbidden.css";

export function ForbiddenPage() {
  const { t } = useI18n();
  useAuthShellScope();
  const roles = getStoredUser()?.roles ?? [];
  const homePath = getDefaultHomePath(roles);

  return (
    <div className="forbidden-page">
      <AuthShellFloatControls />

      <div className="forbidden-page__backdrop" aria-hidden="true" />
      <div className="forbidden-page__vignette" aria-hidden="true" />

      <main className="forbidden-page__stage">
        <div className="forbidden-page__compose">
          <AuthHeroDrum variant="stage" className="forbidden-page__drum-slot" />

          <article className="forbidden-page__glass">
            <header className="forbidden-page__card-head">
              <span className="forbidden-page__code auth-shell__font-display">403</span>
              <div className="forbidden-page__card-head-text">
                <p className="forbidden-page__eyebrow">{t("forbidden.eyebrow")}</p>
                <div className="forbidden-page__card-rule" aria-hidden="true" />
              </div>
            </header>

            <h1 className="forbidden-page__title auth-shell__font-display">
              {t("forbidden.hero_title")}
            </h1>
            <p className="forbidden-page__desc">{t("forbidden.description")}</p>

            <div className="forbidden-page__actions">
              <Button
                asChild
                className="forbidden-page__cta h-11 w-full rounded-lg text-sm font-semibold tracking-wide sm:w-auto sm:min-w-44"
              >
                <Link to={homePath}>{t("forbidden.back_home")}</Link>
              </Button>
            </div>
          </article>
        </div>

        <p className="forbidden-page__footer">
          {t("layout.footer", {
            year: new Date().getFullYear(),
            app: t("auth.app_brand"),
          })}
        </p>
      </main>
    </div>
  );
}
