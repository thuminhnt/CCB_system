import { useEffect, useRef, useState } from "react";
import { ImagePlus, Save, X } from "lucide-react";
import { updateCommunityAppeal } from "@/features/admin/community-appeals/communityAppealsService";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { uploadMediaFile } from "@/shared/media/mediaService";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Input } from "@/ui/input";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type CommunityAppealBankEditDialogProps = {
  appeal: CommunityAppeal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (updated: CommunityAppeal) => void;
};

export function CommunityAppealBankEditDialog({
  appeal,
  open,
  onOpenChange,
  onSaved,
}: CommunityAppealBankEditDialogProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [bankImageUrl, setBankImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);

  useEffect(() => {
    if (!appeal || !open) return;
    setBankName(appeal.bankName ?? "");
    setBankAccount(appeal.bankAccount ?? "");
    setTransferNote(appeal.transferNote ?? "");
    setBankImageUrl(appeal.bankImageUrl ?? "");
  }, [appeal, open]);

  const handleQrUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !appeal) return;
    setUploadingQr(true);
    try {
      const uploaded = await uploadMediaFile(file, "community_appeal", appeal.id);
      setBankImageUrl(uploaded.fileUrl);
      appToast.success(t("public.community_appeals.image_upload_success"));
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.image_upload_failed"));
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSave = async () => {
    if (!appeal) return;
    setSubmitting(true);
    try {
      const updated = await updateCommunityAppeal(appeal.id, {
        title: appeal.title,
        content: appeal.content ?? null,
        excerpt: appeal.excerpt ?? null,
        appealType: appeal.appealType,
        organizationName: appeal.organizationName ?? null,
        bankName: bankName.trim() || null,
        bankAccount: bankAccount.trim() || null,
        bankImageUrl: bankImageUrl.trim() || null,
        transferNote: transferNote.trim() || null,
        imageUrl: appeal.imageUrl ?? null,
        status: appeal.status,
      });
      appToast.success(t("public.community_appeals.edit_success"));
      onSaved(updated);
      onOpenChange(false);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.edit_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const qrPreviewUrl = bankImageUrl ? resolveMediaUrl(bankImageUrl) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="uc-appeal-composer-dialog sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("public.community_appeals.bank_edit_title")}</DialogTitle>
        </DialogHeader>

        <div className="uc-appeal-composer-dialog__body">
          <Input
            value={bankAccount}
            onChange={(e) => setBankAccount(e.target.value)}
            placeholder={t("community_appeals.fields.bank_account")}
          />
          <Input
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder={t("community_appeals.fields.bank_name")}
          />
          <Input
            value={transferNote}
            onChange={(e) => setTransferNote(e.target.value)}
            placeholder={t("community_appeals.fields.bank_account_holder")}
          />

          <div className="uc-bank-edit-qr">
            <p className="uc-bank-edit-qr__label">{t("community_appeals.fields.bank_qr")}</p>
            {qrPreviewUrl ? (
              <div className="uc-bank-edit-qr__preview">
                <img src={qrPreviewUrl} alt="" />
                <div className="uc-bank-edit-qr__actions">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={uploadingQr}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus className="size-3.5" />
                    {t("common.edit")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setBankImageUrl("")}
                  >
                    <X className="size-3.5" />
                    {t("common.delete")}
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploadingQr}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-3.5" />
                {t("public.community_appeals.add_bank_image")}
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                void handleQrUpload(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          <div className="flex justify-end">
            <Button size="sm" disabled={submitting} onClick={() => void handleSave()}>
              <Save className="size-4" />
              {submitting ? t("common.loading") : t("common.save")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
