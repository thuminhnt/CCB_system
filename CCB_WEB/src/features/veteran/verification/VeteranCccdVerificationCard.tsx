import { BadgeCheck, IdCard } from "lucide-react";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Spinner } from "@/ui/spinner";
import { useVeteranCccdVerification } from "@/features/veteran/verification/useVeteranCccdVerification";
import type { VeteranProfileForm } from "@/shared/profile/profileValidation";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type VeteranCccdVerificationCardProps = {
  veteranForm: VeteranProfileForm;
  patchVeteran: (patch: Partial<VeteranProfileForm>) => void;
  patchAccountFullName: (fullName: string) => void;
};

export function VeteranCccdVerificationCard({
  veteranForm,
  patchVeteran,
  patchAccountFullName,
}: VeteranCccdVerificationCardProps) {
  const { t } = useI18n();
  const v = useVeteranCccdVerification({
    veteranForm,
    patchVeteran,
    patchAccountFullName,
  });

  const statusLabel = () => {
    switch (v.verificationStatus) {
      case "verified":
        return t("veteran_verification.status_verified");
      case "pending":
        return t("veteran_verification.status_pending");
      case "rejected":
        return t("veteran_verification.status_rejected");
      default:
        return null;
    }
  };

  const badge = statusLabel();

  return (
    <div className="vcb-profile-id__verify-block">
      <input
        ref={v.fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void v.handleFileChange(file);
        }}
      />

      {badge ? (
        <p
          className={cn(
            "vcb-profile-id__verify-badge",
            `vcb-profile-id__verify-badge--${v.verificationStatus}`
          )}
        >
          {v.verificationStatus === "verified" ? (
            <BadgeCheck className="size-3.5 shrink-0" aria-hidden />
          ) : null}
          <span>{badge}</span>
        </p>
      ) : null}

      {v.verificationStatus === "rejected" && v.status?.latestRequest?.rejectReason ? (
        <p className="vcb-profile-id__verify-reject-reason">
          {v.status.latestRequest.rejectReason}
        </p>
      ) : null}

      {v.canSubmitNew ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="vcb-profile-id__verify-btn"
          disabled={v.statusLoading || v.extracting}
          onClick={v.handlePickFile}
        >
          {v.extracting ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <IdCard data-icon="inline-start" className="size-3.5" />
          )}
          {t("veteran_verification.button")}
        </Button>
      ) : null}

      <Dialog open={v.dialogOpen} onOpenChange={(open) => !open && v.closeDialog()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("veteran_verification.dialog_title")}</DialogTitle>
            <DialogDescription>{t("veteran_verification.dialog_desc")}</DialogDescription>
          </DialogHeader>

          {v.previewUrl ? (
            <img
              src={v.previewUrl}
              alt=""
              className="max-h-40 w-full rounded-md border object-contain"
            />
          ) : null}

          {v.extracting ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              {t("veteran_verification.extracting")}
            </div>
          ) : (
            <ul className="space-y-1 text-sm">
              <li>
                <span className="text-muted-foreground">{t("users.fields.full_name")}: </span>
                <strong>{veteranForm.fullName || "—"}</strong>
              </li>
              <li>
                <span className="text-muted-foreground">{t("veterans.fields.birth_year")}: </span>
                <strong>{veteranForm.birthYear || "—"}</strong>
              </li>
              <li>
                <span className="text-muted-foreground">{t("veterans.fields.hometown")}: </span>
                <strong>{veteranForm.hometown || "—"}</strong>
              </li>
            </ul>
          )}

          {!v.extracting ? (
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={v.consent}
                onChange={(e) => v.setConsent(e.target.checked)}
                className="mt-1"
              />
              <span>{t("veteran_verification.consent_label")}</span>
            </label>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={v.closeDialog} disabled={v.submitting}>
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={() => void v.handleSubmit()}
              disabled={v.extracting || v.submitting || !v.uploadedImageUrl}
            >
              {v.submitting ? <Spinner data-icon="inline-start" /> : null}
              {t("veteran_verification.submit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
