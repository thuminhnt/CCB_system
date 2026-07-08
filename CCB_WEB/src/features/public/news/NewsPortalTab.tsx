import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Eye, Newspaper } from "lucide-react";
import { fetchArticlePortal } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { NewsPortalFilters } from "@/features/public/news/NewsPortalFilters";
import {
  ALL_MONTHS_FILTER,
  groupArticlesByMonth,
  parseMonthFilter,
  type MonthFilterValue,
} from "@/features/public/news/newsPortalGrouping";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDate, formatLocaleNumber } from "@/lib/formatLocaleDate";
import { cn } from "@/lib/utils";

const NEW_BADGE_DAYS = 7;
const HERO_COUNT = 4;
const INITIAL_PAGE_SIZE = 8;
const LOAD_MORE_SIZE = 8;

function isRecentArticle(article: Article) {
  const date = article.publishedAt ?? article.createdAt;
  if (!date) return false;
  const published = new Date(date).getTime();
  const cutoff = Date.now() - NEW_BADGE_DAYS * 24 * 60 * 60 * 1000;
  return published >= cutoff;
}

function articleExcerpt(article: Article, max = 140) {
  const text = article.excerpt?.trim() || article.content?.trim() || "";
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

function mergeArticles(featured: Article | null, items: Article[]) {
  const all: Article[] = [];
  const seen = new Set<string>();
  if (featured) {
    all.push(featured);
    seen.add(featured.id);
  }
  for (const item of items) {
    if (!seen.has(item.id)) {
      all.push(item);
      seen.add(item.id);
    }
  }
  return sortArticlesByViews(all);
}

function sortArticlesByViews(articles: Article[]) {
  return [...articles].sort((a, b) => {
    if (b.viewCount !== a.viewCount) return b.viewCount - a.viewCount;
    const dateA = new Date(a.publishedAt ?? a.createdAt).getTime();
    const dateB = new Date(b.publishedAt ?? b.createdAt).getTime();
    return dateB - dateA;
  });
}

type ArticleCoverProps = {
  article: Article;
  coverUrl?: string | null;
  className?: string;
  imageClassName?: string;
  iconSize?: string;
};

function ArticleCover({
  article,
  coverUrl,
  className,
  imageClassName,
  iconSize = "size-10",
}: ArticleCoverProps) {
  const src = coverUrl ?? article.imageUrl;
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className={cn("uc-news-portal__cover-img", imageClassName, className)}
      />
    );
  }
  return (
    <div className={cn("uc-news-portal__cover-fallback", className)} aria-hidden>
      <Newspaper className={cn(iconSize, "text-[var(--uc-canvas-red)]")} strokeWidth={1.5} />
    </div>
  );
}

type NewsCardMetaProps = {
  article: Article;
  locale: string;
  showNewBadge?: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
};

function NewsCardMeta({ article, locale, showNewBadge, t }: NewsCardMetaProps) {
  return (
    <div className="uc-news-portal__meta">
      {article.publishedAt ? (
        <time dateTime={article.publishedAt}>
          {formatLocaleDate(article.publishedAt, locale)}
        </time>
      ) : null}
      <span className="uc-news-portal__views inline-flex items-center gap-1">
        <Eye className="size-3 shrink-0" aria-hidden />
        {t("public.news.view_count", {
          count: formatLocaleNumber(article.viewCount, locale),
        })}
      </span>
      {showNewBadge && isRecentArticle(article) ? (
        <span className="uc-news-portal__badge">{t("public.news.new_badge")}</span>
      ) : null}
    </div>
  );
}

type NewsGridCardProps = {
  article: Article;
  coverUrl?: string | null;
  locale: string;
  t: (key: string, params?: Record<string, string | number>) => string;
};

function NewsGridCard({ article, coverUrl, locale, t }: NewsGridCardProps) {
  return (
    <Link
      to={`/news/${article.slug}`}
      className="uc-news-portal__card"
      aria-label={t("public.news.open_article", { title: article.title })}
    >
      <div className="uc-news-portal__card-media">
        <ArticleCover
          article={article}
          coverUrl={coverUrl}
          imageClassName="uc-news-portal__card-img"
        />
      </div>
      <div className="uc-news-portal__card-body">
        <NewsCardMeta article={article} locale={locale} showNewBadge t={t} />
        <h3 className="uc-news-portal__card-title">{article.title}</h3>
        {articleExcerpt(article, 100) ? (
          <p className="uc-news-portal__card-excerpt">{articleExcerpt(article, 100)}</p>
        ) : null}
      </div>
    </Link>
  );
}

