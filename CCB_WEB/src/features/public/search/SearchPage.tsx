import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { PublicLayout } from "@/features/public/_shared/PublicLayout";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { globalSearch } from "@/features/public/search/searchService";
import type { GlobalSearchResult, SearchItem } from "@/features/public/search/search.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

const EMPTY_RESULT: GlobalSearchResult = {
  veterans: [],
  communityEvents: [],
  historicalEvents: [],
  articles: [],
};

function itemHref(item: SearchItem): string {
  switch (item.type) {
    case "veteran":
      return `/veterans/${item.id}`;
    case "community_event":
      return `/events/${item.id}`;
    case "historical_event":
      return item.slug ? `/history/${item.slug}` : "/user/history";
    case "article":
      return item.slug ? `/news/${item.slug}` : "/news";
    default:
      return "/search";
  }
}

function ResultGroup({
  title,
  items,
  typeLabel,
}: {
  title: string;
  items: SearchItem[];
  typeLabel: (type: string) => string;
}) {
  if (items.length === 0) return null;
  return (
    <section className="public-card">
      <h2 className="font-display text-lg font-bold text-brand-red-dark">{title}</h2>
      <ul className="mt-4 divide-y divide-brand-red/10">
        {items.map((item) => (
          <li key={`${item.type}-${item.id}`}>
            <Link
              to={itemHref(item)}
              className="flex flex-col gap-0.5 py-3 transition-colors hover:text-brand-red"
            >
              <span className="font-medium text-brand-red-dark">{item.title}</span>
              {item.subtitle ? (
                <span className="text-sm text-brand-brown/70 line-clamp-2">
                  {item.subtitle}
                </span>
              ) : null}
              <span className="text-xs text-brand-brown/50">{typeLabel(item.type)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SearchPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const [input, setInput] = useState(q);
  const [result, setResult] = useState<GlobalSearchResult>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    setInput(q);
    if (!q.trim()) {
      setResult(EMPTY_RESULT);
      setSearched(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void globalSearch(q)
      .then((data) => {
        if (!cancelled) {
          setResult(data);
          setSearched(true);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setResult(EMPTY_RESULT);
          appToast.error(formatApiError(e, t, "public.search.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q, t]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) setSearchParams({ q: trimmed });
    else setSearchParams({});
  };

  const typeLabel = (type: string) => {
    const key = `public.search.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const total =
    result.veterans.length +
    result.communityEvents.length +
    result.historicalEvents.length +
    result.articles.length;

  return (
    <PublicLayout>
      <PageMeta title={t("public.search.title")} description={t("public.search.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <p className="public-page__eyebrow">{t("public.search.eyebrow")}</p>
          <h1 className="public-page__title">{t("public.search.title")}</h1>
          <p className="public-page__desc">{t("public.search.description")}</p>
        </div>
        <div className="public-page__body max-w-2xl">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-brand-red/15 bg-white p-6 shadow-lg"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-brown/40" />
              <input
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("public.search.placeholder")}
                className="w-full rounded-full border border-brand-red/20 bg-brand-cream py-3.5 pr-4 pl-12 text-base outline-none focus:border-brand-red/50"
              />
            </div>
            <button
              type="submit"
              className="mt-4 w-full rounded-full bg-brand-red py-3 font-medium text-brand-cream hover:bg-brand-red-dark"
            >
              {t("public.search.submit")}
            </button>
          </form>

          {loading ? (
            <p className="public-empty mt-8">{t("common.loading")}</p>
          ) : searched && total === 0 ? (
            <p className="public-empty mt-8">{t("public.search.empty", { q })}</p>
          ) : searched ? (
            <div className="mt-8 space-y-6">
              <ResultGroup
                title={t("public.search.groups.historical_events")}
                items={result.historicalEvents}
                typeLabel={typeLabel}
              />
              <ResultGroup
                title={t("public.search.groups.articles")}
                items={result.articles}
                typeLabel={typeLabel}
              />
              <ResultGroup
                title={t("public.search.groups.veterans")}
                items={result.veterans}
                typeLabel={typeLabel}
              />
              <ResultGroup
                title={t("public.search.groups.events")}
                items={result.communityEvents}
                typeLabel={typeLabel}
              />
            </div>
          ) : null}
        </div>
      </div>
    </PublicLayout>
  );
}
