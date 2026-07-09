import { useEffect, useRef, useState } from "react";
import { Camera, User as UserIcon, Award, BadgeCheck } from "lucide-react";
import { FormField } from "@/features/admin/_shared/crud";
import { ServiceHistoryDialog } from "@/features/admin/veterans/ServiceHistoryDialog";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { VeteranPortalPageShell } from "@/features/veteran/_shared/shell/VeteranPortalPageShell";
import { uploadMedia } from "@/shared/media/mediaService";
import {
  fetchMyVeteranProfile,
  updateVeteran,
} from "@/features/admin/veterans/veteransService";
import { VETERAN_STATUSES } from "@/features/admin/veterans/veteran.types";
import { fetchProfile, updateProfile } from "@/shared/profile/profileService";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import { formatServiceHistoryYearRange } from "@/features/admin/veterans/serviceHistoryDialog.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import {
  isDeathYearRequired,
  sanitizeProfilePhone,
  toOptionalYear,
  validateAccountForm,
  validateVeteranProfileForm,
  type AccountFieldErrors,
  type AccountForm,
  type ProfileMeta,
  type VeteranFieldErrors,
  type VeteranProfileForm,
} from "@/shared/profile/profileValidation";
import { ProfileAccountInfoSection } from "@/shared/profile/ProfileAccountInfoSection";
import { useReveal } from "@/shared/motion/useReveal";
import { ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Spinner } from "@/ui/spinner";
import { Textarea } from "@/ui/textarea";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { hasRole, updateStoredUser, subscribeStoredUser } from "@/lib/authStorage";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import { useI18n, type Locale } from "@/i18n/I18nProvider";
import { useTheme, type ThemeMode } from "@/theme/ThemeProvider";
import { VeteranCccdVerificationCard } from "@/features/veteran/verification/VeteranCccdVerificationCard";
import { VeteranMemoriesManager } from "@/features/veteran/memories/VeteranMemoriesManager";
import {
  ProfileCompletenessMeter,
  type ProfileCompletenessItem,
} from "@/shared/profile/ProfileCompletenessMeter";
import "@/features/user/_shared/portal/userPortalPages.css";
import "@/shared/profile/profilePage.css";

const emptyAccount: AccountForm = {
  fullName: "",
  email: "",
  phone: "",
  avatarUrl: "",
  preferredLanguage: "vi",
  preferredTheme: "system",
};

const emptyProfileMeta: ProfileMeta = {
  nationalId: "",
  roles: [],
  isActive: true,
  createdAt: "",
  updatedAt: null,
  mustChangePassword: false,
};

function resolveProfileLocale(value: string): Locale {
  return value === "en" ? "en" : "vi";
}

function resolveProfileTheme(value: string): ThemeMode {
  if (value === "light" || value === "dark" || value === "system") return value;
  return "system";
}

const emptyVeteran: VeteranProfileForm = {
  fullName: "",
  birthYear: "",
  deathYear: "",
  hometown: "",
  achievements: "",
  status: "active",
};

