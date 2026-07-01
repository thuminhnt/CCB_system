import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Spinner } from "@/ui/spinner";
import type { VeteranVerificationRequest } from "@/features/veteran/verification/veteranVerification.types";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useState } from "react";

type VeteranVerificationDetailDialogProps = {
  open: boolean;
  request: VeteranVerificationRequest | null;
  acting: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string, reason?: string) => Promise<void>;
};

export function VeteranVerificationDetailDialog({
  open,
  request,
  acting,
  onOpenChange,
  onApprove,
  onReject,
}: VeteranVerificationDetailDialogProps) {
  const { t } = useI18n();
  const [rejectReason, setRejectReason] = useState("");

  if (!request) return null;

  const imageSrc = resolveMediaUrl(request.imageUrl);
  const isPending = request.status === "pending";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setRejectReason("");
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{request.userFullName}</DialogTitle>
          <DialogDescription>{request.userEmail ?? request.userId}</DialogDescription>
        </DialogHeader>

        {imageSrc ? (
          <img
            src={imageSrc}
            alt=""
            className="max-h-64 w-full rounded-md border object-contain bg-muted/30"
          />
        ) : null}

        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">{t("users.fields.full_name")}</dt>
            <dd className="font-medium">{request.extractedFullName}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t("users.fields.national_id")}</dt>
            <dd className="font-medium">{request.nationalId ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t("veterans.fields.birth_year")}</dt>
            <dd className="font-medium">{request.extractedBirthYear ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t("veterans.fields.hometown")}</dt>
            <dd className="font-medium">{request.extractedHometown ?? "—"}</dd>
          </div>
        </dl>

        {isPending ? (
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="reject-reason">
              {t("admin.veteran_verifications.reject_reason")}
            </label>
            <Input
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={t("admin.veteran_verifications.reject_reason_placeholder")}
            />
          </div>
        ) : request.rejectReason ? (
          <p className="text-sm text-destructive">{request.rejectReason}</p>
        ) : null}

        {isPending ? (
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="destructive"
              disabled={acting}
              onClick={() => void onReject(request.id, rejectReason)}
            >
              {acting ? <Spinner data-icon="inline-start" /> : null}
              {t("admin.veteran_verifications.reject")}
            </Button>
            <Button type="button" disabled={acting} onClick={() => void onApprove(request.id)}>
              {acting ? <Spinner data-icon="inline-start" /> : null}
              {t("admin.veteran_verifications.approve")}
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
