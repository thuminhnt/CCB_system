import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import {
  fetchActivityTimeline,
  fetchProvinceDistribution,
} from "@/features/admin/dashboard/dashboardService";
import type {
  ActivityTimelineItem,
  ProvinceDistribution,
  ProvinceDistributionMetric,
} from "@/features/admin/dashboard/dashboard.types";

export function useDashboardCommunity() {
  const { t } = useI18n();
  const [metric, setMetric] = useState<ProvinceDistributionMetric>("veterans");
  const [distribution, setDistribution] = useState<ProvinceDistribution | null>(
    null
  );
  const [timeline, setTimeline] = useState<ActivityTimelineItem[]>([]);
  const [loadingDistribution, setLoadingDistribution] = useState(true);
  const [loadingTimeline, setLoadingTimeline] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const loadTimeline = useCallback(async () => {
    setLoadingTimeline(true);
    try {
      const data = await fetchActivityTimeline(30);
      setTimeline(data);
    } catch (reason) {
      setTimeline([]);
      setError(formatApiError(reason, t, "dashboard.community_load_failed"));
    } finally {
      setLoadingTimeline(false);
    }
  }, [t]);

  useEffect(() => {
    void loadDistribution(metric);
  }, [loadDistribution, metric]);

  useEffect(() => {
    void loadTimeline();
  }, [loadTimeline]);

  const refresh = useCallback(async () => {
    setError(null);
    await Promise.all([loadDistribution(metric), loadTimeline()]);
  }, [loadDistribution, loadTimeline, metric]);

  return {
    metric,
    setMetric,
    distribution,
    timeline,
    loadingDistribution,
    loadingTimeline,
    loading: loadingDistribution || loadingTimeline,
    error,
    refresh,
  };
}
