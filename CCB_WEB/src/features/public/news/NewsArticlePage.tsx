import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticleBySlug, fetchRelatedArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import "@/features/public/_shared/publicPages.css";

export function NewsArticlePage() {
  const { slug = "" } = useParams();
  const { t, locale } = useI18n();
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    void fetchArticleBySlug(slug)
      .then(async (data) => {
        if (cancelled) return;
        if (data.status !== "published") {
          setNotFound(true);
          return;
        }
        setArticle(data);
        const rel = await fetchRelatedArticles(data.id);
        if (!cancelled) {
          setRelated(rel.filter((a) => a.id !== data.id && a.status === "published"));
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <PublicLayout>
      <PageMeta
        title={article?.title ?? t("public.news.not_found")}
        description={article?.content?.slice(0, 160) ?? undefined}
      />
      <div className="public-page">
        {loading ? (
          <p className="public-empty">{t("common.loading")}</p>
        ) : notFound || !article ? (
          <div className="public-page__header">
            <h1 className="public-page__title">{t("public.news.not_found")}</h1>
            <Link to="/news" className="mt-4 inline-block text-brand-red hover:underline">
              {t("public.news.back_list")}
            </Link>
          </div>
        ) : (
          <article className="public-page__body max-w-3xl">
            <header className="public-card">
              {article.tags.length > 0 ? (
                <div className="mb-3 flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-brand-gold/30 px-2 py-0.5 text-xs text-brand-red-dark"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
              <h1 className="font-display text-3xl font-bold text-brand-red-dark">
                {article.title}
              </h1>
              <p className="mt-3 text-sm text-brand-brown/70">
                {article.authorName}
                {article.publishedAt
                  ? ` · ${formatLocaleDate(article.publishedAt, locale)}`
                  : ""}
              </p>
              {article.historicalEventTitle ? (
                <p className="mt-2 text-sm text-brand-red">
                  {t("public.news.linked_event")}: {article.historicalEventTitle}
                </p>
              ) : null}
            </header>
            {article.content ? (
              <div className="public-card mt-6 public-prose whitespace-pre-wrap">
                {article.content}
              </div>
            ) : null}
            {related.length > 0 ? (
              <section className="mt-10">
                <h2 className="font-display text-xl font-bold text-brand-red-dark">
                  {t("public.news.related")}
                </h2>
                <ul className="mt-4 space-y-2">
                  {related.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/news/${item.slug}`}
                        className="text-brand-red hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        )}
      </div>
    </PublicLayout>
  );
}
