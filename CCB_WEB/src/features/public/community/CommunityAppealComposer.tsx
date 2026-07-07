import { useEffect, useState } from "react";
import { ImageIcon, Send, X } from "lucide-react";
import {
  createCommunityAppeal,
  publishCommunityAppeal,
  updateCommunityAppeal,
} from "@/features/admin/community-appeals/communityAppealsService";
import { COMMUNITY_APPEAL_TYPES } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { RichTextEditor } from "@/features/public/community/RichTextEditor";
import { uploadMediaFile } from "@/shared/media/mediaService";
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
import { getStoredUser } from "@/lib/authStorage";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { stripHtml } from "@/lib/richHtml";

type PendingImage = {
  id: string;
  file: File;
  previewUrl: string;
};

type CommunityAppealComposerProps = {
  onPosted: () => void;
};

export function CommunityAppealComposer({ onPosted }: CommunityAppealComposerProps) {
  const { t } = useI18n();
  const user = getStoredUser();
  const isAdmin = Boolean(user?.roles.includes("admin"));

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [appealType, setAppealType] = useState<string>("community_activity");
  const [organizationName, setOrganizationName] = useState("");
  const [images, setImages] = useState<PendingImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    return () => {
      for (const image of images) {
        URL.revokeObjectURL(image.previewUrl);
      }
    };
  }, [images]);

  if (!isAdmin) return null;

  const resetForm = () => {
    setTitle("");
    setContentHtml("");
    setAppealType("community_activity");
    setOrganizationName("");
    for (const image of images) {
      URL.revokeObjectURL(image.previewUrl);
    }
    setImages([]);
  };

  const handleImagePick = (files: FileList | null) => {
    if (!files?.length) return;
    const next = Array.from(files).map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...next]);
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();
    const plainContent = stripHtml(contentHtml);
    if (!trimmedTitle || !plainContent) return;

    setSubmitting(true);
    try {
      const created = await createCommunityAppeal({
        title: trimmedTitle,
        content: contentHtml,
        excerpt: plainContent.slice(0, 220),
        appealType,
        organizationName: organizationName.trim() || null,
        status: "draft",
      });

      if (images.length > 0) {
        setUploading(true);
        const uploaded = await Promise.all(
          images.map((image) => uploadMediaFile(image.file, "community_appeal", created.id))
        );
        const firstUrl = uploaded[0]?.fileUrl ?? null;
        if (firstUrl && !created.imageUrl) {
          await updateCommunityAppeal(created.id, {
            title: trimmedTitle,
            content: contentHtml,
            excerpt: plainContent.slice(0, 220),
            appealType,
            organizationName: organizationName.trim() || null,
            imageUrl: firstUrl,
          });
        }
      }

      await publishCommunityAppeal(created.id);
      appToast.success(t("public.community_appeals.compose_success"));
      resetForm();
      setOpen(false);
      onPosted();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.compose_failed"));
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const canSubmit = Boolean(title.trim() && stripHtml(contentHtml));

  return (
    <>
      <button
        type="button"
        className="uc-post-composer uc-appeal-composer-trigger"
        onClick={() => setOpen(true)}
      >
        {user?.avatarUrl ? (
          <img
            src={resolveMediaUrl(user.avatarUrl) ?? undefined}
            alt=""
            className="uc-post-composer__avatar"
          />
        ) : (
          <span className="uc-post-composer__avatar uc-post-composer__avatar--fallback" aria-hidden>
            {(user?.fullName ?? "A").charAt(0)}
          </span>
        )}
        <span className="uc-appeal-composer-trigger__placeholder">
          {t("public.community_appeals.compose_placeholder", {
            name: user?.fullName?.split(" ").slice(-1)[0] ?? "",
          })}
        </span>
        <ImageIcon className="uc-appeal-composer-trigger__icon size-5" aria-hidden />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="uc-appeal-composer-dialog sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("public.community_appeals.compose_title")}</DialogTitle>
          </DialogHeader>

          <div className="uc-appeal-composer-dialog__body">
            <div className="uc-appeal-composer-dialog__author">
              {user?.avatarUrl ? (
                <img
                  src={resolveMediaUrl(user.avatarUrl) ?? undefined}
                  alt=""
                  className="uc-post-composer__avatar"
                />
              ) : (
                <span
                  className="uc-post-composer__avatar uc-post-composer__avatar--fallback"
                  aria-hidden
                >
                  {(user?.fullName ?? "A").charAt(0)}
                </span>
              )}
              <div>
                <p className="uc-appeal-composer-dialog__name">{user?.fullName}</p>
                <p className="uc-appeal-composer-dialog__role">
                  {t("public.community_appeals.compose_admin_badge")}
                </p>
              </div>
            </div>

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

            <RichTextEditor
              value={contentHtml}
              onChange={setContentHtml}
              placeholder={t("public.community_appeals.compose_content_placeholder")}
            />

            {images.length > 0 ? (
              <div className="uc-appeal-composer-dialog__gallery">
                {images.map((image) => (
                  <div key={image.id} className="uc-appeal-composer-dialog__thumb">
                    <img src={image.previewUrl} alt="" />
                    <button
                      type="button"
                      className="uc-appeal-composer-dialog__remove"
                      aria-label={t("public.news.posts_remove_image")}
                      onClick={() => removeImage(image.id)}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="uc-post-composer__actions">
              <label className="uc-post-composer__media-btn">
                <ImageIcon className="size-4" />
                <span>{t("public.community_appeals.compose_add_images")}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  disabled={uploading || submitting}
                  onChange={(e) => {
                    handleImagePick(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
              <Button
                size="sm"
                disabled={!canSubmit || submitting || uploading}
                onClick={() => void handleSubmit()}
              >
                <Send className="size-4" />
                {submitting || uploading ? t("common.loading") : t("public.community_appeals.compose_publish")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
