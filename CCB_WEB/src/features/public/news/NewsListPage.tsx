import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

export function NewsListPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchArticles({ page: 1, pageSize: 30, status: "published" })
      .then((page) => {
        if (!cancelled) setItems(page.data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "public.news.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <PublicLayout>
      <PageMeta title={t("public.news.title")} description={t("public.news.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <p className="public-page__eyebrow">{t("public.news.eyebrow")}</p>
          <h1 className="public-page__title">{t("public.news.title")}</h1>
          <p className="public-page__desc">{t("public.news.description")}</p>
        </div>
        <div className="public-page__body max-w-3xl">
          {loading ? (
            <p className="public-empty">{t("common.loading")}</p>
          ) : items.length === 0 ? (
            <p className="public-empty">{t("public.news.empty")}</p>
          ) : (
            <ul className="divide-y divide-brand-red/10 rounded-2xl border border-brand-red/15 bg-white">
              {items.map((article) => (
                <li key={article.id}>
                  <Link
                    to={`/news/${article.slug}`}
                    className="flex gap-4 px-6 py-5 transition-colors hover:bg-brand-cream/50"
                  >
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-red/10">
                      <FileText className="size-7 text-brand-red" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {article.tags[0] ? (
                          <span className="rounded-full bg-brand-gold/30 px-2 py-0.5 text-xs text-brand-red-dark">
                            {article.tags[0]}
                          </span>
                        ) : null}
                        {article.publishedAt ? (
                          <span className="text-xs text-brand-brown/50">
                            {formatLocaleDate(article.publishedAt, locale)}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="font-display mt-1 font-bold text-brand-red-dark">
                        {article.title}
                      </h2>
                      <p className="text-sm text-brand-brown/70">{article.authorName}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
