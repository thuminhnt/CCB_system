import { useEffect, useState } from "react";
import { fetchRelatedArticles } from "@/features/admin/articles/articlesService";
import type { Article } from "@/features/admin/articles/article.types";
import { fetchRelatedHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { useI18n } from "@/i18n/I18nProvider";
import { ContentLoadingState } from "@/shared/ui";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type RelatedContentPanelProps =
  | {
      kind: "article";
      entityId: string | null;
    }
  | {
      kind: "historical_event";
      entityId: string | null;
    };

export function RelatedContentPanel(props: RelatedContentPanelProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [events, setEvents] = useState<HistoricalEvent[]>([]);

  useEffect(() => {
    const entityId = props.entityId;
    if (!entityId) {
      setArticles([]);
      setEvents([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function load(resolvedId: string) {
      try {
        if (props.kind === "article") {
          const items = await fetchRelatedArticles(resolvedId);
          if (!cancelled) setArticles(items);
        } else {
          const items = await fetchRelatedHistoricalEvents(resolvedId);
          if (!cancelled) setEvents(items);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          setArticles([]);
          setEvents([]);
          appToast.error(formatApiError(e, t, "common.request_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load(entityId);

    return () => {
      cancelled = true;
    };
  }, [props.entityId, props.kind, t]);

  if (!props.entityId) return null;

  const items =
    props.kind === "article"
      ? articles.map((a) => a.title)
      : events.map((e) => e.title);

  return (
    <div className="mt-4 rounded-md border bg-muted/20 p-3">
      <h4 className="text-sm font-medium">{t("related_content.title")}</h4>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {t("related_content.description")}
      </p>
      {loading ? (
        <ContentLoadingState variant="plain" layout="inline" className="mt-2" spinnerClassName="size-4" />
      ) : items.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("related_content.empty")}</p>
      ) : (
        <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
          {items.map((title, index) => (
            <li key={`${title}-${index}`}>{title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
