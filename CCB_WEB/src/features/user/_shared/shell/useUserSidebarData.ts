import { useCallback, useEffect, useState } from "react";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";
import {
  fetchUserSidebarFeaturedEvents,
  fetchUserSidebarPeriods,
  fetchUserSidebarTopicTags,
  mapPeriodsToChips,
  mapTagsToChips,
} from "@/features/user/_shared/shell/userSidebarService";
import type {
  UserSidebarFeaturedEvent,
  UserSidebarPeriodChip,
  UserSidebarTagChip,
} from "@/features/user/_shared/shell/userSidebar.types";

type UserSidebarDataState = {
  loading: boolean;
  periods: UserSidebarPeriodChip[];
  tags: UserSidebarTagChip[];
  featuredEvents: UserSidebarFeaturedEvent[];
  refresh: () => void;
};

export function useUserSidebarData(): UserSidebarDataState {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [periods, setPeriods] = useState<UserSidebarPeriodChip[]>([
    { id: null, label: "all" },
  ]);
  const [tags, setTags] = useState<UserSidebarTagChip[]>([{ id: null, label: "all" }]);
  const [featuredEvents, setFeaturedEvents] = useState<UserSidebarFeaturedEvent[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [periodRows, tagRows, events] = await Promise.all([
        fetchUserSidebarPeriods(),
        fetchUserSidebarTopicTags(),
        fetchUserSidebarFeaturedEvents(),
      ]);
      setPeriods(mapPeriodsToChips(periodRows));
      setTags(mapTagsToChips(tagRows));
      setFeaturedEvents(events);
    } catch {
      appToast.error(t("user_sidebar.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    loading,
    periods,
    tags,
    featuredEvents,
    refresh: load,
  };
}
