import { Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createConnection } from "@/features/admin/connections/connectionsService";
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
import { PaginationControls } from "@/features/admin/_shared/crud/PaginationControls";
import { CardEmptyState } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { cn } from "@/lib/utils";

const ALL_VALUE = "__all__";
const DEFAULT_PAGE_SIZE = 20;

type ConnectionSuggestionsPanelProps = {
  veteranId: string | null;
  /** Bỏ qua bản thân và các CCB đã có kết nối (mọi trạng thái). */
  excludeVeteranIds?: string[];
  onConnectionCreated?: () => void;
  /** Ẩn tiêu đề khi page cha điều khiển header/toggle. */
  showHeader?: boolean;
  className?: string;
};

export function ConnectionSuggestionsPanel({
  veteranId,
  excludeVeteranIds,
  onConnectionCreated,
  showHeader = true,
  className,
}: ConnectionSuggestionsPanelProps) {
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
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchTotalPages, setSearchTotalPages] = useState(0);
  const loadRequestIdRef = useRef(0);

  const excludeSet = useMemo(() => {
    const ids = new Set(excludeVeteranIds ?? []);
    if (veteranId) ids.add(veteranId);
    return ids;
  }, [excludeVeteranIds, veteranId]);

  const isSearchMode = Boolean(
    appliedSearch.trim() || unitId || regionId || periodId
  );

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
          unitId: unitId || undefined,
          regionId: regionId || undefined,
          periodId: periodId || undefined,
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

  const handleSearchSubmit = (e: React.FormEvent) => {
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

  if (!veteranId) return null;

  const emptyMessage = isSearchMode
    ? t("connections.suggestions.search_empty")
    : t("connections.suggestions.empty");

  return (
    <div className={cn(showHeader ? "mt-6 rounded-lg border bg-muted/20 p-4" : "", className)}>
      {showHeader ? (
        <>
          <h3 className="text-sm font-semibold">{t("connections.suggestions.title")}</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("connections.suggestions.description")}
          </p>
        </>
      ) : null}

      <form
        onSubmit={handleSearchSubmit}
        className={cn("flex flex-col gap-3", showHeader ? "mt-4" : "mb-4")}
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("connections.suggestions.search_placeholder")}
              className="pl-9"
            />
          </div>
          <Button type="submit" className="shrink-0 sm:w-auto">
            {t("public.search.submit")}
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_unit")}
            <Select
              value={unitId || ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setUnitId(value === ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>{t("common.all")}</SelectItem>
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_region")}
            <Select
              value={regionId || ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setRegionId(value === ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>{t("common.all")}</SelectItem>
                {regions.map((region) => (
                  <SelectItem key={region.id} value={region.id}>
                    {region.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_period")}
            <Select
              value={periodId || ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setPeriodId(value === ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>{t("common.all")}</SelectItem>
                {periods.map((period) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="text-left text-xs font-medium text-brand-red hover:underline"
          >
            {t("connections.suggestions.clear_filters")}
          </button>
        ) : null}
      </form>

      {loading ? (
        <CardEmptyState bordered={false} minHeightClass="min-h-32">
          {t("common.loading")}
        </CardEmptyState>
      ) : suggestions.length === 0 ? (
        <CardEmptyState>{emptyMessage}</CardEmptyState>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-lg border bg-card p-3 shadow-sm"
              >
                <VeteranAvatar fullName={item.fullName} avatarUrl={item.avatarUrl} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug font-medium text-brand-brown">{item.fullName}</p>
                  {item.hometown ? (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.hometown}</p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  disabled={connectingId === item.id}
                  onClick={() => void handleConnect(item)}
                >
                  {t("connections.suggestions.connect")}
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
      )}
    </div>
  );
}
