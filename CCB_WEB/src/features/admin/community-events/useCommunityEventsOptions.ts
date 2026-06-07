import { useEffect, useState } from "react";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";

export function useCommunityEventsOptions(pageSize = 200) {
  const [events, setEvents] = useState<CommunityEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetchCommunityEvents({ page: 1, pageSize })
      .then((res) => {
        if (!cancelled) setEvents(res.data);
      })
      .catch(() => {
        if (!cancelled) setEvents([]);
      });
    return () => {
      cancelled = true;
    };
  }, [pageSize]);

  return events;
}
