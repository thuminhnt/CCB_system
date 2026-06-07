import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function HistoryPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<HistoricalEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const keyword = searchParams.get("keyword") ?? "";
  const periodId = searchParams.get("periodId") ?? undefined;
  const tagId = searchParams.get("tagId") ?? undefined;
  const slug = searchParams.get("slug") ?? undefined;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchHistoricalEvents({
      page: 1,
      pageSize: 50,
      search: keyword || undefined,
      periodId,
      status: "published",
    })
      .then((page) => {
        if (cancelled) return;
        let filtered = page.data;
        if (slug) {
          filtered = filtered.filter((e) => e.slug === slug);
        }
        if (tagId) {
          filtered = filtered.filter((e) =>
            e.tags.some((tag) => tag.toLowerCase().includes(tagId.toLowerCase()))
          );
        }
        setItems(filtered);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setItems([]);
          appToast.error(formatApiError(e, t, "user_history.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [keyword, periodId, tagId, slug, t]);

  return (
    <div className="min-h-[calc(100svh-7rem)] bg-muted/30 p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-[family-name:var(--font-playfair,'Playfair_Display',serif)] text-2xl font-semibold tracking-tight text-brand-brown">
          {t("user_history.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("user_history.description")}</p>
        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">{t("common.loading")}</p>
        ) : items.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">{t("user_history.empty")}</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {items.map((event) => (
              <li key={event.id} className="rounded-lg border bg-background p-4 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-brand-teal">
                  {event.yearStart}
                  {event.yearEnd && event.yearEnd !== event.yearStart
                    ? ` — ${event.yearEnd}`
                    : ""}
                </p>
                <Link
                  to={`/history/${event.slug}`}
                  className="mt-1 block text-lg font-semibold text-foreground hover:text-brand-teal"
                >
                  {event.title}
                </Link>
                {event.overview ? (
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                    {event.overview}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
