import { useRef, useState } from "react";
import { DownloadIcon, FileSpreadsheetIcon } from "lucide-react";
import {
  downloadImportResult,
  downloadImportTemplate,
  importCatalogExcel,
} from "@/features/admin/_shared/import/importService";
import type {
  CatalogImportResult,
  ImportEntityKey,
  ImportResultColumn,
} from "@/features/admin/_shared/import/import.types";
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

type AdminImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void | Promise<void>;
  entityKey: ImportEntityKey;
  i18nPrefix: string;
  templateFilename: string;
  resultColumns: ImportResultColumn[];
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
  const key = `admin.import.status.${status.toLowerCase()}`;
  const translated = t(key);
  return translated === key ? status : translated;
}

export function AdminImportDialog({
  open,
  onOpenChange,
  onImported,
  entityKey,
  i18nPrefix,
  templateFilename,
  resultColumns,
}: AdminImportDialogProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [result, setResult] = useState<CatalogImportResult | null>(null);

  const handleClose = (nextOpen: boolean) => {
    if (!loading) {
      if (!nextOpen) setResult(null);
      onOpenChange(nextOpen);
    }
  };

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      const blob = await downloadImportTemplate(entityKey);
      saveBlob(blob, templateFilename);
    } catch (err) {
      appToast.error(formatApiError(err, t, `${i18nPrefix}.template_failed`));
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await importCatalogExcel(entityKey, file);
      setResult(data);
      appToast.success(
        t(`${i18nPrefix}.summary`, {
          success: data.successCount,
          total: data.totalRows,
        })
      );
      await onImported();
    } catch (err) {
      appToast.error(formatApiError(err, t, `${i18nPrefix}.failed`));
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDownloadResult = async () => {
    if (!result) return;
    setLoading(true);
    try {
      const blob = await downloadImportResult(entityKey, result.batchId);
      saveBlob(blob, `ket-qua-import-${result.batchId}.xlsx`);
    } catch (err) {
      appToast.error(formatApiError(err, t, `${i18nPrefix}.result_download_failed`));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t(`${i18nPrefix}.title`)}</DialogTitle>
          <DialogDescription>{t(`${i18nPrefix}.description`)}</DialogDescription>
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
              {t("admin.import.download_template")}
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
              {loading ? t("admin.import.uploading") : t("admin.import.upload_button")}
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
                {t("admin.import.result_summary", {
                  success: result.successCount,
                  failed: result.failedCount,
                  skipped: result.skippedCount,
                })}
              </p>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {resultColumns.map((column) => (
                        <TableHead key={column.headerKey}>{t(column.headerKey)}</TableHead>
                      ))}
                      <TableHead>{t("admin.import.status_column")}</TableHead>
                      <TableHead>{t("admin.import.reason_column")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.rows.map((row) => (
                      <TableRow key={`${row.rowNumber}-${row.label}`}>
                        {resultColumns.map((column) => (
                          <TableCell key={column.headerKey}>{column.cell(row)}</TableCell>
                        ))}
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
              {t("admin.import.download_result")}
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
