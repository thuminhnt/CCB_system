import { useCallback, useEffect, useMemo, useState } from "react";
import { buildCommentTree } from "@/features/public/_shared/commentTree";
import { PostCommentItem } from "@/features/public/news/components/PostCommentItem";
import {
  createCommunityPostComment,
  deleteCommunityPost,
  fetchCommunityPostComments,
  toggleCommunityPostLike,
} from "@/features/public/news/communityPostsService";
import type { CommunityPost } from "@/features/public/news/communityPost.types";
import { Heart, MessageCircle, Trash2 } from "lucide-react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { getStoredUser, getAccessToken } from "@/lib/authStorage";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { PostAuthorIdentity } from "@/features/public/news/components/PostAuthorIdentity";
import type { CommunityPostComment } from "@/features/public/news/communityPost.types";

const COMMENTS_VISIBLE_STEP = 7;

type PostCardProps = {
  post: CommunityPost;
  onDeleted: (id: string) => void;
};

export function PostCard({ post, onDeleted }: PostCardProps) {
  const { t, locale } = useI18n();
  const user = getStoredUser();
  const [liked, setLiked] = useState(post.likedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommunityPostComment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submittingReply, setSubmittingReply] = useState(false);
  const [visibleRootComments, setVisibleRootComments] = useState(COMMENTS_VISIBLE_STEP);

  useEffect(() => {
    setLiked(post.likedByCurrentUser);
    setLikeCount(post.likeCount);
    setCommentCount(post.commentCount);
  }, [post]);

  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);
  const visibleCommentTree = useMemo(
    () => commentTree.slice(0, visibleRootComments),
    [commentTree, visibleRootComments]
  );
  const hasMoreComments = commentTree.length > visibleRootComments;

  const imageUrl = post.imageUrl ? resolveMediaUrl(post.imageUrl) : null;
  const canDelete = user && (user.id === post.authorId || user.roles.includes("admin"));

  const loadComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const list = await fetchCommunityPostComments(post.id);
      setComments(list);
      setVisibleRootComments(COMMENTS_VISIBLE_STEP);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_comments_failed"));
    } finally {
      setLoadingComments(false);
    }
  }, [post.id, t]);

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (!next) {
      setReplyingTo(null);
      setVisibleRootComments(COMMENTS_VISIBLE_STEP);
      return;
    }
    if (comments.length > 0) return;
    await loadComments();
  };

  const handleLike = async () => {
    if (!getAccessToken()) {
      appToast.error(t("public.news.posts_login_prompt"));
      return;
    }
    try {
      const nowLiked = await toggleCommunityPostLike(post.id);
      setLiked(nowLiked);
      setLikeCount((c) => (nowLiked ? c + 1 : Math.max(0, c - 1)));
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_like_failed"));
    }
  };

  const handleComment = async () => {
    if (!getAccessToken()) {
      appToast.error(t("public.news.posts_login_prompt"));
      return;
    }
    const trimmed = commentText.trim();
    if (!trimmed) return;

    setSubmittingComment(true);
    try {
      const created = await createCommunityPostComment(post.id, { content: trimmed });
      setComments((prev) => {
        const next = [...prev, created];
        if (!created.parentCommentId) {
          const rootCount = next.filter((c) => !c.parentCommentId).length;
          setVisibleRootComments(rootCount);
        }
        return next;
      });
      setCommentText("");
      setCommentCount((c) => c + 1);
      setShowComments(true);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_comment_failed"));
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReply = async (parentCommentId: string, content: string) => {
    if (!getAccessToken()) {
      appToast.error(t("public.news.posts_login_prompt"));
      return;
    }

    setSubmittingReply(true);
    try {
      const created = await createCommunityPostComment(post.id, {
        content,
        parentCommentId,
      });
      setComments((prev) => [...prev, created]);
      setReplyingTo(null);
      setCommentCount((c) => c + 1);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_reply_failed"));
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCommunityPost(post.id);
      appToast.success(t("public.news.posts_delete_success"));
      onDeleted(post.id);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.posts_delete_failed"));
    }
  };

  return (
    <article className="uc-post-card">
      <header className="uc-post-card__head">
        <PostAuthorIdentity
          part="avatar"
          authorName={post.authorName}
          authorAvatarUrl={post.authorAvatarUrl}
          authorIsVeteran={post.authorIsVeteran}
          authorIsVerified={post.authorIsVerified}
          authorVeteranId={post.authorVeteranId}
          avatarClassName="uc-post-card__avatar"
          fallbackAvatarClassName="uc-post-card__avatar uc-post-card__avatar--fallback"
        />
        <div className="uc-post-card__meta">
          <PostAuthorIdentity
            part="name"
            authorName={post.authorName}
            authorAvatarUrl={post.authorAvatarUrl}
            authorIsVeteran={post.authorIsVeteran}
            authorIsVerified={post.authorIsVerified}
            authorVeteranId={post.authorVeteranId}
            nameClassName="uc-post-card__author"
          />
          <time className="uc-post-card__time" dateTime={post.createdAt}>
            {formatLocaleDate(post.createdAt, locale)}
          </time>
        </div>
        {canDelete ? (
          <button
            type="button"
            className="uc-post-card__delete"
            aria-label={t("public.news.posts_delete")}
            onClick={() => void handleDelete()}
          >
            <Trash2 className="size-4" />
          </button>
        ) : null}
      </header>

      {post.content ? <p className="uc-post-card__content">{post.content}</p> : null}
      {imageUrl ? (
        <div className="uc-post-card__media">
          <img src={imageUrl} alt="" loading="lazy" />
        </div>
      ) : null}

      <div className="uc-post-card__stats">
        {likeCount > 0 ? (
          <span>{t("public.news.posts_like_count", { count: likeCount })}</span>
        ) : null}
        {commentCount > 0 ? (
          <span>{t("public.news.posts_comment_count", { count: commentCount })}</span>
        ) : null}
      </div>

      <div className="uc-post-card__actions">
        <button
          type="button"
          className={`uc-post-card__action${liked ? " uc-post-card__action--active" : ""}`}
          onClick={() => void handleLike()}
        >
          <Heart className="size-4" fill={liked ? "currentColor" : "none"} />
          {t("public.news.posts_like")}
        </button>
        <button
          type="button"
          className="uc-post-card__action"
          onClick={() => void toggleComments()}
        >
          <MessageCircle className="size-4" />
          {t("public.news.posts_comment")}
        </button>
      </div>

      {showComments ? (
        <div className="uc-post-card__comments">
          {loadingComments ? (
            <p className="uc-post-card__comments-loading">{t("common.loading")}</p>
          ) : (
            <ul className="uc-post-card__comment-list">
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
          {hasMoreComments && !loadingComments ? (
            <button
              type="button"
              className="uc-post-card__load-more-comments"
              onClick={() =>
                setVisibleRootComments((count) => count + COMMENTS_VISIBLE_STEP)
              }
            >
              {t("public.news.posts_load_more_comments")}
            </button>
          ) : null}
          {getAccessToken() ? (
            <div className="uc-post-card__comment-form">
              <Textarea
                rows={2}
                placeholder={t("public.news.posts_comment_placeholder")}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <Button
                size="sm"
                disabled={submittingComment || !commentText.trim()}
                onClick={() => void handleComment()}
              >
                {submittingComment ? t("common.loading") : t("public.news.posts_comment_submit")}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
