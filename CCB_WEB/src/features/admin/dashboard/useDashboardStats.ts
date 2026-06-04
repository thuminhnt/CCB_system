import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import {
  fetchDt1Dashboard,
  fetchDt2Dashboard,
} from "@/features/admin/dashboard/dashboardService";
import type { Dt1DashboardStats, Dt2DashboardStats } from "@/features/admin/dashboard/dashboard.types";

export function useDashboardStats() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dt1, setDt1] = useState<Dt1DashboardStats | null>(null);
  const [dt2, setDt2] = useState<Dt2DashboardStats | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [dt1Result, dt2Result] = await Promise.allSettled([
      fetchDt1Dashboard(),
      fetchDt2Dashboard(),
    ]);

    if (dt1Result.status === "fulfilled") {
      setDt1(dt1Result.value);
    } else {
      setDt1(null);
    }

    if (dt2Result.status === "fulfilled") {
      setDt2(dt2Result.value);
    } else {
      setDt2(null);
    }

    const firstError =
      dt1Result.status === "rejected"
        ? dt1Result.reason
        : dt2Result.status === "rejected"
          ? dt2Result.reason
          : null;

    if (firstError) {
      const message = formatApiError(firstError, t, "dashboard.load_failed");
      setError(message);
      appToast.error(message);
    }

    setLoading(false);
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    dt1,
    dt2,
    loading,
    error,
    refresh: load,
  };
}
