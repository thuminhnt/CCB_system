import type { Article } from "@/features/admin/articles/article.types";

export type MonthFilterValue = string;

export const ALL_MONTHS_FILTER: MonthFilterValue = "all";

export const MONTH_FILTER_LOOKBACK = 36;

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

export function getMonthFilterBounds(lookback = MONTH_FILTER_LOOKBACK): {
  minYear: number;
  minMonth: number;
  maxYear: number;
  maxMonth: number;
} {
  const now = new Date();
  const maxYear = now.getFullYear();
  const maxMonth = now.getMonth() + 1;
  const minDate = new Date(now);
  minDate.setDate(1);
  minDate.setMonth(minDate.getMonth() - (lookback - 1));
  return {
    minYear: minDate.getFullYear(),
    minMonth: minDate.getMonth() + 1,
    maxYear,
    maxMonth,
  };
}

export function toMonthFilterValue(year: number, month: number): MonthFilterValue {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function isMonthInFilterRange(
  year: number,
  month: number,
  lookback = MONTH_FILTER_LOOKBACK
): boolean {
  const { minYear, minMonth, maxYear, maxMonth } = getMonthFilterBounds(lookback);
  const value = year * 12 + month;
  const min = minYear * 12 + minMonth;
  const max = maxYear * 12 + maxMonth;
  return value >= min && value <= max;
}

export function formatMonthShort(month: number, locale: string): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    month: "short",
  }).format(new Date(2024, month - 1, 1));
}

export function buildRecentMonthOptions(_locale: string, count = MONTH_FILTER_LOOKBACK): MonthFilterValue[] {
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
