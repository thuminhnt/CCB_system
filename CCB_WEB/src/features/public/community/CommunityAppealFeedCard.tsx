import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, ExternalLink, Eye, MessageCircle, Pencil, Share2 } from "lucide-react";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { CommunityAppealEditDialog } from "@/features/public/community/CommunityAppealEditDialog";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { appToast } from "@/lib/appToast";
import { useIsAdmin } from "@/lib/useIsAdmin";
import { isRichHtml, sanitizeRichHtml, stripHtml } from "@/lib/richHtml";

type CommunityAppealFeedCardProps = {
  appeal: CommunityAppeal;
  imageUrls?: string[];
  onUpdated?: () => void;
};

function excerptText(text: string | null | undefined, maxLength = 280): string {
  if (!text?.trim()) return "";
  const normalized = isRichHtml(text) ? stripHtml(text) : text.trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}

export function CommunityAppealFeedCard({
  appeal,
  imageUrls = [],
  onUpdated,
}: CommunityAppealFeedCardProps) {
  const { t, locale } = useI18n();
  const isAdmin = useIsAdmin();
  const [editOpen, setEditOpen] = useState(false);
  const pageName = appeal.organizationName?.trim() || appeal.authorName;
  const richContent = appeal.content && isRichHtml(appeal.content) ? appeal.content : null;
  const bodyText = richContent ? "" : excerptText(appeal.excerpt ?? appeal.content);
  const publishedAt = appeal.publishedAt ?? appeal.createdAt;
  const detailPath = `/community/${appeal.slug}`;
  const typeLabel = communityAppealTypeLabel(t, appeal.appealType);
  const commentCount = appeal.commentCount ?? 0;

  const handleShare = async () => {
    const url = `${window.location.origin}${detailPath}`;
    try {
      await navigator.clipboard.writeText(url);
      appToast.success(t("public.community_appeals.share_success"));
    } catch {
      appToast.error(t("public.community_appeals.share_failed"));
    }
  };

  return (
    <article className="uc-post-card">
      {isAdmin ? (
        <button
          type="button"
          className="uc-post-card__edit"
          aria-label={t("public.community_appeals.edit_title")}
          onClick={() => setEditOpen(true)}
        >
          <Pencil className="size-3.5" />
        </button>
      ) : null}
      <header className="uc-post-card__head">
        <span
          className="uc-post-card__avatar uc-post-card__avatar--fallback"
          aria-hidden
        >
          {pageName.charAt(0).toUpperCase()}
        </span>
        <div className="uc-post-card__meta">
          <p className="uc-post-card__author">{pageName}</p>
          <div className="uc-community-appeal-feed__submeta">
            <span className={`uc-community-appeal-feed__type uc-community-appeal-feed__type--${appeal.appealType}`}>
              {typeLabel}
            </span>
            <time className="uc-post-card__time" dateTime={publishedAt}>
              {formatLocaleDate(publishedAt, locale)}
            </time>
          </div>
        </div>
      </header>

      <div className="uc-community-appeal-feed__body">
        <Link to={detailPath} className="uc-community-appeal-feed__title">
          {appeal.title}
        </Link>
        {richContent ? (
          <div
            className="uc-post-card__content uc-post-card__content--rich"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(richContent) }}
          />
        ) : bodyText ? (
          <p className="uc-post-card__content">{bodyText}</p>
        ) : null}
      </div>

      {imageUrls.length > 0 ? (
        <div
          className={`uc-community-appeal-feed__images uc-community-appeal-feed__images--${Math.min(imageUrls.length, 4)}`}
        >
          {imageUrls.slice(0, 4).map((url, index) => (
            <Link
              key={`${url}-${index}`}
              to={detailPath}
              className="uc-community-appeal-feed__image"
            >
              <img src={url} alt="" loading="lazy" />
              {index === 3 && imageUrls.length > 4 ? (
                <span className="uc-community-appeal-feed__more">
                  +{imageUrls.length - 4}
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="uc-post-card__stats">
        <div className="uc-post-card__stats-left">
          {appeal.viewCount > 0 ? (
            <span className="uc-post-card__stat-item">
              <Eye className="size-3.5" aria-hidden />
              <span>
                {t("public.community_appeals.views", {
                  count: formatLocaleNumber(appeal.viewCount, locale),
                })}
              </span>
            </span>
          ) : null}
          {commentCount > 0 ? (
            <span className="uc-post-card__stat-item">
              <MessageCircle className="size-3.5" aria-hidden />
              <span>
                {t("public.news.posts_comment_count", { count: commentCount })}
              </span>
            </span>
          ) : null}
        </div>
        {appeal.deadline ? (
          <span className="uc-community-appeal-feed__deadline">
            <Calendar className="size-3.5" aria-hidden />
            <span>
              {t("public.community_appeals.deadline_label", {
                date: formatLocaleDate(appeal.deadline, locale),
              })}
            </span>
          </span>
        ) : null}
      </div>

      <div className="uc-post-card__actions">
        <Link to={detailPath} className="uc-post-card__action">
          <ExternalLink className="size-4" />
          {t("public.community_appeals.view_detail")}
        </Link>
        <Link to={detailPath} className="uc-post-card__action">
          <MessageCircle className="size-4" />
          {t("public.news.posts_comment")}
        </Link>
        <button
          type="button"
          className="uc-post-card__action"
          onClick={() => void handleShare()}
        >
          <Share2 className="size-4" />
          {t("public.community_appeals.share")}
        </button>
      </div>

      <CommunityAppealEditDialog
        appeal={appeal}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={() => onUpdated?.()}
      />
    </article>
  );
}
