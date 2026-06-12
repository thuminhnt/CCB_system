import { useCallback, useEffect, useState } from "react";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { eventMatchesTag } from "@/features/user/history/historyFilters";
import type { UserSidebarTagChip } from "@/features/user/_shared/shell/userSidebar.types";
import type { I18nContextValue } from "@/i18n/context";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

const HISTORY_PAGE_SIZE = 20;

type UseHistoricalEventsListOptions = {
  keyword?: string;
  periodId?: string;
  regionId?: string;
  tagId?: string;
  slug?: string;
  tags: UserSidebarTagChip[];
  enabled: boolean;
  loadFailedKey: string;
  t: I18nContextValue["t"];
};

export function useHistoricalEventsList({
  keyword,
  periodId,
  regionId,
  tagId,
  slug,
  tags,
  enabled,
  loadFailedKey,
  t,
}: UseHistoricalEventsListOptions) {
  const [items, setItems] = useState<HistoricalEvent[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const filterPage = useCallback(
    (data: HistoricalEvent[]) => {
      let filtered = data;
      if (slug) {
        filtered = filtered.filter((event) => event.slug === slug);
      }
      if (tagId) {
        filtered = filtered.filter((event) => eventMatchesTag(event, tagId, tags));
      }
      return filtered;
    },
    [slug, tagId, tags]
  );

  useEffect(() => {
    setPage(1);
  }, [keyword, periodId, regionId, tagId, slug, enabled]);

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setTotal(0);
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    let cancelled = false;
    const isFirstPage = page === 1;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    async function loadHistory() {
      try {
        const result = await fetchHistoricalEvents({
          page,
          pageSize: HISTORY_PAGE_SIZE,
          search: keyword || undefined,
          periodId,
          regionId,
          status: "published",
        });
        if (cancelled) return;
        const filtered = filterPage(result.data);
        setTotal(result.total);
        setItems((prev) => (page === 1 ? filtered : [...prev, ...filtered]));
      } catch (e: unknown) {
        if (!cancelled) {
          if (page === 1) setItems([]);
          appToast.error(formatApiError(e, t, loadFailedKey));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    }

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [keyword, periodId, regionId, tagId, slug, page, filterPage, enabled, loadFailedKey, t]);

  const hasMore = page * HISTORY_PAGE_SIZE < total;

  return {
    items,
    loading,
    loadingMore,
    hasMore,
    loadMore: () => setPage((current) => current + 1),
  };
}
