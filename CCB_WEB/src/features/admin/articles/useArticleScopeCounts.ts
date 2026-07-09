import { useCallback, useEffect, useState } from "react";
import { fetchArticles } from "@/features/admin/articles/articlesService";

export type ArticleScopeCounts = {
  all: number;
  draft: number;
  scheduled: number;
  published: number;
  featured: number;
};

const emptyCounts: ArticleScopeCounts = {
  all: 0,
  draft: 0,
  scheduled: 0,
  published: 0,
  featured: 0,
};

async function fetchStatusTotal(status?: string): Promise<number> {
  const result = await fetchArticles({
    page: 1,
    pageSize: 1,
    status: status || undefined,
  });
  return result.total;
}

async function fetchFeaturedCount(publishedTotal: number): Promise<number> {
  if (publishedTotal <= 0) return 0;

  const pageSize = Math.min(publishedTotal, 100);
  let featured = 0;
  let page = 1;
  let loaded = 0;

  while (loaded < publishedTotal) {
    const result = await fetchArticles({
      page,
      pageSize,
      status: "published",
    });
    featured += result.data.filter((article) => article.isFeatured).length;
    loaded += result.data.length;
    if (result.data.length < pageSize) break;
    page += 1;
  }

  return featured;
}

export function useArticleScopeCounts() {
  const [counts, setCounts] = useState<ArticleScopeCounts>(emptyCounts);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [all, draft, scheduled, published] = await Promise.all([
        fetchStatusTotal(),
        fetchStatusTotal("draft"),
        fetchStatusTotal("scheduled"),
        fetchStatusTotal("published"),
      ]);
      const featured = await fetchFeaturedCount(published);
      setCounts({ all, draft, scheduled, published, featured });
    } catch {
      setCounts(emptyCounts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { counts, loading, refresh };
}
