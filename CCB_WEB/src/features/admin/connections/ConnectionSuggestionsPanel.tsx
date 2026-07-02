import { useConnectionSuggestionsPanel } from "@/features/admin/connections/useConnectionSuggestionsPanel";
import { ConnectionSuggestionsToolbar } from "@/features/admin/connections/ConnectionSuggestionsToolbar";
import { ConnectionSuggestionsList } from "@/features/admin/connections/ConnectionSuggestionsList";
import { cn } from "@/lib/utils";

type ConnectionSuggestionsPanelProps = {
  veteranId: string | null;
  excludeVeteranIds?: string[];
  onConnectionCreated?: () => void;
  showHeader?: boolean;
  className?: string;
  /** Lớp grid cho danh sách gợi ý (vd: nhiều cột khi panel rộng). */
  listGridClassName?: string;
};

export function ConnectionSuggestionsPanel({
  veteranId,
  excludeVeteranIds,
  onConnectionCreated,
  showHeader = true,
  className,
  listGridClassName,
}: ConnectionSuggestionsPanelProps) {
  const panel = useConnectionSuggestionsPanel({
    veteranId,
    excludeVeteranIds,
    onConnectionCreated,
  });

  if (!veteranId) return null;

  return (
    <div className={cn(showHeader ? "mt-6 rounded-lg border bg-muted/20 p-4" : "", className)}>
      {showHeader ? (
        <>
          <h3 className="text-sm font-semibold">{panel.t("connections.suggestions.title")}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {panel.t("connections.suggestions.description")}
          </p>
        </>
      ) : null}

      <ConnectionSuggestionsToolbar
        t={panel.t}
        searchInput={panel.searchInput}
        setSearchInput={panel.setSearchInput}
        handleSearchSubmit={panel.handleSearchSubmit}
        units={panel.units}
        regions={panel.regions}
        periods={panel.periods}
        unitId={panel.unitId}
        setUnitId={panel.setUnitId}
        regionId={panel.regionId}
        setRegionId={panel.setRegionId}
        periodId={panel.periodId}
        setPeriodId={panel.setPeriodId}
        setPage={panel.setPage}
        hasActiveFilters={panel.hasActiveFilters}
        clearFilters={panel.clearFilters}
        veteranId={panel.veteranId}
        className={cn("flex flex-col gap-3", showHeader ? "mt-4" : "mb-4")}
      />

      <ConnectionSuggestionsList
        t={panel.t}
        loading={panel.loading}
        loadingMore={panel.loadingMore}
        hasMore={panel.hasMore}
        loadMore={panel.loadMore}
        suggestions={panel.suggestions}
        connectingId={panel.connectingId}
        handleConnect={panel.handleConnect}
        emptyMessage={panel.emptyMessage}
        isSearchMode={panel.isSearchMode}
        searchTotal={panel.searchTotal}
        page={panel.page}
        pageSize={panel.pageSize}
        searchTotalPages={panel.searchTotalPages}
        setPage={panel.setPage}
        handlePageSizeChange={panel.handlePageSizeChange}
        gridClassName={listGridClassName}
      />
    </div>
  );
}
