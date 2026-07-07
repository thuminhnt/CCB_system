import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { updateCommunityAppeal } from "@/features/admin/community-appeals/communityAppealsService";
import { COMMUNITY_APPEAL_TYPES } from "@/features/admin/community-appeals/communityAppeal.types";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { RichTextEditor } from "@/features/public/community/RichTextEditor";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { stripHtml } from "@/lib/richHtml";

type CommunityAppealEditDialogProps = {
  appeal: CommunityAppeal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (updated: CommunityAppeal) => void;
};

export function CommunityAppealEditDialog({
  appeal,
  open,
  onOpenChange,
  onSaved,
}: CommunityAppealEditDialogProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [appealType, setAppealType] = useState<string>("community_activity");
  const [organizationName, setOrganizationName] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [bankImageUrl, setBankImageUrl] = useState("");
  const [transferNote, setTransferNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!appeal || !open) return;
    setTitle(appeal.title);
    setContentHtml(appeal.content ?? "");
    setAppealType(
      COMMUNITY_APPEAL_TYPES.includes(appeal.appealType as (typeof COMMUNITY_APPEAL_TYPES)[number])
        ? appeal.appealType
        : "community_activity"
    );
    setOrganizationName(appeal.organizationName ?? "");
    setBankName(appeal.bankName ?? "");
    setBankAccount(appeal.bankAccount ?? "");
    setBankImageUrl(appeal.bankImageUrl ?? "");
    setTransferNote(appeal.transferNote ?? "");
  }, [appeal, open]);

  const handleSave = async () => {
    if (!appeal) return;
    const trimmedTitle = title.trim();
    const plainContent = stripHtml(contentHtml);
    if (!trimmedTitle || !plainContent) return;

    setSubmitting(true);
    try {
      const updated = await updateCommunityAppeal(appeal.id, {
        title: trimmedTitle,
        content: contentHtml,
        excerpt: plainContent.slice(0, 220),
        appealType,
        organizationName: organizationName.trim() || null,
        bankName: appealType === "charity" ? bankName.trim() || null : null,
        bankAccount: appealType === "charity" ? bankAccount.trim() || null : null,
        bankImageUrl: appealType === "charity" ? bankImageUrl.trim() || null : null,
        transferNote: appealType === "charity" ? transferNote.trim() || null : null,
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

  const canSave = Boolean(title.trim() && stripHtml(contentHtml));
  const showBankFields = appealType === "charity";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="uc-appeal-composer-dialog sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("public.community_appeals.edit_title")}</DialogTitle>
        </DialogHeader>

        <div className="uc-appeal-composer-dialog__body">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("public.community_appeals.compose_title_placeholder")}
          />

          <Select value={appealType} onValueChange={setAppealType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COMMUNITY_APPEAL_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {communityAppealTypeLabel(t, type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            placeholder={t("community_appeals.fields.organization_name")}
          />

          {showBankFields ? (
            <>
              <Input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder={t("community_appeals.fields.bank_name")}
              />
              <Input
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder={t("community_appeals.fields.bank_account")}
              />
              <Input
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                placeholder={t("community_appeals.fields.transfer_note")}
              />
            </>
          ) : null}

          <RichTextEditor
            value={contentHtml}
            onChange={setContentHtml}
            placeholder={t("public.community_appeals.compose_content_placeholder")}
          />

          <div className="flex justify-end">
            <Button
              size="sm"
              disabled={!canSave || submitting}
              onClick={() => void handleSave()}
            >
              <Save className="size-4" />
              {submitting ? t("common.loading") : t("common.save")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
