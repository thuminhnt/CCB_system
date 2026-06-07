import { useEffect, useState } from "react";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

export function useHistoricalEventsPicker(searchParams: URLSearchParams) {
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [eventId, setEventId] = useState(searchParams.get("eventId") ?? "");

  useEffect(() => {
    let cancelled = false;
    const fromUrl = searchParams.get("eventId");

    void fetchHistoricalEvents({ page: 1, pageSize: 200 })
      .then((res) => {
        if (cancelled) return;
        setEvents(res.data);
        if (fromUrl && res.data.some((event) => event.id === fromUrl)) {
          setEventId(fromUrl);
        } else {
          setEventId((current) => current || res.data[0]?.id || "");
        }
      })
      .catch(() => {
        if (!cancelled) setEvents([]);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  return { events, eventId, setEventId };
}
