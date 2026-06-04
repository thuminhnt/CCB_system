import { useCallback } from "react";
import { useClientAdminList } from "@/features/admin/_shared/crud/useAdminList";
import { fetchHistoricalFiguresByEvent } from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";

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
