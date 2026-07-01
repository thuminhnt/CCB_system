import type { Article } from "@/features/admin/articles/article.types";

export type MonthFilterValue = string;

export const ALL_MONTHS_FILTER: MonthFilterValue = "all";

/** ISO month key: YYYY-MM */
export function articleMonthKey(article: Article): string {
  const raw = article.publishedAt ?? article.createdAt;
  const date = new Date(raw);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function parseMonthFilter(value: MonthFilterValue): { year?: number; month?: number } {
  if (value === ALL_MONTHS_FILTER) return {};
  const [yearStr, monthStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return {};
  return { year, month };
}

export function buildRecentMonthOptions(_locale: string, count = 36): MonthFilterValue[] {
  const options: MonthFilterValue[] = [];
  const cursor = new Date();
  cursor.setDate(1);

  for (let i = 0; i < count; i += 1) {
    const year = cursor.getFullYear();
    const month = String(cursor.getMonth() + 1).padStart(2, "0");
    options.push(`${year}-${month}`);
    cursor.setMonth(cursor.getMonth() - 1);
  }

  return options;
}

export function formatMonthFilterLabel(value: MonthFilterValue, locale: string): string {
  if (value === ALL_MONTHS_FILTER) return value;
  const [yearStr, monthStr] = value.split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1);
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export type ArticleMonthGroup = {
  key: MonthFilterValue;
  label: string;
  articles: Article[];
};

export function groupArticlesByMonth(
  articles: Article[],
  locale: string
): ArticleMonthGroup[] {
  const map = new Map<MonthFilterValue, Article[]>();

  for (const article of articles) {
    const key = articleMonthKey(article);
    const bucket = map.get(key);
    if (bucket) bucket.push(article);
    else map.set(key, [article]);
  }

  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, groupArticles]) => ({
      key,
      label: formatMonthFilterLabel(key, locale),
      articles: groupArticles,
    }));
}
