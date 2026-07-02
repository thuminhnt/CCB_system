import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createConnection } from "@/features/admin/connections/connectionsService";
import {
  CONNECTION_SUGGESTIONS_AUTO_PAGE_SIZE,
  CONNECTION_SUGGESTIONS_PAGE_SIZE,
} from "@/features/admin/connections/connectionSuggestions.constants";
import {
  hasSameFilter,
  isSamePeriodFilter,
  isSameRegionFilter,
  isSameUnitFilter,
} from "@/features/admin/connections/connectionSuggestionsFilters";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";
import type { VeteranSuggestion } from "@/features/admin/veterans/veteran.types";
import {
  fetchVeteranSuggestions,
  fetchVeterans,
} from "@/features/admin/veterans/veteransService";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type UseConnectionSuggestionsPanelOptions = {
  veteranId: string | null;
  excludeVeteranIds?: string[];
  onConnectionCreated?: () => void;
  /** Số gợi ý tự động tải mỗi lần (chế độ matching, infinite scroll). */
  autoPageSize?: number;
};

export function useConnectionSuggestionsPanel({
  veteranId,
  excludeVeteranIds,
  onConnectionCreated,
  autoPageSize = CONNECTION_SUGGESTIONS_AUTO_PAGE_SIZE,
}: UseConnectionSuggestionsPanelOptions) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [suggestions, setSuggestions] = useState<VeteranSuggestion[]>([]);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [unitId, setUnitId] = useState("");
  const [regionId, setRegionId] = useState("");
  const [periodId, setPeriodId] = useState("");
  const [units, setUnits] = useState<MilitaryUnit[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(CONNECTION_SUGGESTIONS_PAGE_SIZE);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchTotalPages, setSearchTotalPages] = useState(0);
  // Chế độ gợi ý tự động (matching): tích lũy theo trang + infinite scroll.
  const [autoPage, setAutoPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const loadRequestIdRef = useRef(0);

  const excludeSet = useMemo(() => {
    const ids = new Set(excludeVeteranIds ?? []);
    if (veteranId) ids.add(veteranId);
    return ids;
  }, [excludeVeteranIds, veteranId]);

  const isSearchMode = Boolean(appliedSearch.trim() || unitId || regionId || periodId);
  const hasActiveFilters = Boolean(unitId || regionId || periodId || appliedSearch.trim());

  useEffect(() => {
    let cancelled = false;

    const loadFilterOptions = async () => {
      try {
        const [unitList, regionList, periodList] = await Promise.all([
          fetchMilitaryUnits(),
          fetchRegions(),
          fetchHistoricalPeriods(),
        ]);
        if (!cancelled) {
          setUnits(unitList);
          setRegions(regionList);
          setPeriods(periodList);
        }
      } catch {
        if (!cancelled) {
          setUnits([]);
          setRegions([]);
          setPeriods([]);
        }
      }
    };

    void loadFilterOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;

    if (!veteranId) {
      setSuggestions([]);
      setSearchTotal(0);
      setSearchTotalPages(0);
      setHasMore(false);
      setAutoPage(1);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      if (isSearchMode) {
        const result = await fetchVeterans({
          page,
          pageSize,
          search: appliedSearch.trim() || undefined,
          status: "active",
          unitId: unitId && !isSameUnitFilter(unitId) ? unitId : undefined,
          regionId: regionId && !isSameRegionFilter(regionId) ? regionId : undefined,
          periodId: periodId && !isSamePeriodFilter(periodId) ? periodId : undefined,
          sameAsVeteranId:
            veteranId && hasSameFilter(unitId, regionId, periodId) ? veteranId : undefined,
          sameUnit: isSameUnitFilter(unitId),
          sameRegion: isSameRegionFilter(regionId),
          samePeriod: isSamePeriodFilter(periodId),
          includeServiceSummary: true,
        });

        if (requestId !== loadRequestIdRef.current) return;
        setSuggestions(result.data.filter((item) => !excludeSet.has(item.id)));
        setSearchTotal(result.total);
        setSearchTotalPages(result.totalPages);
        setHasMore(false);
      } else {
        const result = await fetchVeteranSuggestions(veteranId, {
          page: 1,
          pageSize: autoPageSize,
        });

        if (requestId !== loadRequestIdRef.current) return;
        setSuggestions(result.data.filter((item) => !excludeSet.has(item.id)));
        setSearchTotal(0);
        setSearchTotalPages(0);
        setAutoPage(1);
        setHasMore(result.page < result.totalPages);
      }
    } catch (e: unknown) {
      if (requestId !== loadRequestIdRef.current) return;
      setSuggestions([]);
      setSearchTotal(0);
      setSearchTotalPages(0);
      setHasMore(false);
      appToast.error(formatApiError(e, t, "connections.suggestions.load_failed"));
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [
    appliedSearch,
    autoPageSize,
    excludeSet,
    isSearchMode,
    page,
    pageSize,
    periodId,
    regionId,
    t,
    unitId,
    veteranId,
  ]);

  useEffect(() => {
    void load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (!veteranId || isSearchMode || loading || loadingMore || !hasMore) return;

    const nextPage = autoPage + 1;
    setLoadingMore(true);
    try {
      const result = await fetchVeteranSuggestions(veteranId, {
        page: nextPage,
        pageSize: autoPageSize,
      });
      const incoming = result.data.filter((item) => !excludeSet.has(item.id));
      setSuggestions((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...incoming.filter((item) => !seen.has(item.id))];
      });
      setAutoPage(nextPage);
      setHasMore(result.page < result.totalPages);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "connections.suggestions.load_failed"));
    } finally {
      setLoadingMore(false);
    }
  }, [
    autoPage,
    autoPageSize,
    excludeSet,
    hasMore,
    isSearchMode,
    loading,
    loadingMore,
    t,
    veteranId,
  ]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setUnitId("");
    setRegionId("");
    setPeriodId("");
    setPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const handleConnect = async (target: VeteranSuggestion) => {
    if (!veteranId) return;
    setConnectingId(target.id);
    try {
      // Loại kết nối suy ra từ trường khớp mạnh nhất (unit > region > period > hometown).
      const connectionType = target.matchedFields?.[0] ?? "unit";
      await createConnection({
        veteranId1: veteranId,
        veteranId2: target.id,
        connectionType,
      });
      appToast.success("connections.suggestions.create_success");
      onConnectionCreated?.();
      await load();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "connections.suggestions.create_failed"));
    } finally {
      setConnectingId(null);
    }
  };

  const emptyMessage = isSearchMode
    ? t("connections.suggestions.search_empty")
    : t("connections.suggestions.empty");

  return {
    t,
    veteranId,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    suggestions,
    connectingId,
    searchInput,
    setSearchInput,
    unitId,
    setUnitId,
    regionId,
    setRegionId,
    periodId,
    setPeriodId,
    units,
    regions,
    periods,
    page,
    setPage,
    pageSize,
    searchTotal,
    searchTotalPages,
    isSearchMode,
    hasActiveFilters,
    handleSearchSubmit,
    clearFilters,
    handlePageSizeChange,
    handleConnect,
    emptyMessage,
  };
}
