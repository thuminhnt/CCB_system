import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, ShieldAlert, ShieldQuestion, X } from "lucide-react";
import { Button } from "@/ui/button";
import { getStoredUser, subscribeStoredUser } from "@/lib/authStorage";
import { PROFILE_PATH } from "@/shared/auth/authRouting";
import { useI18n } from "@/i18n/I18nProvider";

const DISMISS_KEY = "ccb.veteran.verificationBanner.dismissed";

/**
 * Nhắc veteran hoàn tất xác thực CCCD cho tới khi được duyệt.
 * Trạng thái đọc từ StoredUser (đồng bộ với /profile qua subscribeStoredUser).
 */
export function VeteranVerificationBanner() {
  const { t } = useI18n();
  const [status, setStatus] = useState<string>(
    () => getStoredUser()?.verificationStatus ?? "none"
  );
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    return subscribeStoredUser((user) => {
      setStatus(user?.verificationStatus ?? "none");
    });
  }, []);

  if (status === "verified") return null;
  if (status === "pending" && dismissed) return null;
  if (dismissed && status !== "rejected") return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  let icon = <ShieldQuestion className="size-5" strokeWidth={1.75} />;
  let title = t("veteran_home.verification_banner.none_title");
  let desc = t("veteran_home.verification_banner.none_desc");
  let cta: string | null = t("veteran_home.verification_banner.none_cta");
  let tone = "is-info";

  if (status === "rejected") {
    icon = <ShieldAlert className="size-5" strokeWidth={1.75} />;
    title = t("veteran_home.verification_banner.rejected_title");
    desc = t("veteran_home.verification_banner.rejected_desc");
    cta = t("veteran_home.verification_banner.rejected_cta");
    tone = "is-danger";
  } else if (status === "pending") {
    icon = <BadgeCheck className="size-5" strokeWidth={1.75} />;
    title = t("veteran_home.verification_banner.pending_title");
    desc = t("veteran_home.verification_banner.pending_desc");
    cta = null;
    tone = "is-pending";
  }

  return (
    <div className={`veteran-verify-banner ${tone}`} data-reveal role="status">
      <span className="veteran-verify-banner__icon" aria-hidden="true">
        {icon}
      </span>
      <div className="veteran-verify-banner__body">
        <p className="veteran-verify-banner__title">{title}</p>
        <p className="veteran-verify-banner__desc">{desc}</p>
      </div>
      <div className="veteran-verify-banner__actions">
        {cta ? (
          <Button asChild size="sm">
            <Link to={PROFILE_PATH}>{cta}</Link>
          </Button>
        ) : null}
        <button
          type="button"
          className="veteran-verify-banner__dismiss"
          onClick={dismiss}
          aria-label={t("veteran_home.verification_banner.dismiss")}
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
