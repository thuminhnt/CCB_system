import { useCallback, useEffect, useState } from "react";
import { fetchActivityTimeline } from "@/features/admin/dashboard/dashboardService";
import type { ActivityTimelineItem } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useDashboardActivity() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<ActivityTimelineItem[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchActivityTimeline(30);
      setItems(data);
    } catch (e: unknown) {
      setItems([]);
      appToast.error(formatApiError(e, t, "dashboard.community_load_failed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, loading, refresh: load };
}
