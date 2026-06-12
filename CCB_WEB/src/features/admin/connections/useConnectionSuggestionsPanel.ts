import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createConnection } from "@/features/admin/connections/connectionsService";
import { CONNECTION_SUGGESTIONS_PAGE_SIZE } from "@/features/admin/connections/connectionSuggestions.constants";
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
import type { Veteran } from "@/features/admin/veterans/veteran.types";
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
};

export function useConnectionSuggestionsPanel({
  veteranId,
  excludeVeteranIds,
  onConnectionCreated,
}: UseConnectionSuggestionsPanelOptions) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Veteran[]>([]);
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
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      let list: Veteran[];
      let total = 0;
      let totalPages = 0;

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
        list = result.data;
        total = result.total;
        totalPages = result.totalPages;
      } else {
        list = await fetchVeteranSuggestions(veteranId);
      }

      if (requestId !== loadRequestIdRef.current) return;

      setSuggestions(list.filter((item) => !excludeSet.has(item.id)));
      setSearchTotal(total);
      setSearchTotalPages(totalPages);
    } catch (e: unknown) {
      if (requestId !== loadRequestIdRef.current) return;
      setSuggestions([]);
      setSearchTotal(0);
      setSearchTotalPages(0);
      appToast.error(formatApiError(e, t, "connections.suggestions.load_failed"));
    } finally {
      if (requestId === loadRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [
    appliedSearch,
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

  const handleConnect = async (target: Veteran) => {
    if (!veteranId) return;
    setConnectingId(target.id);
    try {
      await createConnection({
        veteranId1: veteranId,
        veteranId2: target.id,
        connectionType: "unit",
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
