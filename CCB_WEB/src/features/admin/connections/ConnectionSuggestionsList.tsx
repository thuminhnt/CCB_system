import { PaginationControls } from "@/features/admin/_shared/crud/PaginationControls";
import { ConnectionSuggestionCardMeta } from "@/features/admin/connections/ConnectionSuggestionCardMeta";
import type { useConnectionSuggestionsPanel } from "@/features/admin/connections/useConnectionSuggestionsPanel";
import { CardEmptyState, ContentLoadingState } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";

type ConnectionSuggestionsListProps = Pick<
  ReturnType<typeof useConnectionSuggestionsPanel>,
  | "t"
  | "loading"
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
>;

export function ConnectionSuggestionsList({
  t,
  loading,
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
}: ConnectionSuggestionsListProps) {
  if (loading) {
    return <ContentLoadingState variant="card" bordered={false} minHeightClass="min-h-32" />;
  }

  if (suggestions.length === 0) {
    return <CardEmptyState>{emptyMessage}</CardEmptyState>;
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-3">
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
    </>
  );
}
