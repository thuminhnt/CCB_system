import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import {
  fetchProvinceDetail,
  fetchProvinceDistribution,
} from "@/features/admin/dashboard/dashboardService";
import type {
  ProvinceDetail,
  ProvinceDistribution,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";

export type ProvinceDetailFilters = {
  search: string;
  unitId: string;
  status: string;
  eventDate: string;
};

const DEFAULT_FILTERS: ProvinceDetailFilters = {
  search: "",
  unitId: "all",
  status: "all",
  eventDate: "",
};

export function parseDdMmYyyy(value: string): string | undefined {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return undefined;

  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const year = Number.parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function useDashboardCommunity() {
  const { t } = useI18n();
  const [metric, setMetricState] = useState<ProvinceDistributionMetric>("hometown");
  const [distribution, setDistribution] = useState<ProvinceDistribution | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<SelectedProvince | null>(null);
  const [provinceDetail, setProvinceDetail] = useState<ProvinceDetail | null>(null);
  const [filters, setFilters] = useState<ProvinceDetailFilters>(DEFAULT_FILTERS);
  const [loadingDistribution, setLoadingDistribution] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDistribution = useCallback(
    async (nextMetric: ProvinceDistributionMetric) => {
      setLoadingDistribution(true);
      try {
        const data = await fetchProvinceDistribution(nextMetric);
        setDistribution(data);
      } catch (reason) {
        setDistribution(null);
        setError(formatApiError(reason, t, "dashboard.community_load_failed"));
      } finally {
        setLoadingDistribution(false);
      }
    },
    [t]
  );

  const loadProvinceDetail = useCallback(
    async (
      nextMetric: ProvinceDistributionMetric,
      province: SelectedProvince,
      nextFilters: ProvinceDetailFilters
    ) => {
      setLoadingDetail(true);
      try {
        const data = await fetchProvinceDetail({
          metric: nextMetric,
          regionId: province.regionId,
          page: 1,
          pageSize: 50,
          search: nextFilters.search.trim() || undefined,
          unitId: nextFilters.unitId !== "all" ? nextFilters.unitId : undefined,
          status: nextFilters.status !== "all" ? nextFilters.status : undefined,
          eventDate: parseDdMmYyyy(nextFilters.eventDate),
        });
        setProvinceDetail(data);
      } catch (reason) {
        setProvinceDetail(null);
        setError(formatApiError(reason, t, "dashboard.community_load_failed"));
      } finally {
        setLoadingDetail(false);
      }
    },
    [t]
  );

  const setMetric = useCallback((nextMetric: ProvinceDistributionMetric) => {
    setMetricState(nextMetric);
    setFilters(DEFAULT_FILTERS);
    setSelectedProvince(null);
    setProvinceDetail(null);
  }, []);

  const selectProvince = useCallback((province: SelectedProvince | null) => {
    setSelectedProvince(province);
    setFilters(DEFAULT_FILTERS);
    if (!province) setProvinceDetail(null);
  }, []);

  const updateFilters = useCallback(
    (patch: Partial<ProvinceDetailFilters>) => {
      setFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  useEffect(() => {
    void loadDistribution(metric);
  }, [loadDistribution, metric]);

  useEffect(() => {
    if (!selectedProvince) return;

    const trimmedDate = filters.eventDate.trim();
    if (trimmedDate && !parseDdMmYyyy(trimmedDate)) return;

    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    const delay = filters.search || trimmedDate ? 300 : 0;
    searchDebounceRef.current = setTimeout(() => {
      void loadProvinceDetail(metric, selectedProvince, filters);
    }, delay);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [filters, loadProvinceDetail, metric, selectedProvince]);

  const refresh = useCallback(async () => {
    setError(null);
    await loadDistribution(metric);
    if (selectedProvince) {
      await loadProvinceDetail(metric, selectedProvince, filters);
    }
  }, [filters, loadDistribution, loadProvinceDetail, metric, selectedProvince]);

  return {
    metric,
    setMetric,
    distribution,
    selectedProvince,
    selectProvince,
    provinceDetail,
    filters,
    updateFilters,
    loadingDistribution,
    loadingDetail,
    loading: loadingDistribution || loadingDetail,
    error,
    refresh,
  };
}
