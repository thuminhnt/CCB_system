import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, Eye, FileText, User } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticleBySlug, fetchRelatedArticles } from "@/features/admin/articles/articlesService";
import { fetchHistoricalEventById } from "@/features/admin/historical-events/historicalEventsService";
import type { Article } from "@/features/admin/articles/article.types";
import {
  pickGalleryImageUrls,
  pickHeroImageUrl,
  UserPortalDetailBody,
  UserPortalDetailEmpty,
  UserPortalDetailGallery,
  UserPortalDetailHero,
  UserPortalDetailHeroMetaItem,
  UserPortalDetailPanel,
  UserPortalDetailProse,
  UserPortalDetailRelated,
  UserPortalDetailRoot,
  UserPortalDetailSection,
} from "@/features/user/_shared/portal/UserPortalDetail";
import { articleMonthKey } from "@/features/public/news/newsPortalGrouping";
import { fetchMediaFiles } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { ShareButton } from "@/shared/social/ShareButton";
import { BookmarkButton } from "@/shared/social/BookmarkButton";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { resolveMediaUrl } from "@/lib/mediaUrl";

export function NewsArticlePage() {
  const { slug = "" } = useParams();
  const { t, locale } = useI18n();
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [historicalEventSlug, setHistoricalEventSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, { duration: 0.85, stagger: 0.07 }, [loading, article?.id, related.length]);

  const relatedIds = useMemo(() => related.map((item) => item.id), [related]);
  const relatedCovers = useEntityCoverUrls("article", relatedIds);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setHistoricalEventSlug(null);

    async function loadArticle() {
      try {
        const data = await fetchArticleBySlug(slug);
        if (cancelled) return;
        if (data.status !== "published") {
          setNotFound(true);
          return;
        }
        setArticle(data);
        const tasks: [
          Promise<Article[]>,
          Promise<MediaFile[]>,
          Promise<string | null>,
        ] = [
          fetchRelatedArticles(data.id),
          fetchMediaFiles({ entityType: "article", entityId: data.id }),
          data.historicalEventId
            ? fetchHistoricalEventById(data.historicalEventId)
                .then((event) => event.slug)
                .catch(() => null)
            : Promise.resolve(null),
        ];
        const [rel, media, histSlug] = await Promise.all(tasks);
        if (!cancelled) {
          setRelated(rel.filter((a) => a.id !== data.id && a.status === "published"));
          setMediaFiles(media);
          setHistoricalEventSlug(histSlug);
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadArticle();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const heroUrl = pickHeroImageUrl(mediaFiles);
  const galleryUrls = pickGalleryImageUrls(mediaFiles);
  const hasAsideLinks =
    Boolean(article?.historicalEventTitle) || Boolean(article?.communityEventTitle);

  return (
    <>
      <PageMeta
        title={article?.title ?? t("public.news.not_found")}
        description={article?.content?.slice(0, 160) ?? undefined}
        image={resolveMediaUrl(heroUrl) ?? undefined}
      />
      <UserPortalDetailRoot rootRef={rootRef}>
        {loading ? (
          <ContentLoadingState variant="detail" />
        ) : notFound || !article ? (
          <UserPortalDetailEmpty
            title={t("public.news.not_found")}
            backTo="/news"
            backLabel={t("public.news.back_list")}
          />
        ) : (
          <>
            <UserPortalDetailHero
              backTo="/news"
              backLabel={t("public.news.back_list")}
              eyebrow={article.tags[0] ?? t("public.news.eyebrow")}
              title={article.title}
              lead={article.content?.slice(0, 220)}
              coverUrl={heroUrl}
              fallbackIcon={FileText}
              tags={article.tags.length > 1 ? article.tags.slice(1) : undefined}
              meta={
                <>
                  {article.authorName ? (
                    <UserPortalDetailHeroMetaItem icon={User}>
                      {article.authorName}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {article.publishedAt ? (
                    <UserPortalDetailHeroMetaItem icon={Calendar}>
                      {formatLocaleDate(article.publishedAt, locale)}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                  {article.viewCount > 0 ? (
                    <UserPortalDetailHeroMetaItem icon={Eye}>
                      {t("public.news.view_count", {
                        count: formatLocaleNumber(article.viewCount, locale),
                      })}
                    </UserPortalDetailHeroMetaItem>
                  ) : null}
                </>
              }
            />

            <UserPortalDetailBody
              main={
                <>
                  {article.content ? (
                    <UserPortalDetailSection
                      kicker={t("public.news.eyebrow")}
                      title={article.title}
                    >
                      <UserPortalDetailProse>{article.content}</UserPortalDetailProse>
                      <UserPortalDetailGallery imageUrls={galleryUrls} />
                    </UserPortalDetailSection>
                  ) : (
                    <UserPortalDetailGallery imageUrls={galleryUrls} />
                  )}
                </>
              }
              aside={
                <UserPortalDetailPanel title={t("public.news.sidebar_links")}>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <ShareButton
                      title={article.title}
                      text={article.content?.slice(0, 160) ?? undefined}
                    />
                    <BookmarkButton
                      type="news"
                      id={article.slug}
                      title={article.title}
                      path={`/news/${article.slug}`}
                      meta={{ month: articleMonthKey(article) }}
                    />
                  </div>
                  {hasAsideLinks ? (
                    <div className="uc-detail-panel__links">
                      {article.historicalEventTitle ? (
                        <div>
                          <p>{t("public.news.linked_event")}</p>
                          {historicalEventSlug ? (
                            <Link to={`/history/${historicalEventSlug}`}>
                              {article.historicalEventTitle}
                            </Link>
                          ) : (
                            <span>{article.historicalEventTitle}</span>
                          )}
                        </div>
                      ) : null}
                      {article.communityEventTitle && article.communityEventId ? (
                        <div>
                          <p>{t("public.news.linked_community_event")}</p>
                          <Link to={`/events/${article.communityEventId}`}>
                            {article.communityEventTitle}
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </UserPortalDetailPanel>
              }
            />

            <UserPortalDetailRelated
              title={t("public.news.related")}
              items={related.map((item) => ({
                id: item.id,
                to: `/news/${item.slug}`,
                title: item.title,
                meta: item.publishedAt
                  ? formatLocaleDate(item.publishedAt, locale)
                  : undefined,
                coverUrl: relatedCovers[item.id],
                fallbackIcon: FileText,
              }))}
            />
          </>
        )}
      </UserPortalDetailRoot>
    </>
  );
}
