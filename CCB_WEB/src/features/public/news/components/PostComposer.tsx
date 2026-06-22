import { useState } from "react";
import { Link } from "react-router-dom";
import { ImageIcon, Send } from "lucide-react";
import { createCommunityPost } from "@/features/public/news/communityPostsService";
import { uploadMediaFile } from "@/shared/media/mediaService";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getStoredUser, getAccessToken } from "@/lib/authStorage";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type PostComposerProps = {
  onPosted: () => void;
};

export function PostComposer({ onPosted }: PostComposerProps) {
  const { t } = useI18n();
  const user = getStoredUser();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!getAccessToken()) {
    return (
      <div className="uc-post-composer uc-post-composer--guest">
        <p className="uc-post-composer__guest-text">{t("public.news.posts_login_prompt")}</p>
        <Button asChild size="sm" variant="outline">
          <Link to="/login">{t("public.news.posts_login_cta")}</Link>
        </Button>
      </div>
    );
  }

  const handleImagePick = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadMediaFile(file, "community_post");
      setImageUrl(media.fileUrl);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_image_failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed && !imageUrl) return;

    setSubmitting(true);
    try {
      await createCommunityPost({ content: trimmed, imageUrl });
      setContent("");
      setImageUrl(null);
      appToast.success(t("public.news.posts_create_success"));
      onPosted();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_create_failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const previewUrl = imageUrl ? resolveMediaUrl(imageUrl) : null;

  return (
    <div className="uc-post-composer">
      <div className="uc-post-composer__head">
        {user?.avatarUrl ? (
          <img src={resolveMediaUrl(user.avatarUrl) ?? undefined} alt="" className="uc-post-composer__avatar" />
        ) : (
          <span className="uc-post-composer__avatar uc-post-composer__avatar--fallback" aria-hidden>
            {(user?.fullName ?? "?").charAt(0)}
          </span>
        )}
        <Textarea
          className="uc-post-composer__input"
          rows={2}
          placeholder={t("public.news.posts_compose_placeholder", {
            name: user?.fullName?.split(" ").slice(-1)[0] ?? "",
          })}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      {previewUrl ? (
        <div className="uc-post-composer__preview">
          <img src={previewUrl} alt="" />
          <button
            type="button"
            className="uc-post-composer__remove-image"
            onClick={() => setImageUrl(null)}
          >
            {t("public.news.posts_remove_image")}
          </button>
        </div>
      ) : null}

      <div className="uc-post-composer__actions">
        <label className="uc-post-composer__media-btn">
          <ImageIcon className="size-4" />
          <span>{t("public.news.posts_add_image")}</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => void handleImagePick(e.target.files?.[0] ?? null)}
          />
        </label>
        <Button
          size="sm"
          onClick={() => void handleSubmit()}
          disabled={submitting || uploading || (!content.trim() && !imageUrl)}
        >
          <Send className="size-4" />
          {submitting ? t("common.loading") : t("public.news.posts_publish")}
        </Button>
      </div>
    </div>
  );
}
