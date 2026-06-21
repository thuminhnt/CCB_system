import { Link } from "react-router-dom";
import { Calendar, Eye } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { EntityListCover } from "@/shared/media/EntityListCover";
import { ContentLoadingState } from "@/shared/ui";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

type HistoricalEventsListProps = {
  items: HistoricalEvent[];
  covers: Record<string, string | null | undefined>;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  emptyLabel: string;
  loadingLabel: string;
  loadMoreLabel: string;
  formatViewCount: (count: number) => string;
  onLoadMore: () => void;
};

/** Paginated vertical list for search results — not the fixed two-column history timeline. */
export function HistoricalEventsList({
  items,
  covers,
  loading,
  loadingMore,
  hasMore,
  emptyLabel,
  loadingLabel,
  loadMoreLabel,
  formatViewCount,
  onLoadMore,
}: HistoricalEventsListProps) {
  if (loading && items.length === 0) {
    return <ContentLoadingState variant="portal" label={loadingLabel} />;
  }

  if (items.length === 0) {
    return <div className="uc-portal-empty">{emptyLabel}</div>;
  }

  return (
    <>
      <ul className="uc-portal-timeline">
        {items.map((event) => {
          const yearLabel =
            event.yearEnd && event.yearEnd !== event.yearStart
              ? `${event.yearStart}–${event.yearEnd}`
              : String(event.yearStart);

          return (
            <li key={event.id} className="uc-portal-timeline__item">
              <div className="uc-portal-timeline__rail">
                <span className="uc-portal-timeline__year">{yearLabel}</span>
              </div>
              <article className="uc-portal-timeline__card">
                <div className="uc-portal-timeline__split">
                  <div className="uc-portal-timeline__content">
                    <div className="uc-portal-timeline__meta">
                      {event.periodName || event.regionName ? (
                        <span>
                          {[event.periodName, event.regionName].filter(Boolean).join(" · ")}
                        </span>
                      ) : null}
                      {event.viewCount > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3 shrink-0" />
                          {formatViewCount(event.viewCount)}
                        </span>
                      ) : null}
                    </div>
                    <Link to={`/history/${event.slug}`} className="uc-portal-timeline__card-title">
                      {event.title}
                    </Link>
                    {event.tags.length > 0 ? (
                      <div className="uc-portal-timeline__tags">
                        {event.tags.map((tag) => (
                          <span key={tag} className="uc-portal-timeline__tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {event.overview ? (
                      <p className="uc-portal-timeline__excerpt">{event.overview}</p>
                    ) : null}
                  </div>
                  <Link
                    to={`/history/${event.slug}`}
                    className="uc-portal-timeline__cover"
                    aria-label={event.title}
                  >
                    <EntityListCover
                      coverUrl={covers[event.id]}
                      fallbackIcon={Calendar}
                      className="uc-portal-split-cover"
                      imageClassName="uc-portal-split-cover"
                    />
                  </Link>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      {hasMore ? (
        <div className="uc-portal-load-more">
          <Button type="button" variant="outline" disabled={loadingMore} onClick={onLoadMore}>
            {loadingMore ? (
              <>
                <Spinner data-icon="inline-start" />
                {loadingLabel}
              </>
            ) : (
              loadMoreLabel
            )}
          </Button>
        </div>
      ) : null}
    </>
  );
}
