import { useRef, useState } from "react";
import { PlusIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { uploadMediaFile } from "@/shared/media/mediaService";

type ImageUrlFieldProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  entityType?: string;
  entityId?: string;
  /** When false, upload is stored only as a URL and not linked to entity media. */
  linkToEntity?: boolean;
};

export function ImageUrlField({
  id,
  value,
  onChange,
  placeholder,
  disabled = false,
  entityType,
  entityId,
  linkToEntity = true,
}: ImageUrlFieldProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(
        file,
        linkToEntity ? entityType : undefined,
        linkToEntity ? entityId : undefined
      );
      onChange(uploaded.fileUrl);
      appToast.success(t("media_library.upload_success"));
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.upload_failed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Input
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || uploading}
        className="min-w-0 flex-1"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => void handleFileChange(e)}
        disabled={disabled || uploading}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="shrink-0"
        aria-label={t("common.upload_image")}
        disabled={disabled || uploading}
        onClick={() => fileInputRef.current?.click()}
      >
        {uploading ? <Spinner className="size-4" /> : <PlusIcon className="size-4" />}
      </Button>
    </div>
  );
}
