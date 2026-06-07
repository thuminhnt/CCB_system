import { Link } from "react-router-dom";
import { ShieldXIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { getDefaultHomePath } from "@/shared/auth/authRouting";
import { getStoredUser } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import "./forbidden.css";

export function ForbiddenPage() {
  const { t } = useI18n();
  const roles = getStoredUser()?.roles ?? [];
  const homePath = getDefaultHomePath(roles);

  return (
    <div className="forbidden-page">
      <div className="forbidden-page__card">
        <ShieldXIcon className="forbidden-page__icon" aria-hidden />
        <h1 className="forbidden-page__title">{t("forbidden.title")}</h1>
        <p className="forbidden-page__description">{t("forbidden.description")}</p>
        <Button asChild variant="outline">
          <Link to={homePath}>{t("forbidden.back_home")}</Link>
        </Button>
      </div>
    </div>
  );
}
