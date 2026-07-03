import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { globalSearch } from "@/features/public/search/searchService";
import type { GlobalSearchResult, SearchItem } from "@/features/public/search/search.types";
import { HistoricalEventsList } from "@/features/user/history/HistoricalEventsList";
import { useHistoricalEventsList } from "@/features/user/history/useHistoricalEventsList";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { useEntityCoverUrls } from "@/shared/media/useEntityCoverUrls";
import { ContentLoadingState } from "@/shared/ui";
import { Spinner } from "@/ui/spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleNumber } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { resolveMediaUrl } from "@/lib/mediaUrl";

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
      return item.slug ? `/history/${item.slug}` : "/history";
    case "article":
      return item.slug ? `/news/${item.slug}` : "/news";
    default:
      return "/search";
  }
}

function SearchResultGroup({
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
    <section className="uc-search-group">
      <h2 className="uc-search-group__title">{title}</h2>
      <ul className="uc-search-group__list">
        {items.map((item) => {
          const thumb = item.imageUrl ? resolveMediaUrl(item.imageUrl) : null;
          return (
          <li key={`${item.type}-${item.id}`} className="uc-search-group__item">
            <Link to={itemHref(item)} className="uc-search-group__link">
              {thumb ? (
                <img
                  src={thumb}
                  alt=""
                  className="uc-search-group__thumb"
                  loading="lazy"
                />
              ) : null}
              <span className="uc-search-group__link-body">
                <span className="uc-search-group__link-title">{item.title}</span>
                {item.subtitle ? (
                  <span className="uc-search-group__link-subtitle">{item.subtitle}</span>
                ) : null}
                <span className="uc-search-group__link-type">{typeLabel(item.type)}</span>
              </span>
            </Link>
          </li>
          );
        })}
      </ul>
    </section>
  );
}

function SearchRefreshingBadge({ label }: { label: string }) {
  return (
    <span className="uc-search-refresh" role="status">
      <Spinner className="size-3" />
      {label}
    </span>
  );
}

/** Results only — filters/header stay mounted in the parent page. */
export function SearchResultsPanel() {
  const { t, locale } = useI18n();
  const [searchParams] = useSearchParams();
  const { tags } = useUserSidebarData();

  const q = (searchParams.get("q") ?? searchParams.get("keyword") ?? "").trim();
  const periodId = searchParams.get("periodId") ?? undefined;
  const regionId = searchParams.get("regionId") ?? undefined;
  const tagId = searchParams.get("tagId") ?? undefined;

  const hasHistoryScope = Boolean(q || periodId || regionId || tagId);
  const hasSubmitted = searchParams.toString().length > 0;

  const [result, setResult] = useState<GlobalSearchResult>(EMPTY_RESULT);
  const [globalLoading, setGlobalLoading] = useState(false);

  const historyList = useHistoricalEventsList({
    keyword: q || undefined,
    periodId,
    regionId,
    tagId,
    tags,
    enabled: hasHistoryScope,
    loadFailedKey: "user_history.load_failed",
    t,
  });

  const eventIds = useMemo(() => historyList.items.map((event) => event.id), [historyList.items]);
  const covers = useEntityCoverUrls("historical_event", eventIds);

  useEffect(() => {
    if (!q) {
      setResult(EMPTY_RESULT);
      setGlobalLoading(false);
      return;
    }

    let cancelled = false;
    setGlobalLoading(true);

    async function runSearch() {
      try {
        const data = await globalSearch(q, 12);
        if (!cancelled) setResult(data);
      } catch (e: unknown) {
        if (!cancelled) {
          setResult(EMPTY_RESULT);
          appToast.error(formatApiError(e, t, "public.search.load_failed"));
        }
      } finally {
        if (!cancelled) setGlobalLoading(false);
      }
    }

    void runSearch();
    return () => {
      cancelled = true;
    };
  }, [q, t]);

  const typeLabel = (type: string) => {
    const key = `public.search.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const globalTotal =
    result.veterans.length +
    result.communityEvents.length +
    result.historicalEvents.length +
    result.articles.length;

  const formatViewCount = (count: number) =>
    t("public.history.view_count", {
      count: formatLocaleNumber(count, locale),
    });

  const historyRefreshing = historyList.loading && historyList.items.length > 0;

  if (!hasSubmitted) {
    return (
      <section className="uc-portal__section">
        <p className="uc-search-hint">{t("public.search.hint")}</p>
      </section>
    );
  }

  return (
    <>
      {q ? (
        <section className="uc-portal__section">
          <div className="uc-portal__section-head">
            <h2 className="uc-portal__section-kicker">{t("public.search.global_results_title")}</h2>
            {globalLoading && globalTotal > 0 ? (
              <SearchRefreshingBadge label={t("common.loading")} />
            ) : null}
          </div>
          {globalLoading && globalTotal === 0 ? (
            <ContentLoadingState variant="portal" />
          ) : !globalLoading && globalTotal === 0 ? (
            <div className="uc-portal-empty">{t("public.search.empty", { q })}</div>
          ) : (
            <div className={globalLoading ? "uc-search-results uc-search-results--pending" : "uc-search-results"}>
              <SearchResultGroup
                title={t("public.search.groups.historical_events")}
                items={result.historicalEvents}
                typeLabel={typeLabel}
              />
              <SearchResultGroup
                title={t("public.search.groups.articles")}
                items={result.articles}
                typeLabel={typeLabel}
              />
              <SearchResultGroup
                title={t("public.search.groups.veterans")}
                items={result.veterans}
                typeLabel={typeLabel}
              />
              <SearchResultGroup
                title={t("public.search.groups.events")}
                items={result.communityEvents}
                typeLabel={typeLabel}
              />
            </div>
          )}
        </section>
      ) : null}

      {hasHistoryScope ? (
        <section className="uc-portal__section">
          <div className="uc-portal__section-head">
            <h2 className="uc-portal__section-kicker">
              {t("public.search.historical_results_title")}
            </h2>
            {historyRefreshing ? <SearchRefreshingBadge label={t("common.loading")} /> : null}
          </div>
          <HistoricalEventsList
            items={historyList.items}
            covers={covers}
            loading={historyList.loading}
            loadingMore={historyList.loadingMore}
            hasMore={historyList.hasMore}
            emptyLabel={t("user_history.empty")}
            loadingLabel={t("common.loading")}
            loadMoreLabel={t("user_history.load_more")}
            formatViewCount={formatViewCount}
            onLoadMore={historyList.loadMore}
          />
        </section>
      ) : null}
    </>
  );
}
