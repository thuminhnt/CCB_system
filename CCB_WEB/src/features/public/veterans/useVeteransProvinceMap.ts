import { useCallback, useEffect, useState } from "react";
import { fetchVeteransProvinceDistribution } from "@/features/admin/veterans/veteransService";
import type {
  ProvinceDistribution,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useVeteransProvinceMap() {
  const { t } = useI18n();
  const [metric, setMetricState] = useState<ProvinceDistributionMetric>("hometown");
  const [distribution, setDistribution] = useState<ProvinceDistribution | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<SelectedProvince | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDistribution = useCallback(
    async (nextMetric: ProvinceDistributionMetric) => {
      setLoading(true);
      try {
        const data = await fetchVeteransProvinceDistribution(nextMetric);
        setDistribution(data);
      } catch (reason: unknown) {
        setDistribution(null);
        appToast.error(formatApiError(reason, t, "public.veterans.map_load_failed"));
      } finally {
        setLoading(false);
      }
    },
    [t]
  );

  const setMetric = useCallback((nextMetric: ProvinceDistributionMetric) => {
    setMetricState(nextMetric);
    setSelectedProvince(null);
  }, []);

  const selectProvince = useCallback((province: SelectedProvince | null) => {
    setSelectedProvince(province);
  }, []);

  useEffect(() => {
    void loadDistribution(metric);
  }, [loadDistribution, metric]);

  return {
    metric,
    setMetric,
    distribution,
    selectedProvince,
    selectProvince,
    loading,
  };
}