type NewsPortalToolbarProps = {
  monthFilter: MonthFilterValue;
  onMonthFilterChange: (value: MonthFilterValue) => void;
  filtersDisabled?: boolean;
};

function NewsPortalToolbar({
  monthFilter,
  onMonthFilterChange,
  filtersDisabled,
}: NewsPortalToolbarProps) {
  const { t } = useI18n();

  return (
    <header className="uc-news-portal__toolbar">
      <div className="uc-news-portal__head">
        <div className="uc-news-portal__head-icon" aria-hidden>
          <Newspaper className="size-4" />
        </div>
        <h2 className="uc-news-portal__head-title">{t("public.news.portal_section")}</h2>
      </div>
      <NewsPortalFilters
        value={monthFilter}
        onChange={onMonthFilterChange}
        disabled={filtersDisabled}
      />
    </header>
  );
}

export function NewsPortalTab() {
  const { t, locale } = useI18n();
  const [monthFilter, setMonthFilter] = useState<MonthFilterValue>(ALL_MONTHS_FILTER);
  const [featured, setFeatured] = useState<Article | null>(null);
  const [items, setItems] = useState<Article[]>([]);
  const [page, setPage] = useState(1);
  const [listTotal, setListTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const dateFilter = useMemo(() => parseMonthFilter(monthFilter), [monthFilter]);
  const isAllMonths = monthFilter === ALL_MONTHS_FILTER;

  const allArticles = useMemo(() => mergeArticles(featured, items), [featured, items]);
  const totalCount = listTotal + (featured ? 1 : 0);
  const heroArticles = allArticles.slice(0, HERO_COUNT);
  const gridArticles = allArticles.slice(HERO_COUNT);
  const heroMain = heroArticles[0] ?? null;
  const heroSide = heroArticles.slice(1);
  const groupedGrid = useMemo(
    () => (isAllMonths ? groupArticlesByMonth(gridArticles, locale) : []),
    [gridArticles, isAllMonths, locale]
  );

  const coverIds = useMemo(() => allArticles.map((item) => item.id), [allArticles]);
  const covers = useEntityCoverUrls("article", coverIds);

  const fetchFeed = useCallback(
    async (pageNum: number, pageSize: number, append: boolean) => {
      const feed = await fetchArticlePortal({
        page: pageNum,
        pageSize,
        ...dateFilter,
      });
      setFeatured(feed.featured);
      setItems((prev) => (append ? [...prev, ...feed.items] : feed.items));
      setListTotal(feed.total);
      setPage(pageNum);
      return feed;
    },
    [dateFilter]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function load() {
      try {
        await fetchFeed(1, INITIAL_PAGE_SIZE, false);
      } catch (e: unknown) {
        if (!cancelled) {
          setFeatured(null);
          setItems([]);
          setListTotal(0);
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
  }, [fetchFeed, t]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      await fetchFeed(page + 1, LOAD_MORE_SIZE, true);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.news.load_failed"));
    } finally {
      setLoadingMore(false);
    }
  };

  const hasMore = items.length < listTotal;
  const loadProgressPct =
    totalCount > 0 ? Math.min(100, (allArticles.length / totalCount) * 100) : 0;

  const handleMonthFilterChange = (value: MonthFilterValue) => {
    setMonthFilter(value);
  };

  if (loading) {
    return <ContentLoadingState variant="portal" />;
  }

  if (allArticles.length === 0) {
    return (
      <section className="uc-news-portal">
        <NewsPortalToolbar
          monthFilter={monthFilter}
          onMonthFilterChange={handleMonthFilterChange}
        />
        <div className="uc-portal-empty uc-news-portal__empty">{t("public.news.empty")}</div>
      </section>
    );
  }

  return (
    <section className="uc-news-portal">
      <NewsPortalToolbar
        monthFilter={monthFilter}
        onMonthFilterChange={handleMonthFilterChange}
        filtersDisabled={loading || loadingMore}
      />

      {heroMain ? (
        <div className="uc-news-portal__hero">
          <Link
            to={`/news/${heroMain.slug}`}
            className="uc-news-portal__hero-main"
            aria-label={t("public.news.open_article", { title: heroMain.title })}
          >
            <ArticleCover
              article={heroMain}
              coverUrl={covers[heroMain.id]}
              className="uc-news-portal__hero-main-media"
              imageClassName="uc-news-portal__hero-main-img"
              iconSize="size-12"
            />
            <div className="uc-news-portal__hero-main-overlay">
              <NewsCardMeta article={heroMain} locale={locale} showNewBadge t={t} />
              <h3 className="uc-news-portal__hero-main-title">{heroMain.title}</h3>
              {articleExcerpt(heroMain, 180) ? (
                <p className="uc-news-portal__hero-main-excerpt">{articleExcerpt(heroMain, 180)}</p>
              ) : null}
              <span className="uc-news-portal__read-cta">
                {t("public.landing.read_article")}
                <ArrowRight className="size-3.5" aria-hidden />
              </span>
            </div>
          </Link>

          {heroSide.length > 0 ? (
            <div className="uc-news-portal__hero-side">
              {heroSide.map((article) => (
                <Link
                  key={article.id}
                  to={`/news/${article.slug}`}
                  className="uc-news-portal__hero-side-card"
                  aria-label={t("public.news.open_article", { title: article.title })}
                >
                  <div className="uc-news-portal__hero-side-media">
                    <ArticleCover
                      article={article}
                      coverUrl={covers[article.id]}
                      imageClassName="uc-news-portal__hero-side-img"
                      iconSize="size-6"
                    />
                  </div>
                  <div className="uc-news-portal__hero-side-body">
                    <NewsCardMeta article={article} locale={locale} showNewBadge t={t} />
                    <h3 className="uc-news-portal__hero-side-title">{article.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {gridArticles.length > 0 ? (
        isAllMonths ? (
          <div className="uc-news-portal__groups">
            {groupedGrid.map((group) => (
              <section key={group.key} className="uc-news-portal__group">
                <h3 className="uc-news-portal__group-title">{group.label}</h3>
                <ul className="uc-news-portal__grid">
                  {group.articles.map((article) => (
                    <li key={article.id}>
                      <NewsGridCard
                        article={article}
                        coverUrl={covers[article.id]}
                        locale={locale}
                        t={t}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ul className="uc-news-portal__grid uc-news-portal__grid--flat">
            {gridArticles.map((article) => (
              <li key={article.id}>
                <NewsGridCard
                  article={article}
                  coverUrl={covers[article.id]}
                  locale={locale}
                  t={t}
                />
              </li>
            ))}
          </ul>
        )
      ) : null}

      {hasMore ? (
        <footer className="uc-news-portal__footer">
          <div className="uc-news-portal__footer-progress">
            <div
              className="uc-news-portal__footer-progress-track"
              role="progressbar"
              aria-valuenow={allArticles.length}
              aria-valuemin={0}
              aria-valuemax={totalCount}
              aria-label={t("public.news.load_more_hint")}
            >
              <span
                className="uc-news-portal__footer-progress-fill"
                style={{ width: `${loadProgressPct}%` }}
              />
            </div>
            <div className="uc-news-portal__footer-meta">
              <p className="uc-news-portal__footer-count" aria-hidden>
                <span className="uc-news-portal__footer-count-shown">{allArticles.length}</span>
                <span className="uc-news-portal__footer-count-sep">/</span>
                <span className="uc-news-portal__footer-count-total">{totalCount}</span>
              </p>
              <p className="uc-news-portal__footer-hint">{t("public.news.load_more_hint")}</p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            className="uc-news-portal__load-more"
            onClick={() => void loadMore()}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <Spinner data-icon="inline-start" />
                {t("common.loading")}
              </>
            ) : (
              <>
                {t("public.news.load_more")}
                <ChevronDown className="size-4" data-icon="inline-end" strokeWidth={1.75} />
              </>
            )}
          </Button>
        </footer>
      ) : null}
    </section>
  );
}
