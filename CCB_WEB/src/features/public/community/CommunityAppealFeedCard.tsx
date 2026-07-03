import { Link } from "react-router-dom";
import { Building2, Calendar, ExternalLink, MessageCircle, Share2 } from "lucide-react";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";
import { communityAppealTypeLabel } from "@/features/admin/community-appeals/communityAppealsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { appToast } from "@/lib/appToast";
import { isRichHtml, stripHtml } from "@/lib/richHtml";

type CommunityAppealFeedCardProps = {
  appeal: CommunityAppeal;
  imageUrls?: string[];
};

function excerptText(text: string | null | undefined, maxLength = 280): string {
  if (!text?.trim()) return "";
  const normalized = isRichHtml(text) ? stripHtml(text) : text.trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}

export function CommunityAppealFeedCard({ appeal, imageUrls = [] }: CommunityAppealFeedCardProps) {
  const { t, locale } = useI18n();
  const pageName = appeal.organizationName?.trim() || appeal.authorName;
  const bodyText = excerptText(appeal.excerpt ?? appeal.content);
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
            <span className="uc-community-appeal-feed__type">{typeLabel}</span>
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
        {bodyText ? <p className="uc-post-card__content">{bodyText}</p> : null}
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
        {appeal.viewCount > 0 ? (
          <span>
            {t("public.community_appeals.views", {
              count: formatLocaleNumber(appeal.viewCount, locale),
            })}
          </span>
        ) : null}
        {commentCount > 0 ? (
          <span>
            {t("public.news.posts_comment_count", { count: commentCount })}
          </span>
        ) : null}
        {appeal.deadline ? (
          <span className="uc-community-appeal-feed__deadline">
            <Calendar className="size-3.5" aria-hidden />
            {t("public.community_appeals.deadline_label", {
              date: formatLocaleDate(appeal.deadline, locale),
            })}
          </span>
        ) : null}
      </div>

      {appeal.organizationName && appeal.authorName ? (
        <p className="uc-community-appeal-feed__byline">
          <Building2 className="size-3.5" aria-hidden />
          {appeal.authorName}
        </p>
      ) : null}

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
    </article>
  );
}
