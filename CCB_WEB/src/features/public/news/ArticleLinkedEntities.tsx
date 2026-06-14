import { Link } from "react-router-dom";

type ArticleLinkFields = {
  historicalEventId?: string | null;
  historicalEventTitle?: string | null;
  communityEventId?: string | null;
  communityEventTitle?: string | null;
};

type ArticleLinkedEntitiesProps = {
  article: ArticleLinkFields;
  historicalEventSlug?: string | null;
  t: (key: string) => string;
  className?: string;
};

export function ArticleLinkedEntities({
  article,
  historicalEventSlug,
  t,
  className,
}: ArticleLinkedEntitiesProps) {
  const hasHistorical = Boolean(article.historicalEventTitle);
  const hasCommunity = Boolean(article.communityEventTitle && article.communityEventId);

  if (!hasHistorical && !hasCommunity) return null;

  return (
    <div className={className ?? "public-linked-entities"}>
      {hasHistorical ? (
        <p>
          {t("public.news.linked_event")}:{" "}
          {historicalEventSlug ? (
            <Link to={`/history/${historicalEventSlug}`}>{article.historicalEventTitle}</Link>
          ) : (
            article.historicalEventTitle
          )}
        </p>
      ) : null}
      {hasCommunity ? (
        <p>
          {t("public.news.linked_community_event")}:{" "}
          <Link to={`/events/${article.communityEventId}`}>{article.communityEventTitle}</Link>
        </p>
      ) : null}
    </div>
  );
}
