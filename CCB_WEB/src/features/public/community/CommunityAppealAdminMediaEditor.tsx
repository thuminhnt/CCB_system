import { useRef, useState } from "react";
import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import { updateCommunityAppeal } from "@/features/admin/community-appeals/communityAppealsService";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import {
  deleteMediaFile,
  fetchMediaFiles,
  uploadMediaFile,
} from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import {
  filterPostMediaFiles,
  isSameMediaUrl,
} from "@/features/public/community/communityAppealMedia.utils";

type CommunityAppealAdminMediaEditorProps = {
  appeal: CommunityAppeal;
  mediaFiles: MediaFile[];
  onMediaChange: (files: MediaFile[]) => void;
  onAppealChange: (appeal: CommunityAppeal) => void;
};

export function CommunityAppealAdminMediaEditor({
  appeal,
  mediaFiles,
  onMediaChange,
  onAppealChange,
}: CommunityAppealAdminMediaEditorProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const imageFiles = filterPostMediaFiles(
    mediaFiles.filter((f) => f.fileType.toLowerCase().includes("image")),
    appeal.bankImageUrl
  );

  const reloadMedia = async () => {
    const files = await fetchMediaFiles({
      entityType: "community_appeal",
      entityId: appeal.id,
    });
    onMediaChange(files);
    return files;
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        Array.from(files).map((file) =>
          uploadMediaFile(file, "community_appeal", appeal.id)
        )
      );
      const nextFiles = await reloadMedia();
      const firstUrl = uploaded[0]?.fileUrl;
      if (firstUrl && !appeal.imageUrl && imageFiles.length === 0 && !isSameMediaUrl(firstUrl, appeal.bankImageUrl)) {
        const updated = await updateCommunityAppeal(appeal.id, {
          title: appeal.title,
          content: appeal.content ?? null,
          excerpt: appeal.excerpt ?? null,
          appealType: appeal.appealType,
          imageUrl: firstUrl,
          status: appeal.status,
        });
        onAppealChange(updated);
      }
      if (!nextFiles.length && firstUrl) {
        onAppealChange({ ...appeal, imageUrl: firstUrl });
      }
      appToast.success(t("public.community_appeals.image_upload_success"));
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.image_upload_failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (file: MediaFile) => {
    try {
      await deleteMediaFile(file.id);
      const nextFiles = await reloadMedia();
      const remainingImages = nextFiles.filter((f) =>
        f.fileType.toLowerCase().includes("image")
      );
      const nextCover = remainingImages[0]?.fileUrl ?? null;
      if (appeal.imageUrl === file.fileUrl || !nextCover) {
        const updated = await updateCommunityAppeal(appeal.id, {
          title: appeal.title,
          content: appeal.content ?? null,
          excerpt: appeal.excerpt ?? null,
          appealType: appeal.appealType,
          imageUrl: nextCover,
          status: appeal.status,
        });
        onAppealChange(updated);
      }
      appToast.success(t("public.community_appeals.image_delete_success"));
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.image_delete_failed"));
    }
  };

  const handleSetCover = async (file: MediaFile) => {
    try {
      const updated = await updateCommunityAppeal(appeal.id, {
        title: appeal.title,
        content: appeal.content ?? null,
        excerpt: appeal.excerpt ?? null,
        appealType: appeal.appealType,
        imageUrl: file.fileUrl,
        status: appeal.status,
      });
      onAppealChange(updated);
      appToast.success(t("public.community_appeals.image_cover_success"));
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.edit_failed"));
    }
  };

  return (
    <div className="uc-appeal-admin-media">
      <div className="uc-appeal-admin-media__toolbar">
        <p className="uc-appeal-admin-media__label">{t("public.community_appeals.edit_images")}</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="size-3.5" />
          {t("public.community_appeals.compose_add_images")}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => {
            void handleUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {imageFiles.length > 0 ? (
        <div className="uc-appeal-admin-media__grid">
          {imageFiles.map((file) => {
            const url = resolveMediaUrl(file.fileUrl);
            const isCover = appeal.imageUrl === file.fileUrl;
            return (
              <div key={file.id} className="uc-appeal-admin-media__item">
                {url ? <img src={url} alt="" /> : null}
                <div className="uc-appeal-admin-media__actions">
                  {!isCover ? (
                    <button
                      type="button"
                      className="uc-appeal-admin-media__action"
                      title={t("public.community_appeals.set_cover")}
                      onClick={() => void handleSetCover(file)}
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  ) : (
                    <span className="uc-appeal-admin-media__cover-badge">
                      {t("public.community_appeals.cover_badge")}
                    </span>
                  )}
                  <button
                    type="button"
                    className="uc-appeal-admin-media__action uc-appeal-admin-media__action--danger"
                    title={t("common.delete")}
                    onClick={() => void handleDeleteImage(file)}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
