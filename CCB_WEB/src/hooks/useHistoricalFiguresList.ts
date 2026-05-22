import { useCallback } from "react";
import { useClientAdminList } from "@/hooks/useAdminList";
import { fetchHistoricalFiguresByEvent } from "@/services/historicalFiguresService";
import type { HistoricalFigure } from "@/types/historicalFigure";

const SEARCH_KEYS: (keyof HistoricalFigure)[] = ["name", "roleInEvent", "biography"];

export function useHistoricalFiguresList(eventId: string) {
  const fetchAll = useCallback(async () => {
    if (!eventId) return [];
    return fetchHistoricalFiguresByEvent(eventId);
  }, [eventId]);

  return useClientAdminList<HistoricalFigure>({
    fetchAll,
    searchKeys: SEARCH_KEYS,
    loadFailedKey: "historical_figures.load_failed",
  });
}
