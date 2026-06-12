import { useEffect, useState } from "react";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";

export function useCommunityEventsPicker(searchParams: URLSearchParams) {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") ?? "");

  useEffect(() => {
    let cancelled = false;
    const fromUrl = searchParams.get("eventId");

    async function loadEvents() {
      try {
        const res = await fetchCommunityEvents({ page: 1, pageSize: 200 });
        if (cancelled) return;
        setEvents(res.data);
        if (fromUrl && res.data.some((event) => event.id === fromUrl)) {
          setEventId(fromUrl);
        } else {
          setEventId((current) => current || res.data[0]?.id || "");
        }
      } catch {
        if (!cancelled) setEvents([]);
      }
    }
    void loadEvents();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  return { events, eventId, setEventId };
}
