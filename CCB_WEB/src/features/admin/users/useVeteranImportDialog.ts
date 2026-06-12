import { useRef, useState } from "react";
import {
  downloadVeteranImportResult,
  downloadVeteranImportTemplate,
  importVeterans,
} from "@/features/admin/users/usersService";
import type { VeteranImportResult } from "@/features/admin/users/user.types";
import { saveBlob } from "@/features/admin/users/veteranImportDialog.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type UseVeteranImportDialogOptions = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void | Promise<void>;
};

export function useVeteranImportDialog({
  open,
  onOpenChange,
  onImported,
}: UseVeteranImportDialogOptions) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [result, setResult] = useState<VeteranImportResult | null>(null);

  const handleClose = (nextOpen: boolean) => {
    if (!loading) {
      if (!nextOpen) setResult(null);
      onOpenChange(nextOpen);
    }
  };

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      const blob = await downloadVeteranImportTemplate();
      saveBlob(blob, "mau-import-ccb.xlsx");
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "users.import.template_failed"));
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await importVeterans(file);
      setResult(data);
      appToast.success(
        t("users.import.summary", {
          success: data.successCount,
          total: data.totalRows,
        })
      );
      await onImported();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "users.import.failed"));
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDownloadResult = async () => {
    if (!result) return;
    setLoading(true);
    try {
      const blob = await downloadVeteranImportResult(result.batchId);
      saveBlob(blob, `ket-qua-import-${result.batchId}.xlsx`);
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "users.import.result_download_failed"));
    } finally {
      setLoading(false);
    }
  };

  return {
    t,
    open,
    fileInputRef,
    loading,
    downloadingTemplate,
    result,
    handleClose,
    handleDownloadTemplate,
    handleFileChange,
    handleDownloadResult,
  };
}
