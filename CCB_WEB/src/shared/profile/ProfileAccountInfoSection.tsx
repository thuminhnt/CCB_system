import { Link } from "react-router-dom";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { FormField } from "@/features/admin/_shared/crud";
import { formatLocaleDate, formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { useI18n } from "@/i18n/I18nProvider";
import type { ProfileMeta } from "@/shared/profile/profileValidation";
import { cn } from "@/lib/utils";

type ProfileAccountInfoSectionProps = {
  meta: ProfileMeta;
  verificationStatus: string;
  variant?: "portal" | "veteran";
};

function displayOrFallback(value: string | null | undefined, fallback: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function verificationLabel(t: (key: string) => string, status: string) {
  switch (status) {
    case "verified":
      return t("veteran_verification.status_verified");
    case "pending":
      return t("veteran_verification.status_pending");
    case "rejected":
      return t("veteran_verification.status_rejected");
    default:
      return t("profile.verification_none");
  }
}

function roleLabel(t: (key: string) => string, role: string) {
  const key = `roles.${role}`;
  const label = t(key);
  return label === key ? role : label;
}

export function ProfileAccountInfoSection({
  meta,
  verificationStatus,
  variant = "portal",
}: ProfileAccountInfoSectionProps) {
  const { t, locale } = useI18n();
  const cardClass = variant === "veteran" ? "vcb-profile__card" : "uc-profile__card";
  const headClass = variant === "veteran" ? "vcb-profile__card-head" : "uc-profile__card-head";
  const titleClass = variant === "veteran" ? "vcb-profile__card-title" : "uc-profile__card-title";
  const descClass = variant === "veteran" ? "vcb-profile__card-desc" : "uc-profile__card-desc";
  const fieldsClass =
    variant === "veteran"
      ? "vcb-profile__fields vcb-profile__fields--split"
      : "uc-profile__fields uc-profile__fields--split";

  return (
    <section className={cardClass} data-reveal>
      <header className={headClass}>
        <h2 className={titleClass}>{t("profile.account_info_section")}</h2>
        <p className={descClass}>{t("profile.account_info_section_desc")}</p>
      </header>
      {meta.mustChangePassword ? (
        <div className="uc-profile__password-hint" role="status">
          <p>{t("profile.must_change_password_hint")}</p>
          <Link to="/change-password" className="uc-profile__password-link">
            {t("profile.change_password_link")}
          </Link>
        </div>
      ) : null}
      <div className={fieldsClass}>
        <FormField label={t("users.fields.national_id")} htmlFor="profile-national-id">
          <Input
            id="profile-national-id"
            readOnly
            value={displayOrFallback(meta.nationalId, t("profile.not_set"))}
            className="bg-muted/40"
          />
        </FormField>
        <FormField label={t("users.fields.roles")} htmlFor="profile-roles">
          <div
            id="profile-roles"
            className={cn(
              "flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-muted/40 px-3 py-2"
            )}
          >
            {meta.roles.length > 0 ? (
              meta.roles.map((role) => (
                <Badge key={role} variant="secondary">
                  {roleLabel(t, role)}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">{t("profile.not_set")}</span>
            )}
          </div>
        </FormField>
        <FormField label={t("profile.verification_label")} htmlFor="profile-verification">
          <Input
            id="profile-verification"
            readOnly
            value={verificationLabel(t, verificationStatus)}
            className="bg-muted/40"
          />
        </FormField>
        <FormField label={t("users.fields.status")} htmlFor="profile-account-status">
          <Input
            id="profile-account-status"
            readOnly
            value={
              meta.isActive ? t("users.status.active") : t("users.status.inactive")
            }
            className="bg-muted/40"
          />
        </FormField>
        <FormField label={t("profile.member_since")} htmlFor="profile-created-at">
          <Input
            id="profile-created-at"
            readOnly
            value={formatLocaleDate(meta.createdAt, locale)}
            className="bg-muted/40"
          />
        </FormField>
        <FormField label={t("profile.last_updated")} htmlFor="profile-updated-at">
          <Input
            id="profile-updated-at"
            readOnly
            value={
              meta.updatedAt
                ? formatLocaleDateTime(meta.updatedAt, locale)
                : t("profile.not_set")
            }
            className="bg-muted/40"
          />
        </FormField>
      </div>
    </section>
  );
}
