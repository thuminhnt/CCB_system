import { useEffect, useState } from "react";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import { fetchArticles } from "@/features/admin/articles/articlesService";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { Article } from "@/features/admin/articles/article.types";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";

export type LandingData = {
  historyEvents: HistoricalEvent[];
  upcomingEvents: CommunityEvent[];
  articles: Article[];
};

const EMPTY: LandingData = {
  historyEvents: [],
  upcomingEvents: [],
  articles: [],
};

export function useLandingData() {
  const [data, setData] = useState<LandingData>(EMPTY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    async function loadLandingData() {
      try {
        const [history, events, articles] = await Promise.all([
          fetchHistoricalEvents({ page: 1, pageSize: 6, status: "published" }),
          fetchCommunityEvents({ page: 1, pageSize: 3, status: "upcoming" }),
          fetchArticles({ page: 1, pageSize: 3, status: "published" }),
        ]);
        if (!cancelled) {
          setData({
            historyEvents: history.data,
            upcomingEvents: events.data,
            articles: articles.data,
          });
        }
      } catch {
        if (!cancelled) setData(EMPTY);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadLandingData();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading };
}
