import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { ArticleLinkedEntities } from "@/features/public/news/ArticleLinkedEntities";
import { UserPortalPageShell } from "@/features/user/_shared/portal/UserPortalPageShell";
import { useHistoricalEventSlugs } from "@/shared/historical-events/useHistoricalEventSlugs";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { useReveal } from "@/shared/motion/useReveal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function NewsListPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, {}, [loading, items.length]);

  const articleIds = useMemo(() => items.map((article) => article.id), [items]);
  const historicalEventIds = useMemo(
    () =>
      items
        .map((article) => article.historicalEventId)
        .filter((id): id is string => Boolean(id)),
    [items]
  );
  const covers = useEntityCoverUrls("article", articleIds);
  const historicalSlugs = useHistoricalEventSlugs(historicalEventIds);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadArticles() {
      try {
        const page = await fetchArticles({ page: 1, pageSize: 30, status: "published" });
        if (!cancelled) setItems(page.data);
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "public.news.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadArticles();
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <>
      <PageMeta title={t("public.news.title")} description={t("public.news.description")} />
      <UserPortalPageShell
        rootRef={rootRef}
        eyebrow={t("public.news.eyebrow")}
        title={t("public.news.title")}
        description={t("public.news.description")}
      >
        {loading ? (
          <ContentLoadingState variant="portal" data-reveal />
        ) : items.length === 0 ? (
          <div className="uc-portal-empty" data-reveal>
            {t("public.news.empty")}
          </div>
        ) : (
          <ul className="uc-portal-articles">
            {items.map((article, index) => (
              <li key={article.id} className="uc-portal-article" data-reveal>
                <div className="uc-portal-article__body">
                  <span className="uc-portal-article__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="uc-portal-article__copy">
                    <div className="uc-portal-article__meta">
                      {article.tags[0] ? (
                        <span className="uc-portal-article__tag">{article.tags[0]}</span>
                      ) : null}
                      {article.publishedAt ? (
                        <span className="uc-portal-article__date">
                          {formatLocaleDate(article.publishedAt, locale)}
                        </span>
                      ) : null}
                      {article.viewCount > 0 ? (
                        <span className="uc-portal-article__date">
                          {t("public.news.view_count", {
                            count: formatLocaleNumber(article.viewCount, locale),
                          })}
                        </span>
                      ) : null}
                    </div>
                    <Link to={`/news/${article.slug}`} className="uc-portal-article__title">
                      {article.title}
                    </Link>
                    {article.authorName ? (
                      <p className="uc-portal-article__author">{article.authorName}</p>
                    ) : null}
                    {article.content ? (
                      <p className="uc-portal-article__excerpt">{article.content}</p>
                    ) : null}
                    <div className="uc-portal-article__links">
                      <ArticleLinkedEntities
                        article={article}
                        historicalEventSlug={
                          article.historicalEventId
                            ? historicalSlugs[article.historicalEventId]
                            : null
                        }
                        t={t}
                        className="space-y-1 text-sm"
                      />
                    </div>
                  </div>
                </div>
                <Link
                  to={`/news/${article.slug}`}
                  className="uc-portal-article__cover"
                  aria-label={t("public.news.open_article", { title: article.title })}
                >
                  <EntityListCover
                    coverUrl={covers[article.id]}
                    fallbackIcon={FileText}
                    className="uc-portal-split-cover"
                    imageClassName="uc-portal-split-cover"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </UserPortalPageShell>
    </>
  );
}
