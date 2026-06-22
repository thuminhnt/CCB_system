import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Newspaper } from "lucide-react";
import { fetchArticlePortal } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

const NEW_BADGE_DAYS = 7;

function isRecentArticle(article: Article) {
  const date = article.publishedAt ?? article.createdAt;
  if (!date) return false;
  const published = new Date(date).getTime();
  const cutoff = Date.now() - NEW_BADGE_DAYS * 24 * 60 * 60 * 1000;
  return published >= cutoff;
}

function articleExcerpt(article: Article, max = 220) {
  const text = article.excerpt?.trim() || article.content?.trim() || "";
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export function NewsPortalTab() {
  const { t, locale } = useI18n();
  const [featured, setFeatured] = useState<Article | null>(null);
  const [items, setItems] = useState<Article[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const pageSize = 8;

  const coverIds = useMemo(() => {
    const ids = items.map((item) => item.id);
    if (featured) ids.unshift(featured.id);
    return ids;
  }, [featured, items]);
  const covers = useEntityCoverUrls("article", coverIds);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setPage(1);

    async function load() {
      try {
        const feed = await fetchArticlePortal({ page: 1, pageSize });
        if (cancelled) return;
        setFeatured(feed.featured);
        setItems(feed.items);
        setTotal(feed.total);
        setPage(1);
      } catch (e: unknown) {
        if (!cancelled) {
          setFeatured(null);
          setItems([]);
          appToast.error(formatApiError(e, t, "public.news.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const feed = await fetchArticlePortal({ page: nextPage, pageSize });
      setItems((prev) => [...prev, ...feed.items]);
      setPage(nextPage);
      setTotal(feed.total);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.load_failed"));
    } finally {
      setLoadingMore(false);
    }
  };

  const hasMore = items.length < total;

  if (loading) {
    return <ContentLoadingState variant="portal" />;
  }

  if (!featured && items.length === 0) {
    return <div className="uc-portal-empty">{t("public.news.empty")}</div>;
  }

  return (
    <section className="uc-news-portal">
      <header className="uc-news-portal__head">
        <div className="uc-news-portal__head-icon" aria-hidden>
          <Newspaper className="size-4" />
        </div>
        <h2 className="uc-news-portal__head-title">{t("public.news.portal_section")}</h2>
        {hasMore ? (
          <button
            type="button"
            className="uc-news-portal__head-more"
            onClick={() => void loadMore()}
            disabled={loadingMore}
          >
            {t("public.news.see_more")}
            <ChevronRight className="size-4" />
          </button>
        ) : null}
      </header>

      <div className="uc-news-portal__grid">
        {featured ? (
          <article className="uc-news-portal__featured">
            <Link to={`/news/${featured.slug}`} className="uc-news-portal__featured-media">
              <EntityListCover
                coverUrl={covers[featured.id] ?? featured.imageUrl}
                fallbackIcon={Newspaper}
                className="uc-news-portal__featured-cover"
                imageClassName="uc-news-portal__featured-cover"
              />
            </Link>
            <div className="uc-news-portal__featured-body">
              <Link to={`/news/${featured.slug}`} className="uc-news-portal__featured-title">
                {featured.title}
              </Link>
              <p className="uc-news-portal__featured-excerpt">{articleExcerpt(featured)}</p>
              {featured.publishedAt ? (
                <time className="uc-news-portal__featured-date" dateTime={featured.publishedAt}>
                  {formatLocaleDate(featured.publishedAt, locale)}
                </time>
              ) : null}
            </div>
          </article>
        ) : null}

        <ul className="uc-news-portal__list">
          {items.map((article) => (
            <li key={article.id} className="uc-news-portal__list-item">
              <span className="uc-news-portal__bullet" aria-hidden />
              <Link to={`/news/${article.slug}`} className="uc-news-portal__list-link">
                {article.title}
              </Link>
              {isRecentArticle(article) ? (
                <span className="uc-news-portal__badge">{t("public.news.new_badge")}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {hasMore ? (
        <div className="uc-news-portal__footer">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadMore()}
            disabled={loadingMore}
          >
            {loadingMore ? t("common.loading") : t("public.news.see_more")}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
