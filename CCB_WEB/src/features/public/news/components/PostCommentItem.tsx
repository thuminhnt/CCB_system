import { useState } from "react";
import { Button } from "@/ui/button";
import { Textarea } from "@/ui/textarea";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { getAccessToken } from "@/lib/authStorage";
import { PostAuthorIdentity } from "@/features/public/news/components/PostAuthorIdentity";
import type { CommentNode } from "@/features/public/_shared/commentTree";

type CommentAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  authorIsVeteran?: boolean;
  authorIsVerified?: boolean;
  authorVeteranId?: string | null;
};

function CommentAvatar({
  name,
  avatarUrl,
  authorIsVeteran,
  authorIsVerified,
  authorVeteranId,
}: CommentAvatarProps) {
  return (
    <PostAuthorIdentity
      part="avatar"
      authorName={name}
      authorAvatarUrl={avatarUrl}
      authorIsVeteran={authorIsVeteran}
      authorIsVerified={authorIsVerified}
      authorVeteranId={authorVeteranId}
      avatarClassName="uc-post-card__comment-avatar"
      fallbackAvatarClassName="uc-post-card__comment-avatar uc-post-card__comment-avatar--fallback"
    />
  );
}

type PostCommentItemProps = {
  comment: CommentNode;
  depth?: number;
  replyingTo: string | null;
  submittingReply: boolean;
  onReplyClick: (commentId: string) => void;
  onCancelReply: () => void;
  onSubmitReply: (parentCommentId: string, content: string) => Promise<void>;
};

export function PostCommentItem({
  comment,
  depth = 0,
  replyingTo,
  submittingReply,
  onReplyClick,
  onCancelReply,
  onSubmitReply,
}: PostCommentItemProps) {
  const { t, locale } = useI18n();
  const [replyText, setReplyText] = useState("");
  const isReplying = replyingTo === comment.id;
  const canReply = Boolean(getAccessToken()) && depth < 4;

  const handleSubmit = async () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    await onSubmitReply(comment.id, trimmed);
    setReplyText("");
  };

  return (
    <li
      className={
        depth > 0
          ? "uc-post-card__comment-thread uc-post-card__comment-thread--nested"
          : "uc-post-card__comment-thread"
      }
    >
      <div className="uc-post-card__comment">
        <CommentAvatar
          name={comment.authorName}
          avatarUrl={comment.authorAvatarUrl}
          authorIsVeteran={comment.authorIsVeteran}
          authorIsVerified={comment.authorIsVerified}
          authorVeteranId={comment.authorVeteranId}
        />
        <div className="uc-post-card__comment-content">
          <div className="uc-post-card__comment-head">
            <PostAuthorIdentity
              part="name"
              authorName={comment.authorName}
              authorAvatarUrl={comment.authorAvatarUrl}
              authorIsVeteran={comment.authorIsVeteran}
              authorIsVerified={comment.authorIsVerified}
              authorVeteranId={comment.authorVeteranId}
              nameClassName="uc-post-card__comment-author"
            />
            <time dateTime={comment.createdAt}>
              {formatLocaleDate(comment.createdAt, locale)}
            </time>
          </div>
          <p className="uc-post-card__comment-body">{comment.content}</p>
          {canReply ? (
            <button
              type="button"
              className="uc-post-card__comment-reply"
              onClick={() => (isReplying ? onCancelReply() : onReplyClick(comment.id))}
            >
              {t("public.news.posts_reply")}
            </button>
          ) : null}
        </div>
      </div>

      {isReplying ? (
        <div className="uc-post-card__reply-form">
          <Textarea
            rows={2}
            autoFocus
            placeholder={t("public.news.posts_reply_placeholder", {
              name: comment.authorName,
            })}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div className="uc-post-card__reply-actions">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancelReply}
              disabled={submittingReply}
            >
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              disabled={submittingReply || !replyText.trim()}
              onClick={() => void handleSubmit()}
            >
              {submittingReply ? t("common.loading") : t("public.news.posts_reply_submit")}
            </Button>
          </div>
        </div>
      ) : null}

      {comment.replies.length > 0 ? (
        <ul className="uc-post-card__comment-children">
          {comment.replies.map((reply) => (
            <PostCommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              replyingTo={replyingTo}
              submittingReply={submittingReply}
              onReplyClick={onReplyClick}
              onCancelReply={onCancelReply}
              onSubmitReply={onSubmitReply}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
