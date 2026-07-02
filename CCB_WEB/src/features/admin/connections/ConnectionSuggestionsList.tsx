import { PaginationControls } from "@/features/admin/_shared/crud/PaginationControls";
import { ConnectionSuggestionCardMeta } from "@/features/admin/connections/ConnectionSuggestionCardMeta";
import type { useConnectionSuggestionsPanel } from "@/features/admin/connections/useConnectionSuggestionsPanel";
import type { VeteranMatchField } from "@/features/admin/veterans/veteran.types";
import { useInfiniteScroll } from "@/lib/useInfiniteScroll";
import { cn } from "@/lib/utils";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

type ConnectionSuggestionsListProps = Pick<
  ReturnType<typeof useConnectionSuggestionsPanel>,
  | "t"
  | "loading"
  | "loadingMore"
  | "hasMore"
  | "loadMore"
  | "suggestions"
  | "connectingId"
  | "handleConnect"
  | "emptyMessage"
  | "isSearchMode"
  | "searchTotal"
  | "page"
  | "pageSize"
  | "searchTotalPages"
  | "setPage"
  | "handlePageSizeChange"
> & {
  /** Lớp grid tuỳ biến cho danh sách (vd: nhiều cột trên panel rộng). */
  gridClassName?: string;
};

const MATCH_FIELD_KEYS: Record<VeteranMatchField, string> = {
  unit: "connections.suggestions.match_unit",
  region: "connections.suggestions.match_region",
  period: "connections.suggestions.match_period",
  hometown: "connections.suggestions.match_hometown",
};

export function ConnectionSuggestionsList({
  t,
  loading,
  loadingMore,
  hasMore,
  loadMore,
  suggestions,
  connectingId,
  handleConnect,
  emptyMessage,
  isSearchMode,
  searchTotal,
  page,
  pageSize,
  searchTotalPages,
  setPage,
  handlePageSizeChange,
  gridClassName,
}: ConnectionSuggestionsListProps) {
  const sentinelRef = useInfiniteScroll({
    hasMore: !isSearchMode && hasMore,
    loading: loading || loadingMore,
    onLoadMore: loadMore,
  });

  if (loading) {
    return <ContentLoadingState variant="card" bordered={false} minHeightClass="min-h-32" />;
  }

  if (suggestions.length === 0) {
    return <CardEmptyState>{emptyMessage}</CardEmptyState>;
  }

  return (
    <>
      <ul className={cn("grid gap-3", gridClassName ?? "grid-cols-1")}>
        {suggestions.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-3 rounded-lg border bg-card p-3 shadow-sm sm:items-center"
          >
            <VeteranAvatar fullName={item.fullName} avatarUrl={item.avatarUrl} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug font-medium text-brand-brown">{item.fullName}</p>
              {item.hometown ? (
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.hometown}</p>
              ) : null}
              <ConnectionSuggestionCardMeta t={t} veteran={item} />
              {item.matchedFields && item.matchedFields.length > 0 ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {item.matchedFields.map((field) => (
                    <span
                      key={field}
                      className="rounded-full bg-brand-red/10 px-2 py-0.5 text-[0.6875rem] font-medium text-brand-red"
                    >
                      {t(MATCH_FIELD_KEYS[field])}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="shrink-0 self-center"
              disabled={connectingId === item.id}
              onClick={() => void handleConnect(item)}
            >
              {connectingId === item.id && <Spinner data-icon="inline-start" />}
              {connectingId === item.id ? t("common.loading") : t("connections.suggestions.connect")}
            </Button>
          </li>
        ))}
      </ul>
      {isSearchMode && searchTotal > 0 ? (
        <div className="mt-4">
          <PaginationControls
            page={page}
            pageSize={pageSize}
            total={searchTotal}
            totalPages={searchTotalPages}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={[20]}
          />
        </div>
      ) : null}
      {!isSearchMode && hasMore ? (
        <div ref={sentinelRef} className="flex justify-center py-3">
          {loadingMore ? <Spinner /> : null}
        </div>
      ) : null}
    </>
  );
}
