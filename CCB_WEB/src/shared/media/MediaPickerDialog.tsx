import { useCallback, useEffect, useState } from "react";
import { fetchMediaFiles, uploadMediaFile } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { AssignMediaDialog } from "@/shared/media/AssignMediaDialog";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Spinner } from "@/ui/spinner";
import { ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type MediaPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  entityId: string;
  onLinked?: () => void;
};

export function MediaPickerDialog({
  open,
  onOpenChange,
  entityType,
  entityId,
  onLinked,
}: MediaPickerDialogProps) {
  const { t } = useI18n();
  const canAssignExisting =
    entityType === "historical_event" || entityType === "historical_figure";
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [assignTarget, setAssignTarget] = useState<MediaFile | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const unassigned = await fetchMediaFiles();
      const assigned = await fetchMediaFiles({ entityType, entityId });
      setFiles([...assigned, ...unassigned.filter((f) => !assigned.some((a) => a.id === f.id))]);
    } catch (e: unknown) {
      setFiles([]);
      appToast.error(formatApiError(e, t, "media_library.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [entityId, entityType, t]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const linkFile = async (file: File) => {
    setUploading(true);
    try {
      await uploadMediaFile(file, entityType, entityId);
      appToast.success(t("media_library.upload_success"));
      onLinked?.();
      await load();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "media_library.upload_failed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("media_picker.title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground hover:bg-muted/30">
            {uploading ? (
              <>
                <Spinner className="size-4" aria-hidden />
                {t("common.loading")}
              </>
            ) : (
              t("media_picker.upload_new")
            )}
            <input
              type="file"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void linkFile(file);
                e.target.value = "";
              }}
            />
          </label>
          {loading ? (
            <ContentLoadingState variant="plain" layout="inline" spinnerClassName="size-4" />
          ) : files.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("media_picker.empty")}</p>
          ) : (
            <ul className="max-h-48 space-y-2 overflow-y-auto text-sm">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center justify-between gap-2 rounded border px-2 py-1.5"
                >
                  <span className="truncate">{file.originalName}</span>
                  {file.entityId === entityId ? (
                    <span className="shrink-0 text-xs text-success">{t("media_picker.linked")}</span>
                  ) : null}
                  {canAssignExisting && file.entityId !== entityId ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      onClick={() => setAssignTarget(file)}
                    >
                      {t("media_picker.assign_existing")}
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
      {canAssignExisting ? (
        <AssignMediaDialog
          open={assignTarget != null}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) setAssignTarget(null);
          }}
          file={assignTarget}
          initialEntityType={entityType}
          initialEntityId={entityId}
          onAssigned={async () => {
            setAssignTarget(null);
            onLinked?.();
            await load();
          }}
        />
      ) : null}
    </Dialog>
  );
}