export function ProfilePage() {
  const { t, setLocale } = useI18n();
  const { setMode } = useTheme();
  const isVeteran = hasRole("veteran");

  const [account, setAccount] = useState<AccountForm>(emptyAccount);
  const [profileMeta, setProfileMeta] = useState<ProfileMeta>(emptyProfileMeta);
  const [veteranForm, setVeteranForm] = useState<VeteranProfileForm>(emptyVeteran);
  const [veteranId, setVeteranId] = useState<string | null>(null);
  const [accountErrors, setAccountErrors] = useState<AccountFieldErrors>({});
  const [veteranErrors, setVeteranErrors] = useState<VeteranFieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [serviceHistoryOpen, setServiceHistoryOpen] = useState(false);
  const [serviceHistories, setServiceHistories] = useState<ServiceHistory[]>([]);
  const [verificationStatus, setVerificationStatus] = useState<string>("none");
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.75, stagger: 0.06 }, [loading, isVeteran, veteranId]);

  const patchAccount = (patch: Partial<AccountForm>) => {
    setAccount((f) => ({ ...f, ...patch }));
    setAccountErrors((errs) => patchFieldErrors(errs, patch));
  };

  const patchVeteran = (patch: Partial<VeteranProfileForm>) => {
    setVeteranForm((f) => ({ ...f, ...patch }));
    setVeteranErrors((errs) => patchFieldErrors(errs, patch));
  };

  const handleVeteranStatusChange = (status: string) => {
    const patch: Partial<VeteranProfileForm> = { status };
    if (!isDeathYearRequired(status)) {
      patch.deathYear = "";
    }
    patchVeteran(patch);
  };

  const deathYearRequired = isDeathYearRequired(veteranForm.status);

  const statusLabel = (status: string) => {
    const key = `veterans.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const buildProfilePayload = (overrides?: Partial<AccountForm>) => {
    const data = { ...account, ...overrides };
    return {
      fullName: data.fullName.trim(),
      email: data.email.trim(),
      phone: sanitizeProfilePhone(data.phone) || null,
      avatarUrl: data.avatarUrl.trim() || null,
      preferredLanguage: resolveProfileLocale(data.preferredLanguage),
      preferredTheme: resolveProfileTheme(data.preferredTheme),
    };
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const me = await fetchProfile();
        if (cancelled) return;

        setAccount({
          fullName: me.fullName,
          email: me.email ?? "",
          phone: me.phone ?? "",
          avatarUrl: me.avatarUrl ?? "",
          preferredLanguage: resolveProfileLocale(me.preferredLanguage),
          preferredTheme: resolveProfileTheme(me.preferredTheme),
        });
        setProfileMeta({
          nationalId: me.nationalId ?? "",
          roles: me.roles,
          isActive: me.isActive,
          createdAt: me.createdAt,
          updatedAt: me.updatedAt ?? null,
          mustChangePassword: me.mustChangePassword ?? false,
        });
        setLocale(resolveProfileLocale(me.preferredLanguage));
        setMode(resolveProfileTheme(me.preferredTheme));
        updateStoredUser({
          fullName: me.fullName,
          email: me.email,
          avatarUrl: me.avatarUrl ?? null,
          verificationStatus: me.verificationStatus ?? "none",
        });
        setVerificationStatus(me.verificationStatus ?? "none");
        setAccountErrors({});

        if (isVeteran) {
          try {
            const v = await fetchMyVeteranProfile();
            if (cancelled) return;
            setVeteranId(v.id);
            setVeteranForm({
              fullName: v.fullName,
              birthYear: v.birthYear != null ? String(v.birthYear) : "",
              deathYear: v.deathYear != null ? String(v.deathYear) : "",
              hometown: v.hometown ?? "",
              achievements: v.achievements ?? "",
              status: v.status,
            });
            setVeteranErrors({});

            try {
              const histories = await fetchServiceHistoryByVeteran(v.id);
              if (!cancelled) setServiceHistories(histories);
            } catch {
              // ignore
            }
          } catch {
            if (!cancelled) {
              setVeteranId(null);
              setVeteranForm(emptyVeteran);
            }
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          appToast.error(formatApiError(err, t, "profile.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [isVeteran, t, setLocale, setMode]);

  useEffect(() => {
    return subscribeStoredUser((user) => {
      if (user?.verificationStatus) setVerificationStatus(user.verificationStatus);
    });
  }, []);

  useEffect(() => {
    if (!serviceHistoryOpen && veteranId) {
      void fetchServiceHistoryByVeteran(veteranId)
        .then((histories) => setServiceHistories(histories))
        .catch(() => {});
    }
  }, [serviceHistoryOpen, veteranId]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await uploadMedia(file, "user");
      const url = res.fileUrl;
      const updated = await updateProfile(buildProfilePayload({ avatarUrl: url }));
      const savedUrl = updated.avatarUrl ?? url;
      patchAccount({ avatarUrl: savedUrl });
      updateStoredUser({
        fullName: updated.fullName,
        email: updated.email,
        avatarUrl: savedUrl,
      });
      appToast.success(t("profile.avatar_upload_success"));
    } catch {
      appToast.error(t("profile.avatar_upload_failed"));
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const accErrs = validateAccountForm(account, t);
    const vetErrs = isVeteran && veteranId ? validateVeteranProfileForm(veteranForm, t) : {};
    setAccountErrors(accErrs);
    setVeteranErrors(vetErrs);
    if (Object.keys(accErrs).length > 0 || Object.keys(vetErrs).length > 0) return;

    setSubmitting(true);
    try {
      const updated = await updateProfile(buildProfilePayload());

      if (isVeteran && veteranId) {
        await updateVeteran(veteranId, {
          fullName: veteranForm.fullName.trim(),
          birthYear: toOptionalYear(veteranForm.birthYear),
          deathYear: deathYearRequired ? toOptionalYear(veteranForm.deathYear) : null,
          hometown: veteranForm.hometown.trim() || null,
          achievements: veteranForm.achievements.trim() || null,
          status: veteranForm.status,
        });
      }

      updateStoredUser({
        fullName: updated.fullName,
        email: updated.email,
        avatarUrl: updated.avatarUrl ?? account.avatarUrl ?? null,
        roles: updated.roles,
      });

      const nextLocale = resolveProfileLocale(updated.preferredLanguage);
      const nextTheme = resolveProfileTheme(updated.preferredTheme);
      setLocale(nextLocale);
      setMode(nextTheme);
      patchAccount({
        preferredLanguage: nextLocale,
        preferredTheme: nextTheme,
        phone: updated.phone ?? "",
      });
      setProfileMeta((prev) => ({
        ...prev,
        roles: updated.roles,
        updatedAt: updated.updatedAt ?? prev.updatedAt,
      }));

      appToast.success(t("profile.save_success"));
    } catch (err: unknown) {
      const parsed = parseApiFieldErrors(err, t);
      const { _form, ...fields } = parsed;
      const acc: AccountFieldErrors = {};
      const vet: VeteranFieldErrors = {};
      for (const [key, msg] of Object.entries(fields)) {
        if (key in emptyAccount) acc[key as keyof AccountForm] = msg;
        else if (key in emptyVeteran) vet[key as keyof VeteranProfileForm] = msg;
      }
      if (Object.keys(acc).length > 0) setAccountErrors(acc);
      if (Object.keys(vet).length > 0) setVeteranErrors(vet);
      if (_form || (Object.keys(acc).length === 0 && Object.keys(vet).length === 0)) {
        appToast.error(formatApiError(err, t, "profile.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const avatarUrl = resolveMediaUrl(account.avatarUrl);
  const displayName = veteranId ? veteranForm.fullName || account.fullName : account.fullName;
  const isVerified = verificationStatus === "verified";

  const completenessItems: ProfileCompletenessItem[] = [
    { key: "avatar", labelKey: "profile.completeness.items.avatar", done: !!account.avatarUrl.trim() },
    { key: "birth_year", labelKey: "profile.completeness.items.birth_year", done: !!veteranForm.birthYear.trim() },
    { key: "hometown", labelKey: "profile.completeness.items.hometown", done: !!veteranForm.hometown.trim() },
    { key: "bio", labelKey: "profile.completeness.items.bio", done: !!veteranForm.achievements.trim() },
    { key: "service_history", labelKey: "profile.completeness.items.service_history", done: serviceHistories.length > 0 },
    { key: "verified", labelKey: "profile.completeness.items.verified", done: isVerified },
  ];

  const avatarBlock = (
    <div className={isVeteran && veteranId ? "vcb-profile-id__avatar-wrapper" : "uc-profile__avatar-wrapper"}>
      <div className={isVeteran && veteranId ? "vcb-profile-id__avatar" : "uc-profile__avatar"}>
        {avatarUrl ? (
          <img src={avatarUrl} alt="" />
        ) : (
          <UserIcon
            className={
              isVeteran && veteranId
                ? "vcb-profile-id__avatar-fallback size-14"
                : "uc-profile__avatar-fallback size-14"
            }
            strokeWidth={1.15}
          />
        )}
        {isVeteran && veteranId && isVerified ? (
          <span className="vcb-profile-id__verified-mark" aria-label={t("veteran_verification.verified_avatar")}>
            <BadgeCheck className="size-4" strokeWidth={2.25} />
          </span>
        ) : null}
        {avatarUploading ? (
          <div
            className={
              isVeteran && veteranId ? "vcb-profile__avatar-overlay" : "uc-profile__avatar-overlay"
            }
          >
            <Spinner className="size-4" />
          </div>
        ) : null}
      </div>
      <label
        className={isVeteran && veteranId ? "vcb-profile__avatar-btn" : "uc-profile__avatar-btn"}
        title={t("profile.change_avatar")}
      >
        <Camera className="size-3.5" strokeWidth={1.75} />
        {!(isVeteran && veteranId) && <span>{t("profile.change_avatar")}</span>}
        <input
          type="file"
          accept="image/*"
          disabled={avatarUploading || submitting}
          onChange={(e) => void handleAvatarUpload(e)}
        />
      </label>
    </div>
  );

  const accountFields = (
    <>
      <FormField
        label={t("users.fields.full_name")}
        htmlFor="profile-full-name"
        error={accountErrors.fullName}
      >
        <Input
          id="profile-full-name"
          aria-invalid={!!accountErrors.fullName}
          value={account.fullName}
          disabled={submitting}
          onChange={(e) => patchAccount({ fullName: e.target.value })}
        />
      </FormField>
      <FormField label={t("users.fields.email")} htmlFor="profile-email" error={accountErrors.email}>
        <Input
          id="profile-email"
          type="email"
          autoComplete="email"
          aria-invalid={!!accountErrors.email}
          value={account.email}
          disabled={submitting}
          onChange={(e) => patchAccount({ email: e.target.value })}
        />
      </FormField>
      <FormField label={t("users.fields.phone")} htmlFor="profile-phone" error={accountErrors.phone}>
        <Input
          id="profile-phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="0912345678"
          aria-invalid={!!accountErrors.phone}
          value={account.phone}
          disabled={submitting}
          onChange={(e) => patchAccount({ phone: sanitizeProfilePhone(e.target.value) })}
        />
      </FormField>
      <FormField
        label={t("profile.preferred_language")}
        htmlFor="profile-preferred-language"
      >
        <Select
          value={account.preferredLanguage}
          onValueChange={(value) => patchAccount({ preferredLanguage: value })}
          disabled={submitting}
        >
          <SelectTrigger id="profile-preferred-language" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="vi">{t("language.vi")}</SelectItem>
            <SelectItem value="en">{t("language.en")}</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
      <FormField label={t("profile.preferred_theme")} htmlFor="profile-preferred-theme">
        <Select
          value={account.preferredTheme}
          onValueChange={(value) => patchAccount({ preferredTheme: value })}
          disabled={submitting}
        >
          <SelectTrigger id="profile-preferred-theme" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">{t("theme.light")}</SelectItem>
            <SelectItem value="dark">{t("theme.dark")}</SelectItem>
            <SelectItem value="system">{t("theme.system")}</SelectItem>
          </SelectContent>
        </Select>
      </FormField>
    </>
  );

  const veteranFieldGroupClass = isVeteran
    ? "vcb-profile__field-group"
    : "uc-profile__field-group";
  const veteranSplitClass = isVeteran
    ? "vcb-profile__fields vcb-profile__fields--split"
    : "uc-profile__fields uc-profile__fields--split";

  const veteranFields = veteranId ? (
    <div className={isVeteran ? "vcb-profile__fields--grouped" : "uc-profile__fields--grouped"}>
      <div className={veteranFieldGroupClass}>
        <FormField
          label={t("veterans.fields.full_name")}
          htmlFor="profile-veteran-name"
          error={veteranErrors.fullName}
        >
          <Input
            id="profile-veteran-name"
            aria-invalid={!!veteranErrors.fullName}
            value={veteranForm.fullName}
            disabled={submitting}
            onChange={(e) => patchVeteran({ fullName: e.target.value })}
          />
        </FormField>
      </div>
      <div className={`${veteranFieldGroupClass} ${veteranSplitClass}`}>
        <FormField
          label={t("veterans.fields.birth_year")}
          htmlFor="profile-veteran-birth"
          error={veteranErrors.birthYear}
        >
          <Input
            id="profile-veteran-birth"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="yyyy"
            aria-invalid={!!veteranErrors.birthYear}
            value={veteranForm.birthYear}
            disabled={submitting}
            onChange={(e) =>
              patchVeteran({ birthYear: e.target.value.replace(/\D/g, "").slice(0, 4) })
            }
          />
        </FormField>
        <FormField
          label={t("veterans.fields.death_year")}
          htmlFor="profile-veteran-death"
          error={veteranErrors.deathYear}
        >
          <Input
            id="profile-veteran-death"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="yyyy"
            aria-invalid={!!veteranErrors.deathYear}
            value={veteranForm.deathYear}
            disabled={submitting || !deathYearRequired}
            onChange={(e) =>
              patchVeteran({ deathYear: e.target.value.replace(/\D/g, "").slice(0, 4) })
            }
          />
        </FormField>
      </div>
      <div className={`${veteranFieldGroupClass} ${veteranSplitClass}`}>
        <FormField label={t("veterans.fields.hometown")} htmlFor="profile-veteran-home">
          <Input
            id="profile-veteran-home"
            value={veteranForm.hometown}
            disabled={submitting}
            onChange={(e) => patchVeteran({ hometown: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("veterans.fields.status")}
          htmlFor="profile-veteran-status"
          error={veteranErrors.status}
        >
          <Select
            value={veteranForm.status}
            disabled={submitting}
            onValueChange={handleVeteranStatusChange}
          >
            <SelectTrigger id="profile-veteran-status" aria-invalid={!!veteranErrors.status}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VETERAN_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {statusLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <div
        className={`${veteranFieldGroupClass} ${isVeteran ? "vcb-profile__field-group--wide" : "uc-profile__field-group--wide"}`}
      >
        <FormField
          label={t("veterans.fields.achievements")}
          htmlFor="profile-veteran-achievements"
        >
          <Textarea
            id="profile-veteran-achievements"
            rows={5}
            value={veteranForm.achievements}
            disabled={submitting}
            onChange={(e) => patchVeteran({ achievements: e.target.value })}
          />
        </FormField>
      </div>
      <div className={isVeteran ? "vcb-profile__service-block" : "uc-profile__service-block"}>
        <div className="vcb-profile__service-header w-full">
          <div className="flex items-center gap-2 mb-4">
            <Award className="vcb-profile__service-icon" strokeWidth={1.5} />
            <h3 className="text-sm font-semibold text-amber-900">{t("users.actions.service_history")}</h3>
          </div>
          {serviceHistories.length > 0 ? (
            <div className="vcb-profile__service-list">
              {serviceHistories.map((sh) => (
                <div key={sh.id} className="vcb-profile__service-item">
                  <div className="vcb-profile__service-item-meta">
                    <span className="vcb-profile__service-item-years">{formatServiceHistoryYearRange(sh)}</span>
                    {sh.periodName && <span className="vcb-profile__service-item-period">{sh.periodName}</span>}
                  </div>
                  <div className="vcb-profile__service-item-content">
                    <p className="vcb-profile__service-item-title">
                      {sh.roleTitle ? <span className="vcb-profile__service-item-role">{sh.roleTitle}</span> : null}
                      {sh.roleTitle && sh.unitName ? " — " : ""}
                      {sh.unitName ? <strong className="vcb-profile__service-item-unit">{sh.unitName}</strong> : null}
                    </p>
                    {sh.regionName && <p className="vcb-profile__service-item-region">{sh.regionName}</p>}
                    {sh.note && <p className="vcb-profile__service-item-note">{sh.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={isVeteran ? "vcb-profile__service-desc" : "uc-profile__service-desc"}>
              {t("profile.service_history_desc")}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={submitting}
          onClick={() => setServiceHistoryOpen(true)}
          className="mt-2"
        >
          {t("profile.service_history_button")}
        </Button>
      </div>
      {isVeteran ? (
        <VeteranMemoriesManager
          veteranId={veteranId}
          veteranName={veteranForm.fullName}
          embedded
        />
      ) : null}
    </div>
  ) : null;

  const saveButton = (
    <Button type="submit" disabled={submitting || avatarUploading}>
      {submitting && <Spinner data-icon="inline-start" />}
      {submitting ? t("common.loading") : t("common.save")}
    </Button>
  );

  const formBody = loading ? (
    <ContentLoadingState
      variant={isVeteran ? "veteran-portal" : "portal"}
      data-reveal
    />
  ) : isVeteran && veteranId ? (
    <form onSubmit={(e) => void handleSubmit(e)} className="vcb-profile">
      <div className="vcb-profile-layout">
        <aside className="vcb-profile-id" data-reveal>
          <span className="vcb-profile-id__ribbon" aria-hidden="true" />
          {avatarBlock}
          <p className="vcb-profile-id__name">{displayName}</p>
          <p className="vcb-profile-id__meta">{t("veteran_portal.profile_id_meta")}</p>
          <VeteranCccdVerificationCard
            veteranForm={veteranForm}
            patchVeteran={patchVeteran}
            patchAccountFullName={(fullName) => patchAccount({ fullName })}
          />
          <ProfileCompletenessMeter items={completenessItems} />
          <div className={`vcb-profile-id__status-badge vcb-profile-id__status-badge--${veteranForm.status}`}>
            <span className="vcb-profile-id__status-dot" />
            <span className="vcb-profile-id__status-text">{statusLabel(veteranForm.status)}</span>
          </div>
        </aside>
        <div className="vcb-profile-panels">
          <section className="vcb-profile__card" data-reveal>
            <header className="vcb-profile__card-head">
              <h2 className="vcb-profile__card-title">{t("profile.account_section")}</h2>
              <p className="vcb-profile__card-desc">{t("profile.account_section_desc")}</p>
            </header>
            <div className="vcb-profile__fields vcb-profile__fields--split">{accountFields}</div>
          </section>
          <ProfileAccountInfoSection
            meta={profileMeta}
            verificationStatus={verificationStatus}
            variant="veteran"
          />
          <section className="vcb-profile__card vcb-profile__card--ccb" data-reveal>
            <header className="vcb-profile__card-head">
              <h2 className="vcb-profile__card-title">{t("profile.veteran_section")}</h2>
              <p className="vcb-profile__card-desc">{t("profile.veteran_section_desc")}</p>
            </header>
            {veteranFields}
            <div className="vcb-profile__actions">{saveButton}</div>
          </section>
        </div>
      </div>
      <ServiceHistoryDialog
        open={serviceHistoryOpen}
        onOpenChange={setServiceHistoryOpen}
        veteranId={veteranId}
        veteranName={veteranForm.fullName}
      />
    </form>
  ) : (
    <form onSubmit={(e) => void handleSubmit(e)} className="uc-profile">
      <section className="uc-profile__card" data-reveal>
        <header className="uc-profile__card-head">
          <h2 className="uc-profile__card-title">{t("profile.account_section")}</h2>
          <p className="uc-profile__card-desc">{t("profile.account_section_desc")}</p>
        </header>
        <div className="uc-profile__account-layout">
          <div className="uc-profile__avatar-col">{avatarBlock}</div>
          <div className="uc-profile__fields uc-profile__fields--split">{accountFields}</div>
        </div>
        {!(isVeteran && veteranId) ? <div className="uc-profile__actions">{saveButton}</div> : null}
      </section>
      <ProfileAccountInfoSection
        meta={profileMeta}
        verificationStatus={verificationStatus}
      />
      {isVeteran && veteranId ? (
        <section className="uc-profile__card" data-reveal>
          <header className="uc-profile__card-head">
            <h2 className="uc-profile__card-title">{t("profile.veteran_section")}</h2>
            <p className="uc-profile__card-desc">{t("profile.veteran_section_desc")}</p>
          </header>
          {veteranFields}
          <div className="uc-profile__actions">{saveButton}</div>
        </section>
      ) : null}
      {isVeteran && !veteranId ? (
        <p className="uc-profile__hint" data-reveal>
          {t("profile.veteran_not_linked")}
        </p>
      ) : null}
      {isVeteran && veteranId ? (
        <ServiceHistoryDialog
          open={serviceHistoryOpen}
          onOpenChange={setServiceHistoryOpen}
          veteranId={veteranId}
          veteranName={veteranForm.fullName}
        />
      ) : null}
    </form>
  );

  if (isVeteran) {
    return (
      <VeteranPortalPageShell
        rootRef={rootRef}
        hideBand
        title={t("profile.title")}
      >
        {formBody}
      </VeteranPortalPageShell>
    );
  }

  return (
    <UserPortalPageShell rootRef={rootRef} hideBand title={t("profile.title")}>
      {formBody}
    </UserPortalPageShell>
  );
}
