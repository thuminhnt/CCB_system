import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import {
  VETERANS_LIST_ALL_VALUE,
  VETERANS_LIST_PAGE_SIZE,
  type VeteransView,
} from "@/features/public/veterans/veteransList.constants";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useVeteransListPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const view: VeteransView = searchParams.get("view") === "map" ? "map" : "list";
  const search = searchParams.get("search") ?? "";
  const unitId = searchParams.get("unitId") ?? undefined;
  const regionId = searchParams.get("regionId") ?? undefined;
  const periodId = searchParams.get("periodId") ?? undefined;

  const [input, setInput] = useState(search);
  const [items, setItems] = useState<Veteran[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [units, setUnits] = useState<MilitaryUnit[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);

  const viewOptions = useMemo(
    () => [
      { value: "list" as const, label: t("public.veterans.tabs.list") },
      { value: "map" as const, label: t("public.veterans.tabs.map") },
    ],
    [t]
  );

  useEffect(() => {
    setInput(search);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    async function loadFilters() {
      try {
        const [unitList, regionList, periodList] = await Promise.all([
          fetchMilitaryUnits(),
          fetchRegions(),
          fetchHistoricalPeriods(),
        ]);
        if (cancelled) return;
        setUnits(unitList);
        setRegions(regionList);
        setPeriods(periodList);
      } catch {
        if (!cancelled) {
          setUnits([]);
          setRegions([]);
          setPeriods([]);
        }
      }
    }
    void loadFilters();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (view !== "list") return;

    let cancelled = false;
    setLoading(true);
    setPage(1);
    async function loadVeterans() {
      try {
        const result = await fetchVeterans({
          page: 1,
          pageSize: VETERANS_LIST_PAGE_SIZE,
          search: search || undefined,
          status: "active",
          unitId,
          regionId,
          periodId,
        });
        if (!cancelled) {
          setItems(result.data);
          const tc = (result as { totalCount?: number }).totalCount;
          setTotalCount(tc ?? null);
          setHasMore(result.data.length === VETERANS_LIST_PAGE_SIZE);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          setItems([]);
          setTotalCount(null);
          setHasMore(false);
          appToast.error(formatApiError(e, t, "public.veterans.load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadVeterans();
    return () => {
      cancelled = true;
    };
  }, [view, search, unitId, regionId, periodId, t]);

  const setView = (nextView: VeteransView) => {
    const params = new URLSearchParams(searchParams);
    if (nextView === "map") params.set("view", "map");
    else params.delete("view");
    setSearchParams(params);
  };

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const result = await fetchVeterans({
        page: nextPage,
        pageSize: VETERANS_LIST_PAGE_SIZE,
        search: search || undefined,
        status: "active",
        unitId,
        regionId,
        periodId,
      });
      setItems((prev) => [...prev, ...result.data]);
      setPage(nextPage);
      setHasMore(result.data.length === VETERANS_LIST_PAGE_SIZE);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "public.veterans.load_failed"));
    } finally {
      setLoadingMore(false);
    }
  };

  const updateFilter = (key: "unitId" | "regionId" | "periodId", value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === VETERANS_LIST_ALL_VALUE) params.delete(key);
    else params.set(key, value);
    setSearchParams(params);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    const trimmed = input.trim();
    if (trimmed) params.set("search", trimmed);
    else params.delete("search");
    setSearchParams(params);
  };

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("unitId");
    params.delete("regionId");
    params.delete("periodId");
    setSearchParams(params);
  };

  const handleProvinceSelect = (province: { regionId: string }) => {
    const params = new URLSearchParams(searchParams);
    params.set("regionId", province.regionId);
    params.delete("view");
    setSearchParams(params);
  };

  const hasFilters = Boolean(unitId || regionId || periodId);

  return {
    t,
    view,
    viewOptions,
    setView,
    input,
    setInput,
    items,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    units,
    regions,
    periods,
    unitId,
    regionId,
    periodId,
    hasFilters,
    handleSubmit,
    updateFilter,
    clearFilters,
    loadMore,
    handleProvinceSelect,
  };
}
