import { FileSpreadsheetIcon, DownloadIcon } from "lucide-react";
import { VeteranImportResultTable } from "@/features/admin/users/VeteranImportResultTable";
import { useVeteranImportDialog } from "@/features/admin/users/useVeteranImportDialog";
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

type VeteranImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: () => void | Promise<void>;
};

export function VeteranImportDialog({
  open,
  onOpenChange,
  onImported,
}: VeteranImportDialogProps) {
  const imp = useVeteranImportDialog({ open, onOpenChange, onImported });

  return (
    <Dialog open={open} onOpenChange={imp.handleClose}>
      <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{imp.t("users.import.title")}</DialogTitle>
          <DialogDescription>{imp.t("users.import.description")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 overflow-y-auto py-1">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={imp.downloadingTemplate || imp.loading}
              onClick={() => void imp.handleDownloadTemplate()}
            >
              {imp.downloadingTemplate ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <DownloadIcon data-icon="inline-start" />
              )}
              {imp.t("users.import.download_template")}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={imp.loading}
              onClick={() => imp.fileInputRef.current?.click()}
            >
              {imp.loading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <FileSpreadsheetIcon data-icon="inline-start" />
              )}
              {imp.loading ? imp.t("users.import.uploading") : imp.t("users.import.upload_button")}
            </Button>
            <input
              ref={imp.fileInputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => void imp.handleFileChange(e.target.files?.[0])}
            />
          </div>

          {imp.result && <VeteranImportResultTable t={imp.t} result={imp.result} />}
        </div>

        <DialogFooter>
          {imp.result && (
            <Button
              type="button"
              variant="outline"
              disabled={imp.loading}
              onClick={() => void imp.handleDownloadResult()}
            >
              {imp.loading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <DownloadIcon data-icon="inline-start" />
              )}
              {imp.t("users.import.download_result")}
            </Button>
          )}
          <Button type="button" variant="secondary" onClick={() => imp.handleClose(false)}>
            {imp.t("common.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
