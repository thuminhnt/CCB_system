import { useCallback, useEffect, useRef, useState } from "react";
import { uploadMedia } from "@/shared/media/mediaService";
import {
  extractIdCardFromImage,
  fetchMyVeteranVerificationStatus,
  submitVeteranVerification,
} from "@/features/veteran/verification/veteranVerificationService";
import type {
  IdCardExtractResult,
  VeteranVerificationStatus,
} from "@/features/veteran/verification/veteranVerification.types";
import type { VeteranProfileForm } from "@/shared/profile/profileValidation";
import { formatApiError } from "@/lib/apiError";
import { updateStoredUser } from "@/lib/authStorage";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";

type UseVeteranCccdVerificationOptions = {
  veteranForm: VeteranProfileForm;
  patchVeteran: (patch: Partial<VeteranProfileForm>) => void;
  patchAccountFullName: (fullName: string) => void;
};

export function useVeteranCccdVerification({
  veteranForm,
  patchVeteran,
  patchAccountFullName,
}: UseVeteranCccdVerificationOptions) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState<VeteranVerificationStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [extractResult, setExtractResult] = useState<IdCardExtractResult | null>(null);
  const [consent, setConsent] = useState(false);

  const refreshStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const next = await fetchMyVeteranVerificationStatus();
      setStatus(next);
      updateStoredUser({ verificationStatus: next.verificationStatus });
      return next;
    } catch {
      return null;
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const resetDialog = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setUploadedImageUrl(null);
    setExtractResult(null);
    setConsent(false);
  }, [previewUrl]);

  const openDialog = () => {
    resetDialog();
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    resetDialog();
  };

  const handlePickFile = () => fileInputRef.current?.click();

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    resetDialog();
    setExtracting(true);
    setDialogOpen(true);

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    try {
      const [extracted, uploaded] = await Promise.all([
        extractIdCardFromImage(file),
        uploadMedia(file, "cccd_verification"),
      ]);
      setUploadedImageUrl(uploaded.fileUrl);
      setExtractResult(extracted);

      const patch: Partial<VeteranProfileForm> = {};
      if (extracted.fullName) {
        patch.fullName = extracted.fullName;
        patchAccountFullName(extracted.fullName);
      }
      if (extracted.birthYear != null) patch.birthYear = String(extracted.birthYear);
      if (extracted.hometown) patch.hometown = extracted.hometown;
      if (Object.keys(patch).length > 0) patchVeteran(patch);

      if (extracted.confidence === "low") {
        appToast.info(t("veteran_verification.low_confidence_hint"));
      }
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "veteran_verification.extract_failed"));
      closeDialog();
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async () => {
    if (!uploadedImageUrl) {
      appToast.error(t("veteran_verification.missing_image"));
      return;
    }
    if (!consent) {
      appToast.error(t("veteran_verification.consent_required"));
      return;
    }
    if (!veteranForm.fullName.trim()) {
      appToast.error(t("validation.full_name_required"));
      return;
    }

    setSubmitting(true);
    try {
      await submitVeteranVerification({
        imageUrl: uploadedImageUrl,
        fullName: veteranForm.fullName.trim(),
        birthYear: veteranForm.birthYear ? Number(veteranForm.birthYear) : null,
        hometown: veteranForm.hometown.trim() || null,
        nationalId: extractResult?.nationalId ?? null,
        aiRawJson: extractResult ? JSON.stringify(extractResult) : null,
      });
      await refreshStatus();
      appToast.success(t("veteran_verification.submit_success"));
      closeDialog();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "veteran_verification.submit_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const verificationStatus = status?.verificationStatus ?? "none";
  const canSubmitNew =
    verificationStatus === "none" ||
    verificationStatus === "rejected";

  return {
    fileInputRef,
    dialogOpen,
    setDialogOpen,
    status,
    statusLoading,
    extracting,
    submitting,
    previewUrl,
    extractResult,
    consent,
    setConsent,
    verificationStatus,
    canSubmitNew,
    refreshStatus,
    openDialog,
    closeDialog,
    handlePickFile,
    handleFileChange,
    handleSubmit,
    veteranForm,
    uploadedImageUrl,
  };
}
