import { useCallback, useEffect, useState } from "react";
import {
  createCommunityAppealComment,
  fetchCommunityAppealComments,
} from "@/features/public/community/communityAppealCommentsService";
import type { CommunityAppealComment } from "@/features/public/community/communityAppealComment.types";
import { buildCommentTree } from "@/features/public/_shared/commentTree";
import { PostCommentItem } from "@/features/public/news/components/PostCommentItem";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getAccessToken } from "@/lib/authStorage";

const COMMENTS_VISIBLE_STEP = 10;

type CommunityAppealCommentsSectionProps = {
  appealId: string;
  commentCount?: number;
};

export function CommunityAppealCommentsSection({
  appealId,
  commentCount = 0,
}: CommunityAppealCommentsSectionProps) {
  const { t } = useI18n();
  const [comments, setComments] = useState<CommunityAppealComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [visibleRootComments, setVisibleRootComments] = useState(COMMENTS_VISIBLE_STEP);
  const [loadedCount, setLoadedCount] = useState(commentCount);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCommunityAppealComments(appealId);
      setComments(list);
      setLoadedCount(list.length);
      setVisibleRootComments(COMMENTS_VISIBLE_STEP);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.comments_load_failed"));
    } finally {
      setLoading(false);
    }
  }, [appealId, t]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const commentTree = buildCommentTree(comments);
  const visibleCommentTree = commentTree.slice(0, visibleRootComments);
  const hasMoreComments = commentTree.length > visibleRootComments;

  const handleComment = async () => {
    if (!getAccessToken()) {
      appToast.error(t("public.community_appeals.comments_login_prompt"));
      return;
    }
    const trimmed = commentText.trim();
    if (!trimmed) return;

    setSubmittingComment(true);
    try {
      const created = await createCommunityAppealComment(appealId, { content: trimmed });
      setComments((prev) => {
        const next = [...prev, created];
        const rootCount = next.filter((c) => !c.parentCommentId).length;
        setVisibleRootComments(rootCount);
        return next;
      });
      setCommentText("");
      setLoadedCount((c) => c + 1);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.comments_create_failed"));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReply = async (parentCommentId: string, content: string) => {
    if (!getAccessToken()) {
      appToast.error(t("public.community_appeals.comments_login_prompt"));
      return;
    }

    setSubmittingReply(true);
    try {
      const created = await createCommunityAppealComment(appealId, {
        content,
        parentCommentId,
      });
      setComments((prev) => [...prev, created]);
      setReplyingTo(null);
      setLoadedCount((c) => c + 1);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.community_appeals.comments_reply_failed"));
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <section className="uc-appeal-comments" aria-label={t("public.community_appeals.comments_title")}>
      <h2 className="uc-appeal-comments__title">
        {t("public.community_appeals.comments_title")}
        {loadedCount > 0 ? (
          <span className="uc-appeal-comments__count">({loadedCount})</span>
        ) : null}
      </h2>

      {loading ? (
        <p className="uc-appeal-comments__loading">{t("common.loading")}</p>
      ) : comments.length === 0 ? (
        <p className="uc-appeal-comments__empty">{t("public.community_appeals.comments_empty")}</p>
      ) : (
        <ul className="uc-post-card__comment-list uc-appeal-comments__list">
          {visibleCommentTree.map((comment) => (
            <PostCommentItem
              key={comment.id}
              comment={comment}
              replyingTo={replyingTo}
              submittingReply={submittingReply}
              onReplyClick={setReplyingTo}
              onCancelReply={() => setReplyingTo(null)}
              onSubmitReply={handleReply}
            />
          ))}
        </ul>
      )}

      {hasMoreComments && !loading ? (
        <button
          type="button"
          className="uc-post-card__load-more-comments"
          onClick={() => setVisibleRootComments((count) => count + COMMENTS_VISIBLE_STEP)}
        >
          {t("public.news.posts_load_more_comments")}
        </button>
      ) : null}

      {getAccessToken() ? (
        <div className="uc-appeal-comments__form">
          <Textarea
            rows={3}
            placeholder={t("public.community_appeals.comments_placeholder")}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <Button
            size="sm"
            className="uc-appeal-comments__submit"
            disabled={submittingComment || !commentText.trim()}
            onClick={() => void handleComment()}
          >
            {submittingComment ? t("common.loading") : t("public.community_appeals.comments_submit")}
          </Button>
        </div>
      ) : (
        <p className="uc-appeal-comments__login-hint">
          {t("public.community_appeals.comments_login_hint")}
        </p>
      )}
    </section>
  );
}
