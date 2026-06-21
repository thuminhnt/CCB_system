import { useState } from "react";
import { FormField } from "@/features/admin/_shared/crud";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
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
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import {
  linkExternalMedia,
  type LinkExternalMediaPayload,
} from "@/shared/media/mediaService";
import { MEDIA_FILE_TYPES } from "@/shared/media/media.types";

type LinkExternalMediaDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => Promise<void>;
};

type LinkFormState = {
  originalName: string;
  fileUrl: string;
  fileType: LinkExternalMediaPayload["fileType"];
};

const emptyForm = (): LinkFormState => ({
  originalName: "",
  fileUrl: "",
  fileType: "document",
});

export function LinkExternalMediaDialog({
  open,
  onOpenChange,
  onSuccess,
}: LinkExternalMediaDialogProps) {
  const { t } = useI18n();
  const [form, setForm] = useState<LinkFormState>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const patchForm = (patch: Partial<LinkFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    const cleared: Record<string, string> = { ...fieldErrors };
    for (const key of Object.keys(patch)) {
      delete cleared[key];
    }
    setFieldErrors(cleared);
  };

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (!form.originalName.trim()) {
      errors.originalName = t("validation.media_original_name_required");
    }
    const url = form.fileUrl.trim();
    if (!url) {
      errors.fileUrl = t("validation.media_file_url_required");
    } else if (!url.startsWith("http://") && !url.startsWith("https://")) {
      errors.fileUrl = t("validation.media_file_url_invalid");
    }
    if (!form.fileType) {
      errors.fileType = t("validation.media_file_type_required");
    }
    return errors;
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setForm(emptyForm());
      setFieldErrors({});
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      await linkExternalMedia({
        originalName: form.originalName.trim(),
        fileUrl: form.fileUrl.trim(),
        fileType: form.fileType,
        entityType: null,
        entityId: null,
      });
      appToast.success(t("media_library.link_success"));
      handleOpenChange(false);
      await onSuccess();
    } catch (err: unknown) {
      const apiErrors = parseApiFieldErrors(err, t);
      if (Object.keys(apiErrors).length > 0) {
        setFieldErrors(apiErrors);
      } else {
        appToast.error(formatApiError(err, t, "media_library.link_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("media_library.link_dialog_title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <FormField
            label={t("media_library.link_fields.original_name")}
            htmlFor="link-original-name"
            error={fieldErrors.originalName}
          >
            <Input
              id="link-original-name"
              value={form.originalName}
              aria-invalid={!!fieldErrors.originalName}
              onChange={(e) => patchForm({ originalName: e.target.value })}
            />
          </FormField>

          <FormField
            label={t("media_library.link_fields.file_url")}
            htmlFor="link-file-url"
            error={fieldErrors.fileUrl}
          >
            <Input
              id="link-file-url"
              type="url"
              value={form.fileUrl}
              placeholder="https://"
              aria-invalid={!!fieldErrors.fileUrl}
              onChange={(e) => patchForm({ fileUrl: e.target.value })}
            />
          </FormField>

          <FormField
            label={t("media_library.link_fields.file_type")}
            htmlFor="link-file-type"
            error={fieldErrors.fileType}
          >
            <Select
              value={form.fileType}
              onValueChange={(value) =>
                patchForm({
                  fileType: value as LinkExternalMediaPayload["fileType"],
                })
              }
            >
              <SelectTrigger id="link-file-type" aria-invalid={!!fieldErrors.fileType}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MEDIA_FILE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {t(`media_library.file_types.${type}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Spinner data-icon="inline-start" />}
              {submitting ? t("common.loading") : t("media_library.link_submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
