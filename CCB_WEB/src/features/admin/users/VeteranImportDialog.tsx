import { useRef, useState } from "react";
import { FileSpreadsheetIcon, DownloadIcon } from "lucide-react";
import {
  downloadVeteranImportResult,
  downloadVeteranImportTemplate,
  importVeterans,
} from "@/features/admin/users/usersService";
import type { VeteranImportResult } from "@/features/admin/users/user.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/table";

type VeteranImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void | Promise<void>;
};

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function importStatusLabel(t: (key: string) => string, status: string) {
  const key = `users.import.status.${status.toLowerCase()}`;
  const translated = t(key);
  return translated === key ? status : translated;
}

export function VeteranImportDialog({
  open,
  onOpenChange,
  onImported,
}: VeteranImportDialogProps) {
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
    } catch (err) {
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
    } catch (err) {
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
    } catch (err) {
      appToast.error(formatApiError(err, t, "users.import.result_download_failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("users.import.title")}</DialogTitle>
          <DialogDescription>{t("users.import.description")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 overflow-y-auto py-1">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={downloadingTemplate || loading}
              onClick={() => void handleDownloadTemplate()}
            >
              {downloadingTemplate ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <DownloadIcon data-icon="inline-start" />
              )}
              {t("users.import.download_template")}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
            >
              {loading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <FileSpreadsheetIcon data-icon="inline-start" />
              )}
              {loading ? t("users.import.uploading") : t("users.import.upload_button")}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
            />
          </div>

          {result && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                {t("users.import.result_summary", {
                  success: result.successCount,
                  failed: result.failedCount,
                  skipped: result.skippedCount,
                })}
              </p>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("users.fields.full_name")}</TableHead>
                      <TableHead>{t("auth.national_id")}</TableHead>
                      <TableHead>{t("users.import.status_column")}</TableHead>
                      <TableHead>{t("users.import.reason_column")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.rows.map((row) => (
                      <TableRow key={`${row.rowNumber}-${row.nationalId ?? row.fullName}`}>
                        <TableCell>{row.fullName}</TableCell>
                        <TableCell>{row.nationalId ?? "—"}</TableCell>
                        <TableCell>{importStatusLabel(t, row.status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {row.messageKey ? t(row.messageKey) : row.errorCode ?? "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          {result && (
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => void handleDownloadResult()}
            >
              {loading ? <Spinner data-icon="inline-start" /> : <DownloadIcon data-icon="inline-start" />}
              {t("users.import.download_result")}
            </Button>
          )}
          <Button type="button" variant="secondary" onClick={() => handleClose(false)}>
            {t("common.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
