import { useEffect, useState } from "react";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

export function useHistoricalEventsOptions(pageSize = 200) {
  const [events, setEvents] = useState<HistoricalEvent[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadEvents() {
      try {
        const res = await fetchHistoricalEvents({ page: 1, pageSize });
        if (!cancelled) setEvents(res.data);
      } catch {
        if (!cancelled) setEvents([]);
      }
    }
    void loadEvents();
    return () => {
      cancelled = true;
    };
  }, [pageSize]);

  return events;
}
