import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { communityAuthorProfilePath } from "@/features/public/news/communityAuthorProfile";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

type PostAuthorIdentityProps = {
  authorName: string;
  authorAvatarUrl?: string | null;
  authorIsVeteran?: boolean;
  authorIsVerified?: boolean;
  authorVeteranId?: string | null;
  part?: "both" | "avatar" | "name";
  avatarClassName?: string;
  fallbackAvatarClassName?: string;
  nameClassName?: string;
};

export function PostAuthorIdentity({
  authorName,
  authorAvatarUrl,
  authorIsVeteran: _authorIsVeteran = false,
  authorIsVerified = false,
  authorVeteranId,
  part = "both",
  avatarClassName,
  fallbackAvatarClassName,
  nameClassName,
}: PostAuthorIdentityProps) {
  const { t } = useI18n();
  const profileTo = communityAuthorProfilePath(authorVeteranId);
  const resolvedAvatar = authorAvatarUrl ? resolveMediaUrl(authorAvatarUrl) : null;

  const avatar = resolvedAvatar ? (
    <img src={resolvedAvatar} alt="" className={avatarClassName} />
  ) : (
    <span className={fallbackAvatarClassName} aria-hidden>
      {authorName.charAt(0)}
    </span>
  );

  const name = (
    <span className={cn("uc-post-author__name-row", nameClassName)}>
      <span className="uc-post-author__name">{authorName}</span>
      {authorIsVerified ? (
        <BadgeCheck
          className="uc-post-author__badge"
          aria-label={t("public.news.posts_verified_badge")}
        />
      ) : null}
    </span>
  );

  const avatarNode = profileTo ? (
    <Link to={profileTo} className="uc-post-author__avatar-link">
      {avatar}
    </Link>
  ) : (
    avatar
  );

  const nameNode = profileTo ? (
    <Link to={profileTo} className="uc-post-author__name-link">
      {name}
    </Link>
  ) : (
    name
  );

  if (part === "avatar") return avatarNode;
  if (part === "name") return nameNode;
  return (
    <>
      {avatarNode}
      {nameNode}
    </>
  );
}
