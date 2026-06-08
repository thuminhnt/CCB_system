import { useEffect, useState } from "react";
import { Camera, User as UserIcon } from "lucide-react";
import { FormField } from "@/features/admin/_shared/crud";
import { ServiceHistoryDialog } from "@/features/admin/veterans/ServiceHistoryDialog";
import { uploadMedia } from "@/shared/media/mediaService";
import {
  fetchMyVeteranProfile,
  updateVeteran,
} from "@/features/admin/veterans/veteransService";
import { VETERAN_STATUSES } from "@/features/admin/veterans/veteran.types";
import { fetchProfile, updateProfile } from "@/shared/profile/profileService";
import {
  isDeathYearRequired,
  toOptionalYear,
  validateAccountForm,
  validateVeteranProfileForm,
  type AccountFieldErrors,
  type AccountForm,
  type VeteranFieldErrors,
  type VeteranProfileForm,
} from "@/shared/profile/profileValidation";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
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
import { hasRole, updateStoredUser } from "@/lib/authStorage";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";
import { VeteranParticipationPanel } from "@/features/user/veteran/VeteranParticipationPanel";

const emptyAccount: AccountForm = {
  fullName: "",
  email: "",
  avatarUrl: "",
};

const emptyVeteran: VeteranProfileForm = {
  fullName: "",
  birthYear: "",
  deathYear: "",
  hometown: "",
  achievements: "",
  status: "active",
};

export function ProfilePage() {
  const { t } = useI18n();
  const isVeteran = hasRole("veteran");

  const [account, setAccount] = useState<AccountForm>(emptyAccount);
  const [veteranForm, setVeteranForm] = useState<VeteranProfileForm>(emptyVeteran);
  const [veteranId, setVeteranId] = useState<string | null>(null);
  const [accountErrors, setAccountErrors] = useState<AccountFieldErrors>({});
  const [veteranErrors, setVeteranErrors] = useState<VeteranFieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [serviceHistoryOpen, setServiceHistoryOpen] = useState(false);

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
      avatarUrl: data.avatarUrl.trim() || null,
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
          email: me.email,
          avatarUrl: me.avatarUrl ?? "",
        });
        updateStoredUser({
          fullName: me.fullName,
          email: me.email,
          avatarUrl: me.avatarUrl ?? null,
        });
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
          } catch {
            if (!cancelled) {
              setVeteranId(null);
              setVeteranForm(emptyVeteran);
            }
          }
        }
      } catch (err) {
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
  }, [isVeteran, t]);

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

      appToast.success(t("profile.save_success"));
    } catch (err) {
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

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <Spinner className="size-4 text-muted-foreground" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="mx-auto flex w-full max-w-2xl flex-col gap-6"
    >


      <Card>
        <CardHeader>
          <CardTitle>{t("profile.account_section")}</CardTitle>
          <CardDescription>{t("profile.account_section_desc")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-secondary">
              {(() => {
                const avatarUrl = resolveMediaUrl(account.avatarUrl);
                return avatarUrl ? (
                  <img
                    key={account.avatarUrl}
                    src={avatarUrl}
                    alt=""
                    className="aspect-square h-full w-full object-cover"
                  />
                ) : (
                  <UserIcon className="size-10 text-muted-foreground" />
                );
              })()}
              {avatarUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                  <Spinner className="size-4" />
                </div>
              )}
            </div>
            <div className="relative">
              <Input
                type="file"
                accept="image/*"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={(e) => void handleAvatarUpload(e)}
                disabled={avatarUploading || submitting}
              />
              <Badge variant="outline" className="pointer-events-none gap-2 px-3 py-1 text-sm font-normal">
                <Camera className="h-4 w-4" />
                {t("profile.change_avatar")}
              </Badge>
            </div>
          </div>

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

          <FormField
            label={t("users.fields.email")}
            htmlFor="profile-email"
            error={accountErrors.email}
          >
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
        </CardContent>
      </Card>

      {isVeteran && veteranId && (
        <Card>
          <CardHeader>
            <CardTitle>{t("profile.veteran_section")}</CardTitle>
            <CardDescription>{t("profile.veteran_section_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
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
            <div className="grid grid-cols-2 gap-4">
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
                    patchVeteran({
                      birthYear: e.target.value.replace(/\D/g, "").slice(0, 4),
                    })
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
                    patchVeteran({
                      deathYear: e.target.value.replace(/\D/g, "").slice(0, 4),
                    })
                  }
                />
              </FormField>
            </div>
            <FormField
              label={t("veterans.fields.hometown")}
              htmlFor="profile-veteran-home"
            >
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
                <SelectTrigger
                  id="profile-veteran-status"
                  aria-invalid={!!veteranErrors.status}
                >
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
            <FormField
              label={t("veterans.fields.achievements")}
              htmlFor="profile-veteran-achievements"
            >
              <Textarea
                id="profile-veteran-achievements"
                rows={3}
                value={veteranForm.achievements}
                disabled={submitting}
                onChange={(e) => patchVeteran({ achievements: e.target.value })}
              />
            </FormField>
            <div className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-4">
              <p className="text-sm text-muted-foreground">
                {t("profile.service_history_desc")}
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setServiceHistoryOpen(true)}
              >
                {t("profile.service_history_button")}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isVeteran && veteranId && (
        <Card>
          <CardContent className="pt-6">
            <VeteranParticipationPanel veteranId={veteranId} />
          </CardContent>
        </Card>
      )}

      {isVeteran && veteranId && (
        <ServiceHistoryDialog
          open={serviceHistoryOpen}
          onOpenChange={setServiceHistoryOpen}
          veteranId={veteranId}
          veteranName={veteranForm.fullName}
        />
      )}

      {isVeteran && !veteranId && (
        <p className="text-sm text-muted-foreground">{t("profile.veteran_not_linked")}</p>
      )}

      <Button type="submit" disabled={submitting || avatarUploading} className="w-full sm:w-auto">
        {submitting && <Spinner data-icon="inline-start" />}
        {submitting ? t("common.loading") : t("common.save")}
      </Button>
    </form>
  );
}
