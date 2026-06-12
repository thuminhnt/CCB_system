import { useEffect, useState } from "react";
import { fetchHistoricalEventSlugs } from "@/shared/historical-events/historicalEventSlugService";

export function useHistoricalEventSlugs(eventIds: string[]) {
  const [slugs, setSlugs] = useState<Record<string, string | null>>({});
  const idsKey = eventIds.join(",");

  useEffect(() => {
    if (eventIds.length === 0) {
      setSlugs({});
      return;
    }

    let cancelled = false;
    void fetchHistoricalEventSlugs(eventIds).then((map) => {
      if (!cancelled) setSlugs(map);
    });

    return () => {
      cancelled = true;
    };
  }, [idsKey]);

  return slugs;
}
