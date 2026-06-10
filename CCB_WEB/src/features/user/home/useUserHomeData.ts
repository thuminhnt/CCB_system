import { useCallback, useEffect, useState } from "react";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";
import {
  fetchUserHomeEvents,
  fetchUserHomeStats,
  fetchUserHomeVeterans,
  type UserHomeEventCard,
  type UserHomeStat,
  type UserHomeVeteranCard,
} from "@/features/user/home/userHomeService";

export function useUserHomeData() {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [stats, setStats] = useState<UserHomeStat[]>([]);
  const [events, setEvents] = useState<UserHomeEventCard[]>([]);
  const [veterans, setVeterans] = useState<UserHomeVeteranCard[]>([]);

  const load = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const [statsData, eventsData, veteransData] = await Promise.all([
        fetchUserHomeStats(),
        fetchUserHomeEvents(),
        fetchUserHomeVeterans(),
      ]);
      setStats(statsData);
      setEvents(eventsData);
      setVeterans(veteransData);
    } catch {
      setIsError(true);
      appToast.error(t("user_home.error"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    stats,
    events,
    veterans,
    isLoading,
    isError,
    refresh: load,
  };
}
