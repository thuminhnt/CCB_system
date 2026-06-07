import { useCallback, useEffect, useState } from "react";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";
import {
  fetchUserHomeEvents,
  fetchUserHomeStats,
  fetchUserHomeTimeline,
  fetchUserHomeVeterans,
  type UserHomeEventCard,
  type UserHomeStat,
  type UserHomeTimelineItem,
  type UserHomeVeteranCard,
} from "@/features/user/home/userHomeService";

export function useUserHomeData() {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [stats, setStats] = useState<UserHomeStat[]>([]);
  const [events, setEvents] = useState<UserHomeEventCard[]>([]);
  const [veterans, setVeterans] = useState<UserHomeVeteranCard[]>([]);
  const [timeline, setTimeline] = useState<UserHomeTimelineItem[]>([]);

  const load = useCallback(async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const [statsData, eventsData, veteransData, timelineData] =
        await Promise.all([
          fetchUserHomeStats(),
          fetchUserHomeEvents(),
          fetchUserHomeVeterans(),
          fetchUserHomeTimeline(),
        ]);
      setStats(statsData);
      setEvents(eventsData);
      setVeterans(veteransData);
      setTimeline(timelineData);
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
    timeline,
    isLoading,
    isError,
    refresh: load,
  };
}
