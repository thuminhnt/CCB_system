import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { parseDdMmYyyy } from "@/lib/ddMmYyyy";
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

export function useDashboardCommunity() {
  const { t } = useI18n();
  const [metric, setMetricState] = useState<ProvinceDistributionMetric>("hometown");
  const [distribution, setDistribution] = useState<ProvinceDistribution | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<SelectedProvince | null>(null);
  const [provinceDetail, setProvinceDetail] = useState<ProvinceDetail | null>(null);
  const [filters, setFilters] = useState<ProvinceDetailFilters>(DEFAULT_FILTERS);
  const [loadingDistribution, setLoadingDistribution] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDistribution = useCallback(
    async (nextMetric: ProvinceDistributionMetric) => {
      setLoadingDistribution(true);
      try {
        const data = await fetchProvinceDistribution(nextMetric);
        setDistribution(data);
      } catch (reason: unknown) {
        setDistribution(null);
        appToast.error(formatApiError(reason, t, "dashboard.community_load_failed"));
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
      } catch (reason: unknown) {
        setProvinceDetail(null);
        appToast.error(formatApiError(reason, t, "dashboard.community_load_failed"));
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
    refresh,
  };
}
